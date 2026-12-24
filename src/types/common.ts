import type { TaxIdType } from './enums';

/** Taraf kimlik bilgisi (ek tanımlayıcılar için) */
export interface PartyIdentifierInput {
  schemeId: string;
  value: string;
}

/** Taraf bilgileri — §1.5 Party kuralları */
export interface PartyInput {
  /** 10 hane VKN veya 11 hane TCKN */
  vknTckn: string;
  taxIdType: TaxIdType;
  /** Ek tanımlayıcılar (HIZMETNO, MUSTERINO, SEVKIYATNO vb.) */
  additionalIdentifiers?: PartyIdentifierInput[];

  /** Tüzel kişi adı — VKN ise zorunlu */
  name?: string;
  /** Gerçek kişi adı — TCKN ise zorunlu */
  firstName?: string;
  middleName?: string;
  /** Gerçek kişi soyadı — TCKN ise zorunlu */
  familyName?: string;

  /** Adres bilgileri */
  streetName?: string;
  buildingName?: string;
  buildingNumber?: string;
  room?: string;
  /** Apartman / blok adı — B-98 */
  blockName?: string;
  /** Mahalle / district — B-98 */
  district?: string;
  /** Posta kutusu — B-98 */
  postbox?: string;
  citySubdivisionName?: string;
  cityName?: string;
  postalZone?: string;
  region?: string;
  /** Ülke adı — cac:Country/cbc:Name */
  country?: string;
  /** Ülke kodu ISO 3166-1 alpha-2 — cac:Country/cbc:IdentificationCode (B-100) */
  countryCode?: string;

  /** Vergi dairesi adı */
  taxOffice?: string;

  /** İletişim bilgileri */
  telephone?: string;
  telefax?: string;
  email?: string;
  websiteUri?: string;

  /** Tüzel kişilik kayıt adı — §3.3 IHRACAT için */
  registrationName?: string;

  /** Uyruk — §3.4 YOLCUBERABERFATURA Person için */
  nationalityId?: string;
  /**
   * Pasaport numarası — §3.4 YOLCUBERABERFATURA.
   * `cac:Person/cac:IdentityDocumentReference/cbc:ID`.
   *
   * Normatif: Gümrük İşlemleri Kılavuzu V1.8 §4.2.1 (BuyerCustomerParty) —
   * «IdentityDocumentReference/ID: Pasaport numarası zorunludur.»
   */
  passportId?: string;
  /**
   * Pasaportun VERİLDİĞİ (düzenlenme) tarihi — `YYYY-MM-DD`.
   * `cac:Person/cac:IdentityDocumentReference/cbc:IssueDate`.
   *
   * 🔴 Bu ibraz/satış tarihi DEĞİLDİR. Normatif lafız (Gümrük İşlemleri
   * Kılavuzu V1.8 §4.2.1): «IdentityDocumentReference/IssueDate: Pasaportun
   * verildiği tarih zorunludur. Tarih yazılamıyorsa 2005-01-01 sabit değeri
   * yazılabilir.» Alt sınır UBL-TR Common Schematron §170 ile uyumludur
   * (`IssueDate >= 2005-01-01`), kılavuzun sabiti bu yüzden 2005-01-01'dir.
   *
   * XSD kanıtı: `DocumentReferenceType/cbc:IssueDate` **1..1** — pasaport
   * numarası verilip tarih verilmezse GİB «"IdentityDocumentReference"
   * elementinin içeriği eksik. Zorunlu element(ler): IssueDate» der.
   */
  passportIssueDate?: string;
}

/** BuyerCustomerParty — §3.3 IHRACAT / §3.4 YOLCUBERABERFATURA / §3.6 KAMU */
export interface BuyerCustomerInput {
  /** PARTYTYPE schemeID değeri (IHRACAT: EXPORT, YOLCU: TAXFREE, KAMU: undefined) */
  partyType?: 'EXPORT' | 'TAXFREE';
  party: PartyInput;
}

/**
 * TaxRepresentativeParty — §3.4 YOLCUBERABERFATURA "Aracı Kurum Bilgileri".
 *
 * Normatif (Gümrük İşlemleri Kılavuzu V1.8 §4.2.1): ARACIKURUMVKN ve
 * ARACIKURUMETIKET zorunlu, `PartyName/Name` aracı kurumun unvanı,
 * "Postal Adres: Aracı kurumun adres bilgileri".
 */
export interface TaxRepresentativeInput {
  /** Aracı kurum VKN veya TCKN (10-11 hane) */
  intermediaryVknTckn: string;
  /** Aracı kurum etiket adı */
  intermediaryLabel: string;
  /** Ek tanımlayıcılar */
  additionalIdentifiers?: PartyIdentifierInput[];
  /** Aracı kurum tüzel adı — B-37 cac:PartyName/cbc:Name */
  name?: string;
  /**
   * Aracı kurum posta adresi — B-37 `cac:PostalAddress`.
   *
   * ⚠️ TİPTE opsiyonel, XSD'de 1..1: `cac:TaxRepresentativeParty` bir UBL
   * `PartyType`tır ve `cac:PostalAddress` onda ZORUNLUDUR. Düğüm yazılıp adres
   * verilmezse `partyPostalAddressCardinalityRule` (S3) hata verir — tip
   * opsiyonelliği yalnız "aracı kurum hiç yoksa" hâli içindir.
   */
  postalAddress?: AddressInput;
}

/** Vergi alt toplam */
export interface TaxSubtotalInput {
  /** Matrah (vergiye tabi tutar) */
  taxableAmount: number;
  /** Vergi tutarı */
  taxAmount: number;
  /** Vergi yüzdesi */
  percent?: number;
  /** Hesaplama sıra numarası */
  calculationSequenceNumeric?: number;
  /** Vergi tipi kodu (ör: 0015=KDV) */
  taxTypeCode: string;
  /** Vergi tipi adı (ör: KDV) */
  taxTypeName?: string;
  /** Vergi muafiyet sebebi kodu — §2.3 ISTISNA, §2.4 OZELMATRAH, §2.5 IHRACKAYITLI */
  taxExemptionReasonCode?: string;
  /** Vergi muafiyet sebebi açıklaması */
  taxExemptionReason?: string;
}

/** Vergi toplam */
export interface TaxTotalInput {
  taxAmount: number;
  taxSubtotals: TaxSubtotalInput[];
}

/** Tevkifat vergi toplam — §2.2 */
export interface WithholdingTaxTotalInput {
  taxAmount: number;
  taxSubtotals: WithholdingTaxSubtotalInput[];
}

/** Tevkifat vergi alt toplam */
export interface WithholdingTaxSubtotalInput {
  taxableAmount: number;
  taxAmount: number;
  percent: number;
  taxTypeCode: string;
  taxTypeName?: string;
}

/** Parasal toplamlar — LegalMonetaryTotal */
export interface MonetaryTotalInput {
  /** Satır uzantı tutarı (vergi hariç satır toplamı) */
  lineExtensionAmount: number;
  /** Vergi hariç tutar */
  taxExclusiveAmount: number;
  /** Vergi dahil tutar */
  taxInclusiveAmount: number;
  /** Toplam indirim tutarı */
  allowanceTotalAmount?: number;
  /** Toplam ek yük tutarı */
  chargeTotalAmount?: number;
  /** Ödenecek tutar */
  payableAmount: number;
}

/** İndirim/Ek yük */
export interface AllowanceChargeInput {
  /** true=ek yük, false=indirim */
  chargeIndicator: boolean;
  /** Çarpan faktörü (yüzde) */
  multiplierFactorNumeric?: number;
  /** Tutar */
  amount: number;
  /** Baz tutar */
  baseAmount?: number;
  /** Sebep */
  reason?: string;
}

/** Fiyat bilgisi */
export interface PriceInput {
  priceAmount: number;
}

/** Ek ürün kimlik bilgisi — HKS, ILAC, TEKNOLOJI, IDIS senaryoları */
export interface AdditionalItemIdInput {
  /** schemeID: KUNYENO, ILAC, TIBBICIHAZ, DIGER, TELEFON, TABLET_PC, ETIKETNO vb. */
  schemeId: string;
  value: string;
}

/** Emtia sınıflandırması — §3.10 YATIRIMTESVIK */
export interface CommodityClassificationInput {
  /** 01=Makine/Teçhizat, 02=Yazılım, 03=Bina İnşaat, 04=Diğer */
  itemClassificationCode: string;
}

/** Ürün örneği — §3.10 YATIRIMTESVIK Kod 01 */
export interface ItemInstanceInput {
  productTraceId?: string;
  serialId?: string;
}

/**
 * Kalem ürün bilgileri.
 *
 * Alan sırası GİB UBL-TR 1.2.1 `ItemType` sekansını izler
 * (`xsdrt/common/UBL-CommonAggregateComponents-2.1.xsd`):
 *   Description → Name → Keyword → BrandName → ModelName
 *   → BuyersItemIdentification → SellersItemIdentification
 *   → ManufacturersItemIdentification → AdditionalItemIdentification
 *   → OriginCountry → CommodityClassification → ItemInstance
 * (GİB bu tipte OASIS UBL 2.1 göreli sırasını KORUMUŞTUR — B-101'deki
 * DeliveryType ters-çevirmesinin bir benzeri burada yoktur.)
 */
export interface ItemInput {
  /** Ürün adı — zorunlu, boş olamaz */
  name: string;
  description?: string;
  /** Marka adı — `cbc:BrandName` (B-102) */
  brandName?: string;
  /** Model adı — §3.10 YATIRIMTESVIK Kod 01 */
  modelName?: string;
  /** Alıcı ürün kodu — `cac:BuyersItemIdentification/cbc:ID` (B-102) */
  buyersItemIdentification?: string;
  /** Satıcı ürün kodu — `cac:SellersItemIdentification/cbc:ID` (B-102) */
  sellersItemIdentification?: string;
  /** Üretici ürün kodu — `cac:ManufacturersItemIdentification/cbc:ID` (B-102) */
  manufacturersItemIdentification?: string;
  /** Ek ürün kimlikleri — HKS, ILAC, TEKNOLOJI, IDIS */
  additionalItemIdentifications?: AdditionalItemIdInput[];
  /**
   * Menşe ülke adı — `cac:OriginCountry/cbc:Name` (B-102).
   *
   * GİB `CountryType`'ta `cbc:Name` **minOccurs=1**'dir; bu alan boşken
   * `originCountryCode` verilse bile `cac:OriginCountry` bloğu emit EDİLMEZ
   * (şema-geçersiz belge üretmemek için).
   */
  originCountryName?: string;
  /** Menşe ülke ISO 3166-1 alpha-2 kodu — `cac:OriginCountry/cbc:IdentificationCode` (B-102) */
  originCountryCode?: string;
  /** Emtia sınıflandırması — §3.10 YATIRIMTESVIK */
  commodityClassification?: CommodityClassificationInput;
  /** Ürün örnekleri — §3.10 YATIRIMTESVIK Kod 01 */
  itemInstances?: ItemInstanceInput[];
}

/** Belge referansı (genel amaçlı) — M6: parent opsiyonel, verilirse issueDate zorunlu (B-32). */
export interface DocumentReferenceInput {
  id: string;
  /** `cbc:ID/@schemeID` — e-Gider Pusulası: `EARSIV_FATURA` | `SATIS_FISI` | `BELGESIZ`. */
  schemeId?: string;
  /** XSD zorunlu (B-32) */
  issueDate: string;
  documentTypeCode?: string;
  documentType?: string;
  documentDescription?: string;
}

/** BillingReference — §2.1 IADE grubu */
export interface BillingReferenceInput {
  invoiceDocumentReference: DocumentReferenceInput;
}

/** OrderReference — M6: parent opsiyonel, verilirse issueDate zorunlu (B-33). */
export interface OrderReferenceInput {
  id: string;
  /** XSD zorunlu (B-33) */
  issueDate: string;
}

/** ContractDocumentReference — §3.10 YATIRIMTESVIK */
export interface ContractReferenceInput {
  /** YTBNO (6 haneli numerik) */
  id: string;
  /** schemeID: YTBNO */
  schemeId?: string;
  issueDate?: string;
}

/** AdditionalDocumentReference — XSLT vb. ek belgeler */
export interface AdditionalDocumentInput {
  id: string;
  /**
   * `cbc:ID/@schemeID` (Sprint 9). SARJ faturalarında `EnerjiESURaporIDCheck`
   * `schemeID="ESURaporID"` taşıyan en az bir referans zorunlu kılar.
   */
  schemeId?: string;
  issueDate?: string;
  documentTypeCode?: string;
  documentType?: string;
  documentDescription?: string;
  attachment?: AttachmentInput;
}

/** Ek — XSLT binary, harici referans */
export interface AttachmentInput {
  embeddedBinaryObject?: EmbeddedBinaryInput;
  externalReference?: ExternalReferenceInput;
}

export interface EmbeddedBinaryInput {
  content: string;
  mimeCode: string;
  encodingCode?: string;
  characterSetCode?: string;
  filename?: string;
}

export interface ExternalReferenceInput {
  uri: string;
}

/**
 * Teslimat bilgileri — §3.3 IHRACAT + B-101 e-Arşiv internet satışı.
 *
 * XML karşılığı: `cac:Delivery` (UBL-TR e-Fatura Kılavuzu §2.3.33, Invoice eleman 33, 0..n).
 * Alt eleman sırası DELIVERY_SEQ ile GİB UBL-TR `DeliveryType`'ına sabitlenmiştir.
 */
export interface DeliveryInput {
  /**
   * Gerçekleşen teslim tarihi — `cbc:ActualDeliveryDate` (YYYY-MM-DD).
   *
   * B-101: e-Arşiv raporunda `internetSatisBilgi/gonderiBilgileri/gonderimTarihi`
   * (kardinalite 1, v1.17'den beri zorunlu) bu alandan beslenir.
   */
  actualDeliveryDate?: string;
  deliveryAddress?: AddressInput;
  /**
   * Taşıyıcı taraf — `cac:CarrierParty`.
   *
   * B-101: e-Arşiv raporunda `internetSatisBilgi/gonderiBilgileri/gonderiTasiyan`
   * (kardinalite 1, `kisiType` = tüzel kişi VKN+unvan | gerçek kişi TCKN+ad soyad)
   * bu alandan beslenir. `taxIdType` VKN ise `name`, TCKN ise `firstName`/`familyName`
   * doldurulmalıdır.
   *
   * XSD sırası: `EstimatedDeliveryPeriod` sonrası, `DeliveryParty` ÖNCESİ (GİB UBL-TR).
   */
  carrierParty?: PartyInput;
  /**
   * Sevk olayı — `cac:Despatch` (gerçekleşen sevk tarihi/saati).
   *
   * İrsaliyede ZORUNLUDUR ve `cac:Shipment/cac:Delivery` altından yazılır;
   * faturada bugün kullanılmaz. Slot `DELIVERY_SEQ`te zaten vardı — irsaliye
   * tarafı `cac:Delivery`yi ELLE yazdığı için tabloya HİÇ uğramıyordu (S2b'de
   * iki üretici tekleşti).
   */
  despatch?: DespatchEventInput;
  deliveryTerms?: DeliveryTermsInput;
  shipment?: ShipmentInput;
}

/**
 * Sevk olayı — `cac:Despatch`. Sıra: `DELIVERY_DESPATCH_SEQ` (`DespatchType`).
 *
 * ⚠️ `DespatchType` ile belge kökü `DespatchAdviceType` AYNI ŞEY DEĞİLDİR.
 *
 * Blok verildiyse her iki alan da ZORUNLUDUR: tarihsiz/saatsiz bir sevk beyanı
 * irsaliyede anlamsızdır ve GİB kapısında reddedilir.
 */
export interface DespatchEventInput {
  /** Gerçekleşen sevk tarihi — `cbc:ActualDespatchDate` (YYYY-MM-DD). */
  actualDespatchDate: string;
  /** Gerçekleşen sevk saati — `cbc:ActualDespatchTime` (HH:mm:ss). */
  actualDespatchTime: string;
}

/**
 * `AddressType` alanlarının GEVŞEK şekli — tek adres serileştiricisinin girdisi.
 *
 * Neden ayrı: `PartyInput` adres alanlarını DÜZ taşır (ayrı bir `address`
 * nesnesi yoktur) ve orada il/ilçe opsiyoneldir; `AddressInput` ise ikisini
 * zorunlu kılar. İki şekil de aynı `ADDRESS_SEQ` gövdesinden geçmelidir —
 * S2b öncesinde bu gövdenin İKİ kopyası vardı (`delivery-serializer.serializeAddress`
 * ve `party-serializer.serializePostalAddress`), 12 emitter'ı birebir aynıydı.
 *
 * Zorunluluk TİPTE değil EMİT anında uygulanır (`cbcRequiredTag`), böylece iki
 * çağıran da aynı kapıdan geçer.
 */
export interface AddressFields {
  streetName?: string;
  buildingName?: string;
  buildingNumber?: string;
  room?: string;
  /** Apartman / blok adı — B-98 */
  blockName?: string;
  /** Mahalle / district — B-98 */
  district?: string;
  /** Posta kutusu — B-98 */
  postbox?: string;
  citySubdivisionName?: string;
  cityName?: string;
  postalZone?: string;
  region?: string;
  /** Ülke adı — cac:Country/cbc:Name */
  country?: string;
  /** Ülke kodu ISO 3166-1 alpha-2 — cac:Country/cbc:IdentificationCode (B-100) */
  countryCode?: string;
}

/** Adres bilgileri — M6: parent opsiyonel, verilirse cityName+citySubdivisionName zorunlu (B-35). */
export interface AddressInput extends AddressFields {
  /** İlçe adı — XSD zorunlu (B-35) */
  citySubdivisionName: string;
  /** Şehir adı — XSD zorunlu (B-35) */
  cityName: string;
}

/** Teslimat koşulları — §3.3 IHRACAT */
export interface DeliveryTermsInput {
  /** INCOTERMS kodu (CFR, CIF, FOB vb.) */
  id: string;
}

/** Sevkiyat bilgileri — §3.3 IHRACAT */
export interface ShipmentInput {
  transportModeCode?: string;
  goodsItems?: GoodsItemInput[];
  shipmentStages?: ShipmentStageInput[];
  transportHandlingUnits?: TransportHandlingUnitInput[];
}

export interface GoodsItemInput {
  requiredCustomsId?: string;
}

export interface ShipmentStageInput {
  transportModeCode?: string;
}

export interface TransportHandlingUnitInput {
  actualPackages?: ActualPackageInput[];
  /**
   * Gümrük beyannameleri — IHRACKAYITLI + 702 için zorunlu (B-07, B-14).
   * Schematron satır 322/451: CustomsDeclaration/IssuerParty/PartyIdentification
   * schemeID ∈ {SATICIDIBSATIRKOD, ALICIDIBSATIRKOD}.
   */
  customsDeclarations?: CustomsDeclarationInput[];
}

/**
 * Paket bilgisi — `cac:ActualPackage`.
 *
 * GİB UBL-TR `PackageType` sekansı: `cbc:ID` → `cbc:Quantity`
 * → ReturnableMaterialIndicator → PackageLevelCode → `cbc:PackagingTypeCode`
 * → PackingMaterial → ContainedPackage → GoodsItem → MeasurementDimension.
 * B-102: serializer bu sırayı `PACKAGE_SEQ` üzerinden uygular (önceden
 * PackagingTypeCode, Quantity'den ÖNCE yazılıyordu — şema-geçersiz).
 */
export interface ActualPackageInput {
  /** Paket kimliği — `cbc:ID` (B-102) */
  id?: string;
  packagingTypeCode?: string;
  quantity?: number;
}

/**
 * Gümrük beyannamesi — B-14 (Sprint 5.3).
 * IHRACKAYITLI + 702 senaryosu için `issuerParty.partyIdentifications`
 * en az bir `schemeID='ALICIDIBSATIRKOD'` 11 haneli girdi içermelidir.
 */
export interface CustomsDeclarationInput {
  id?: string;
  issuerParty?: CustomsDeclarationIssuerPartyInput;
}

export interface CustomsDeclarationIssuerPartyInput {
  partyIdentifications?: PartyIdentificationInput[];
  /**
   * UBL-TR `PartyType` bu bağlamda PartyIdentification + PartyName + PostalAddress
   * ÜÇÜNÜ birden zorunlu kılar (canlı XSD ile ölçüldü). Yalnız kimlik yazılan belge
   * «"IssuerParty" elementinin içeriği eksik» diye reddedilir.
   */
  name?: string;
  postalAddress?: AddressInput;
}

/** Taraf kimliği (schemeID'li) — CustomsDeclaration IssuerParty için */
export interface PartyIdentificationInput {
  /** Kimlik değeri (ör: 11 hane ALICIDIBSATIRKOD) */
  id: string;
  /** Şema tanımlayıcısı (SATICIDIBSATIRKOD | ALICIDIBSATIRKOD — Schematron satır 451) */
  schemeID: string;
}

/** Ödeme yöntemi — §3.6 KAMU. M6: parent opsiyonel, verilirse paymentMeansCode zorunlu (B-70). */
export interface PaymentMeansInput {
  /** XSD zorunlu (B-70) */
  paymentMeansCode: string;
  paymentDueDate?: string;
  paymentChannelCode?: string;
  payeeFinancialAccount?: FinancialAccountInput;
}

export interface FinancialAccountInput {
  /** IBAN — KAMU profili: ^TR\d{7}[A-Z0-9]{17}$ */
  id: string;
  currencyCode?: string;
  paymentNote?: string;
}

/**
 * Dönem bilgisi — `cac:InvoicePeriod`. Sıra: `PERIOD_SEQ`.
 *
 * `startTime`/`endTime` Sprint 9'da eklendi. Enerji/Şarj faturalarında
 * (SARJ/SARJANLIK) `EnerjiInvoicePeriodCheck` dördünü de zorunlu kılar; diğer
 * profillerde opsiyoneldir (XSD hepsinde izin verir).
 */
export interface PeriodInput {
  /** `cbc:StartDate` — YYYY-MM-DD */
  startDate?: string;
  /** `cbc:StartTime` — HH:mm:ss (Sprint 9) */
  startTime?: string;
  /** `cbc:EndDate` — YYYY-MM-DD */
  endDate?: string;
  /** `cbc:EndTime` — HH:mm:ss (Sprint 9) */
  endTime?: string;
  description?: string;
}

/** Ödeme koşulları */
export interface PaymentTermsInput {
  note?: string;
  penaltySurchargePercent?: number;
  amount?: number;
}

/** Döviz kuru — §1.3 */
export interface ExchangeRateInput {
  sourceCurrencyCode: string;
  targetCurrencyCode: string;
  calculationRate: number;
  date?: string;
}

/** Signature bilgisi — cac:Signature */
export interface SignatureInput {
  /** VKN veya TCKN değeri */
  id: string;
  /** Postal address ve diğer bilgiler için tam party */
  signatoryParty?: PartyInput;
  /** #Signature_{ID} referansı */
  digitalSignatureUri?: string;
}

/** Satır seviyesi teslimat — §3.3 IHRACAT satır seviyesi */
export interface LineDeliveryInput {
  deliveryTerms?: DeliveryTermsInput;
  deliveryAddress?: AddressInput;
  shipment?: ShipmentInput;
}
