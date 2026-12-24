/**
 * e-Gider Pusulası XML şekli — `CreditNote` kökü, `CREDIT_NOTE_SEQ` sırası.
 *
 * `<cac:…>` gövdeleri `ubl/components/*` bileşenlerinden gelir; bu dosya yalnız
 * hangi verinin hangi yuvaya gideceğine karar verir. e-MM'den farkları:
 *
 *  1. `CustomizationID` `TR1.2.1`dir (GİB pusula paketi).
 *  2. Kişiler `PartyBodyModel` ile kurulur: `PartyInput` yolu pasaportluda
 *     `cac:Person` yazmaz ve ad soyad kaybolurdu.
 *  3. Onay iki yere bölünür: kod onay verenin, sağlayıcı düzenleyenin
 *     `cac:Contact`ındadır. Malı başkası getirdiyse onay veren odur.
 *
 * Yarım kalan onay, iade bağı ve kargo yazılmaz: taslak önizlemesi bileşenlerin
 * zorunlu alan hatasına düşmesin. Eksiği doğrulama bildirir.
 */

import type { ExpenseReceiptInput, ExpenseReceiptPersonInput } from './input';
import type {
  ExpenseReceiptApprovalMethod,
  SimpleExpenseReceiptApprovalInput,
  SimpleExpenseReceiptCargoInput,
} from './simple-input';
import type { BillingReferenceInput, PartyInput } from '../../types/common';
import { CREDIT_NOTE_NAMESPACES, UBL_CONSTANTS } from '../../ubl/namespaces';
import {
  cbcOptionalTag,
  cbcRequiredTag,
  joinLines,
  xmlDeclaration,
  rootOpenTag,
  tag,
  ublExtensionsSkeleton,
} from '../../ubl/primitives/xml-helpers';
import {
  serializeCustomerPartyBody,
  serializeSupplierPartyBody,
  type ContactModel,
  type OtherCommunicationModel,
  type PartyBodyModel,
} from '../../ubl/components/party';
import { serializeTaxTotal } from '../../ubl/components/tax-total';
import {
  serializeAdditionalDocument,
  serializeBillingReference,
} from '../../ubl/components/document-reference';
import { serializeCreditNoteLine } from '../../ubl/components/line';
import { serializeDelivery } from '../../ubl/components/delivery';
import { serializeLegalMonetaryTotal, serializeExchangeRate } from '../../ubl/components/monetary';
import { isNonEmpty, normalizeTime } from '../../utils/formatters';
import { resolveTaxIdType } from '../../utils/tax-id';
import { CREDIT_NOTE_SEQ, DOCUMENT_REFERENCE_SEQ, emitInOrder } from '../../ubl/sequences/xsd-sequence';
import { UNDOCUMENTED_RETURN_KIND } from './bindings';

/** Ortak sabit `TR1.2`dir; pusula paketi `TR1.2.1` ister. */
const CUSTOMIZATION_ID = 'TR1.2.1';

/** Kargo firmasının yetki belgesi — `cbc:IndustryClassificationCode/@name`. */
const CARGO_LICENSE_NAME = 'YETKIBELGENO';

/** Onay yöntemi → sağlayıcının `cbc:ChannelCode/@name` değeri. */
const PROVIDER_CHANNEL: Record<ExpenseReceiptApprovalMethod, string> = {
  SMS: 'SMS_PROVIDER',
  IADEKODU: 'IADE_PROVIDER',
};

/**
 * `ExpenseReceiptInput` → tam UBL XML dizgisi.
 *
 * @param includeUblExtensions Boş `ext:UBLExtensions` iskeleti yazılsın mı. İmza
 *   konana kadar iskelet XSD'den geçmez; varsayılan bu yüzden `false`.
 */
export function serializeExpenseReceipt(
  input: ExpenseReceiptInput,
  prettyPrint: boolean = true,
  includeUblExtensions: boolean = false,
): string {
  const ind = prettyPrint ? '  ' : '';
  const cc = input.currencyCode;
  const approval = givenApproval(input.approval);

  const body = emitInOrder(CREDIT_NOTE_SEQ, {
    UBLExtensions: () => (includeUblExtensions ? ublExtensionsSkeleton(ind) : ''),
    UBLVersionID: () => `${ind}${cbcOptionalTag('UBLVersionID', UBL_CONSTANTS.ublVersionId)}`,
    CustomizationID: () => `${ind}${cbcOptionalTag('CustomizationID', CUSTOMIZATION_ID)}`,
    ProfileID: () => `${ind}${cbcOptionalTag('ProfileID', input.profileId)}`,
    ID: () => `${ind}${cbcOptionalTag('ID', input.id)}`,
    CopyIndicator: () => `${ind}${cbcOptionalTag('CopyIndicator', UBL_CONSTANTS.copyIndicator)}`,
    UUID: () => `${ind}${cbcOptionalTag('UUID', input.uuid)}`,
    IssueDate: () => `${ind}${cbcRequiredTag('IssueDate', input.issueDate, 'ExpenseReceipt')}`,
    IssueTime: () =>
      `${ind}${cbcRequiredTag('IssueTime', normalizeTime(input.issueTime), 'ExpenseReceipt')}`,
    CreditNoteTypeCode: () => `${ind}${cbcOptionalTag('CreditNoteTypeCode', input.receiptTypeCode)}`,
    Note: () => joinLines((input.notes ?? []).map(note => `${ind}${cbcOptionalTag('Note', note)}`)),
    DocumentCurrencyCode: () => `${ind}${cbcOptionalTag('DocumentCurrencyCode', cc)}`,
    LineCountNumeric: () => `${ind}${cbcOptionalTag('LineCountNumeric', String(input.lines.length))}`,

    BillingReference: () =>
      joinLines(
        (input.billingReferences ?? [])
          .filter(isCompleteReference)
          .map(reference => serializeReturnReference(reference, ind)),
      ),

    AdditionalDocumentReference: () =>
      joinLines(
        (input.additionalDocuments ?? []).map(doc =>
          serializeAdditionalDocument(doc, ind, input.issueDate),
        ),
      ),

    AccountingSupplierParty: () =>
      serializeSupplierPartyBody('AccountingSupplierParty', issuerBody(input.issuer, approval), ind),

    // Getiren varsa onay ondadır; müşteride yalnız kendi iletişimi kalır.
    AccountingCustomerParty: () =>
      serializeCustomerPartyBody(
        'AccountingCustomerParty',
        personBody(input.counterparty, input.returnedBy ? undefined : approval),
        ind,
      ),
    BuyerCustomerParty: () =>
      input.returnedBy
        ? serializeCustomerPartyBody('BuyerCustomerParty', personBody(input.returnedBy, approval), ind)
        : '',

    Delivery: () => {
      const deliveryPartyBody = cargoBody(input.cargo);
      return input.actualDeliveryDate || deliveryPartyBody
        ? serializeDelivery({ actualDeliveryDate: input.actualDeliveryDate, deliveryPartyBody }, ind)
        : '';
    },

    PricingExchangeRate: () =>
      input.exchangeRate ? serializeExchangeRate(input.exchangeRate, ind) : '',
    TaxTotal: () => serializeTaxTotal(input.taxTotal, cc, ind),
    LegalMonetaryTotal: () => serializeLegalMonetaryTotal(input.legalMonetaryTotal, cc, ind),
    CreditNoteLine: () => joinLines(input.lines.map(line => serializeCreditNoteLine(line, cc, ind))),
  });

  return joinLines([
    xmlDeclaration(),
    rootOpenTag('CreditNote', CREDIT_NOTE_NAMESPACES),
    ...body,
    '</CreditNote>',
  ]);
}

// ─── Yardımcılar ─────────────────────────────────────────────────────────────

/** Kodu alınmış onay; taslakta kod henüz yoksa onay yok sayılır. */
function givenApproval(
  approval: SimpleExpenseReceiptApprovalInput | undefined,
): SimpleExpenseReceiptApprovalInput | undefined {
  return approval && isNonEmpty(approval.method) && isNonEmpty(approval.code) ? approval : undefined;
}

/** Düzenleyen — sağlayıcı bilgisi onun `cac:Contact`ına eklenir. */
function issuerBody(
  issuer: PartyInput,
  approval: SimpleExpenseReceiptApprovalInput | undefined,
): PartyBodyModel {
  return {
    websiteUri: issuer.websiteUri,
    identifiers: [
      { value: issuer.vknTckn, schemeId: issuer.taxIdType },
      ...(issuer.additionalIdentifiers ?? []),
    ],
    name: issuer.name,
    address: issuer,
    taxOffice: issuer.taxOffice,
    registrationName: issuer.registrationName,
    contact: {
      telephone: issuer.telephone,
      telefax: issuer.telefax,
      email: issuer.email,
      otherCommunications: providerChannels(approval),
    },
    person:
      issuer.taxIdType === 'TCKN'
        ? { firstName: issuer.firstName, familyName: issuer.familyName, middleName: issuer.middleName }
        : undefined,
  };
}

/** Kodu üreten sağlayıcı — adı ya da VKN'si eksikse yazılmaz. */
function providerChannels(
  approval: SimpleExpenseReceiptApprovalInput | undefined,
): OtherCommunicationModel[] {
  const provider = approval?.provider;
  if (!approval || !isNonEmpty(provider?.name) || !isNonEmpty(provider?.taxId)) return [];
  return [
    {
      channelName: PROVIDER_CHANNEL[approval.method],
      channelText: provider.name,
      value: provider.taxId,
    },
  ];
}

/** Gerçek kişi — `approval` yalnız onayı veren kişi için geçirilir. */
function personBody(
  person: ExpenseReceiptPersonInput,
  approval: SimpleExpenseReceiptApprovalInput | undefined,
): PartyBodyModel {
  const contact: ContactModel = { telephone: person.telephone, email: person.email };
  if (approval) {
    contact.id = approval.code;
    contact.name = approval.method;
    if (isNonEmpty(approval.phone)) contact.telephone = approval.phone;
  }

  return {
    identifiers: [{ value: person.identityNumber, schemeId: person.identityScheme }],
    // İl ya da ilçe eksikse adres yazılmaz; eksiği doğrulama bildirir.
    address: isNonEmpty(person.cityName) && isNonEmpty(person.citySubdivisionName) ? person : undefined,
    taxOffice: person.taxOffice,
    contact,
    // Adsız taslakta `familyName` '.' gelir; tek başına yazılmaz.
    person: isNonEmpty(person.firstName)
      ? { firstName: person.firstName, familyName: person.familyName }
      : undefined,
  };
}

/** Kargo firması — beş alandan biri eksikse yazılmaz. */
function cargoBody(cargo: SimpleExpenseReceiptCargoInput | undefined): PartyBodyModel | undefined {
  if (!cargo) return undefined;
  const { taxId, name, licenseNumber, city, district } = cargo;
  if (![taxId, name, licenseNumber, city, district].every(isNonEmpty)) return undefined;
  return {
    industryClassificationCode: { name: CARGO_LICENSE_NAME, value: licenseNumber },
    identifiers: [{ value: taxId, schemeId: resolveTaxIdType(taxId) }],
    name,
    address: { citySubdivisionName: district, cityName: city, country: 'Türkiye' },
  };
}

function isUndocumented({ invoiceDocumentReference: reference }: BillingReferenceInput): boolean {
  return reference.schemeId === UNDOCUMENTED_RETURN_KIND;
}

/** Türü, tarihi ve (belgesiz iade dışında) numarası dolu iade bağı. */
function isCompleteReference(billingReference: BillingReferenceInput): boolean {
  const { id, issueDate, schemeId } = billingReference.invoiceDocumentReference;
  return isNonEmpty(schemeId) && isNonEmpty(issueDate) && (isNonEmpty(id) || isUndocumented(billingReference));
}

/**
 * İade bağı. Belgesiz iadede GİB `cbc:ID`yi boş değerle ister; ortak bileşen boş
 * kimlikte hata verdiği için o blok burada kurulur. Verilen numara yazılmaz.
 */
function serializeReturnReference(reference: BillingReferenceInput, indent: string): string {
  if (!isUndocumented(reference)) return serializeBillingReference(reference, indent);

  const { schemeId, issueDate } = reference.invoiceDocumentReference;
  const fields = emitInOrder(DOCUMENT_REFERENCE_SEQ, {
    ID: () => tag('cbc:ID', { attrs: { schemeID: schemeId ?? '' } }),
    IssueDate: () => cbcRequiredTag('IssueDate', issueDate, 'InvoiceDocumentReference'),
  });
  return [
    `${indent}<cac:BillingReference>`,
    `${indent.repeat(2)}<cac:InvoiceDocumentReference>`,
    ...fields.map(field => `${indent.repeat(3)}${field}`),
    `${indent.repeat(2)}</cac:InvoiceDocumentReference>`,
    `${indent}</cac:BillingReference>`,
  ].join('\n');
}
