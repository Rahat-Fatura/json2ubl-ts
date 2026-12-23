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
  /**
   * Σ (satır tutarı + KDV − stopaj). Fatura da satır satır toplar; ara toplamlardan
   * hesaplamak yarım kuruş sınırında faturadan 1 kuruş farklı sonuç verir.
   */
  payableAmount: number;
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
  const { grossAmount, vatTotal, withholdingTotal, allowanceTotal, payableAmount } = chain;

  return {
    lineExtensionAmount: grossAmount,
    // Belge seviyesi iskonto üretilmez → TaxExclusive ≡ LineExtension.
    taxExclusiveAmount: grossAmount,
    taxInclusiveAmount: payableAmount,
    allowanceTotalAmount: allowanceTotal,
    payableAmount,
    taxTotalAmount: vatTotal + withholdingTotal,
    vatTotalAmount: vatTotal,
    withholdingTotalAmount: withholdingTotal,
  };
}
