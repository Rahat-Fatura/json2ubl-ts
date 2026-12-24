/**
 * e-Gider Pusulası golden seti, belgeye özgü iddialar ve canlı şematron.
 *
 *   1. GOLDEN   — üretilen XML `__golden__/<slug>.xml` ile birebir aynıdır.
 *   2. İDDİA    — taraf, onay, kargo ve taslak kararları tek tek kilitlenir.
 *   3. ŞEMATRON — her golden canlı doğrulayıcıya gönderilir; doğrulayıcı yoksa
 *                 atlanır, `npm run test:strict` koşumunda kırmızı olur.
 *
 * Golden yenileme:  UPDATE_GOLDEN=1 npx vitest run __tests__/expense-receipt
 * Eksik golden kendiliğinden yazılmaz, test kırmızı olur.
 */

import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { SimpleExpenseReceiptBuilder } from '../../src/documents/expense-receipt/simple-builder';
import type { SimpleExpenseReceiptInput } from '../../src/documents/expense-receipt/simple-input';
import { EXPENSE_RECEIPT_SCENARIOS } from './scenarios';
import { probeValidator, validateLive } from '../support/validator';

const GOLDEN_DIR = path.join(__dirname, '__golden__');
const UPDATE = process.env.UPDATE_GOLDEN === '1';

/** Pusula e-Arşiv düzleminde doğrulanır. */
const VALIDATE_TYPE = 'earchive';

function inputOf(slug: string): SimpleExpenseReceiptInput {
  const scenario = EXPENSE_RECEIPT_SCENARIOS.find(s => s.slug === slug);
  if (!scenario) throw new Error(`Senaryo yok: ${slug}`);
  return scenario.input;
}

function buildXml(slug: string): string {
  return new SimpleExpenseReceiptBuilder({ validationLevel: 'strict' }).build(inputOf(slug)).xml;
}

/** Taslak önizlemesi — doğrulamasız yol. */
function previewXml(slug: string, overrides: Partial<SimpleExpenseReceiptInput>): string {
  return new SimpleExpenseReceiptBuilder().buildUnsafe({ ...inputOf(slug), ...overrides }).xml;
}

/** İlk `<cac:tag>…</cac:tag>` bloğu; yoksa test düşer. */
function block(xml: string, tag: string): string {
  const match = new RegExp(`<cac:${tag}>[\\s\\S]*?</cac:${tag}>`).exec(xml);
  if (!match) throw new Error(`cac:${tag} bloğu yok`);
  return match[0];
}

/** Parçaların verilen sırayla geçtiğini doğrular. */
function expectOrder(xml: string, parts: string[]): void {
  const positions = parts.map(part => xml.indexOf(part));
  parts.forEach((part, i) => expect(positions[i], `${part} yok`).toBeGreaterThanOrEqual(0));
  expect(positions).toEqual([...positions].sort((a, b) => a - b));
}

// ─── 1. Golden ───────────────────────────────────────────────────────────────

describe('e-Gider Pusulası golden: üretilen XML diskteki golden ile eşleşir', () => {
  EXPENSE_RECEIPT_SCENARIOS.forEach(({ slug, description }) => {
    it(`${slug} — ${description}`, () => {
      const file = path.join(GOLDEN_DIR, `${slug}.xml`);
      const actual = buildXml(slug);
      if (UPDATE) {
        fs.mkdirSync(GOLDEN_DIR, { recursive: true });
        fs.writeFileSync(file, actual, 'utf-8');
      }
      expect(actual).toBe(fs.readFileSync(file, 'utf-8'));
    });
  });
});

// ─── 2. İddialar ─────────────────────────────────────────────────────────────

describe('e-Gider Pusulası künyesi', () => {
  it('CustomizationID TR1.2.1, ProfileID GIDERPUSULASI, kök CreditNote', () => {
    for (const { slug, input } of EXPENSE_RECEIPT_SCENARIOS) {
      const xml = buildXml(slug);
      expect(xml).toContain('<CreditNote xmlns="urn:oasis:names:specification:ubl:schema:xsd:CreditNote-2"');
      expect(xml).toContain('<cbc:CustomizationID>TR1.2.1</cbc:CustomizationID>');
      expect(xml).toContain('<cbc:ProfileID>GIDERPUSULASI</cbc:ProfileID>');
      expect(xml).toContain(`<cbc:CreditNoteTypeCode>${input.type}</cbc:CreditNoteTypeCode>`);
    }
  });

  it('iade bağı BillingReference`ta, tür schemeID`de; SATIS`ta bağ yok', () => {
    expect(block(buildXml('c-iade-sms'), 'BillingReference')).toContain(
      '<cbc:ID schemeID="EARSIV_FATURA">ABC2026000000042</cbc:ID>',
    );
    const receiptReturn = block(buildXml('e-iade-getiren-baskasi'), 'BillingReference');
    expect(receiptReturn).toContain('<cbc:ID schemeID="SATIS_FISI">0042</cbc:ID>');
    expect(receiptReturn).toContain('<cbc:IssueDate>2026-12-05</cbc:IssueDate>');
    expect(buildXml('a-satis-sms')).not.toContain('cac:BillingReference');
  });

  it('belgesiz iadede kimlik elemanı boş değerle durur: GİB`in belgesiz örneğindeki blok', () => {
    const { xml } = new SimpleExpenseReceiptBuilder({ validationLevel: 'strict' }).build({
      ...inputOf('h-iade-belgesiz'),
      returnReference: { kind: 'BELGESIZ', date: '2026-02-01' },
    });
    expect(block(xml, 'BillingReference').replace(/\n\s*/g, '')).toBe(
      '<cac:BillingReference><cac:InvoiceDocumentReference>' +
        '<cbc:ID schemeID="BELGESIZ"/><cbc:IssueDate>2026-02-01</cbc:IssueDate>' +
        '</cac:InvoiceDocumentReference></cac:BillingReference>',
    );
  });
});

describe('e-Gider Pusulası tarafları ve onay', () => {
  it('onay veren tek kişiyse kod, yöntem ve telefon onun Contact`ında', () => {
    const contact = block(block(buildXml('c-iade-sms'), 'AccountingCustomerParty'), 'Contact');
    // Baştaki sıfırlar durur.
    expectOrder(contact, [
      '<cbc:ID>004512</cbc:ID>',
      '<cbc:Name>SMS</cbc:Name>',
      '<cbc:Telephone>5000000001</cbc:Telephone>',
    ]);
    expect(buildXml('c-iade-sms')).not.toContain('cac:BuyerCustomerParty');
  });

  it('onayın kendi telefonu varsa kişinin telefonu yerine o yazılır', () => {
    const contact = block(block(buildXml('b-satis-stopajli'), 'AccountingCustomerParty'), 'Contact');
    expect(contact).toContain('<cbc:Telephone>5000000009</cbc:Telephone>');
    expect(contact).not.toContain('5000000001');
  });

  it('getiren varsa onay onda', () => {
    const xml = buildXml('e-iade-getiren-baskasi');
    const bringer = block(xml, 'BuyerCustomerParty');
    expect(bringer).toContain('<cbc:ID schemeID="TCKN">12345678901</cbc:ID>');
    expect(bringer).toContain('<cbc:FirstName>Ali</cbc:FirstName>');
    expectOrder(block(bringer, 'Contact'), [
      '<cbc:ID>915027</cbc:ID>',
      '<cbc:Name>SMS</cbc:Name>',
      '<cbc:Telephone>5000000002</cbc:Telephone>',
    ]);

    // Asıl müşteride yalnız kendi telefonu kalır.
    const contact = block(block(xml, 'AccountingCustomerParty'), 'Contact');
    expect(contact.match(/<cbc:\w+/g)).toEqual(['<cbc:Telephone']);
    expect(contact).toContain('5000000001');
  });

  it('pasaportlu kişi: schemeID PASAPORTNO, Person dolu, TCKN yok', () => {
    const party = block(buildXml('f-iade-pasaportlu'), 'AccountingCustomerParty');
    expect(party).toContain('<cbc:ID schemeID="PASAPORTNO">X0000001</cbc:ID>');
    expect(party).not.toContain('schemeID="TCKN"');
    expectOrder(block(party, 'Person'), [
      '<cbc:FirstName>Jane Mary</cbc:FirstName>',
      '<cbc:FamilyName>Sample</cbc:FamilyName>',
    ]);
    expect(block(party, 'Country')).toContain('<cbc:Name>Almanya</cbc:Name>');
  });

  it('sağlayıcı düzenleyenin Contact`ında: SMS → SMS_PROVIDER, IADEKODU → IADE_PROVIDER', () => {
    const channels = { 'a-satis-sms': 'SMS_PROVIDER', 'd-iade-iadekodu-kargo': 'IADE_PROVIDER' };
    for (const [slug, channel] of Object.entries(channels)) {
      const xml = buildXml(slug);
      expectOrder(block(block(xml, 'AccountingSupplierParty'), 'Contact'), [
        '<cbc:Telephone>+90 312 000 00 00</cbc:Telephone>',
        `<cbc:ChannelCode name="${channel}">Örnek Onay &amp; Mesaj</cbc:ChannelCode>`,
        '<cbc:Value>1111111111</cbc:Value>',
      ]);
      expect(xml.match(/<cac:OtherCommunication>/g)).toHaveLength(1);
    }
    expect(block(buildXml('d-iade-iadekodu-kargo'), 'AccountingCustomerParty')).toContain(
      '<cbc:Name>IADEKODU</cbc:Name>',
    );
  });

  it('kargo: ActualDeliveryDate, sonra yetki belgesi, kimlik, unvan ve adresiyle DeliveryParty', () => {
    expectOrder(block(buildXml('d-iade-iadekodu-kargo'), 'Delivery'), [
      '<cbc:ActualDeliveryDate>2026-12-18</cbc:ActualDeliveryDate>',
      '<cac:DeliveryParty>',
      '<cbc:IndustryClassificationCode name="YETKIBELGENO">M2.00.0001</cbc:IndustryClassificationCode>',
      '<cbc:ID schemeID="VKN">0123456789</cbc:ID>',
      '<cbc:Name>Örnek Kargo A.Ş.</cbc:Name>',
      '<cbc:CitySubdivisionName>Bornova</cbc:CitySubdivisionName>',
      '<cbc:CityName>İzmir</cbc:CityName>',
      '<cbc:Name>Türkiye</cbc:Name>',
    ]);
    expect(buildXml('c-iade-sms')).not.toContain('cac:DeliveryParty');
  });
});

describe('e-Gider Pusulası vergi ve toplamlar', () => {
  it('SATIS stopajı 0003 ile yazılır ve ödenecekten düşer', () => {
    const xml = buildXml('b-satis-stopajli');
    const codes = [...xml.matchAll(/<cbc:TaxTypeCode>([^<]+)</g)].map(m => m[1]);
    // Belge: 0015 %0, 0003 %5, 0003 %10; ardından iki satır.
    expect(codes).toEqual(['0015', '0003', '0003', '0015', '0003', '0015', '0003']);
    // 2501,00 + 1000,00 − 125,05 − 100,00
    expect(xml).toContain('<cbc:PayableAmount currencyID="TRY">3275.95</cbc:PayableAmount>');
  });

  it('dövizli ve iskontolu: kur 6 hane, tutarlar USD, satırda iskonto', () => {
    const xml = buildXml('g-iade-dovizli-iskontolu');
    expect(block(xml, 'PricingExchangeRate')).toContain('<cbc:CalculationRate>34.123456</cbc:CalculationRate>');
    expect(xml).not.toContain('currencyID="TRY"');
    expect(block(xml, 'CreditNoteLine')).toContain('<cac:AllowanceCharge>');
  });
});

describe('e-Gider Pusulası taslak önizlemesi (buildUnsafe)', () => {
  it('onay yoksa Contact kodu ve OtherCommunication yazılmaz', () => {
    const xml = previewXml('c-iade-sms', { approval: undefined });
    const contact = block(block(xml, 'AccountingCustomerParty'), 'Contact');
    expect(contact.match(/<cbc:\w+/g)).toEqual(['<cbc:Telephone']);
    expect(xml).not.toContain('cac:OtherCommunication');
  });

  it.each([
    ['sağlayıcı adı boş', { name: '', taxId: '1111111111' }],
    ['sağlayıcı VKN`si boş', { name: 'Örnek Onay', taxId: '' }],
    ['sağlayıcı hiç yok', undefined],
  ])('yarım onay önizlemeyi düşürmez: %s', (_name, provider) => {
    const approval = { method: 'SMS', code: '482913', provider } as SimpleExpenseReceiptInput['approval'];
    const xml = previewXml('c-iade-sms', { approval });
    expect(block(block(xml, 'AccountingCustomerParty'), 'Contact')).toContain('<cbc:ID>482913</cbc:ID>');
    expect(xml).not.toContain('cac:OtherCommunication');
  });

  it('kodu henüz alınmamış onay hiç yazılmaz', () => {
    const { approval } = inputOf('c-iade-sms');
    const xml = previewXml('c-iade-sms', { approval: { ...approval!, code: '' } });
    expect(block(xml, 'AccountingCustomerParty')).not.toContain('<cbc:Name>SMS</cbc:Name>');
    expect(xml).not.toContain('cac:OtherCommunication');
  });

  it.each(['kind', 'number', 'date'])('yarım returnReference önizlemeyi düşürmez: %s boş', field => {
    const returnReference = { ...inputOf('c-iade-sms').returnReference!, [field]: '' };
    expect(previewXml('c-iade-sms', { returnReference })).not.toContain('cac:BillingReference');
  });

  it('belgesiz iade: tarih yoksa bağ yazılmaz, yanlışlıkla verilen numara XML`e geçmez', () => {
    const preview = (fields: { number?: string; date: string }) =>
      previewXml('h-iade-belgesiz', { returnReference: { kind: 'BELGESIZ', ...fields } });
    expect(preview({ date: '' })).not.toContain('cac:BillingReference');
    expect(preview({ number: 'FIS-0042', date: '2026-12-06' })).toContain('<cbc:ID schemeID="BELGESIZ"/>');
    expect(preview({ number: 'FIS-0042', date: '2026-12-06' })).not.toContain('FIS-0042');
  });

  it.each(['taxId', 'name', 'licenseNumber', 'city', 'district'])(
    'yarım cargo önizlemeyi düşürmez: %s boş',
    field => {
      const cargo = { ...inputOf('d-iade-iadekodu-kargo').cargo!, [field]: '' };
      const xml = previewXml('d-iade-iadekodu-kargo', { cargo });
      expect(xml).not.toContain('cac:DeliveryParty');
      expect(block(xml, 'Delivery')).toContain('<cbc:ActualDeliveryDate>2026-12-18<');
    },
  );

  it('boş nesneler de (kargo, bağ, onay, getiren) önizlemeyi düşürmez', () => {
    const empty = {} as never;
    const xml = previewXml('c-iade-sms', {
      cargo: empty,
      returnReference: empty,
      approval: empty,
      returnedBy: empty,
    });
    for (const tag of ['cac:DeliveryParty', 'cac:BillingReference', 'cac:OtherCommunication']) {
      expect(xml).not.toContain(tag);
    }
    expect(block(xml, 'BuyerCustomerParty')).not.toContain('cac:Person');
  });
});

describe('SimpleExpenseReceiptBuilder', () => {
  it('returnCalculation hesabı ve ham girdiyi de döner; varsayılanda yalnız xml', () => {
    const input = inputOf('c-iade-sms');
    const builder = new SimpleExpenseReceiptBuilder({ returnCalculation: true });
    const result = builder.build(input);
    expect(result.calculation).toEqual(builder.calculate(input));
    expect(result.receiptInput).toEqual(builder.toReceiptInput(input));
    expect(Object.keys(new SimpleExpenseReceiptBuilder().build(input))).toEqual(['xml']);
  });
});

// ─── 3. Canlı şematron ───────────────────────────────────────────────────────

const validator = await probeValidator();

describe('e-Gider Pusulası canlı GİB doğrulaması (type=earchive)', () => {
  const liveIt = it.skipIf(!validator.up);

  EXPENSE_RECEIPT_SCENARIOS.forEach(({ slug }) => {
    liveIt(
      `${slug} — XSD ve şematron hatasız`,
      async () => {
        const result = await validateLive(buildXml(slug), VALIDATE_TYPE);
        const schematronErrors = (result.schematronValidationErrors ?? []).map(
          e => `${e.ruleId}: ${e.message.trim()}`,
        );
        expect(schematronErrors, `Şematron hataları (${slug})`).toEqual([]);
        expect(result.validSchematron).toBe(true);
        expect(result.schemaValidationErrors ?? [], `XSD hataları (${slug})`).toEqual([]);
        expect(result.validSchema).toBe(true);
      },
      30_000,
    );
  });
});
