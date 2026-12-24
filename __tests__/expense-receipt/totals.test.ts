/**
 * e-Gider Pusulası hesap zinciri ve basit → ham eşleme.
 *
 * Ödenecek = satır toplamı (iskonto sonrası) + KDV − stopaj. e-MM'den farkı KDV'nin
 * eklenmesidir; `TaxInclusiveAmount` yine `PayableAmount`a eşittir.
 */

import { describe, it, expect } from 'vitest';
import {
  calculateExpenseReceipt,
  mapSimpleToExpenseReceiptInput,
} from '../../src/documents/expense-receipt/mapper';
import { expenseReceiptTotals } from '../../src/documents/expense-receipt/totals';
import type { ExpenseReceiptInput } from '../../src/documents/expense-receipt/input';
import type {
  SimpleExpenseReceiptInput,
  SimpleExpenseReceiptLineInput,
  SimpleExpenseReceiptPersonInput,
} from '../../src/documents/expense-receipt/simple-input';
import { ExpenseReceiptProfileId, ExpenseReceiptTypeCode } from '../../src/types/enums';
import { calculateDocument } from '../../src/calculator/document-calculator';
import { formatDecimal } from '../../src/utils/formatters';

// Bütün kimlik ve adlar uydurmadır.
const ISSUER = {
  taxNumber: '1234567890',
  name: 'Örnek Ticaret A.Ş.',
  taxOffice: 'Örnek',
  address: 'Örnek Cad. No:1',
  district: 'Çankaya',
  city: 'Ankara',
};

const PERSON: SimpleExpenseReceiptPersonInput = {
  taxNumber: '11111111110',
  name: 'Ayşe Nur Örnek',
  district: 'Kadıköy',
  city: 'İstanbul',
};

function receipt(
  type: SimpleExpenseReceiptInput['type'],
  lines: Array<Partial<SimpleExpenseReceiptLineInput>>,
  extra: Partial<SimpleExpenseReceiptInput> = {},
): SimpleExpenseReceiptInput {
  return {
    type,
    documentNumber: 'EGP2026000000001',
    uuid: '00000000-0000-4000-8000-000000000001',
    datetime: '2026-12-20T10:30:00',
    issuer: ISSUER,
    counterparty: PERSON,
    lines: lines.map(line => ({ name: 'Ürün', quantity: 1, price: 0, ...line })),
    ...extra,
  };
}

/** Kuruşa yuvarlar. */
const cents = (value: number): number => Math.round(value * 100) / 100;

/** Belge alt toplamları — kuruşa yuvarlanmış, karşılaştırılabilir hâlde. */
function documentSubtotals(input: ExpenseReceiptInput) {
  return input.taxTotal.taxSubtotals.map(s => ({
    code: s.taxTypeCode,
    percent: s.percent,
    taxable: cents(s.taxableAmount),
    amount: cents(s.taxAmount),
  }));
}

describe('e-Gider Pusulası hesap zinciri', () => {
  it('SATIS: oran verilmezse KDV 0015 %0 satırı', () => {
    const input = mapSimpleToExpenseReceiptInput(receipt('SATIS', [{ price: 8500 }]));

    expect(documentSubtotals(input)).toEqual([
      { code: '0015', percent: 0, taxable: 8500, amount: 0 },
    ]);
    expect(cents(input.taxTotal.taxAmount)).toBe(0);
    expect(cents(input.legalMonetaryTotal.payableAmount)).toBe(8500);
  });

  it('SATIS: stopaj ödenecekten düşer', () => {
    const simple = receipt('SATIS', [{ price: 1000, incomeTaxWithholdingPercent: 10 }]);
    const { totals } = calculateExpenseReceipt(simple);

    expect(cents(totals.withholdingTotalAmount)).toBe(100);
    expect(cents(totals.vatTotalAmount)).toBe(0);
    expect(cents(totals.taxTotalAmount)).toBe(100);
    expect(cents(totals.payableAmount)).toBe(900);
    expect(documentSubtotals(mapSimpleToExpenseReceiptInput(simple))).toEqual([
      { code: '0015', percent: 0, taxable: 1000, amount: 0 },
      { code: '0003', percent: 10, taxable: 1000, amount: 100 },
    ]);
  });

  it('IADE: KDV ödeneceğe eklenir', () => {
    const { lines, totals } = calculateExpenseReceipt(
      receipt('IADE', [{ quantity: 2, price: 750, vatPercent: 20 }]),
    );

    expect(cents(lines[0].lineExtensionAmount)).toBe(1500);
    expect(cents(totals.taxExclusiveAmount)).toBe(1500);
    expect(cents(totals.vatTotalAmount)).toBe(300);
    expect(cents(totals.taxInclusiveAmount)).toBe(1800);
    expect(cents(totals.payableAmount)).toBe(1800);
  });

  it('iskonto matrahı düşürür', () => {
    const { lines, totals } = calculateExpenseReceipt(
      receipt('IADE', [{ price: 1000, allowancePercent: 10, vatPercent: 20 }]),
    );

    expect(cents(lines[0].lineExtensionAmount)).toBe(900);
    expect(cents(totals.allowanceTotalAmount)).toBe(100);
    expect(cents(totals.vatTotalAmount)).toBe(180);
    expect(cents(totals.payableAmount)).toBe(1080);
  });

  it('aynı kod farklı oran ayrı alt toplam', () => {
    const input = mapSimpleToExpenseReceiptInput(
      receipt('IADE', [
        { price: 100, vatPercent: 10 },
        { price: 200, vatPercent: 20 },
        { price: 300, vatPercent: 20 },
      ]),
    );

    // Aynı oranlı iki satır tek alt toplamda birleşir.
    expect(documentSubtotals(input)).toEqual([
      { code: '0015', percent: 10, taxable: 100, amount: 10 },
      { code: '0015', percent: 20, taxable: 500, amount: 100 },
    ]);
  });

  it('kuruşlu üç satır tutarlı', () => {
    const line = { price: 33.33, vatPercent: 20 };
    const input = mapSimpleToExpenseReceiptInput(receipt('IADE', [line, line, line]));
    const { lineExtensionAmount, payableAmount } = input.legalMonetaryTotal;
    const subtotalSum = input.taxTotal.taxSubtotals.reduce((sum, s) => sum + s.taxAmount, 0);

    expect(cents(lineExtensionAmount)).toBe(99.99);
    expect(cents(input.taxTotal.taxAmount)).toBe(20);
    expect(cents(input.taxTotal.taxAmount)).toBe(cents(subtotalSum));
    expect(Math.abs(payableAmount - lineExtensionAmount - input.taxTotal.taxAmount)).toBeLessThan(0.005);
  });

  it('aynı satırda oranlı KDV ve stopaj hesaplanır, hata vermez', () => {
    const { totals } = calculateExpenseReceipt(
      receipt('SATIS', [{ price: 1000, vatPercent: 20, incomeTaxWithholdingPercent: 10 }]),
    );

    // Reddi doğrulama verir; hesap yalnız aritmetiktir.
    expect(cents(totals.vatTotalAmount)).toBe(200);
    expect(cents(totals.withholdingTotalAmount)).toBe(100);
    expect(cents(totals.taxTotalAmount)).toBe(300);
    expect(cents(totals.payableAmount)).toBe(1100);
  });

  it('zincir: TaxInclusive ile Payable aynı sayıdır, TaxTotal iki verginin toplamıdır', () => {
    expect(
      expenseReceiptTotals({
        grossAmount: 1000,
        vatTotal: 200,
        withholdingTotal: 50,
        allowanceTotal: 25,
        payableAmount: 1150,
      }),
    ).toEqual({
      lineExtensionAmount: 1000,
      taxExclusiveAmount: 1000,
      taxInclusiveAmount: 1150,
      allowanceTotalAmount: 25,
      payableAmount: 1150,
      taxTotalAmount: 250,
      vatTotalAmount: 200,
      withholdingTotalAmount: 50,
    });
  });

  it('0003 yalnız oran 0`dan büyükse yazılır; açık 0 "stopaj yok" demektir', () => {
    const { lines } = calculateExpenseReceipt(
      receipt('SATIS', [
        { price: 100, incomeTaxWithholdingPercent: 0 },
        { price: 100 },
        { price: 100, incomeTaxWithholdingPercent: 0.5 },
      ]),
    );

    expect(lines.map(line => line.taxes.map(t => t.code))).toEqual([['0015'], ['0015'], ['0015', '0003']]);
  });

  // İade edilen faturanın tamamı pusulada aynı ödeneceği vermelidir.
  it.each([
    [
      'kuruşlu',
      [
        { quantity: 3, price: 33.33, vatPercent: 1 },
        { quantity: 7, price: 14.29, vatPercent: 10, allowancePercent: 5 },
        { quantity: 1, price: 0.05, vatPercent: 20 },
      ],
    ],
    [
      'iskontolu',
      [
        { quantity: 1, price: 999.99, vatPercent: 20, allowancePercent: 33 },
        { quantity: 2, price: 49.95, vatPercent: 10, allowancePercent: 12.5 },
        { quantity: 11, price: 8.17, vatPercent: 1, allowancePercent: 7 },
      ],
    ],
    [
      'yarım kuruş sınırında',
      [
        { quantity: 1.5, price: 0.67, vatPercent: 20 },
        { quantity: 0.333, price: 125.75, vatPercent: 10 },
        { quantity: 5, price: 2.01, vatPercent: 1, allowancePercent: 50 },
        { quantity: 1, price: 10.125, vatPercent: 20, allowancePercent: 15 },
      ],
    ],
    [
      'toplama sırası kuruşu değiştirir',
      [
        { quantity: 1, price: 766.35, vatPercent: 10 },
        { quantity: 3, price: 354, vatPercent: 20 },
      ],
    ],
  ])('aynı satırlarla fatura ve pusula aynı ödeneceği verir: %s', (_name, lines) => {
    const expenseReceipt = calculateExpenseReceipt(receipt('IADE', lines));
    const invoice = calculateDocument({
      sender: ISSUER,
      customer: { taxNumber: '11111111110', name: 'Ayşe Nur Örnek', address: 'Örnek', district: 'Kadıköy', city: 'İstanbul' },
      lines: lines.map(({ vatPercent, ...line }) => ({ name: 'Ürün', kdvPercent: vatPercent, ...line })),
    });

    // XML'in yazdığı biçimle karşılaştırılır.
    expect(expenseReceipt.lines.map(l => formatDecimal(l.lineExtensionAmount))).toEqual(
      invoice.calculatedLines.map(l => formatDecimal(l.lineExtensionAmount)),
    );
    expect(formatDecimal(expenseReceipt.totals.vatTotalAmount)).toBe(formatDecimal(invoice.taxes.taxTotal));
    expect(formatDecimal(expenseReceipt.totals.payableAmount)).toBe(formatDecimal(invoice.monetary.payableAmount));
    expect(expenseReceipt.totals.payableAmount).toBeGreaterThan(0);
  });

  it('20.000 karışık KDV`li belgede fatura ile pusulanın yazdırılan ödeneceği aynıdır', () => {
    // Tohumu sabit üreteç: koşudan koşuya aynı belgeler.
    let seed = 20261223;
    const next = (max: number) => (seed = (seed * 48271) % 2147483647) % max;
    const differing: string[] = [];

    for (let i = 0; i < 20_000; i++) {
      const lines = Array.from({ length: 2 + next(4) }, () => ({
        quantity: 1 + next(5),
        price: (1 + next(200_000)) / 100,
        vatPercent: [0, 1, 10, 20][next(4)],
        allowancePercent: [0, 0, 10, 12.5][next(4)],
      }));
      const receiptPayable = calculateExpenseReceipt(receipt('IADE', lines)).totals.payableAmount;
      const invoicePayable = calculateDocument({
        sender: ISSUER,
        customer: { taxNumber: '11111111110', name: 'Ayşe Nur Örnek', address: 'Örnek', district: 'Kadıköy', city: 'İstanbul' },
        lines: lines.map(({ vatPercent, ...line }) => ({ name: 'Ürün', kdvPercent: vatPercent, ...line })),
      }).monetary.payableAmount;
      if (formatDecimal(receiptPayable) !== formatDecimal(invoicePayable)) differing.push(JSON.stringify(lines));
    }
    expect(differing).toEqual([]);
  });
});

describe('e-Gider Pusulası basit → ham eşleme', () => {
  it('sabit profil, tip, damga ve satır alanları', () => {
    const input = mapSimpleToExpenseReceiptInput(
      receipt('IADE', [
        { name: 'Ayakkabı', quantity: 2, price: 750, vatPercent: 20, allowancePercent: 10, description: 'Siyah', note: 'Kutusuz' },
      ]),
    );

    expect(input.profileId).toBe(ExpenseReceiptProfileId.GIDERPUSULASI);
    expect(input.receiptTypeCode).toBe(ExpenseReceiptTypeCode.IADE);
    expect(input.issueDate).toBe('2026-12-20');
    expect(input.issueTime).toBe('10:30:00');
    expect(input.currencyCode).toBe('TRY');
    expect(input.issuer).toMatchObject({ vknTckn: '1234567890', taxIdType: 'VKN', name: 'Örnek Ticaret A.Ş.' });
    expect(input.lines).toHaveLength(1);
    expect(input.lines[0]).toMatchObject({
      id: '1',
      creditedQuantity: 2,
      unitCode: 'C62',
      lineExtensionAmount: 1350,
      item: { name: 'Ayakkabı', description: 'Siyah' },
      price: { priceAmount: 750 },
      notes: ['Kutusuz'],
      allowanceCharges: [
        { chargeIndicator: false, multiplierFactorNumeric: 0.1, amount: 150, baseAmount: 1500 },
      ],
    });
    expect(mapSimpleToExpenseReceiptInput(receipt('SATIS', [{}])).receiptTypeCode).toBe(
      ExpenseReceiptTypeCode.SATIS,
    );
  });

  it('returnReference → billingReferences[0], schemeId = kind', () => {
    const input = mapSimpleToExpenseReceiptInput(
      receipt('IADE', [{ price: 100 }], {
        returnReference: { kind: 'SATIS_FISI', number: '0042', date: '2026-12-01' },
      }),
    );

    expect(input.billingReferences).toEqual([
      { invoiceDocumentReference: { id: '0042', issueDate: '2026-12-01', schemeId: 'SATIS_FISI' } },
    ]);
  });

  it('belgesiz iadede ham bağın kimliği boş dizgidir', () => {
    const input = mapSimpleToExpenseReceiptInput(
      receipt('IADE', [{ price: 100 }], { returnReference: { kind: 'BELGESIZ', date: '2026-12-01' } }),
    );

    expect(input.billingReferences).toEqual([
      { invoiceDocumentReference: { id: '', issueDate: '2026-12-01', schemeId: 'BELGESIZ' } },
    ]);
  });

  it('TCKN`li kişi: ad son boşluktan bölünür, adres ve iletişim taşınır', () => {
    const input = mapSimpleToExpenseReceiptInput(
      receipt('SATIS', [{ price: 100 }], {
        counterparty: { ...PERSON, address: 'Örnek Sok. No:2', zipCode: '34000', phone: '05000000000', email: 'ayse@example.com' },
      }),
    );

    expect(input.counterparty).toMatchObject({
      identityScheme: 'TCKN',
      identityNumber: '11111111110',
      firstName: 'Ayşe Nur',
      familyName: 'Örnek',
      streetName: 'Örnek Sok. No:2',
      citySubdivisionName: 'Kadıköy',
      cityName: 'İstanbul',
      postalZone: '34000',
      telephone: '05000000000',
      email: 'ayse@example.com',
    });
  });

  it('passportNumber doluysa kimlik PASAPORTNO olur', () => {
    const { taxNumber: _taxNumber, ...withoutTaxNumber } = PERSON;
    const input = mapSimpleToExpenseReceiptInput(
      receipt('IADE', [{ price: 100 }], {
        counterparty: { ...withoutTaxNumber, passportNumber: 'X0000001' },
      }),
    );

    expect(input.counterparty).toMatchObject({
      identityScheme: 'PASAPORTNO',
      identityNumber: 'X0000001',
      firstName: 'Ayşe Nur',
      familyName: 'Örnek',
    });
  });

  it('ülke varsayılanı yalnız TCKN`li kişide Türkiye; pasaportluda boş kalır', () => {
    const countryOf = (person: Partial<SimpleExpenseReceiptPersonInput>) =>
      mapSimpleToExpenseReceiptInput(
        receipt('IADE', [{ price: 100 }], { counterparty: { ...PERSON, ...person } }),
      ).counterparty.country;

    expect(countryOf({})).toBe('Türkiye');
    // Form boş bıraktığı alanı boş metin olarak gönderir.
    expect(countryOf({ country: '' })).toBe('Türkiye');
    expect(countryOf({ country: ' ' })).toBe('Türkiye');
    expect(countryOf({ country: 'KKTC' })).toBe('KKTC');
    expect(countryOf({ passportNumber: 'X0000001' })).toBeUndefined();
    expect(countryOf({ passportNumber: 'X0000001', country: 'Almanya' })).toBe('Almanya');
  });

  it('pasaportla birlikte verilen TCKN otherIdentityNumber`a yazılır, tek kimlikte alan yoktur', () => {
    const personOf = (person: Partial<SimpleExpenseReceiptPersonInput>) =>
      mapSimpleToExpenseReceiptInput(
        receipt('IADE', [{ price: 100 }], { counterparty: { ...PERSON, ...person } }),
      ).counterparty;

    expect(personOf({ passportNumber: 'X0000001' })).toMatchObject({
      identityScheme: 'PASAPORTNO',
      identityNumber: 'X0000001',
      otherIdentityNumber: '11111111110',
    });
    expect(personOf({})).not.toHaveProperty('otherIdentityNumber');
    expect(personOf({ passportNumber: 'X0000001', taxNumber: '' })).not.toHaveProperty('otherIdentityNumber');
  });

  it('deliveryDate verilmezse düzenleme tarihi, verilirse kendisi', () => {
    const line = [{ price: 100 }];
    expect(mapSimpleToExpenseReceiptInput(receipt('SATIS', line)).actualDeliveryDate).toBe('2026-12-20');
    expect(
      mapSimpleToExpenseReceiptInput(receipt('SATIS', line, { deliveryDate: '2026-12-18' })).actualDeliveryDate,
    ).toBe('2026-12-18');
  });

  it('onay, getiren ve kargo olduğu gibi taşınır', () => {
    const approval = {
      method: 'IADEKODU',
      code: '00123',
      phone: '05000000001',
      provider: { name: 'Örnek Sağlayıcı', taxId: '1234567890' },
    } as const;
    const cargo = {
      taxId: '1234567890',
      name: 'Örnek Kargo',
      licenseNumber: 'K-0001',
      city: 'Ankara',
      district: 'Çankaya',
    };
    const input = mapSimpleToExpenseReceiptInput(
      receipt('IADE', [{ price: 100 }], {
        approval,
        cargo,
        returnedBy: { taxNumber: '11111111110', name: 'Ali Deneme', district: 'Bornova', city: 'İzmir' },
      }),
    );

    // Baştaki sıfırlar durur: kod metindir.
    expect(input.approval).toEqual(approval);
    expect(input.cargo).toEqual(cargo);
    expect(input.returnedBy).toMatchObject({
      identityScheme: 'TCKN',
      firstName: 'Ali',
      familyName: 'Deneme',
      citySubdivisionName: 'Bornova',
      cityName: 'İzmir',
    });
  });

  it('kur, not ve gönderim şekli yalnız verilince yazılır', () => {
    const full = mapSimpleToExpenseReceiptInput(
      receipt('IADE', [{ price: 100 }], {
        currencyCode: 'USD',
        exchangeRate: 40.5,
        notes: ['Not'],
        sendMethod: 'ELEKTRONIK',
      }),
    );
    expect(full.exchangeRate).toEqual({
      sourceCurrencyCode: 'USD',
      targetCurrencyCode: 'TRY',
      calculationRate: 40.5,
    });
    expect(full.notes).toEqual(['Not']);
    expect(full.additionalDocuments).toEqual([
      { id: 'ELEKTRONIK', issueDate: '2026-12-20', documentTypeCode: 'EXT_SEND_METHOD' },
    ]);
  });

  it('verilmeyen veri uydurulmaz', () => {
    // Yarım taslak: oturum nesneyi alan alan kurar, tip dışı eksikler olabilir.
    const draft = receipt('IADE', [{ price: 100 }], {
      counterparty: { taxNumber: '11111111110' } as SimpleExpenseReceiptPersonInput,
    });
    const input = mapSimpleToExpenseReceiptInput(draft);

    expect(input.counterparty.cityName).toBeUndefined();
    expect(input.counterparty.citySubdivisionName).toBeUndefined();
    expect(input.counterparty.telephone).toBeUndefined();
    expect(input.counterparty.firstName).toBe('');
    for (const field of ['approval', 'cargo', 'returnedBy', 'billingReferences', 'notes', 'exchangeRate', 'additionalDocuments']) {
      expect(input).not.toHaveProperty(field);
    }
  });
});
