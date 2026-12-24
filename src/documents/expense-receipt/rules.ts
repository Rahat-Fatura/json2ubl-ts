/**
 * e-Gider Pusulası doğrulama kuralları.
 *
 * Künye, düzenleyen, para birimi ve kalem kimliği ortak kurallardan gelir; bu
 * dosyada yalnız pusulaya özgü olanlar durur. Hata yolları ham girdinin
 * adlarını taşır.
 *
 *  - XML üretimi yarım iade bağını, kargoyu ve onayı yazmaz (taslak önizlemesi).
 *    Bu yüzden verilen her blok burada eksiksiz denetlenir.
 *  - Bir kusur tek kez bildirilir: türe göre yasak alanın içine bakılmaz.
 *  - Telefonun biçimi denetlenmez; yalnız varlığı aranır.
 */

import type { ValidationError } from '../../errors/ubl-build-error';
import type { BillingReferenceInput } from '../../types/common';
import type {
  ExpenseReceiptInput,
  ExpenseReceiptLineInput,
  ExpenseReceiptPersonInput,
  ExpenseReceiptTaxTotalInput,
} from './input';
import { EXPENSE_RECEIPT_TAX_TYPE_CODES, INCOME_TAX_WITHHOLDING_CODE, VAT_CODE } from './input';
import type {
  ExpenseReceiptApprovalMethod,
  SimpleExpenseReceiptApprovalInput,
  SimpleExpenseReceiptCargoInput,
} from './simple-input';
import type { ExpenseReceiptValidationStage } from './bindings';
import {
  EXPENSE_RECEIPT_ISSUER_BINDINGS,
  UNDOCUMENTED_RETURN_KIND,
  expenseReceiptHeaderBindings,
  returnReferenceBindings,
} from './bindings';
import { ExpenseReceiptTypeCode } from '../../types/enums';
import { runFieldBindings } from '../../ubltr/rules/field-rule';
import { validateParty } from '../../ubltr/rules/shared/common-validators';
import { validateDocumentCurrency } from '../../ubltr/rules/shared/currency-rules';
import { validateLineIdentity } from '../../ubltr/rules/shared/line-rules';
import { missingField } from '../../ubltr/rules/validation-result';
import { TCKN_REGEX, VKN_REGEX } from '../../ubltr/vocabulary/constants';
import { isNonEmpty } from '../../utils/formatters';

/** Kimliği bilinmeyen alıcıya kesilen faturadaki dolgu TCKN. */
const PLACEHOLDER_TCKN = '11111111111';
const PASSPORT_REGEX = /^[A-Za-z0-9]{5,20}$/;
/** Tek rakamın tekrarı: hiç kimsenin TCKN'si değildir. */
const REPEATED_DIGIT_REGEX = /^(\d)\1{10}$/;
/** `splitPersonName` tek kelimelik adda soyada bunu yazar. */
const NO_FAMILY_NAME = '.';
/** Kayan nokta farkı için kuruş toleransı (e-MM ile aynı). */
const TAX_SUM_TOLERANCE = 0.01;

const APPROVAL_METHODS: readonly ExpenseReceiptApprovalMethod[] = ['SMS', 'IADEKODU'];

/** Kargo alanı → hata metnindeki adı. */
const CARGO_FIELDS: readonly (readonly [keyof SimpleExpenseReceiptCargoInput, string])[] = [
  ['taxId', 'VKN'],
  ['name', 'unvan'],
  ['licenseNumber', 'yetki belgesi numarası'],
  ['city', 'il'],
  ['district', 'ilçe'],
];

export interface ExpenseReceiptValidateOptions {
  /** Varsayılan `document`; `session` numara ve onay yokluğunu hata saymaz. */
  stage?: ExpenseReceiptValidationStage;
}

/** e-Gider Pusulası doğrulaması — bütün kurallar. */
export function validateExpenseReceipt(
  input: ExpenseReceiptInput,
  opts?: ExpenseReceiptValidateOptions,
): ValidationError[] {
  const stage = opts?.stage ?? 'document';
  const isSale = input.receiptTypeCode === ExpenseReceiptTypeCode.SATIS;

  return [
    ...runFieldBindings(expenseReceiptHeaderBindings(stage), input),
    ...validateParty(input.issuer, 'issuer'),
    // Düzenleyen hiç yoksa bunu `validateParty` bildirmiştir.
    ...(input.issuer ? runFieldBindings(EXPENSE_RECEIPT_ISSUER_BINDINGS, input.issuer) : []),
    ...validateExpenseReceiptPerson(input.counterparty, 'counterparty', {
      placeholderAllowed: !isSale,
      streetRequired: true,
      verifiedTcknRequired: !isSale && isUndocumentedReturn(input),
    }),
    ...(isSale ? validateSaleOnly(input) : validateReturnOnly(input)),
    ...validateApproval(input, stage, isSale),
    ...validateDocumentCurrency(input),
    ...validateLines(input),
  ];
}

/** Karşı taraf ile iadeyi getiren arasındaki farklar. */
export interface ExpenseReceiptPersonRules {
  /** Dolgu TCKN kabul edilir mi? */
  placeholderAllowed: boolean;
  /** Açık adres zorunlu mu? Belge muhatabında evet (VUK 234/2, 509 GT IV.6.3/c), getirende hayır. */
  streetRequired: boolean;
  /** Kimlik yalnız kontrol haneleri tutan bir TCKN mi olabilir? Belgesiz iadede satışı kişiye bağlayan başka kanıt yoktur. */
  verifiedTcknRequired: boolean;
}

function isUndocumentedReturn({ billingReferences }: ExpenseReceiptInput): boolean {
  return (billingReferences ?? []).some(
    reference => reference.invoiceDocumentReference?.schemeId === UNDOCUMENTED_RETURN_KIND,
  );
}

/** Gerçek kişi: kimlik, ad soyad ve adres. */
export function validateExpenseReceiptPerson(
  person: ExpenseReceiptPersonInput | undefined,
  path: string,
  { placeholderAllowed, streetRequired, verifiedTcknRequired }: ExpenseReceiptPersonRules,
): ValidationError[] {
  if (!person) return [missingField(path, 'Kişi bilgisi eksik; ad soyad, kimlik ve adres girin')];

  const errors = validateIdentity(person, path, placeholderAllowed);
  if (verifiedTcknRequired && errors.length === 0) errors.push(...validateVerifiedTckn(person, path));
  const isForeign = person.identityScheme === 'PASAPORTNO';

  if (!isNonEmpty(person.firstName)) {
    errors.push(missingField(`${path}.firstName`, 'Kişinin adı eksik; ad soyad girin'));
  }
  // Ad da yoksa '.' aynı eksiğin izidir, ikinci kez bildirilmez.
  const nameIsSingleWord = person.familyName === NO_FAMILY_NAME && isNonEmpty(person.firstName);
  if (!isNonEmpty(person.familyName) || (nameIsSingleWord && !isForeign)) {
    errors.push(missingField(`${path}.familyName`, 'Kişinin soyadı eksik; ad ve soyadı birlikte yazın'));
  }
  if (!isNonEmpty(person.cityName)) {
    errors.push(missingField(`${path}.cityName`, 'Kişinin ili eksik; il girin'));
  }
  if (!isNonEmpty(person.citySubdivisionName)) {
    errors.push(missingField(`${path}.citySubdivisionName`, 'Kişinin ilçesi eksik; ilçe girin'));
  }
  if (streetRequired && !isNonEmpty(person.streetName)) {
    errors.push(
      missingField(`${path}.streetName`, 'Kişinin açık adresi eksik; mahalle, cadde ve kapı numarasını girin'),
    );
  }
  if (isForeign && !isNonEmpty(person.country)) {
    errors.push(missingField(`${path}.country`, 'Pasaportlu kişinin ülkesi eksik; ülke girin'));
  }

  return errors;
}

// ─── Kişi kimliği ────────────────────────────────────────────────────────────

/** Kişisel veri olduğu için numaranın kendisi hataya yazılmaz, uzunluğu yazılır. */
function validateIdentity(
  { identityScheme, identityNumber, otherIdentityNumber }: ExpenseReceiptPersonInput,
  path: string,
  placeholderAllowed: boolean,
): ValidationError[] {
  const at = `${path}.identityNumber`;
  const number = identityNumber ?? '';
  const length = `${number.length} karakter`;

  if (isNonEmpty(otherIdentityNumber)) {
    return [
      reject(
        'EXPENSE_RECEIPT_IDENTITY_INVALID',
        at,
        'TCKN ve pasaport numarası birlikte verilemez; birini kaldırın',
      ),
    ];
  }

  if (identityScheme === 'TCKN') {
    if (!TCKN_REGEX.test(number)) {
      return [
        reject(
          'EXPENSE_RECEIPT_IDENTITY_INVALID',
          at,
          'TCKN 11 rakam olmalıdır; numarayı düzeltin ya da pasaport numarası girin',
          '11 rakam',
          length,
        ),
      ];
    }
    if (number === PLACEHOLDER_TCKN && !placeholderAllowed) {
      return [
        reject(
          'EXPENSE_RECEIPT_IDENTITY_PLACEHOLDER',
          at,
          `SATIS pusulasında ${PLACEHOLDER_TCKN} kullanılamaz; satıcının kendi TCKN'sini girin`,
        ),
      ];
    }
    return [];
  }

  if (identityScheme === 'PASAPORTNO') {
    if (PASSPORT_REGEX.test(number)) return [];
    return [
      reject(
        'EXPENSE_RECEIPT_IDENTITY_INVALID',
        at,
        'Pasaport numarası 5-20 harf ya da rakam olmalıdır; boşluk ve işaret kullanmadan yazın',
        PASSPORT_REGEX.source,
        length,
      ),
    ];
  }

  return [
    reject(
      'INVALID_VALUE',
      `${path}.identityScheme`,
      'Kişi TCKN ya da pasaport numarasıyla tanımlanır; kimlik türünü düzeltin',
      'TCKN|PASAPORTNO',
      String(identityScheme),
    ),
  ];
}

/** Biçimi `validateIdentity`den geçmiş kimlik: TCKN mi, bir kişiye ait olabilir mi? */
function validateVerifiedTckn(
  { identityScheme, identityNumber }: ExpenseReceiptPersonInput,
  path: string,
): ValidationError[] {
  const at = `${path}.identityNumber`;
  const number = identityNumber ?? '';

  if (identityScheme !== 'TCKN') {
    return [
      reject(
        'EXPENSE_RECEIPT_IDENTITY_INVALID',
        at,
        "Belgesi olmayan satışın iadesinde kişi TCKN ile tanımlanır; pasaport yerine kişinin TCKN'sini girin",
      ),
    ];
  }
  if (REPEATED_DIGIT_REGEX.test(number)) {
    return [
      reject(
        'EXPENSE_RECEIPT_IDENTITY_PLACEHOLDER',
        at,
        "Belgesi olmayan satışın iadesinde aynı rakamın tekrarı TCKN yerine kullanılamaz; kişinin kendi TCKN'sini girin",
      ),
    ];
  }
  if (!hasValidTcknChecksum(number)) {
    return [
      reject(
        'EXPENSE_RECEIPT_IDENTITY_INVALID',
        at,
        'TCKN geçerli değil: kontrol haneleri tutmuyor; numarayı kişinin kimliğinden kontrol edin',
      ),
    ];
  }
  return [];
}

/** 11 rakamlı dizginin TCKN kontrol haneleri. İlk hane 0 olamaz. */
function hasValidTcknChecksum(number: string): boolean {
  const digits = Array.from(number, Number);
  const sum = (from: number, to: number, step: number) => {
    let total = 0;
    for (let i = from; i < to; i += step) total += digits[i]!;
    return total;
  };
  // Resmî tanım tekler×7 − çiftler; mod 10'da −1 ile 9 aynıdır ve sonuç eksiye düşmez.
  const tenth = (sum(0, 9, 2) * 7 + sum(1, 9, 2) * 9) % 10;
  return digits[0] !== 0 && digits[9] === tenth && digits[10] === sum(0, 10, 1) % 10;
}

/** Kargo ve sağlayıcı kimliği: rapor şeması ikisinde de VKN ister. Boş değeri çağıran bildirir. */
function validateTaxId(taxId: string | undefined, path: string): ValidationError[] {
  if (!isNonEmpty(taxId) || VKN_REGEX.test(taxId)) return [];
  return [
    reject(
      'INVALID_FORMAT',
      path,
      'Firma VKN ile tanımlanır (10 rakam); numarayı düzeltin',
      '10 rakam',
      `${taxId.length} karakter`,
    ),
  ];
}

// ─── Türe özgü alanlar ───────────────────────────────────────────────────────

/** SATIS'ta iadeye özgü alan bulunamaz. */
function validateSaleOnly(input: ExpenseReceiptInput): ValidationError[] {
  const given: [path: string, isGiven: boolean, label: string][] = [
    ['billingReferences', (input.billingReferences ?? []).length > 0, 'iade edilen belge'],
    ['returnedBy', Boolean(input.returnedBy), 'iadeyi getiren kişi'],
    ['cargo', Boolean(input.cargo), 'kargo firması'],
  ];
  return given
    .filter(([, isGiven]) => isGiven)
    .map(([path, , label]) =>
      reject(
        'EXPENSE_RECEIPT_FIELD_NOT_ALLOWED',
        path,
        `SATIS pusulasında ${label} bulunamaz; alanı kaldırın ya da belge tipini IADE yapın`,
      ),
    );
}

/** İade bağı, getiren ve kargo. Tipi bozuk belgede de verilen bloklar denetlenir. */
function validateReturnOnly(input: ExpenseReceiptInput): ValidationError[] {
  const errors: ValidationError[] = [];
  const references: BillingReferenceInput[] = input.billingReferences ?? [];

  if (references.length === 0 && input.receiptTypeCode === ExpenseReceiptTypeCode.IADE) {
    errors.push(
      reject(
        'EXPENSE_RECEIPT_RETURN_REFERENCE_REQUIRED',
        'billingReferences',
        'IADE pusulası satışa bağlanır; e-Arşiv fatura ya da satış fişinin bilgilerini, belge yoksa satış tarihini girin',
      ),
    );
  }
  if (references.length > 1) {
    errors.push(
      reject(
        'EXPENSE_RECEIPT_RETURN_REFERENCE_MULTIPLE',
        'billingReferences',
        'IADE pusulası tek satış belgesine bağlanır; her belge için ayrı pusula düzenleyin',
        '1',
        String(references.length),
      ),
    );
  }
  references.forEach((reference, i) => {
    const kind = reference.invoiceDocumentReference?.schemeId;
    errors.push(...runFieldBindings(returnReferenceBindings(i, kind, input.issueDate), reference));
  });

  if (input.returnedBy) {
    errors.push(
      ...validateExpenseReceiptPerson(input.returnedBy, 'returnedBy', {
        placeholderAllowed: true,
        streetRequired: false,
        verifiedTcknRequired: isUndocumentedReturn(input),
      }),
    );
  }

  const { cargo } = input;
  if (cargo) {
    for (const [field, label] of CARGO_FIELDS) {
      if (isNonEmpty(cargo[field])) continue;
      errors.push(
        reject(
          'EXPENSE_RECEIPT_CARGO_INCOMPLETE',
          `cargo.${field}`,
          `Kargo firması bilgisi eksik: ${label}. Alanı doldurun ya da kargoyu kaldırın`,
        ),
      );
    }
    errors.push(...validateTaxId(cargo.taxId, 'cargo.taxId'));
  }

  return errors;
}

// ─── Onay ────────────────────────────────────────────────────────────────────

function validateApproval(
  input: ExpenseReceiptInput,
  stage: ExpenseReceiptValidationStage,
  isSale: boolean,
): ValidationError[] {
  const { approval } = input;
  if (!approval) {
    if (stage !== 'document') return [];
    return [
      reject(
        'EXPENSE_RECEIPT_APPROVAL_REQUIRED',
        'approval',
        'Kişinin onayı eksik; SMS ya da iade kodu ile onay alıp kodu girin',
      ),
    ];
  }

  const errors = validateApprovalMethod(approval, isSale, Boolean(input.cargo));

  if (!isNonEmpty(approval.code)) {
    errors.push(missingField('approval.code', 'Onay kodu eksik; kişinin verdiği kodu girin'));
  }
  // Getiren varsa onayı o verir. SATIS'taki getiren zaten ret edilmiştir.
  const approver = !isSale && input.returnedBy ? input.returnedBy : input.counterparty;
  if (!isNonEmpty(approval.phone) && !isNonEmpty(approver?.telephone)) {
    errors.push(missingField('approval.phone', 'Onay telefonu eksik; onaya ya da onayı veren kişiye telefon girin'));
  }
  if (!isNonEmpty(approval.provider?.name)) {
    errors.push(missingField('approval.provider.name', 'Onay kodunu üreten sağlayıcının unvanı eksik; unvanı girin'));
  }
  if (!isNonEmpty(approval.provider?.taxId)) {
    errors.push(missingField('approval.provider.taxId', "Onay kodunu üreten sağlayıcının VKN'si eksik; VKN girin"));
  }
  errors.push(...validateTaxId(approval.provider?.taxId, 'approval.provider.taxId'));

  return errors;
}

function validateApprovalMethod(
  { method }: SimpleExpenseReceiptApprovalInput,
  isSale: boolean,
  hasCargo: boolean,
): ValidationError[] {
  const path = 'approval.method';

  if (!isNonEmpty(method)) {
    return [missingField(path, 'Onay yöntemi eksik; SMS ya da IADEKODU seçin')];
  }
  if (!APPROVAL_METHODS.includes(method)) {
    return [
      reject('INVALID_VALUE', path, 'Onay yöntemi SMS ya da IADEKODU olmalıdır', APPROVAL_METHODS.join('|'), method),
    ];
  }
  if (isSale && method === 'IADEKODU') {
    return [
      reject(
        'EXPENSE_RECEIPT_APPROVAL_METHOD_NOT_ALLOWED',
        path,
        'SATIS pusulası iade koduyla onaylanamaz; onayı SMS ile alın',
        'SMS',
        method,
      ),
    ];
  }
  if (!isSale && hasCargo && method === 'SMS') {
    return [
      reject(
        'EXPENSE_RECEIPT_CARGO_REQUIRES_RETURN_CODE',
        path,
        'Kargoyla gelen iade SMS ile onaylanamaz; iade kodu kullanın ya da kargoyu kaldırın',
        'IADEKODU',
        method,
      ),
    ];
  }
  return [];
}

// ─── Kalemler ve vergi ───────────────────────────────────────────────────────

function validateLines(input: ExpenseReceiptInput): ValidationError[] {
  const lines = input.lines ?? [];
  // Kalemsiz belgenin vergi toplamı da boştur; ayrıca bildirilmez.
  if (lines.length === 0) return [missingField('lines', 'Pusulada kalem yok; en az bir kalem ekleyin')];

  const isReturn = input.receiptTypeCode === ExpenseReceiptTypeCode.IADE;
  const errors: ValidationError[] = [];
  const lineTaxErrors: ValidationError[] = [];
  const badAmounts: ValidationError[] = [];

  lines.forEach((line, i) => {
    const at = `lines[${i}]`;
    errors.push(...validateLineIdentity(line, at));
    const amountErrors = validateLineAmounts(line, at);
    if (amountErrors.length > 0) {
      // Bozuk miktar vergiye ve toplama da yansır; kusur bir kez, kaynağında bildirilir.
      badAmounts.push(...amountErrors);
      return;
    }
    errors.push(...validateTaxSum(line.taxTotal, `${at}.taxTotal`));
    lineTaxErrors.push(...validateTaxSubtotals(line.taxTotal, `${at}.taxTotal`, isReturn));
  });

  if (badAmounts.length > 0) return [...errors, ...badAmounts, ...lineTaxErrors];

  errors.push(...validateTaxSum(input.taxTotal, 'taxTotal'));
  // Belge alt toplamları kalemlerden türer: kalemdeki kusur belgede tekrarlanmaz.
  errors.push(
    ...(lineTaxErrors.length > 0
      ? lineTaxErrors
      : validateTaxSubtotals(input.taxTotal, 'taxTotal', isReturn)),
  );

  // IADE'de stopaj zaten yasaktır.
  if (!isReturn) {
    const subtotals = [input.taxTotal, ...lines.map(line => line.taxTotal)].flatMap(
      taxTotal => taxTotal?.taxSubtotals ?? [],
    );
    const isCharged = (code: string) => subtotals.some(s => s.taxTypeCode === code && s.taxAmount > 0);
    if (isCharged(VAT_CODE) && isCharged(INCOME_TAX_WITHHOLDING_CODE)) {
      errors.push(
        reject(
          'EXPENSE_RECEIPT_VAT_AND_WITHHOLDING',
          'taxTotal',
          'Aynı pusulada hem KDV hem gelir vergisi stopajı olamaz; birinin oranını kaldırın',
        ),
      );
    }
  }

  // Basit girdide kalem denetimleri bunu zaten sağlar; ham girdide toplamı çağıran verir.
  const payable = input.legalMonetaryTotal?.payableAmount;
  if (errors.length === 0 && (!Number.isFinite(payable) || payable < 0)) {
    errors.push(
      reject(
        'INVALID_VALUE',
        'legalMonetaryTotal.payableAmount',
        'Ödenecek tutar sıfır ya da pozitif bir sayı olmalıdır',
        '>= 0',
        String(payable),
      ),
    );
  }

  return errors;
}

/** Miktar, fiyat ve iskonto: satır başına en çok bir hata. */
function validateLineAmounts(line: ExpenseReceiptLineInput, at: string): ValidationError[] {
  const { creditedQuantity } = line;
  if (!Number.isFinite(creditedQuantity) || creditedQuantity <= 0) {
    return [
      reject('INVALID_VALUE', `${at}.creditedQuantity`, 'Miktar sıfırdan büyük bir sayı olmalıdır', '> 0', String(creditedQuantity)),
    ];
  }
  const priceAmount = line.price?.priceAmount;
  if (!Number.isFinite(priceAmount) || priceAmount < 0) {
    return [
      reject('INVALID_VALUE', `${at}.price.priceAmount`, 'Birim fiyat sıfır ya da pozitif bir sayı olmalıdır', '>= 0', String(priceAmount)),
    ];
  }
  const badAllowance = (line.allowanceCharges ?? []).findIndex(({ amount }) => !Number.isFinite(amount) || amount < 0);
  if (badAllowance >= 0 || !Number.isFinite(line.lineExtensionAmount) || line.lineExtensionAmount < 0) {
    return [
      reject(
        'INVALID_VALUE',
        `${at}.allowanceCharges[${Math.max(badAllowance, 0)}].amount`,
        'İskonto negatif olamaz ve satır tutarını aşamaz; iskonto oranını 0 ile 100 arasında verin',
        '0-100',
      ),
    ];
  }
  return [];
}

/** Vergi toplamı doludur ve alt toplamların toplamına eşittir. */
function validateTaxSum(taxTotal: ExpenseReceiptTaxTotalInput | undefined, path: string): ValidationError[] {
  if (!taxTotal) return [missingField(path, 'Vergi toplamı (cac:TaxTotal) zorunludur')];

  const subtotals = taxTotal.taxSubtotals ?? [];
  if (subtotals.length === 0) {
    return [missingField(`${path}.taxSubtotals`, 'En az bir vergi alt toplamı (cac:TaxSubtotal) zorunludur')];
  }
  // Sayı olmayan tutarı `validateTaxSubtotals` bildirir.
  if (subtotals.some(s => !Number.isFinite(s.taxAmount))) return [];

  const sum = subtotals.reduce((total, s) => total + s.taxAmount, 0);
  // Koşul düz yazılır: `NaN` ve eksik toplam da ret edilsin.
  if (Math.abs(taxTotal.taxAmount - sum) <= TAX_SUM_TOLERANCE) return [];
  return [
    reject(
      'INVALID_VALUE',
      `${path}.taxAmount`,
      'Vergi toplamı alt toplamların toplamına eşit olmalıdır; tutarı düzeltin',
      sum.toFixed(2),
      String(taxTotal.taxAmount),
    ),
  ];
}

/** Alt toplam başına en çok bir hata: kod, yasak stopaj, oran, tutar. */
function validateTaxSubtotals(
  taxTotal: ExpenseReceiptTaxTotalInput | undefined,
  path: string,
  isReturn: boolean,
): ValidationError[] {
  return (taxTotal?.taxSubtotals ?? []).flatMap((subtotal, i): ValidationError[] => {
    const at = `${path}.taxSubtotals[${i}]`;
    const { taxTypeCode, percent, taxAmount } = subtotal;

    if (!EXPENSE_RECEIPT_TAX_TYPE_CODES.includes(taxTypeCode)) {
      return [
        reject(
          'INVALID_VALUE',
          `${at}.taxTypeCode`,
          'Pusulada yalnız KDV (0015) ve gelir vergisi stopajı (0003) kullanılabilir',
          EXPENSE_RECEIPT_TAX_TYPE_CODES.join('|'),
          String(taxTypeCode),
        ),
      ];
    }
    if (isReturn && taxTypeCode === INCOME_TAX_WITHHOLDING_CODE) {
      return [
        reject(
          'EXPENSE_RECEIPT_FIELD_NOT_ALLOWED',
          `${at}.taxTypeCode`,
          'IADE pusulasında gelir vergisi stopajı olamaz; stopaj oranını kaldırın',
        ),
      ];
    }
    if (percent !== undefined && !(percent >= 0 && percent <= 100)) {
      return [
        reject('INVALID_VALUE', `${at}.percent`, 'Vergi oranı 0 ile 100 arasında olmalıdır; oranı düzeltin', '0-100', String(percent)),
      ];
    }
    if (!Number.isFinite(taxAmount) || taxAmount < 0) {
      return [
        reject(
          'INVALID_VALUE',
          `${at}.taxAmount`,
          'Vergi tutarı sıfır ya da pozitif sayı olmalıdır; miktarı, fiyatı ve oranı denetleyin',
          '>= 0',
          String(taxAmount),
        ),
      ];
    }
    return [];
  });
}

function reject(
  code: string,
  path: string,
  message: string,
  expected?: string,
  actual?: string,
): ValidationError {
  return { code, message, path, expected, actual };
}
