/**
 * e-Gider Pusulası katmanı — `CreditNote` köklü belge tanımı.
 *
 * Bağımlılık tek yönlüdür: `documents/expense-receipt → documents/shared → ubltr/ →
 * ubl/`. Kardeş belge türleri buradan import edilmez (`__tests__/layering.test.ts`).
 */

export type {
  ExpenseReceiptInput,
  ExpenseReceiptPersonInput,
  ExpenseReceiptLineInput,
  ExpenseReceiptTaxTotalInput,
  ExpenseReceiptTaxSubtotalInput,
  ExpenseReceiptTaxTypeCode,
} from './input';
export { EXPENSE_RECEIPT_TAX_TYPE_CODES, VAT_CODE, INCOME_TAX_WITHHOLDING_CODE } from './input';

export type {
  SimpleExpenseReceiptInput,
  SimpleExpenseReceiptLineInput,
  SimpleExpenseReceiptPersonInput,
  SimpleExpenseReceiptReturnReferenceInput,
  SimpleExpenseReceiptCargoInput,
  SimpleExpenseReceiptProviderInput,
  SimpleExpenseReceiptApprovalInput,
  ExpenseReceiptType,
  ExpenseReceiptReturnKind,
  ExpenseReceiptApprovalMethod,
} from './simple-input';

export { serializeExpenseReceipt } from './shape';

export type { ExpenseReceiptValidationStage } from './bindings';
export { expenseReceiptHeaderBindings } from './bindings';

export type { ExpenseReceiptValidateOptions } from './rules';
export { validateExpenseReceipt } from './rules';

export type { ExpenseReceiptAmountChain, ExpenseReceiptTotals } from './totals';
export { expenseReceiptTotals } from './totals';

export type {
  CalculatedExpenseReceipt,
  CalculatedExpenseReceiptLine,
  CalculatedExpenseReceiptTax,
} from './mapper';
export { calculateExpenseReceipt, mapSimpleToExpenseReceiptInput } from './mapper';

export { ExpenseReceiptBuilder } from './builder';
export { SimpleExpenseReceiptBuilder } from './simple-builder';
export type {
  SimpleExpenseReceiptBuilderOptions,
  SimpleExpenseReceiptBuildResult,
} from './simple-builder';

export { ExpenseReceiptSession } from './session';
export type {
  ExpenseReceiptSessionEvents,
  ExpenseReceiptSessionEventName,
  ExpenseReceiptSessionOptions,
  ExpenseReceiptUnsetScope,
  ExpenseReceiptIdentificationParty,
  ExpenseReceiptPathErrorCode,
  ExpenseReceiptPathErrorPayload,
  ExpenseReceiptFieldChangedPayload,
  ExpenseReceiptLineFieldChangedPayload,
} from './session';

export {
  ExpenseReceiptSessionPaths,
  EXPENSE_RECEIPT_KNOWN_PATH_TEMPLATES,
  EXPENSE_RECEIPT_READ_ONLY_PATHS,
} from './session-paths.generated';
export type {
  ExpenseReceiptSessionPathMap,
  ExpenseReceiptSessionUpdateOverloads,
} from './session-paths.generated';
