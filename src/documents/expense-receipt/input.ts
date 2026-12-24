/**
 * e-Gider Pusulası HAM girdi sözleşmesi — KATMAN 3.
 *
 * Kök `CreditNote`, profil `GIDERPUSULASI`. Pusulayı ALICI düzenler:
 *
 *   | Gerçek rol                    | UBL yeri                      | Ad             |
 *   |-------------------------------|-------------------------------|----------------|
 *   | Belgeyi düzenleyen            | `cac:AccountingSupplierParty` | `issuer`       |
 *   | Malı satan / iade eden kişi   | `cac:AccountingCustomerParty` | `counterparty` |
 *   | İadeyi onun adına getiren     | `cac:BuyerCustomerParty`      | `returnedBy`   |
 *
 * Vergi düzlemi iki koddur ve yönleri terstir: `0015` ödenecek tutara eklenir,
 * `0003` düşer (`totals.ts`).
 */

import type { ExpenseReceiptProfileId, ExpenseReceiptTypeCode } from '../../types/enums';
import type {
  AddressFields,
  AdditionalDocumentInput,
  AllowanceChargeInput,
  BillingReferenceInput,
  ExchangeRateInput,
  ItemInput,
  MonetaryTotalInput,
  PartyInput,
  PriceInput,
} from '../../types/common';
import type {
  SimpleExpenseReceiptApprovalInput,
  SimpleExpenseReceiptCargoInput,
} from './simple-input';

/** Pusulada kullanılabilen vergi kodlarının kapalı kümesi — sıra emit sırasıdır. */
export const EXPENSE_RECEIPT_TAX_TYPE_CODES = ['0015', '0003'] as const;

/** Pusula vergi kodu — `EXPENSE_RECEIPT_TAX_TYPE_CODES` üyesi. */
export type ExpenseReceiptTaxTypeCode = (typeof EXPENSE_RECEIPT_TAX_TYPE_CODES)[number];

/** KDV — her satırda yazılır, oran verilmezse %0. */
export const VAT_CODE = '0015';
/** Gelir vergisi stopajı (GVK 94/13) — yalnız SATIS'ta; oran 0 ya da boşsa yazılmaz. */
export const INCOME_TAX_WITHHOLDING_CODE = '0003';

/** Gerçek kişi. Pasaportluda da ad soyad taşınır; bu yüzden `PartyInput` değildir. */
export interface ExpenseReceiptPersonInput extends AddressFields {
  identityScheme: 'TCKN' | 'PASAPORTNO';
  identityNumber: string;
  /** Pasaportla birlikte verilen TCKN — XML'e yazılmaz, doğrulama ret eder. */
  otherIdentityNumber?: string;
  firstName: string;
  familyName: string;
  taxOffice?: string;
  telephone?: string;
  email?: string;
}

/** Vergi alt toplamı. */
export interface ExpenseReceiptTaxSubtotalInput {
  /** Matrah — iki kod için de satır tutarı. */
  taxableAmount: number;
  /** Vergi tutarı — pozitif yazılır; yönü toplam zincirinde çözülür. */
  taxAmount: number;
  percent?: number;
  taxTypeCode: ExpenseReceiptTaxTypeCode;
  taxTypeName?: string;
}

/** Vergi toplamı — tek `cac:TaxTotal`, N alt toplam. */
export interface ExpenseReceiptTaxTotalInput {
  /** Alt toplamların toplamı (KDV + stopaj). */
  taxAmount: number;
  taxSubtotals: ExpenseReceiptTaxSubtotalInput[];
}

/** e-Gider Pusulası kalemi — `cac:CreditNoteLine`. */
export interface ExpenseReceiptLineInput {
  /** Satır numarası (numerik dizgi). */
  id: string;
  /** Satır notları — `cbc:Note`. */
  notes?: string[];
  /** Miktar — `cbc:CreditedQuantity`. */
  creditedQuantity: number;
  /** Birim kodu (UnitCodeList). */
  unitCode: string;
  /** Satır tutarı (iskonto sonrası) — `cbc:LineExtensionAmount`. */
  lineExtensionAmount: number;
  /** Satır vergi toplamı. */
  taxTotal: ExpenseReceiptTaxTotalInput;
  /** Mal/hizmet bilgileri. */
  item: ItemInput;
  /** Birim fiyat. */
  price: PriceInput;
  /** Satır iskontosu. */
  allowanceCharges?: AllowanceChargeInput[];
}

/** e-Gider Pusulası ham girdisi. */
export interface ExpenseReceiptInput {
  /** Belge numarası. */
  id: string;
  /** ETTN — UUID v4 biçimi. */
  uuid: string;
  /** Profil — tek değer (`GIDERPUSULASI`). */
  profileId: ExpenseReceiptProfileId;
  /** Belge tipi — `cbc:CreditNoteTypeCode`. */
  receiptTypeCode: ExpenseReceiptTypeCode;
  /** Düzenleme tarihi: `YYYY-MM-DD`. */
  issueDate: string;
  /** Düzenleme saati: `HH:mm:ss`. */
  issueTime: string;
  /** Para birimi kodu (CurrencyCodeList). */
  currencyCode: string;
  /** Belge notları. */
  notes?: string[];
  /** Teslim tarihi — `cac:Delivery/cbc:ActualDeliveryDate`. */
  actualDeliveryDate?: string;
  /** Döviz kuru — TRY dışı belgede zorunlu. */
  exchangeRate?: ExchangeRateInput;
  /** Belgeyi düzenleyen. */
  issuer: PartyInput;
  /** Malı satan ya da iade eden kişi. */
  counterparty: ExpenseReceiptPersonInput;
  /** İadeyi müşteri adına getiren kişi. */
  returnedBy?: ExpenseReceiptPersonInput;
  /** İade edilen satışın belgesi — `schemeId` `EARSIV_FATURA` | `SATIS_FISI` | `BELGESIZ` (numarasız). */
  billingReferences?: BillingReferenceInput[];
  /** Kargo firması — `cac:Delivery/cac:DeliveryParty`. */
  cargo?: SimpleExpenseReceiptCargoInput;
  /** Onay — kod onay verenin, sağlayıcı düzenleyenin `cac:Contact`ına yazılır. */
  approval?: SimpleExpenseReceiptApprovalInput;
  /** Ek belge referansları (`EXT_SEND_METHOD`). */
  additionalDocuments?: AdditionalDocumentInput[];
  /** Belge seviyesi vergi toplamı. */
  taxTotal: ExpenseReceiptTaxTotalInput;
  /** Parasal toplamlar. */
  legalMonetaryTotal: MonetaryTotalInput;
  /** Kalemler — en az bir tane. */
  lines: ExpenseReceiptLineInput[];
}
