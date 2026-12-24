/**
 * e-Gider Pusulası senaryoları — sekiz dal, hepsi determinist.
 *
 *   a — SATIS, SMS onaylı, KDV %0
 *   b — SATIS, stopajlı, kod onayın kendi telefonuna gitmiş
 *   c — IADE, e-Arşiv faturaya bağlı, karışık KDV oranı
 *   d — IADE, iade kodu ve kargo firması
 *   e — IADE, malı müşteri yerine başkası getirmiş (onay onda)
 *   f — IADE, pasaportlu yabancı
 *   g — IADE, dövizli ve iskontolu
 *   h — IADE, satışın belgesi yok
 *
 * Kimlik, ad, adres ve tutarların tamamı uydurmadır.
 */

import type {
  SimpleExpenseReceiptInput,
  SimpleExpenseReceiptPersonInput,
} from '../../src/documents/expense-receipt/simple-input';

export interface ExpenseReceiptScenario {
  /** Golden dosya adı (`__golden__/<slug>.xml`). */
  slug: string;
  description: string;
  input: SimpleExpenseReceiptInput;
}

/** Belgeyi düzenleyen (`cac:AccountingSupplierParty`). */
const ISSUER: SimpleExpenseReceiptInput['issuer'] = {
  taxNumber: '1234567890',
  name: 'Örnek Ticaret A.Ş.',
  address: 'Örnek Cad. No:1',
  district: 'Çankaya',
  city: 'Ankara',
  zipCode: '06000',
  taxOffice: 'Örnek',
  phone: '+90 312 000 00 00',
  email: 'ornek@ornek.test',
};

/** Malı satan ya da iade eden kişi (`cac:AccountingCustomerParty`). */
const PERSON: SimpleExpenseReceiptPersonInput = {
  taxNumber: '11111111110',
  name: 'Ayşe Nur Örnek',
  address: 'Deneme Sok. No:2',
  district: 'Kadıköy',
  city: 'İstanbul',
  phone: '5000000001',
};

const PROVIDER = { name: 'Örnek Onay & Mesaj', taxId: '1111111111' };

const base = (
  overrides: Partial<SimpleExpenseReceiptInput> & Pick<SimpleExpenseReceiptInput, 'type' | 'lines'>,
): SimpleExpenseReceiptInput => ({
  documentNumber: 'EGP2026000000001',
  uuid: '11111111-2222-4333-8444-555555555555',
  // Golden değişmesin diye tarih ve ETTN sabittir.
  datetime: '2026-12-20T10:30:00',
  issuer: ISSUER,
  counterparty: PERSON,
  approval: { method: 'SMS', code: '482913', provider: PROVIDER },
  sendMethod: 'ELEKTRONIK',
  ...overrides,
});

export const EXPENSE_RECEIPT_SCENARIOS: readonly ExpenseReceiptScenario[] = [
  {
    slug: 'a-satis-sms',
    description: 'KDV mükellefi olmayan kişiden alım, SMS onaylı, KDV %0',
    input: base({
      type: 'SATIS',
      notes: ['İkinci el telefon alımı'],
      lines: [{ name: 'İkinci el telefon', quantity: 1, price: 8500 }],
    }),
  },
  {
    slug: 'b-satis-stopajli',
    description: 'Farklı stopaj oranlı iki kalem; onayın telefonu kişinin telefonundan farklı',
    input: base({
      type: 'SATIS',
      approval: { method: 'SMS', code: '730184', phone: '5000000009', provider: PROVIDER },
      lines: [
        { name: 'El işi halı', quantity: 2, price: 1250.5, incomeTaxWithholdingPercent: 5 },
        { name: 'Temizlik hizmeti', quantity: 1, price: 1000, incomeTaxWithholdingPercent: 10, note: 'Tek seferlik' },
      ],
    }),
  },
  {
    slug: 'c-iade-sms',
    description: 'e-Arşiv faturaya bağlı iade, KDV %20 ve %10; kod sıfırla başlıyor',
    input: base({
      type: 'IADE',
      returnReference: { kind: 'EARSIV_FATURA', number: 'ABC2026000000042', date: '2026-12-01' },
      approval: { method: 'SMS', code: '004512', provider: PROVIDER },
      lines: [
        { name: 'Ayakkabı', quantity: 2, price: 750, vatPercent: 20, description: 'Siyah, 42' },
        { name: 'Tişört', quantity: 3, price: 199.99, vatPercent: 10 },
      ],
    }),
  },
  {
    slug: 'd-iade-iadekodu-kargo',
    description: 'İade kodu ile onaylı, kargo firması malı taşımış',
    input: base({
      type: 'IADE',
      deliveryDate: '2026-12-18',
      returnReference: { kind: 'EARSIV_FATURA', number: 'ABC2026000000043', date: '2026-12-02' },
      cargo: {
        taxId: '0123456789',
        name: 'Örnek Kargo A.Ş.',
        licenseNumber: 'M2.00.0001',
        city: 'İzmir',
        district: 'Bornova',
      },
      approval: { method: 'IADEKODU', code: '12E456', provider: PROVIDER },
      lines: [{ name: 'Kulaklık', quantity: 1, price: 1249.9, vatPercent: 20 }],
    }),
  },
  {
    slug: 'e-iade-getiren-baskasi',
    description: 'Satış fişine bağlı iade; malı getiren başka biri, onay onda',
    input: base({
      type: 'IADE',
      returnReference: { kind: 'SATIS_FISI', number: '0042', date: '2026-12-05' },
      returnedBy: {
        taxNumber: '12345678901',
        name: 'Ali Deneme',
        address: 'Örnek Mah. No:3',
        district: 'Üsküdar',
        city: 'İstanbul',
        phone: '5000000002',
      },
      approval: { method: 'SMS', code: '915027', provider: PROVIDER },
      lines: [{ name: 'Kitap', quantity: 1, price: 240, vatPercent: 0 }],
    }),
  },
  {
    slug: 'f-iade-pasaportlu',
    description: 'İade eden pasaportlu yabancı; ad soyad belgede kalır',
    input: base({
      type: 'IADE',
      returnReference: { kind: 'EARSIV_FATURA', number: 'ABC2026000000044', date: '2026-12-03' },
      counterparty: {
        passportNumber: 'X0000001',
        name: 'Jane Mary Sample',
        address: 'Sample Street 4',
        district: 'Mitte',
        city: 'Berlin',
        country: 'Almanya',
        phone: '5000000003',
      },
      lines: [{ name: 'Çanta', quantity: 1, price: 2000, vatPercent: 20 }],
    }),
  },
  {
    slug: 'g-iade-dovizli-iskontolu',
    description: 'USD belge, kur ve satır iskontosu',
    input: base({
      type: 'IADE',
      currencyCode: 'USD',
      exchangeRate: 34.123456,
      returnReference: { kind: 'EARSIV_FATURA', number: 'ABC2026000000045', date: '2026-12-04' },
      lines: [
        { name: 'Yazılım kutusu', quantity: 3, price: 33.33, vatPercent: 20, allowancePercent: 10 },
        { name: 'Kablo', quantity: 1, price: 12.35, vatPercent: 20 },
      ],
    }),
  },
  {
    slug: 'h-iade-belgesiz',
    description: 'Satışın belgesi yok; bağda yalnız satış tarihi var',
    input: base({
      type: 'IADE',
      returnReference: { kind: 'BELGESIZ', date: '2026-12-06' },
      counterparty: { ...PERSON, taxNumber: '10000000146' },
      lines: [{ name: 'Oyuncak', quantity: 1, price: 500, vatPercent: 20 }],
    }),
  },
];
