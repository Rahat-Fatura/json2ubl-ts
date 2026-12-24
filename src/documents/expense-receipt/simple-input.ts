/**
 * Basitleştirilmiş e-Gider Pusulası giriş tipleri.
 *
 * Çağıran yalnız iş verisini verir; hesap, kimlik türü ve UBL dönüşümü
 * kütüphanededir. Pusulayı ALICI düzenler (e-MM ile aynı rol terslemesi):
 * `issuer` belgeyi düzenleyen, `counterparty` malı satan ya da iade eden kişidir.
 *
 * Alanlar açık yazılır (`Omit`/`Pick` yok): oturum yol üreteci bu dosyayı okur.
 */

import type { SimplePartyInput } from '../../calculator/simple-types';
import type { EArchiveSendMethod } from '../../ubltr/mapping/earsiv-mapping';

/** `SATIS`: KDV mükellefi olmayan kişiden alım ya da depozitolu ambalajın geri alınması. `IADE`: nihai tüketicinin iadesi. */
export type ExpenseReceiptType = 'SATIS' | 'IADE';

/** İade edilen satışın belgesi. `BELGESIZ`: satışın belgesi yok, yalnız tarihi biliniyor. */
export type ExpenseReceiptReturnKind = 'EARSIV_FATURA' | 'SATIS_FISI' | 'BELGESIZ';

/** Kişinin onay yöntemi: SMS kodu ya da iade kodu. */
export type ExpenseReceiptApprovalMethod = 'SMS' | 'IADEKODU';

/** Gerçek kişi — karşı taraf ya da iadeyi getiren. */
export interface SimpleExpenseReceiptPersonInput {
  /** TCKN — `passportNumber` yoksa zorunlu. */
  taxNumber?: string;
  /** Pasaport numarası — doluysa kimlik `PASAPORTNO` yazılır. */
  passportNumber?: string;
  /** Ad soyad — son kelime soyaddır. */
  name: string;
  /** Adres. */
  address?: string;
  /** İlçe — zorunlu, varsayılanı yoktur. */
  district: string;
  /** İl — zorunlu, varsayılanı yoktur. */
  city: string;
  /** Ülke — TCKN'li kişide varsayılan "Türkiye"; pasaportluda zorunlu. */
  country?: string;
  /** Posta kodu. */
  zipCode?: string;
  /** Vergi dairesi. */
  taxOffice?: string;
  /** Telefon. */
  phone?: string;
  /** E-posta. */
  email?: string;
}

/** İadenin bağlandığı satış. */
export interface SimpleExpenseReceiptReturnReferenceInput {
  /** Belge türü — referansın `schemeID` değeri. */
  kind: ExpenseReceiptReturnKind;
  /** Belge numarası — `BELGESIZ` iadede yazılmaz, öbür türlerde zorunludur. */
  number?: string;
  /** Belgenin tarihi, `BELGESIZ` iadede satışın tarihi — `YYYY-MM-DD`. */
  date: string;
}

/** İadeyi taşıyan kargo firması. */
export interface SimpleExpenseReceiptCargoInput {
  /** VKN — 10 hane (rapor şeması TCKN kabul etmez). */
  taxId: string;
  /** Unvan. */
  name: string;
  /** Yetki belgesi numarası (`YETKIBELGENO`). */
  licenseNumber: string;
  /** İl. */
  city: string;
  /** İlçe. */
  district: string;
}

/** Onay kodunu üreten sağlayıcı. */
export interface SimpleExpenseReceiptProviderInput {
  /** Unvan. */
  name: string;
  /** VKN — 10 hane (rapor şeması TCKN kabul etmez). */
  taxId: string;
}

/** Kişinin onayı. */
export interface SimpleExpenseReceiptApprovalInput {
  /** Onay yöntemi. */
  method: ExpenseReceiptApprovalMethod;
  /** Onay kodu — metindir, baştaki sıfırlar korunur. */
  code: string;
  /** Kodun gittiği telefon — verilmezse onay verenin telefonu kullanılır. */
  phone?: string;
  /** Kodu üreten sağlayıcı. */
  provider: SimpleExpenseReceiptProviderInput;
}

/** e-Gider Pusulası kalemi (basit). */
export interface SimpleExpenseReceiptLineInput {
  /** Mal ya da hizmet adı — zorunlu. */
  name: string;
  /** Miktar — zorunlu. */
  quantity: number;
  /** Birim fiyat (KDV hariç) — zorunlu. */
  price: number;
  /** Birim kodu (Türkçe ad ya da UBL kodu) — varsayılan "Adet". */
  unitCode?: string;
  /** KDV oranı (%) — verilmezse `0015` satırı %0 ile yazılır. */
  vatPercent?: number;
  /** Gelir vergisi stopajı oranı (%) — verilmezse `0003` satırı yazılmaz. */
  incomeTaxWithholdingPercent?: number;
  /** İskonto oranı (%). */
  allowancePercent?: number;
  /** Ürün açıklaması — `cac:Item/cbc:Description`. */
  description?: string;
  /** Satır notu — `cac:CreditNoteLine/cbc:Note`. */
  note?: string;
}

/** e-Gider Pusulası belgesi (basit). */
export interface SimpleExpenseReceiptInput {
  /** Belge tipi. */
  type: ExpenseReceiptType;
  /** Belge numarası — taslakta boş olabilir, gönderim anında verilir. */
  documentNumber?: string;
  /** ETTN — verilmezse üretilir. */
  uuid?: string;
  /** Düzenleme tarihi+saati: `YYYY-MM-DDTHH:mm:ss` — verilmezse "şimdi". */
  datetime?: string;
  /** Teslim tarihi — `YYYY-MM-DD`; verilmezse düzenleme tarihi. */
  deliveryDate?: string;
  /** Para birimi — varsayılan `TRY`. */
  currencyCode?: string;
  /** Kur — TRY dışı belgede zorunlu. */
  exchangeRate?: number;
  /** Belgeyi düzenleyen (`cac:AccountingSupplierParty`). */
  issuer: SimplePartyInput;
  /** Malı satan ya da iade eden kişi (`cac:AccountingCustomerParty`). */
  counterparty: SimpleExpenseReceiptPersonInput;
  /** İadeyi müşteri adına getiren kişi — yalnız `IADE`. */
  returnedBy?: SimpleExpenseReceiptPersonInput;
  /** İade edilen satışın belgesi — yalnız `IADE`. */
  returnReference?: SimpleExpenseReceiptReturnReferenceInput;
  /** Kargo firması — yalnız `IADE`. */
  cargo?: SimpleExpenseReceiptCargoInput;
  /** Kalemler. */
  lines: SimpleExpenseReceiptLineInput[];
  /** Kişinin onayı — taslakta boş olabilir. */
  approval?: SimpleExpenseReceiptApprovalInput;
  /** Belge notları. */
  notes?: string[];
  /** Gönderim şekli — `EXT_SEND_METHOD` referansı olarak yazılır. */
  sendMethod?: EArchiveSendMethod;
}
