/**
 * `SimpleExpenseReceiptBuilder` — basit JSON'dan e-Gider Pusulası XML'i.
 *
 * Akış e-MM ile aynıdır: hesap → ham girdi (mapper) → `ExpenseReceiptBuilder`
 * (doğrulama ve serileştirme). Pusulaya özgü kurallar ham katmanda denetlenir.
 */

import type { BuilderOptions } from '../../types/builder-options';
import type { ExpenseReceiptInput } from './input';
import type { SimpleExpenseReceiptInput } from './simple-input';
import type { CalculatedExpenseReceipt } from './mapper';
import { calculateExpenseReceipt, mapSimpleToExpenseReceiptInput } from './mapper';
import { ExpenseReceiptBuilder } from './builder';

export interface SimpleExpenseReceiptBuilderOptions extends BuilderOptions {
  /** `true` ise hesaplama ve ham girdi de döner (hata ayıklama). */
  returnCalculation?: boolean;
}

export interface SimpleExpenseReceiptBuildResult {
  /** Üretilen UBL XML. */
  xml: string;
  /** Hesaplama sonucu (`returnCalculation: true` ise). */
  calculation?: CalculatedExpenseReceipt;
  /** Dönüştürülmüş ham girdi (`returnCalculation: true` ise). */
  receiptInput?: ExpenseReceiptInput;
}

export class SimpleExpenseReceiptBuilder {
  private readonly options: SimpleExpenseReceiptBuilderOptions;
  private readonly receiptBuilder: ExpenseReceiptBuilder;

  constructor(options?: Partial<SimpleExpenseReceiptBuilderOptions>) {
    this.options = {
      prettyPrint: true,
      indentSize: 2,
      xmlDeclaration: true,
      validationLevel: 'basic',
      returnCalculation: false,
      ...options,
    };
    this.receiptBuilder = new ExpenseReceiptBuilder(this.options);
  }

  /** Basit girdiden XML üretir. */
  build(input: SimpleExpenseReceiptInput): SimpleExpenseReceiptBuildResult {
    const calculation = calculateExpenseReceipt(input);
    const receiptInput = mapSimpleToExpenseReceiptInput(input, calculation);
    return this.result(this.receiptBuilder.build(receiptInput), calculation, receiptInput);
  }

  /** Doğrulamasız XML üretir (taslak önizlemesi, test). */
  buildUnsafe(input: SimpleExpenseReceiptInput): SimpleExpenseReceiptBuildResult {
    const calculation = calculateExpenseReceipt(input);
    const receiptInput = mapSimpleToExpenseReceiptInput(input, calculation);
    const unsafe = new ExpenseReceiptBuilder({ ...this.options, validationLevel: 'none' });
    return this.result(unsafe.build(receiptInput), calculation, receiptInput);
  }

  /** Yalnız hesaplar — XML üretmez. */
  calculate(input: SimpleExpenseReceiptInput): CalculatedExpenseReceipt {
    return calculateExpenseReceipt(input);
  }

  /** Yalnız ham girdiye çevirir — XML üretmez. */
  toReceiptInput(input: SimpleExpenseReceiptInput): ExpenseReceiptInput {
    return mapSimpleToExpenseReceiptInput(input);
  }

  private result(
    xml: string,
    calculation: CalculatedExpenseReceipt,
    receiptInput: ExpenseReceiptInput,
  ): SimpleExpenseReceiptBuildResult {
    const result: SimpleExpenseReceiptBuildResult = { xml };
    if (this.options.returnCalculation) {
      result.calculation = calculation;
      result.receiptInput = receiptInput;
    }
    return result;
  }
}
