/**
 * `SimpleExpenseReceiptInput` → `ExpenseReceiptInput` eşlemesi.
 *
 * İskonto ve satır tutarı ortak `calculateLineBase`tan gelir. Fatura motoru
 * (`calculateLine`) kullanılmaz: tevkifat, istisna ve matrah bayrakları pusulada
 * yoktur; iki verginin matrahı da satır tutarıdır.
 *
 * Eksik veri tamamlanmaz (il, ilçe, telefon, kod); eksikliği doğrulama bildirir.
 */

import { v4 as uuidv4 } from 'uuid';
import type {
  SimpleExpenseReceiptInput,
  SimpleExpenseReceiptLineInput,
  SimpleExpenseReceiptPersonInput,
} from './simple-input';
import type {
  ExpenseReceiptInput,
  ExpenseReceiptLineInput,
  ExpenseReceiptPersonInput,
  ExpenseReceiptTaxSubtotalInput,
  ExpenseReceiptTaxTotalInput,
  ExpenseReceiptTaxTypeCode,
} from './input';
import { INCOME_TAX_WITHHOLDING_CODE, VAT_CODE } from './input';
import { expenseReceiptTotals } from './totals';
import type { ExpenseReceiptTotals } from './totals';
import { ExpenseReceiptProfileId, ExpenseReceiptTypeCode } from '../../types/enums';
import type { ItemInput } from '../../types/common';
import type { CalculatedAllowance } from '../../calculator/line-calculator';
import { calculateLineBase } from '../../calculator/line-calculator';
import { configManager } from '../../calculator/config-manager';
import { DEFAULT_CURRENCY_CODE } from '../../calculator/currency-config';
import { KDV_TAX_NAME } from '../../calculator/tax-config';
import { mapSimpleParty, splitPersonName } from '../../utils/party-mapper';
import { isNonEmpty } from '../../utils/formatters';
import {
  buildPricingExchangeRate,
  buildSendMethodReference,
  splitIssueStamp,
} from '../../ubltr/mapping/earsiv-mapping';

/** Tek bir vergi alt toplamının hesaplanmış hâli. */
export interface CalculatedExpenseReceiptTax {
  code: ExpenseReceiptTaxTypeCode;
  name: string;
  percent: number;
  /** Matrah — satır tutarı. */
  taxable: number;
  /** Pozitif tutar — yönü toplam zincirinde çözülür. */
  amount: number;
}

/** Tek satırın hesaplanmış hâli. */
export interface CalculatedExpenseReceiptLine {
  /** 1'den başlayan satır numarası. */
  id: number;
  /** Çözülmüş GİB birim kodu. */
  unitCode: string;
  allowanceObject: CalculatedAllowance;
  lineExtensionAmount: number;
  /** Önce `0015`, varsa ardından `0003`. */
  taxes: CalculatedExpenseReceiptTax[];
  vatTotal: number;
  withholdingTotal: number;
}

/** Hesabın ara ürünü — oturum ve builder toplamları buradan görür. */
export interface CalculatedExpenseReceipt {
  lines: CalculatedExpenseReceiptLine[];
  totals: ExpenseReceiptTotals;
}

/** Basit girdiyi hesaplar — XML üretmez, eşleme yapmaz. */
export function calculateExpenseReceipt(simple: SimpleExpenseReceiptInput): CalculatedExpenseReceipt {
  const lines = (simple.lines ?? []).map(calculateReceiptLine);

  let grossAmount = 0;
  let vatTotal = 0;
  let withholdingTotal = 0;
  let allowanceTotal = 0;
  let payableAmount = 0;

  for (const line of lines) {
    grossAmount += line.lineExtensionAmount;
    vatTotal += line.vatTotal;
    withholdingTotal += line.withholdingTotal;
    allowanceTotal += line.allowanceObject.amount;
    payableAmount += line.lineExtensionAmount + line.vatTotal - line.withholdingTotal;
  }

  return {
    lines,
    totals: expenseReceiptTotals({ grossAmount, vatTotal, withholdingTotal, allowanceTotal, payableAmount }),
  };
}

/** Basit girdiyi hesaplar ve ham `ExpenseReceiptInput`a çevirir. */
export function mapSimpleToExpenseReceiptInput(
  simple: SimpleExpenseReceiptInput,
  precomputed?: CalculatedExpenseReceipt,
): ExpenseReceiptInput {
  const calc = precomputed ?? calculateExpenseReceipt(simple);
  const currencyCode = simple.currencyCode ?? DEFAULT_CURRENCY_CODE;
  const { issueDate, issueTime } = splitIssueStamp(simple.datetime);

  const result: ExpenseReceiptInput = {
    id: simple.documentNumber ?? '',
    uuid: simple.uuid ?? uuidv4(),
    profileId: ExpenseReceiptProfileId.GIDERPUSULASI,
    receiptTypeCode: ExpenseReceiptTypeCode[simple.type],
    issueDate,
    issueTime,
    currencyCode,
    // Taraf hiç verilmediyse çökmek yerine doğrulama eksik alanları bildirir.
    issuer: mapSimpleParty(simple.issuer ?? {}),
    counterparty: mapPerson(simple.counterparty ?? {}),
    actualDeliveryDate: isNonEmpty(simple.deliveryDate) ? simple.deliveryDate : issueDate,
    taxTotal: buildDocumentTaxTotal(calc),
    legalMonetaryTotal: {
      lineExtensionAmount: calc.totals.lineExtensionAmount,
      taxExclusiveAmount: calc.totals.taxExclusiveAmount,
      taxInclusiveAmount: calc.totals.taxInclusiveAmount,
      allowanceTotalAmount: calc.totals.allowanceTotalAmount,
      payableAmount: calc.totals.payableAmount,
    },
    lines: (simple.lines ?? []).map((line, i) => buildLine(line, calc.lines[i])),
  };

  if (simple.notes?.length) result.notes = [...simple.notes];

  /* Tür ile uyuşmayan alan (ör. SATIS'ta kargo) burada elenmez: sessizce
   * düşürmek yerine doğrulama ret eder. */
  if (simple.returnedBy) result.returnedBy = mapPerson(simple.returnedBy);
  if (simple.returnReference) {
    const { kind, number, date } = simple.returnReference;
    result.billingReferences = [
      { invoiceDocumentReference: { id: number ?? '', issueDate: date, schemeId: kind } },
    ];
  }
  if (simple.cargo) result.cargo = simple.cargo;
  if (simple.approval) result.approval = simple.approval;

  const exchangeRate = buildPricingExchangeRate(currencyCode, simple.exchangeRate);
  if (exchangeRate) result.exchangeRate = exchangeRate;

  const sendMethodRef = buildSendMethodReference(simple.sendMethod, issueDate);
  if (sendMethodRef) result.additionalDocuments = [sendMethodRef];

  return result;
}

// ─── Yardımcılar ─────────────────────────────────────────────────────────────

/** Basit kişi → ham kişi. Taslakta ad ve kimlik henüz boş olabilir. */
function mapPerson(person: SimpleExpenseReceiptPersonInput): ExpenseReceiptPersonInput {
  const hasPassport = isNonEmpty(person.passportNumber);
  return {
    identityScheme: hasPassport ? 'PASAPORTNO' : 'TCKN',
    identityNumber: (hasPassport ? person.passportNumber : person.taxNumber) ?? '',
    // İki kimlik birlikteyse TCKN sessizce düşmez; doğrulama ret eder.
    ...(hasPassport && isNonEmpty(person.taxNumber) ? { otherIdentityNumber: person.taxNumber } : {}),
    ...splitPersonName(person.name ?? ''),
    streetName: person.address,
    citySubdivisionName: person.district,
    cityName: person.city,
    postalZone: person.zipCode,
    // Pasaportlunun ülkesi bilinmez; varsayılan yalnız TCKN'li kişidedir.
    country: isNonEmpty(person.country) ? person.country : hasPassport ? undefined : 'Türkiye',
    taxOffice: person.taxOffice,
    telephone: person.phone,
    email: person.email,
  };
}

/** Tek satır: ortak taban + KDV ve (varsa) stopaj. */
function calculateReceiptLine(
  line: SimpleExpenseReceiptLineInput,
  index: number,
): CalculatedExpenseReceiptLine {
  const { allowanceObject, lineExtensionAmount } = calculateLineBase(line);

  const tax = (
    code: ExpenseReceiptTaxTypeCode,
    name: string,
    percent: number,
  ): CalculatedExpenseReceiptTax => ({
    code,
    name,
    percent,
    taxable: lineExtensionAmount,
    amount: lineExtensionAmount * (percent / 100),
  });

  const vat = tax(VAT_CODE, KDV_TAX_NAME, line.vatPercent ?? 0);
  // Açıkça verilen 0 "stopaj yok" demektir; e-MM'deki gibi %0 satırı yazılmaz.
  // Negatif oran sessizce düşmez, taşınır ve doğrulamada ret edilir.
  const withholdingPercent = line.incomeTaxWithholdingPercent ?? 0;
  const withholding =
    withholdingPercent !== 0
      ? tax(INCOME_TAX_WITHHOLDING_CODE, withholdingName(), withholdingPercent)
      : undefined;

  return {
    id: index + 1,
    unitCode: configManager.resolveUnitCode(line.unitCode ?? 'Adet'),
    allowanceObject,
    lineExtensionAmount,
    taxes: withholding ? [vat, withholding] : [vat],
    vatTotal: vat.amount,
    withholdingTotal: withholding?.amount ?? 0,
  };
}

/** `0003` etiketi GİB kod sözlüğünden okunur. */
function withholdingName(): string {
  return configManager.getTax(INCOME_TAX_WITHHOLDING_CODE)?.name ?? 'Gelir Vergisi Stopajı';
}

/** Belge seviyesi `cac:TaxTotal` — satır vergilerini kod + orana göre gruplar. */
function buildDocumentTaxTotal(calc: CalculatedExpenseReceipt): ExpenseReceiptTaxTotalInput {
  const grouped: ExpenseReceiptTaxSubtotalInput[] = [];

  for (const line of calc.lines) {
    for (const tax of line.taxes) {
      const existing = grouped.find(g => g.taxTypeCode === tax.code && g.percent === tax.percent);
      if (existing) {
        existing.taxableAmount += tax.taxable;
        existing.taxAmount += tax.amount;
      } else {
        grouped.push(toSubtotal(tax));
      }
    }
  }

  return { taxAmount: calc.totals.taxTotalAmount, taxSubtotals: grouped };
}

function toSubtotal(tax: CalculatedExpenseReceiptTax): ExpenseReceiptTaxSubtotalInput {
  return {
    taxableAmount: tax.taxable,
    taxAmount: tax.amount,
    percent: tax.percent,
    taxTypeCode: tax.code,
    taxTypeName: tax.name,
  };
}

function buildLine(
  line: SimpleExpenseReceiptLineInput,
  calculated: CalculatedExpenseReceiptLine,
): ExpenseReceiptLineInput {
  const item: ItemInput = { name: line.name };
  if (isNonEmpty(line.description)) item.description = line.description;

  const result: ExpenseReceiptLineInput = {
    id: String(calculated.id),
    creditedQuantity: line.quantity,
    unitCode: calculated.unitCode,
    lineExtensionAmount: calculated.lineExtensionAmount,
    taxTotal: {
      taxAmount: calculated.vatTotal + calculated.withholdingTotal,
      taxSubtotals: calculated.taxes.map(toSubtotal),
    },
    item,
    price: { priceAmount: line.price },
  };

  if (isNonEmpty(line.note)) result.notes = [line.note];

  // Negatif iskonto da taşınır: düşürülseydi tutarı artırır ama belgede görünmezdi.
  if (calculated.allowanceObject.amount !== 0) {
    result.allowanceCharges = [
      {
        chargeIndicator: false,
        multiplierFactorNumeric: calculated.allowanceObject.percent / 100,
        amount: calculated.allowanceObject.amount,
        baseAmount: calculated.allowanceObject.base,
      },
    ];
  }

  return result;
}
