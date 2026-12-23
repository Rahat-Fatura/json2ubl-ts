/**
 * e-Gider Pusulası TOPLAM ZİNCİRİ.
 *
 * ```
 *   Satır toplamı        LineExtensionAmount ( = TaxExclusiveAmount, iskonto sonrası)
 * + KDV                  TaxSubtotal[0015]
 * − Gelir V. Stopajı     TaxSubtotal[0003]
 * = Ödenecek Tutar       TaxInclusiveAmount ≡ PayableAmount
 * ```
 *
 * `TaxInclusiveAmount` e-MM'deki gibi ödenecek tutara eşittir; farkı KDV'nin
 * eklenmesidir (iadede asıl satışın KDV'si de geri ödenir).
 */

/** Zincirin ham bileşenleri — iki vergi de pozitif tutar olarak verilir. */
export interface ExpenseReceiptAmountChain {
  /** Σ satır tutarı (iskonto sonrası). */
  grossAmount: number;
  /** Σ KDV (`0015`). */
  vatTotal: number;
  /** Σ stopaj (`0003`). */
  withholdingTotal: number;
  /** Σ satır iskontosu. */
  allowanceTotal: number;
}

/** Zincirin çözülmüş hâli. */
export interface ExpenseReceiptTotals {
  lineExtensionAmount: number;
  taxExclusiveAmount: number;
  /** Satır toplamı + KDV − stopaj; `payableAmount` ile aynı sayı. */
  taxInclusiveAmount: number;
  allowanceTotalAmount: number;
  /** Kişiye ödenecek tutar. */
  payableAmount: number;
  /** `cac:TaxTotal/cbc:TaxAmount` — alt toplamların toplamı (KDV + stopaj). */
  taxTotalAmount: number;
  vatTotalAmount: number;
  withholdingTotalAmount: number;
}

/** Zinciri çözer. Yuvarlama yapmaz — biçimlendirme serileştiricinin işidir. */
export function expenseReceiptTotals(chain: ExpenseReceiptAmountChain): ExpenseReceiptTotals {
  const { grossAmount, vatTotal, withholdingTotal, allowanceTotal } = chain;
  const payable = grossAmount + vatTotal - withholdingTotal;

  return {
    lineExtensionAmount: grossAmount,
    // Belge seviyesi iskonto üretilmez → TaxExclusive ≡ LineExtension.
    taxExclusiveAmount: grossAmount,
    taxInclusiveAmount: payable,
    allowanceTotalAmount: allowanceTotal,
    payableAmount: payable,
    taxTotalAmount: vatTotal + withholdingTotal,
    vatTotalAmount: vatTotal,
    withholdingTotalAmount: withholdingTotal,
  };
}
