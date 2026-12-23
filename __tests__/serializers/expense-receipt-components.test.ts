import { describe, it, expect } from 'vitest';
import {
  serializeBuyerCustomerParty,
  serializeCustomerPartyBody,
  serializeParty,
  serializeSupplierPartyBody,
  type PartyBodyModel,
} from '../../src/ubl/components/party';
import { serializeDelivery } from '../../src/ubl/components/delivery';
import { serializeBillingReference } from '../../src/ubl/components/document-reference';
import type { PartyInput } from '../../src/types/common';

/** Parçaların belgede verilen sırayla (ve hepsinin) geçtiğini doğrular. */
function expectInOrder(xml: string, parts: readonly string[]): void {
  const positions = parts.map(part => xml.indexOf(part));
  positions.forEach((position, index) => expect(position, `eksik: ${parts[index]}`).toBeGreaterThan(-1));
  expect(positions).toEqual([...positions].sort((a, b) => a - b));
}

/** `cac:Contact` bloğunun içeriği. */
function contactOf(xml: string): string {
  const match = /<cac:Contact>([\s\S]*?)<\/cac:Contact>/.exec(xml);
  expect(match, 'cac:Contact yok').not.toBeNull();
  return match![1];
}

const address = { citySubdivisionName: 'Örnek İlçe', cityName: 'Örnek İl' };

const partyInput: PartyInput = {
  vknTckn: '1234567890',
  taxIdType: 'VKN',
  name: 'Firma',
  telephone: '1',
  ...address,
};

describe('e-Gider Pusulası — ortak bileşen yuvaları', () => {
  it('Contact: ID, Name, Telephone, OtherCommunication sırası', () => {
    const xml = serializeCustomerPartyBody('AccountingCustomerParty', {
      address,
      contact: {
        otherCommunications: [{ channelName: 'SMS_PROVIDER', channelText: 'X & Y', value: '1234567890' }],
        telephone: '05000000000',
        name: 'SMS',
        id: '12E456',
      },
    });

    expect(xml).toMatch(/^<cac:AccountingCustomerParty>\n {2}<cac:Party>/);
    expectInOrder(contactOf(xml), [
      '<cbc:ID>12E456</cbc:ID>',
      '<cbc:Name>SMS</cbc:Name>',
      '<cbc:Telephone>05000000000</cbc:Telephone>',
      '<cac:OtherCommunication>',
      '<cbc:ChannelCode name="SMS_PROVIDER">X &amp; Y</cbc:ChannelCode>',
      '<cbc:Value>1234567890</cbc:Value>',
      '</cac:OtherCommunication>',
    ]);
  });

  it('Contact: yalnız OtherCommunication varken de yazılır', () => {
    const xml = serializeCustomerPartyBody('AccountingCustomerParty', {
      contact: {
        otherCommunications: [
          { channelName: 'SMS_PROVIDER', channelText: 'Sağlayıcı A', value: '1' },
          { channelName: 'IADE_PROVIDER', channelText: 'Sağlayıcı B', value: '2' },
        ],
      },
    });

    const contact = contactOf(xml);
    expect(contact.match(/<cac:OtherCommunication>/g)).toHaveLength(2);
    expectInOrder(contact, ['name="SMS_PROVIDER"', 'name="IADE_PROVIDER"']);
    expect(contact).not.toContain('<cbc:ID');
    expect(contact).not.toContain('<cbc:Name');
  });

  it("PartyInput'taki name Contact/Name'e SIZMAZ", () => {
    const outputs = [
      serializeParty(partyInput),
      serializeBuyerCustomerParty({ partyType: 'EXPORT', party: partyInput }),
    ];

    for (const xml of outputs) {
      expect(xml).toContain('<cbc:Name>Firma</cbc:Name>'); // PartyName yerinde
      const contact = contactOf(xml);
      expect(contact).toContain('<cbc:Telephone>1</cbc:Telephone>');
      expect(contact).not.toContain('cbc:Name');
    }
  });

  it('IndustryClassificationCode PartyIdentification\'dan önce, name niteliğiyle', () => {
    const body: PartyBodyModel = {
      websiteUri: 'https://ornek.test',
      industryClassificationCode: { name: 'YETKIBELGENO', value: 'A & 1' },
      identifiers: [{ value: '1234567890', schemeId: 'VKN' }],
      address,
    };

    const xml = serializeSupplierPartyBody('AccountingSupplierParty', body);
    expect(xml).toMatch(/^<cac:AccountingSupplierParty>\n {2}<cac:Party>/);
    expectInOrder(xml, [
      '<cbc:WebsiteURI>',
      '<cbc:IndustryClassificationCode name="YETKIBELGENO">A &amp; 1</cbc:IndustryClassificationCode>',
      '<cac:PartyIdentification>',
      '<cac:PostalAddress>',
    ]);
    expect(
      serializeSupplierPartyBody('AccountingSupplierParty', { ...body, industryClassificationCode: undefined }),
    ).not.toContain('IndustryClassificationCode');
  });

  it('Delivery: ActualDeliveryDate sonra DeliveryParty', () => {
    const xml = serializeDelivery({
      deliveryPartyBody: { identifiers: [{ value: '1234567890', schemeId: 'VKN' }], name: 'Örnek Kargo', address },
      carrierParty: partyInput,
      actualDeliveryDate: '2026-12-23',
    });

    // GİB DeliveryType sırası: CarrierParty, DeliveryParty'den ÖNCE.
    expectInOrder(xml, [
      '<cbc:ActualDeliveryDate>2026-12-23</cbc:ActualDeliveryDate>',
      '<cac:CarrierParty>',
      '<cac:DeliveryParty>',
      '<cbc:Name>Örnek Kargo</cbc:Name>',
      '</cac:DeliveryParty>',
    ]);
    // DeliveryParty'nin kendisi PartyType'tır; içinde ayrıca cac:Party olmaz.
    expect(xml).not.toContain('<cac:Party>');
    expect(serializeDelivery({ actualDeliveryDate: '2026-12-23' })).not.toContain('DeliveryParty');
  });

  it('BillingReference: schemeId verilince ID@schemeID, verilmeyince niteliksiz', () => {
    const reference = { id: 'ABC2026000000001', issueDate: '2026-12-01' };

    expect(
      serializeBillingReference({ invoiceDocumentReference: { ...reference, schemeId: 'EARSIV_FATURA' } }),
    ).toContain('<cbc:ID schemeID="EARSIV_FATURA">ABC2026000000001</cbc:ID>');
    expect(serializeBillingReference({ invoiceDocumentReference: reference })).toContain(
      '<cbc:ID>ABC2026000000001</cbc:ID>',
    );
  });
});
