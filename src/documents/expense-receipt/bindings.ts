/**
 * e-Gider Pusulası bağlama tabloları: hangi alan hangi yüklemle denetlenir.
 *
 * Künye tablosu e-MM'nin eşidir. Şematron `CreditNote` kökünde profil ve tip
 * kodunu denetlemez (e-MM'de ölçüldü); kapalı kümeleri bu tablo tutar.
 */

import type { ExpenseReceiptInput } from './input';
import type { ExpenseReceiptReturnKind } from './simple-input';
import type { BillingReferenceInput, PartyInput } from '../../types/common';
import { ExpenseReceiptProfileId, ExpenseReceiptTypeCode } from '../../types/enums';
import type { FieldBinding, FieldRule } from '../../ubltr/rules/field-rule';
import type { ValidationStage } from '../../ubltr/rules/shared/validation-stage';
import {
  documentIdRule,
  uuidRule,
  dateFormatRule,
  timeFormatRule,
  issueDateRangeRule,
  enumValueRule,
} from '../../ubltr/rules/global/common-field-rules';
import { invalidFormat, invalidValue } from '../../ubltr/rules/validation-result';
import { DATE_REGEX } from '../../ubltr/vocabulary/constants';

/** Doğrulama aşaması. `session`da numara ve onay henüz olmayabilir. */
export type ExpenseReceiptValidationStage = ValidationStage;

/** İade bağında kabul edilen belge türleri. */
const RETURN_KINDS: readonly ExpenseReceiptReturnKind[] = ['EARSIV_FATURA', 'SATIS_FISI'];

/** Künye bağlamaları — numara yalnız `document` aşamasında zorunludur. */
export function expenseReceiptHeaderBindings(
  stage: ExpenseReceiptValidationStage,
): readonly FieldBinding<ExpenseReceiptInput>[] {
  return [
    {
      path: 'id',
      select: r => r.id,
      presence: stage === 'document' ? 'required' : 'optional',
      missingMessage: 'Pusula numarası (cbc:ID) zorunludur',
      rules: [documentIdRule],
    },
    {
      path: 'uuid',
      select: r => r.uuid,
      presence: 'required',
      missingMessage: 'ETTN (cbc:UUID) zorunludur',
      rules: [uuidRule],
    },
    {
      path: 'profileId',
      select: r => r.profileId,
      presence: 'required',
      missingMessage: 'ProfileID (cbc:ProfileID) zorunludur',
      rules: [enumValueRule(Object.values(ExpenseReceiptProfileId))],
    },
    {
      path: 'receiptTypeCode',
      select: r => r.receiptTypeCode,
      presence: 'required',
      missingMessage: 'Belge tipi (cbc:CreditNoteTypeCode) zorunludur; SATIS ya da IADE seçin',
      rules: [enumValueRule(Object.values(ExpenseReceiptTypeCode))],
    },
    {
      path: 'issueDate',
      select: r => r.issueDate,
      presence: 'required',
      missingMessage: 'Düzenleme tarihi (cbc:IssueDate) zorunludur',
      rules: [dateFormatRule, issueDateRangeRule],
    },
    {
      path: 'issueTime',
      select: r => r.issueTime,
      presence: 'required',
      missingMessage: 'Düzenleme saati (cbc:IssueTime) zorunludur',
      rules: [timeFormatRule],
    },
    {
      path: 'actualDeliveryDate',
      select: r => r.actualDeliveryDate,
      presence: 'optional',
      rules: [dateFormatRule],
    },
  ];
}

/** `enumValueRule` biçim hatası verir; tür için kod `INVALID_VALUE`dur. */
const returnKindRule: FieldRule = (value, { path }) =>
  RETURN_KINDS.includes(value as ExpenseReceiptReturnKind)
    ? []
    : [
        {
          ...invalidValue(path, RETURN_KINDS.join('|'), value),
          message: 'İade edilen belge e-Arşiv fatura ya da satış fişi olmalıdır; belgesiz iade desteklenmez',
        },
      ];

/** 3 haneli birim kodu + 13 haneli sıra. */
const EARSIV_INVOICE_NUMBER_REGEX = /^[A-Z0-9]{3}[0-9]{13}$/;

const invoiceNumberRule: FieldRule = (value, { path }) =>
  EARSIV_INVOICE_NUMBER_REGEX.test(value)
    ? []
    : [
        {
          ...invalidFormat(path, '3 büyük harf ya da rakam + 13 rakam', value),
          message:
            'e-Arşiv fatura numarası 16 hanedir: 3 büyük harf ya da rakam, ardından 13 rakam; numarayı faturadaki gibi yazın',
        },
      ];

/** Satış, iadesinden sonra olamaz; aynı gün olabilir. */
function notAfterIssueDateRule(issueDate: string): FieldRule {
  return (value, { path }) =>
    // Bozuk düzenleme tarihi kendi alanında bildirilir, onunla karşılaştırılmaz.
    !DATE_REGEX.test(issueDate) || value <= issueDate
      ? []
      : [
          {
            ...invalidValue(path, `≤ ${issueDate}`, value),
            message:
              'İade edilen belgenin tarihi pusulanın düzenleme tarihinden sonra olamaz; belgenin üzerindeki tarihi yazın',
          },
        ];
}

/**
 * Düzenleyenin pusulaya özgü zorunlu alanları (VUK 509 GT IV.6.3/a: vergi dairesi
 * ve adres). Ortak `validateParty` bunları aramaz; öbür belgeler değişmez.
 */
export const EXPENSE_RECEIPT_ISSUER_BINDINGS: readonly FieldBinding<PartyInput>[] = [
  {
    path: 'issuer.taxOffice',
    select: p => p.taxOffice,
    presence: 'required',
    missingMessage: 'Düzenleyenin vergi dairesi eksik; vergi dairesini girin',
    rules: [],
  },
  {
    path: 'issuer.streetName',
    select: p => p.streetName,
    presence: 'required',
    missingMessage: 'Düzenleyenin açık adresi eksik; mahalle, cadde ve kapı numarasını girin',
    rules: [],
  },
];

/** Tek bir iade bağının bağlamaları. Numara biçimi yalnız e-Arşiv faturada denetlenir. */
export function returnReferenceBindings(
  index: number,
  kind: string | undefined,
  issueDate: string,
): readonly FieldBinding<BillingReferenceInput>[] {
  const at = `billingReferences[${index}].invoiceDocumentReference`;
  return [
    {
      path: `${at}.schemeId`,
      select: r => r.invoiceDocumentReference?.schemeId,
      presence: 'required',
      missingMessage: 'İade edilen belgenin türü eksik; EARSIV_FATURA ya da SATIS_FISI yazın',
      rules: [returnKindRule],
    },
    {
      path: `${at}.id`,
      select: r => r.invoiceDocumentReference?.id,
      presence: 'required',
      missingMessage: 'İade edilen belgenin numarası eksik; fatura ya da fiş numarasını yazın',
      rules: kind === 'EARSIV_FATURA' ? [invoiceNumberRule] : [],
    },
    {
      path: `${at}.issueDate`,
      select: r => r.invoiceDocumentReference?.issueDate,
      presence: 'required',
      missingMessage: 'İade edilen belgenin tarihi eksik; YYYY-AA-GG biçiminde yazın',
      rules: [dateFormatRule, notAfterIssueDateRule(issueDate)],
    },
  ];
}
