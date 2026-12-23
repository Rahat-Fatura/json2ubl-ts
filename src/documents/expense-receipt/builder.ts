import type { BuilderOptions } from '../../types/builder-options';
import type { ValidationError } from '../../errors/ubl-build-error';
import type { ExpenseReceiptInput } from './input';
import { validateExpenseReceipt } from './rules';
import { serializeExpenseReceipt } from './shape';
import { UblDocumentBuilder } from '../shared/builder-base';

/**
 * e-Gider Pusulası XML oluşturucu — ham girdi yolu. Seçenekler, doğrulama
 * düzeyi ve `buildUnsafe` ortak `UblDocumentBuilder`dadır.
 *
 * @example
 * ```ts
 * const xml = new ExpenseReceiptBuilder().build(receiptInput);
 * ```
 */
export class ExpenseReceiptBuilder extends UblDocumentBuilder<ExpenseReceiptInput> {
  constructor(options?: BuilderOptions) {
    super(options);
  }

  protected serialize(input: ExpenseReceiptInput): string {
    return serializeExpenseReceipt(
      input,
      this.options.prettyPrint,
      this.options.includeUblExtensions,
    );
  }

  protected runValidation(input: ExpenseReceiptInput): ValidationError[] {
    return validateExpenseReceipt(input);
  }
}
