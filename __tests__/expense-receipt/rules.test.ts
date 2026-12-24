/**
 * e-Gider Pusulası doğrulama kuralları.
 *
 * Her kural için bir ret ve sınırında bir kabul vakası vardır. Beklenen hata
 * listesi tam verilir: aynı kusur ikinci bir kodla da bildirilirse test düşer.
 */

import { describe, it, expect } from 'vitest';
import { ExpenseReceiptBuilder } from '../../src/documents/expense-receipt/builder';
import { SimpleExpenseReceiptBuilder } from '../../src/documents/expense-receipt/simple-builder';
import { mapSimpleToExpenseReceiptInput } from '../../src/documents/expense-receipt/mapper';
import { validateExpenseReceipt } from '../../src/documents/expense-receipt/rules';
import type { ExpenseReceiptValidationStage } from '../../src/documents/expense-receipt/bindings';
import type { ExpenseReceiptInput } from '../../src/documents/expense-receipt/input';
import type {
  SimpleExpenseReceiptInput,
  SimpleExpenseReceiptLineInput,
} from '../../src/documents/expense-receipt/simple-input';
import { UblBuildError } from '../../src/errors/ubl-build-error';
import { EXPENSE_RECEIPT_SCENARIOS } from './scenarios';

type Part = 'counterparty' | 'returnedBy' | 'returnReference' | 'cargo' | 'approval';

function scenario(slug: string, overrides: Partial<SimpleExpenseReceiptInput> = {}): SimpleExpenseReceiptInput {
  const found = EXPENSE_RECEIPT_SCENARIOS.find(s => s.slug === slug);
  if (!found) throw new Error(`Senaryo yok: ${slug}`);
  return { ...structuredClone(found.input), ...overrides };
}

const sale = (overrides?: Partial<SimpleExpenseReceiptInput>) => scenario('a-satis-sms', overrides);
const refund = (overrides?: Partial<SimpleExpenseReceiptInput>) => scenario('c-iade-sms', overrides);
const cargoRefund = () => scenario('d-iade-iadekodu-kargo');
const broughtRefund = () => scenario('e-iade-getiren-baskasi');
const passportRefund = () => scenario('f-iade-pasaportlu');
const undocumentedRefund = (overrides?: Partial<SimpleExpenseReceiptInput>) => scenario('h-iade-belgesiz', overrides);

/** Alt nesnenin yalnız verilen alanlarını değiştirir. */
function patch(input: SimpleExpenseReceiptInput, part: Part, fields: object): SimpleExpenseReceiptInput {
  return { ...input, [part]: { ...(input[part] as object | undefined), ...fields } };
}

/** Tek kalemli belge; vergi oranları kalemde verilir. */
const withLine = (input: SimpleExpenseReceiptInput, line: Partial<SimpleExpenseReceiptLineInput>) => ({
  ...input,
  lines: [{ name: 'Kalem', quantity: 1, price: 1000, ...line }],
});

const raw = mapSimpleToExpenseReceiptInput;

/** Hatalar `KOD yol` biçiminde. */
const problems = (input: ExpenseReceiptInput, stage?: ExpenseReceiptValidationStage) =>
  validateExpenseReceipt(input, stage && { stage }).map(e => `${e.code} ${e.path}`);

/** Ad, ret vakası, beklenen hatalar, sınırdaki kabul vakası. */
type RuleCase = [string, SimpleExpenseReceiptInput, string[], SimpleExpenseReceiptInput];

function checkCases(cases: RuleCase[]): void {
  it.each(cases)('%s', (_name, rejected, errors, accepted) => {
    expect(problems(raw(rejected))).toEqual(errors);
    expect(problems(raw(accepted))).toEqual([]);
  });
}

describe('e-Gider Pusulası — kişi', () => {
  const identity = 'EXPENSE_RECEIPT_IDENTITY_INVALID counterparty.identityNumber';
  const person = (fields: object) => patch(sale(), 'counterparty', fields);
  const passport = (fields: object) => patch(passportRefund(), 'counterparty', fields);

  checkCases([
    ['TCKN 10 hane', person({ taxNumber: '1234567890' }), [identity], person({ taxNumber: '12345678901' })],
    ['TCKN 12 hane', person({ taxNumber: '123456789012' }), [identity], sale()],
    ['TCKN harf içeriyor', person({ taxNumber: '1234567890A' }), [identity], sale()],
    ['kimlik hiç yok: yalnız özel kod', person({ taxNumber: undefined }), [identity], sale()],
    ['pasaport 4 karakter', passport({ passportNumber: 'X123' }), [identity], passport({ passportNumber: 'X1234' })],
    [
      'pasaport 21 karakter',
      passport({ passportNumber: 'X'.repeat(21) }),
      [identity],
      passport({ passportNumber: 'X'.repeat(20) }),
    ],
    ['pasaport tireli', passport({ passportNumber: 'X-000001' }), [identity], passport({ passportNumber: 'x000001' })],
    [
      'dolgu TCKN SATIS`ta ret, IADE`de kabul',
      person({ taxNumber: '11111111111' }),
      ['EXPENSE_RECEIPT_IDENTITY_PLACEHOLDER counterparty.identityNumber'],
      patch(refund(), 'counterparty', { taxNumber: '11111111111' }),
    ],
    ['ad soyad boş: tek hata', person({ name: '' }), ['MISSING_FIELD counterparty.firstName'], person({ name: 'A B' })],
    [
      'tek kelimelik ad TCKN`lide ret, pasaportluda kabul',
      person({ name: 'Ayşe' }),
      ['MISSING_FIELD counterparty.familyName'],
      passport({ name: 'Jane' }),
    ],
    ['il eksik', person({ city: '' }), ['MISSING_FIELD counterparty.cityName'], sale()],
    ['ilçe eksik', person({ district: '' }), ['MISSING_FIELD counterparty.citySubdivisionName'], sale()],
    ['açık adres yok', person({ address: undefined }), ['MISSING_FIELD counterparty.streetName'], sale()],
    [
      'IADE`de de açık adres aranır; boşluk adres sayılmaz',
      patch(refund(), 'counterparty', { address: '  ' }),
      ['MISSING_FIELD counterparty.streetName'],
      refund(),
    ],
    [
      'açık adres müşteride zorunlu, getirende seçimli',
      patch(broughtRefund(), 'counterparty', { address: '' }),
      ['MISSING_FIELD counterparty.streetName'],
      patch(broughtRefund(), 'returnedBy', { address: undefined }),
    ],
    [
      'pasaportluda ülke eksik; TCKN`lide aranmaz',
      passport({ country: undefined }),
      ['MISSING_FIELD counterparty.country'],
      person({ country: undefined }),
    ],
    [
      'TCKN ve pasaport birlikte ret: tek hata; boş TCKN sayılmaz',
      passport({ taxNumber: '11111111110' }),
      [identity],
      passport({ taxNumber: '' }),
    ],
    [
      'getiren kişi aynı kurallarla denetlenir',
      patch(broughtRefund(), 'returnedBy', { taxNumber: '1', city: '' }),
      ['EXPENSE_RECEIPT_IDENTITY_INVALID returnedBy.identityNumber', 'MISSING_FIELD returnedBy.cityName'],
      broughtRefund(),
    ],
  ]);

  it('getiren ile müşteri aynı numarayı taşıyabilir: GİB`in üç IADE örneği böyledir', () => {
    const same = { taxNumber: '12345678901' };
    expect(problems(raw(patch(patch(broughtRefund(), 'counterparty', same), 'returnedBy', same)))).toEqual([]);
  });

  it('ham girdide boş pasaport, boş soyad, bilinmeyen kimlik türü ve eksik kişi ret edilir', () => {
    const input = raw(passportRefund());
    const withPerson = (fields: object) =>
      problems({ ...input, counterparty: { ...input.counterparty, ...fields } });
    expect(withPerson({ identityNumber: '' })).toEqual([identity]);
    expect(withPerson({ familyName: '' })).toEqual(['MISSING_FIELD counterparty.familyName']);
    expect(withPerson({ identityScheme: 'VKN' })).toEqual(['INVALID_VALUE counterparty.identityScheme']);
    expect(problems({ ...input, counterparty: undefined as never })).toContain('MISSING_FIELD counterparty');
  });

  it('kimlik numarası hata nesnesine yazılmaz', () => {
    const errors = validateExpenseReceipt(raw(person({ taxNumber: '9876543210' })));
    expect(JSON.stringify(errors)).not.toContain('9876543210');
  });

  it('iki kimlik birlikteyse build hata verir; buildUnsafe pasaportu yazar, TCKN`yi yazmaz', () => {
    const input = passport({ taxNumber: '11111111110' });
    const builder = new SimpleExpenseReceiptBuilder();
    expect(() => builder.build(input)).toThrow('TCKN ve pasaport numarası birlikte verilemez; birini kaldırın');
    const { xml } = builder.buildUnsafe(input);
    expect(xml).toContain('X0000001');
    expect(xml).not.toContain('11111111110');
  });
});

describe('e-Gider Pusulası — iade bağı', () => {
  const at = 'billingReferences[0].invoiceDocumentReference';
  const reference = (fields: object) => patch(refund(), 'returnReference', fields);

  checkCases([
    [
      'IADE`de bağ yok; SATIS`ta aranmaz',
      refund({ returnReference: undefined }),
      ['EXPENSE_RECEIPT_RETURN_REFERENCE_REQUIRED billingReferences'],
      sale(),
    ],
    ['numara boş', reference({ number: '' }), [`MISSING_FIELD ${at}.id`], refund()],
    [
      'fatura numarası 16 hane ister; satış fişi numarası serbest',
      reference({ number: '7' }),
      [`INVALID_FORMAT ${at}.id`],
      reference({ kind: 'SATIS_FISI', number: '7' }),
    ],
    [
      'fatura numarası 15 hane ret; ön ek rakam olabilir',
      reference({ number: 'ABC202600000042' }),
      [`INVALID_FORMAT ${at}.id`],
      reference({ number: '1B22026000000042' }),
    ],
    ['fatura numarası 17 hane', reference({ number: 'ABC20260000000042' }), [`INVALID_FORMAT ${at}.id`], refund()],
    ['fatura numarası küçük harfli', reference({ number: 'abc2026000000042' }), [`INVALID_FORMAT ${at}.id`], refund()],
    ['fatura numarası harfli sıra', reference({ number: 'ABCD026000000042' }), [`INVALID_FORMAT ${at}.id`], refund()],
    [
      'belge tarihi düzenlemeden sonra olamaz; aynı gün kabul',
      reference({ date: '2026-12-21' }),
      [`INVALID_VALUE ${at}.issueDate`],
      reference({ date: '2026-12-20' }),
    ],
    [
      'satış fişinin tarihi de düzenlemeden sonra olamaz',
      reference({ kind: 'SATIS_FISI', number: '0042', date: '2026-12-21' }),
      [`INVALID_VALUE ${at}.issueDate`],
      reference({ kind: 'SATIS_FISI', number: '0042', date: '2026-12-20' }),
    ],
    ['tarih boş', reference({ date: '' }), [`MISSING_FIELD ${at}.issueDate`], refund()],
    ['tür boş', reference({ kind: '' }), [`MISSING_FIELD ${at}.schemeId`], refund()],
    ['tarih biçimi', reference({ date: '01.12.2026' }), [`INVALID_FORMAT ${at}.issueDate`], reference({ date: '2026-12-01' })],
    ['tür küme dışı', reference({ kind: 'FATURA' }), [`INVALID_VALUE ${at}.schemeId`], reference({ kind: 'SATIS_FISI' })],
    ['faturada numara hiç yok', reference({ number: undefined }), [`MISSING_FIELD ${at}.id`], refund()],
    [
      'satış fişinde numara hiç yok',
      reference({ kind: 'SATIS_FISI', number: undefined }),
      [`MISSING_FIELD ${at}.id`],
      reference({ kind: 'SATIS_FISI', number: '1' }),
    ],
  ]);

  it('birden çok bağ ret, tek bağ kabul; boş dizi bağ sayılmaz', () => {
    const input = raw(refund());
    const [only] = input.billingReferences!;
    expect(problems({ ...input, billingReferences: [only, only] })).toEqual([
      'EXPENSE_RECEIPT_RETURN_REFERENCE_MULTIPLE billingReferences',
    ]);
    expect(problems({ ...input, billingReferences: [only] })).toEqual([]);
    expect(problems({ ...input, billingReferences: [] })).toEqual([
      'EXPENSE_RECEIPT_RETURN_REFERENCE_REQUIRED billingReferences',
    ]);
    expect(problems({ ...raw(sale()), billingReferences: [] })).toEqual([]);
  });

  it('düzenleme tarihi bozuksa ya da yoksa belge tarihi onunla karşılaştırılmaz', () => {
    const input = raw(refund());
    expect(problems({ ...input, issueDate: '1.12.2026' })).toEqual(['INVALID_FORMAT issueDate']);
    expect(problems({ ...input, issueDate: '' })).toEqual(['MISSING_FIELD issueDate']);
  });
});

describe('e-Gider Pusulası — belgesiz iade', () => {
  const at = 'billingReferences[0].invoiceDocumentReference';
  const invalid = 'EXPENSE_RECEIPT_IDENTITY_INVALID counterparty.identityNumber';
  const placeholder = 'EXPENSE_RECEIPT_IDENTITY_PLACEHOLDER counterparty.identityNumber';
  const reference = (fields: object) => patch(undocumentedRefund(), 'returnReference', fields);
  const person = (fields: object) => patch(undocumentedRefund(), 'counterparty', fields);
  const invoiceRefundBy = (taxNumber: string) => patch(refund(), 'counterparty', { taxNumber });
  const broughtBy = (fields: object) =>
    undocumentedRefund({ returnedBy: { ...broughtRefund().returnedBy!, taxNumber: '10000000146', ...fields } });
  const passport = { taxNumber: undefined, passportNumber: 'X0000001', country: 'Almanya' };

  checkCases([
    [
      'SATIS`ta olmaz; kişinin TCKN`si bu yüzden ayrıca sorgulanmaz',
      sale({
        returnReference: undocumentedRefund().returnReference,
        counterparty: { ...sale().counterparty, taxNumber: '12345678901' },
      }),
      ['EXPENSE_RECEIPT_FIELD_NOT_ALLOWED billingReferences'],
      undocumentedRefund(),
    ],
    [
      'numara yazılmaz; boşluk numara sayılmaz',
      reference({ number: '0042' }),
      [`EXPENSE_RECEIPT_FIELD_NOT_ALLOWED ${at}.id`],
      reference({ number: ' ' }),
    ],
    ['satış tarihi yok', reference({ date: undefined }), [`MISSING_FIELD ${at}.issueDate`], undocumentedRefund()],
    [
      'satış tarihi düzenlemeden sonra olamaz; aynı gün kabul',
      reference({ date: '2026-12-21' }),
      [`INVALID_VALUE ${at}.issueDate`],
      reference({ date: '2026-12-20' }),
    ],
    [
      'satış tarihi takvimde olan bir gündür',
      reference({ date: '2026-02-30' }),
      [`INVALID_FORMAT ${at}.issueDate`],
      reference({ date: '2026-02-28' }),
    ],
    ['on üçüncü ay', reference({ date: '2025-13-01' }), [`INVALID_FORMAT ${at}.issueDate`], reference({ date: '2025-12-01' })],
    ['tarih biçimi', reference({ date: '01.12.2026' }), [`INVALID_FORMAT ${at}.issueDate`], reference({ date: '2026-12-01' })],
    ['pasaport kabul edilmez; faturalı iadede edilir', person(passport), [invalid], passportRefund()],
    ['TCKN yok', person({ taxNumber: undefined }), [invalid], undocumentedRefund()],
    ['TCKN 10 hane', person({ taxNumber: '1000000014' }), [invalid], undocumentedRefund()],
    [
      'dolgu TCKN ret, faturalı iadede kabul',
      person({ taxNumber: '11111111111' }),
      [placeholder],
      invoiceRefundBy('11111111111'),
    ],
    ['aynı rakamın tekrarı da dolgudur', person({ taxNumber: '22222222222' }), [placeholder], invoiceRefundBy('22222222222')],
    // Her numarada yalnız adı geçen kural bozuktur; öbür kontrol hanesi tutar.
    ['ilk hane 0 olamaz', person({ taxNumber: '01000000090' }), [invalid], invoiceRefundBy('01000000090')],
    ['10. hane tutmuyor', person({ taxNumber: '10000000157' }), [invalid], invoiceRefundBy('10000000157')],
    ['11. hane tutmuyor', person({ taxNumber: '10000000145' }), [invalid], invoiceRefundBy('10000000145')],
    ['çift sıradaki haneler de hesaba girer', person({ taxNumber: '12345678901' }), [invalid], person({ taxNumber: '11111111110' })],
    [
      'getirenin TCKN`si de denetlenir; satış fişli iadede denetlenmez',
      broughtBy({ taxNumber: '12345678901' }),
      ['EXPENSE_RECEIPT_IDENTITY_INVALID returnedBy.identityNumber'],
      broughtRefund(),
    ],
    [
      'getiren dolgu TCKN kullanamaz',
      broughtBy({ taxNumber: '11111111111' }),
      ['EXPENSE_RECEIPT_IDENTITY_PLACEHOLDER returnedBy.identityNumber'],
      broughtBy({}),
    ],
    ['getiren pasaportlu olamaz', broughtBy(passport), ['EXPENSE_RECEIPT_IDENTITY_INVALID returnedBy.identityNumber'], broughtBy({})],
    [
      'onay ve açık adres yine zorunludur',
      { ...person({ address: '' }), approval: undefined },
      ['MISSING_FIELD counterparty.streetName', 'EXPENSE_RECEIPT_APPROVAL_REQUIRED approval'],
      undocumentedRefund(),
    ],
  ]);

  it('kurallar oturum aşamasında da çalışır', () => {
    const input = raw({ ...person({ taxNumber: '12345678901' }), returnReference: { kind: 'BELGESIZ', number: '7', date: '' } });
    const expected = [invalid, `EXPENSE_RECEIPT_FIELD_NOT_ALLOWED ${at}.id`, `MISSING_FIELD ${at}.issueDate`];
    expect(problems(input, 'session')).toEqual(expected);
    expect(problems(input, 'document')).toEqual(expected);
  });

  it('hata cümlesinde tür kodu, hata nesnesinde TCKN geçmez', () => {
    const errors = [
      person({ taxNumber: '12345678901' }),
      person({ taxNumber: '22222222222' }),
      person(passport),
      reference({ number: '7' }),
      reference({ date: '' }),
      reference({ date: '2026-02-30' }),
      reference({ date: '2026-12-21' }),
      reference({ kind: '' }),
      reference({ kind: 'FATURA' }),
      refund({ returnReference: undefined }),
    ].map(input => validateExpenseReceipt(raw(input)));
    expect(errors.every(found => found.length > 0)).toBe(true);
    expect(errors.flat().map(e => e.message).join('\n')).not.toMatch(/BELGESIZ/);
    expect(JSON.stringify(errors)).not.toMatch(/12345678901|22222222222/);
  });
});

/** GİB pusula paketindeki dört örnek belgenin künye değerleri; kişiler uydurmadır. */
describe('e-Gider Pusulası — GİB örnekleri', () => {
  const issued = { datetime: '2026-03-01T14:30:00', deliveryDate: '2026-02-01' };
  const invoice = { kind: 'EARSIV_FATURA', number: 'GIB2026000000002', date: '2026-02-01' } as const;
  const { returnedBy } = broughtRefund();

  it.each<[string, SimpleExpenseReceiptInput]>([
    ['SATIS', sale({ ...issued, deliveryDate: '2026-03-01' })],
    ['IADE, SMS kodu, satış fişi 001', refund({ ...issued, returnedBy, returnReference: { ...invoice, kind: 'SATIS_FISI', number: '001' } })],
    ['IADE, iade kodu, kargo', { ...cargoRefund(), ...issued, returnedBy, returnReference: invoice }],
    // Örnekteki 12345678901 kontrol hanesini tutmaz; GİB aynı satırda gerçek TCKN ister.
    [
      'IADE, belgesiz',
      undocumentedRefund({
        ...issued,
        returnedBy: { ...returnedBy!, taxNumber: '10000000146' },
        returnReference: { kind: 'BELGESIZ', date: '2026-02-01' },
      }),
    ],
  ])('%s kabul edilir', (_name, input) => {
    expect(problems(raw(input))).toEqual([]);
  });
});

describe('e-Gider Pusulası — türe göre yasak alanlar', () => {
  const notAllowed = 'EXPENSE_RECEIPT_FIELD_NOT_ALLOWED';

  checkCases([
    ['SATIS`ta iade bağı', sale({ returnReference: refund().returnReference }), [`${notAllowed} billingReferences`], refund()],
    ['SATIS`ta getiren', sale({ returnedBy: broughtRefund().returnedBy }), [`${notAllowed} returnedBy`], broughtRefund()],
    ['SATIS`ta kargo', sale({ cargo: cargoRefund().cargo }), [`${notAllowed} cargo`], cargoRefund()],
    // Yasak alanın içi ayrıca denetlenmez; formdan sızan boş nesne de ret edilir.
    [
      'SATIS`ta boş nesneler alan başına tek hata verir',
      sale({ returnReference: {} as never, returnedBy: {} as never, cargo: {} as never }),
      [`${notAllowed} billingReferences`, `${notAllowed} returnedBy`, `${notAllowed} cargo`],
      sale(),
    ],
    [
      'IADE`de stopaj',
      withLine(refund(), { incomeTaxWithholdingPercent: 10 }),
      [`${notAllowed} lines[0].taxTotal.taxSubtotals[1].taxTypeCode`],
      withLine(refund(), { incomeTaxWithholdingPercent: 0 }),
    ],
    [
      'IADE`de KDV ile birlikte ya da negatif stopaj yine tek hata',
      withLine(refund(), { vatPercent: 20, incomeTaxWithholdingPercent: -10 }),
      [`${notAllowed} lines[0].taxTotal.taxSubtotals[1].taxTypeCode`],
      withLine(sale(), { incomeTaxWithholdingPercent: 10 }),
    ],
  ]);
});

describe('e-Gider Pusulası — kargo', () => {
  checkCases([
    ...['taxId', 'name', 'licenseNumber', 'city', 'district'].map(
      (field): RuleCase => [
        `${field} eksik`,
        patch(cargoRefund(), 'cargo', { [field]: '' }),
        [`EXPENSE_RECEIPT_CARGO_INCOMPLETE cargo.${field}`],
        cargoRefund(),
      ],
    ),
    [
      'VKN 9 hane ret, 10 hane kabul',
      patch(cargoRefund(), 'cargo', { taxId: '123456789' }),
      ['INVALID_FORMAT cargo.taxId'],
      patch(cargoRefund(), 'cargo', { taxId: '0123456789' }),
    ],
    [
      'TCKN (11 hane) ret: rapor yalnız VKN taşır',
      patch(cargoRefund(), 'cargo', { taxId: '12345678901' }),
      ['INVALID_FORMAT cargo.taxId'],
      patch(cargoRefund(), 'cargo', { taxId: '1234567890' }),
    ],
    [
      'kargo SMS ile onaylanamaz; kargosuz IADE`de SMS olur',
      patch(cargoRefund(), 'approval', { method: 'SMS' }),
      ['EXPENSE_RECEIPT_CARGO_REQUIRES_RETURN_CODE approval.method'],
      { ...patch(cargoRefund(), 'approval', { method: 'SMS' }), cargo: undefined },
    ],
  ]);
});

describe('e-Gider Pusulası — onay', () => {
  const approval = (fields: object) => patch(sale(), 'approval', fields);
  const noPhone = patch(sale(), 'counterparty', { phone: undefined });

  checkCases([
    ['onay yok', sale({ approval: undefined }), ['EXPENSE_RECEIPT_APPROVAL_REQUIRED approval'], sale()],
    [
      'IADEKODU SATIS`ta ret, IADE`de kabul',
      approval({ method: 'IADEKODU' }),
      ['EXPENSE_RECEIPT_APPROVAL_METHOD_NOT_ALLOWED approval.method'],
      patch(refund(), 'approval', { method: 'IADEKODU' }),
    ],
    ['yöntem boş', approval({ method: '' }), ['MISSING_FIELD approval.method'], sale()],
    ['yöntem küme dışı', approval({ method: 'EPOSTA' }), ['INVALID_VALUE approval.method'], sale()],
    ['kod boş', approval({ code: '' }), ['MISSING_FIELD approval.code'], approval({ code: '0' })],
    ['telefon hiçbir yerde yok', noPhone, ['MISSING_FIELD approval.phone'], patch(noPhone, 'approval', { phone: '5000000009' })],
    [
      'telefon müşteride değil getirende aranır',
      patch(broughtRefund(), 'returnedBy', { phone: '' }),
      ['MISSING_FIELD approval.phone'],
      patch(broughtRefund(), 'counterparty', { phone: '' }),
    ],
    [
      'sağlayıcı adı boş',
      approval({ provider: { name: '', taxId: '1111111111' } }),
      ['MISSING_FIELD approval.provider.name'],
      sale(),
    ],
    [
      'sağlayıcı VKN`si boş',
      approval({ provider: { name: 'Örnek Onay', taxId: '' } }),
      ['MISSING_FIELD approval.provider.taxId'],
      sale(),
    ],
    [
      'sağlayıcı VKN`si harfli ret, 10 hane kabul',
      approval({ provider: { name: 'Örnek Onay', taxId: '123456789A' } }),
      ['INVALID_FORMAT approval.provider.taxId'],
      approval({ provider: { name: 'Örnek Onay', taxId: '0123456789' } }),
    ],
    [
      'sağlayıcı TCKN`si (11 hane) ret',
      approval({ provider: { name: 'Örnek Onay', taxId: '12345678901' } }),
      ['INVALID_FORMAT approval.provider.taxId'],
      sale(),
    ],
    [
      'sağlayıcı hiç yok',
      approval({ provider: undefined }),
      ['MISSING_FIELD approval.provider.name', 'MISSING_FIELD approval.provider.taxId'],
      sale(),
    ],
  ]);
});

describe('e-Gider Pusulası — vergi ve kalemler', () => {
  const rows = 'lines[0].taxTotal.taxSubtotals';
  const taxed = (vatPercent: number, incomeTaxWithholdingPercent: number) =>
    withLine(sale(), { vatPercent, incomeTaxWithholdingPercent });

  checkCases([
    ['KDV ve stopaj aynı kalemde', taxed(20, 10), ['EXPENSE_RECEIPT_VAT_AND_WITHHOLDING taxTotal'], taxed(0, 10)],
    [
      'KDV ve stopaj ayrı kalemlerde',
      sale({ lines: [...taxed(20, 0).lines, ...taxed(0, 10).lines] }),
      ['EXPENSE_RECEIPT_VAT_AND_WITHHOLDING taxTotal'],
      sale({ lines: [...taxed(20, 0).lines, ...taxed(10, 0).lines] }),
    ],
    ['negatif KDV oranı', taxed(-1, 0), [`INVALID_VALUE ${rows}[0].percent`], taxed(0, 0)],
    ['negatif stopaj oranı', taxed(0, -10), [`INVALID_VALUE ${rows}[1].percent`], taxed(0, 0.5)],
    ['stopaj oranı 100`ü aşamaz', taxed(0, 100.01), [`INVALID_VALUE ${rows}[1].percent`], taxed(0, 100)],
    ['kalemsiz belge: tek hata', sale({ lines: [] }), ['MISSING_FIELD lines'], sale()],
    ['kalem adı boş', withLine(sale(), { name: '' }), ['MISSING_FIELD lines[0].item.name'], withLine(sale(), {})],
  ]);

  // Tek kusur tek hatadır: bozuk miktarın vergiye ve toplama yansıması ayrıca bildirilmez.
  const odd = (line: object) => withLine(refund(), { vatPercent: 20, ...line } as Partial<SimpleExpenseReceiptLineInput>);
  const quantity = ['INVALID_VALUE lines[0].creditedQuantity'];
  const price = ['INVALID_VALUE lines[0].price.priceAmount'];
  const allowance = ['INVALID_VALUE lines[0].allowanceCharges[0].amount'];
  checkCases([
    ['miktar negatif', odd({ quantity: -1 }), quantity, odd({ quantity: 0.001 })],
    ['miktar 0', odd({ quantity: 0 }), quantity, odd({ quantity: 1 })],
    ['miktar yok', odd({ quantity: undefined }), quantity, odd({})],
    ['miktar null', odd({ quantity: null }), quantity, odd({})],
    ['miktar metin', odd({ quantity: '2' }), quantity, odd({ quantity: 2 })],
    ['miktar NaN', odd({ quantity: Number.NaN }), quantity, odd({})],
    ['fiyat negatif, bedelsiz kalem kabul', odd({ price: -10 }), price, odd({ price: 0 })],
    ['fiyat null', odd({ price: null }), price, odd({})],
    ['iskonto 100`ü aşamaz', odd({ allowancePercent: 150 }), allowance, odd({ allowancePercent: 100 })],
    ['iskonto negatif: tutar sessizce artmaz', odd({ allowancePercent: -10 }), allowance, odd({ allowancePercent: 0 })],
  ]);

  it.each([-1, Number.NaN, undefined])('ham girdide ödenecek tutar %s ret edilir', payableAmount => {
    const input = raw(sale());
    const legalMonetaryTotal = { ...input.legalMonetaryTotal, payableAmount: payableAmount as number };
    expect(problems({ ...input, legalMonetaryTotal })).toEqual(['INVALID_VALUE legalMonetaryTotal.payableAmount']);
  });

  it.each([{}, { issuer: null, counterparty: null }])('taraf hiç yoksa çökmez, hata listesi döner: %o', given => {
    const found = problems(raw(given as SimpleExpenseReceiptInput));
    expect(found).toContain('MISSING_FIELD lines');
    expect(found.some(p => p.endsWith(' issuer.vknTckn'))).toBe(true);
    expect(found).toContain('EXPENSE_RECEIPT_IDENTITY_INVALID counterparty.identityNumber');
  });

  it('vergi toplamı alt toplamların toplamıdır; kuruş altı fark kabul', () => {
    const input = raw(refund());
    const withTotal = (taxAmount: number) => problems({ ...input, taxTotal: { ...input.taxTotal, taxAmount } });
    const { taxAmount } = input.taxTotal;
    expect(withTotal(taxAmount + 0.02)).toEqual(['INVALID_VALUE taxTotal.taxAmount']);
    expect(withTotal(NaN)).toEqual(['INVALID_VALUE taxTotal.taxAmount']);
    expect(withTotal(taxAmount + 0.004)).toEqual([]);
  });

  it('ham girdide küme dışı kod, negatif ya da sayı olmayan tutar ve boş alt toplam ret edilir', () => {
    const input = raw(sale());
    const [row] = input.taxTotal.taxSubtotals;
    const withRow = (fields: object, taxAmount = 0) =>
      problems({ ...input, taxTotal: { taxAmount, taxSubtotals: [{ ...row, ...fields }] } });
    expect(withRow({ taxTypeCode: '9040' })).toEqual(['INVALID_VALUE taxTotal.taxSubtotals[0].taxTypeCode']);
    expect(withRow({ taxAmount: -5 }, -5)).toEqual(['INVALID_VALUE taxTotal.taxSubtotals[0].taxAmount']);
    expect(withRow({ taxAmount: NaN }, NaN)).toEqual(['INVALID_VALUE taxTotal.taxSubtotals[0].taxAmount']);
    expect(problems({ ...input, taxTotal: { taxAmount: 0, taxSubtotals: [] } })).toEqual([
      'MISSING_FIELD taxTotal.taxSubtotals',
    ]);
    expect(problems({ ...input, taxTotal: undefined as never })).toEqual(['MISSING_FIELD taxTotal']);
  });
});

describe('e-Gider Pusulası — ortak kurallar', () => {
  it.each([
    ['numara biçimi', { id: 'YANLIS' }, 'INVALID_FORMAT id'],
    ['ETTN biçimi', { uuid: 'x' }, 'INVALID_FORMAT uuid'],
    ['profil', { profileId: 'EARSIVBELGE' }, 'INVALID_FORMAT profileId'],
    ['belge tipi', { receiptTypeCode: 'DEGISIM' }, 'INVALID_FORMAT receiptTypeCode'],
    ['tarih aralığı', { issueDate: '1999-01-01' }, 'INVALID_VALUE issueDate'],
    ['saat', { issueTime: '' }, 'MISSING_FIELD issueTime'],
    ['teslim tarihi biçimi', { actualDeliveryDate: '1.1.2026' }, 'INVALID_FORMAT actualDeliveryDate'],
    ['dövizde kur', { currencyCode: 'USD' }, 'MISSING_FIELD exchangeRate.calculationRate'],
  ])('%s', (_name, fields, error) => {
    expect(problems({ ...raw(sale()), ...fields } as ExpenseReceiptInput)).toEqual([error]);
  });

  it('düzenleyen `validateParty` ile denetlenir', () => {
    const input = raw(sale());
    expect(problems({ ...input, issuer: { ...input.issuer, cityName: '' } })).toEqual(['MISSING_FIELD issuer.cityName']);
  });
});

describe('e-Gider Pusulası — düzenleyen', () => {
  const issuer = (fields: object) => sale({ issuer: { ...sale().issuer, ...fields } });

  checkCases([
    ['vergi dairesi yok', issuer({ taxOffice: undefined }), ['MISSING_FIELD issuer.taxOffice'], sale()],
    ['açık adres boş', issuer({ address: ' ' }), ['MISSING_FIELD issuer.streetName'], sale()],
    [
      'TCKN`li düzenleyende ve IADE`de de aranır',
      { ...refund(), issuer: { ...sale().issuer, taxNumber: '12345678901', name: 'Ali Deneme', taxOffice: '', address: '' } },
      ['MISSING_FIELD issuer.taxOffice', 'MISSING_FIELD issuer.streetName'],
      { ...refund(), issuer: { ...sale().issuer, taxNumber: '12345678901', name: 'Ali Deneme' } },
    ],
  ]);

  it('ham girdide düzenleyen hiç yoksa tek hata', () => {
    expect(problems({ ...raw(sale()), issuer: undefined as never })).toEqual(['MISSING_FIELD issuer']);
  });
});

describe('e-Gider Pusulası — aşama', () => {
  it('numara ve onay yokluğu yalnız `document` aşamasında hatadır', () => {
    const draft = raw(sale({ documentNumber: undefined, approval: undefined }));
    const missing = ['MISSING_FIELD id', 'EXPENSE_RECEIPT_APPROVAL_REQUIRED approval'];
    expect(problems(draft)).toEqual(missing);
    expect(problems(draft, 'document')).toEqual(missing);
    expect(problems(draft, 'session')).toEqual([]);
  });

  it('`session`da da verilen numaranın biçimi ve onayın tutarlılığı denetlenir', () => {
    expect(problems(raw(sale({ documentNumber: 'YANLIS' })), 'session')).toEqual(['INVALID_FORMAT id']);
    expect(problems(raw(patch(sale(), 'approval', { method: 'IADEKODU' })), 'session')).toEqual([
      'EXPENSE_RECEIPT_APPROVAL_METHOD_NOT_ALLOWED approval.method',
    ]);
    expect(problems(raw(patch(cargoRefund(), 'approval', { method: 'SMS' })), 'session')).toEqual([
      'EXPENSE_RECEIPT_CARGO_REQUIRES_RETURN_CODE approval.method',
    ]);
    expect(problems(raw(patch(sale(), 'approval', { code: '' })), 'session')).toEqual(['MISSING_FIELD approval.code']);
  });

  it('adres, vergi dairesi ve iade belgesi iki aşamada da denetlenir', () => {
    const base = broughtRefund();
    const input = raw({
      ...base,
      issuer: { ...base.issuer, taxOffice: '', address: '' },
      counterparty: { ...base.counterparty, address: '' },
      returnReference: { kind: 'EARSIV_FATURA', number: '7', date: '2026-12-21' },
    });
    const at = 'billingReferences[0].invoiceDocumentReference';
    const expected = [
      'MISSING_FIELD issuer.taxOffice',
      'MISSING_FIELD issuer.streetName',
      'MISSING_FIELD counterparty.streetName',
      `INVALID_FORMAT ${at}.id`,
      `INVALID_VALUE ${at}.issueDate`,
    ];
    expect(problems(input, 'document')).toEqual(expected);
    expect(problems(input, 'session')).toEqual(expected);
  });
});

describe('e-Gider Pusulası — builder', () => {
  it.each(EXPENSE_RECEIPT_SCENARIOS.map(s => [s.slug, s.input] as const))('%s strict kurulur', (_slug, input) => {
    expect(problems(raw(input))).toEqual([]);
    expect(() => new SimpleExpenseReceiptBuilder({ validationLevel: 'strict' }).build(input)).not.toThrow();
  });

  it.each([
    ['iade bağı', patch(refund(), 'returnReference', { number: '' })],
    ['kargo', patch(cargoRefund(), 'cargo', { licenseNumber: '' })],
    ['onay kodu', patch(refund(), 'approval', { code: '' })],
    ['onay sağlayıcısı', patch(refund(), 'approval', { provider: undefined })],
    ['boş kargo nesnesi', { ...cargoRefund(), cargo: {} as never }],
    ['karşı taraf adresi', patch(sale(), 'counterparty', { address: '' })],
    ['düzenleyen', sale({ issuer: { ...sale().issuer, taxOffice: '', address: '' } })],
  ])('yarım %s: build hata verir, buildUnsafe vermez', (_name, input) => {
    const builder = new SimpleExpenseReceiptBuilder();
    expect(() => builder.build(input)).toThrow(UblBuildError);
    expect(() => builder.buildUnsafe(input)).not.toThrow();
  });

  it('ham builder: validationLevel none doğrulamayı atlar', () => {
    const input = { ...raw(sale()), id: 'YANLIS' };
    expect(new ExpenseReceiptBuilder().validate(input)).toHaveLength(1);
    expect(new ExpenseReceiptBuilder({ validationLevel: 'none' }).validate(input)).toEqual([]);
  });
});
