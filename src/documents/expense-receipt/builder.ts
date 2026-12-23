import type { BuilderOptions } from '../../types/builder-options';
import type { ValidationError } from '../../errors/ubl-build-error';
import type { ExpenseReceiptInput } from './input';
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

  /** Belge kuralları henüz bağlı değildir; `rules.ts` ile gelecek. */
  protected runValidation(_input: ExpenseReceiptInput): ValidationError[] {
    return [];
  }
}
