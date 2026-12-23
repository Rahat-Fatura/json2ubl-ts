/**
 * `ExpenseReceiptSession` — EventEmitter tabanlı reaktif e-Gider Pusulası oturumu.
 *
 * ```ts
 * const session = new ExpenseReceiptSession();
 * session.update(ExpenseReceiptSessionPaths.type, 'IADE');
 * session.update(ExpenseReceiptSessionPaths.counterpartyTaxNumber, '11111111110');
 * session.addLine({ name: 'Ayakkabı', quantity: 1, price: 750, vatPercent: 20 });
 * session.validate(); // onay ve numara yokluğu bu aşamada hata değildir
 * ```
 *
 * Gövde ortaktır (`session/document-session.ts`); bu dosya adaptörü, `update()`
 * overload'larını ve pusulaya özgü dönüş tiplerini verir.
 *
 * Ek kimlik (`setIdentifications`) yalnız `issuer` içindir: kişilerin tek kimliği
 * vardır (`taxNumber` ya da `passportNumber`), ikincisi belgeye yazılmaz.
 */

import type { SimpleExpenseReceiptInput, SimpleExpenseReceiptLineInput } from './simple-input';
import type { ExpenseReceiptInput } from './input';
import type { CalculatedExpenseReceipt } from './mapper';
import { calculateExpenseReceipt, mapSimpleToExpenseReceiptInput } from './mapper';
import { validateExpenseReceipt } from './rules';
import { ExpenseReceiptBuilder } from './builder';
import type { ExpenseReceiptSessionUpdateOverloads } from './session-paths.generated';
import {
  EXPENSE_RECEIPT_KNOWN_PATH_TEMPLATES,
  EXPENSE_RECEIPT_READ_ONLY_PATHS,
} from './session-paths.generated';
import type {
  DocumentSessionAdapter,
  DocumentFieldChangedPayload,
  DocumentLineFieldChangedPayload,
} from '../../session/document-session';
import { DocumentSession, emptySessionParty } from '../../session/document-session';
import type { ValidationError } from '../../errors/ubl-build-error';
import type {
  SessionPathErrorCode,
  SessionPathErrorPayload,
  ValidationWarning,
} from '../../session';

// ─── Olay sözleşmesi ────────────────────────────────────────────────────────

/** Yol hatası kodları — çekirdeğin kendisi; pusulanın ek kısıtı yoktur. */
export type ExpenseReceiptPathErrorCode = SessionPathErrorCode;

/** Yol hatası yükü — çekirdek sözleşmenin aynısı. */
export type ExpenseReceiptPathErrorPayload =
  SessionPathErrorPayload<ExpenseReceiptPathErrorCode>;

/** Alan değişimi yükü — ortak sözleşmenin adlandırılmış hâli. */
export interface ExpenseReceiptFieldChangedPayload extends DocumentFieldChangedPayload {}

/** Kalem alanı değişimi yükü — ortak sözleşmenin adlandırılmış hâli. */
export interface ExpenseReceiptLineFieldChangedPayload extends DocumentLineFieldChangedPayload {}

export interface ExpenseReceiptSessionEvents {
  /** Satır eklendi. */
  'line-added': { index: number; line: SimpleExpenseReceiptLineInput };
  /** Satır güncellendi. */
  'line-updated': { index: number; line: SimpleExpenseReceiptLineInput };
  /** Satır silindi. */
  'line-removed': { index: number };
  /** Doğrulama uyarıları değişti. */
  'warnings': ValidationWarning[];
  /** Herhangi bir veri değişikliği (debounce için). */
  'changed': SimpleExpenseReceiptInput;
  /** Toplam zinciri yeniden hesaplandı. */
  'calculated': CalculatedExpenseReceipt;
  /** Beklenmeyen çalışma-zamanı istisnası (yol reddi için `path-error` kullanılır). */
  'error': Error;
  /** Yol tabanlı güncelleme reddedildi — 4 katmanlı kapı sonrası. */
  'path-error': ExpenseReceiptPathErrorPayload;
  /** Doğrulayıcı boru hattının ham çıktısı. */
  'validation-error': ValidationError[];
  /** Her başarılı `update()` sonrası ilk yayılan olay. */
  'field-changed': ExpenseReceiptFieldChangedPayload;
  /** `lines[i].X` yollarında ek olarak yayılır. */
  'line-field-changed': ExpenseReceiptLineFieldChangedPayload;
}

export type ExpenseReceiptSessionEventName = keyof ExpenseReceiptSessionEvents;

/**
 * `unset(scope)` ile temizlenebilir isteğe bağlı alanlar. Alt nesneler (kargo,
 * onay…) bütünüyle silinir. `type`, `issuer`, `counterparty` ve `lines` zorunludur.
 */
export type ExpenseReceiptUnsetScope =
  | 'notes'
  | 'documentNumber'
  | 'deliveryDate'
  | 'exchangeRate'
  | 'sendMethod'
  | 'returnedBy'
  | 'returnReference'
  | 'cargo'
  | 'approval';

/** `removeIdentification` / `setIdentifications` seçicisi — yalnız düzenleyen. */
export type ExpenseReceiptIdentificationParty = 'issuer';

export interface ExpenseReceiptSessionOptions {
  initialInput?: Partial<SimpleExpenseReceiptInput>;
}

/** Ortak oturum gövdesinin belge türünü tanıdığı tek nokta. */
const EXPENSE_RECEIPT_ADAPTER: DocumentSessionAdapter<
  SimpleExpenseReceiptInput,
  CalculatedExpenseReceipt,
  ExpenseReceiptInput,
  ExpenseReceiptIdentificationParty
> = {
  emptyInput: () => ({
    type: 'SATIS',
    issuer: emptySessionParty(),
    counterparty: emptySessionParty(),
    lines: [],
  }),
  partyFields: ['issuer'],
  calculate: calculateExpenseReceipt,
  toRawInput: mapSimpleToExpenseReceiptInput,
  validateSession: raw => validateExpenseReceipt(raw, { stage: 'session' }),
  buildXml: (raw, validationLevel) =>
    new ExpenseReceiptBuilder({ prettyPrint: true, validationLevel }).build(raw),
  knownPathTemplates: EXPENSE_RECEIPT_KNOWN_PATH_TEMPLATES,
  readOnlyPaths: EXPENSE_RECEIPT_READ_ONLY_PATHS,
};

/** Üretilen yol overload'larını sınıfa enjekte eder (declaration merging). */
export interface ExpenseReceiptSession extends ExpenseReceiptSessionUpdateOverloads {}

export class ExpenseReceiptSession extends DocumentSession<
  SimpleExpenseReceiptInput,
  SimpleExpenseReceiptLineInput,
  CalculatedExpenseReceipt,
  ExpenseReceiptInput,
  ExpenseReceiptUnsetScope,
  ExpenseReceiptIdentificationParty
> {
  constructor(options?: ExpenseReceiptSessionOptions) {
    super(EXPENSE_RECEIPT_ADAPTER, options?.initialInput);
  }

  /** Dar overload'lar için sınıfın kendisinde bildirilir (TS2320); gövde ortaktır. */
  update(path: string, value: unknown): void {
    super.update(path, value);
  }

  /** Toplam zincirini hesaplar (XML üretmez). */
  calculate(): CalculatedExpenseReceipt {
    return this.calculateInternal();
  }

  /** Ham `ExpenseReceiptInput`a çevirir. */
  toReceiptInput(): ExpenseReceiptInput {
    return this.toRawInputInternal();
  }
}
