# CHANGELOG

Tüm önemli değişiklikler bu dosyada belgelenir. Format [Keep a Changelog](https://keepachangelog.com/tr/1.1.0/) 1.1.0, sürümleme [SemVer](https://semver.org/lang/tr/).

## [5.4.0] — yayımlanmadı

> **e-Gider Pusulası (`GIDERPUSULASI`, `SATIS` / `IADE`).** Var olan belgelerin
> XML'i, tipleri ve doğrulaması değişmez.

### Eklenen

- `SimpleExpenseReceiptBuilder`, `ExpenseReceiptBuilder`, `ExpenseReceiptSession`,
  `calculateExpenseReceipt`, `validateExpenseReceipt` ve `ExpenseReceipt*` tipleri
  (README §11). Kod, sağlayıcı, iade belgesi, iadeyi getiren kişi ve kargo firması
  GİB e-Gider Pusulası Teknik Kılavuzu V1.0'daki yerlerine yazılır.
- `ExpenseReceiptProfileId` ve `ExpenseReceiptTypeCode` enum'ları.
- Doğrulama kodları: `EXPENSE_RECEIPT_IDENTITY_INVALID`, `_IDENTITY_PLACEHOLDER`,
  `_RETURN_REFERENCE_REQUIRED`, `_RETURN_REFERENCE_MULTIPLE`, `_FIELD_NOT_ALLOWED`,
  `_CARGO_INCOMPLETE`, `_CARGO_REQUIRES_RETURN_CODE`, `_APPROVAL_REQUIRED`,
  `_APPROVAL_METHOD_NOT_ALLOWED`, `_VAT_AND_WITHHOLDING`.
- Miktar sıfırdan büyük, fiyat negatif olmayan, iskonto ve oranlar 0–100 arasında olmalıdır.
  Kargo firması ve onay sağlayıcısı 10 haneli VKN ile tanımlanır.
- Mevzuatın zorunlu tuttuğu bilgiler eksikse belge kurulmaz (VUK 234/2, VUK 509 GT IV.6.3):
  karşı tarafın açık adresi, düzenleyenin vergi dairesi ve açık adresi. İadeyi getirenin
  açık adresi isteğe bağlıdır. Kural yalnız pusuladadır.
- İade edilen belgenin tarihi düzenleme tarihinden sonra olamaz; e-Arşiv fatura numarası
  3 büyük harf ya da rakam + 13 rakamdır, satış fişi numarası serbesttir.
- Belgesi olmayan satışın iadesi (`returnReference.kind: 'BELGESIZ'`): `cbc:ID` boş, `cbc:IssueDate`
  satışın tarihidir. İade edenin ve iadeyi getirenin TCKN'sinde kontrol haneleri aranır.

### Bilinen durum

- GİB UBL-TR paketindeki genel şematron pusulanın iki alanını reddeder:
  `cbc:ChannelCode`'da kod listesi dışındaki sağlayıcı adı ve tek kimliği
  `PASAPORTNO` olan müşteri. GİB'in pusula örnekleri `ChannelCode`'a sağlayıcı adını
  yazar, pusula raporunun şeması da `pasaportNo`'yu tanır; doğrulayıcınız bu profilde
  iki kuralı gevşetmelidir.

## [5.3.1] — 2026-11-10

- **e-İrsaliye çekici plakası şemaları GİB listesine indirildi (T-KOD-9, GT-03).**
  `cbc:LicensePlateID/@schemeID` artık yalnız `PLAKA` ve `YABANCIPLAKA` kabul eder
  (`UBL-TR_Codelist.xml:37`, paket 24.08.2026). `DORSE`, `DORSEPLAKA`, `YABANCIDORSE`
  ve `YABANCIDORSEPLAKA` çekici plakasında reddedilir ve plaka zorunluluğunu
  karşılamaz; bu belgeyi GİB TEST 1150 ile reddediyordu. Bu dört şema dorse
  düğümünde (`TransportEquipment/cbc:ID`, `:38`) geçerlidir, o düğüm değişmedi.
  `LicensePlateSchemeId` ve `SimpleLicensePlateScheme` daraldı; dorse için yeni
  `SimpleTrailerPlateScheme` tipi eklendi (`trailerPlates[].scheme` artık `PLAKA` ve
  `YABANCIPLAKA` almaz). Geçerli belgelerin XML'i değişmez. Sürüm politikasına göre
  daraltma MAJOR kapsamındadır; GİB'in reddettiği değerleri kapattığı için istenerek
  5.3.1 olarak çıktı.

## [5.3.0] — 2026-11-09

> **İstisna kodları GİB kod listesiyle eşit ve kendi vergilerinin alt toplamına
> yazılıyor; vazgeçilen KDV kaleminde KDV dışı vergiler toplama giriyor.** GİB
> düzeltme planı Dalga 7 (T-KOD-2, T-KOD-8, KN-092) ve bağımsız incelemenin
> düzeltmeleri. Kütüphane fikstürlerinin XML'i **birebir aynı** (1.230 koşum).
> Çıktı yalnız şu iki durumda değişir: YATIRIMTESVIK + ISTISNA ya da
> EARSIVFATURA + YTBISTISNA belgesinde KDV dışı vergi taşıyan kalemin toplamları,
> ve yeni istisna kodlarının kullanıldığı belgeler.

### Eklenen — eksik 10 istisna kodu (T-KOD-2)

GİB `UBL-TR_Codelist.xml` (paket 24.08.2026) istisna listelerinde olup
kütüphanede olmayan kodlar eklendi. 5.2.0'da bu kodlarla katı kurulum
`UNKNOWN_EXEMPTION_CODE` veriyordu, `isValidExemptionCode` `false` dönüyordu.

| Kod | Ad (Kod Listeleri v1.43) | `type` | Yazıldığı alt toplam |
|---|---|---|---|
| 101 | İhracat İstisnası | `OTV` | ÖTV %0 |
| 102 | Diplomatik İstisna | `OTV` | ÖTV %0 |
| 103 | Askeri Amaçlı İstisna | `OTV` | ÖTV %0 |
| 104 | Petrol Arama Faaliyetlerinde Bulunanlara Yapılan Teslimler | `OTV` | ÖTV %0 |
| 105 | Uluslararası Anlaşmadan Doğan İstisna | `OTV` | ÖTV %0 |
| 106 | Diğer İstisnalar | `OTV` | ÖTV %0 |
| 107 | 7/a Maddesi Kapsamında Yapılan Teslimler | `OTV` | ÖTV %0 |
| 108 | Geçici 5. Madde Kapsamında Yapılan Teslimler | `OTV` | ÖTV %0 |
| 001 | Diplomatik İstisna (konaklama vergisi) | `KONAKLAMA` (yeni değer) | konaklama vergisi (0059) %0 |
| 501 | İstisna Kodu 501 (GİB adı yok) | `KDV`, `meaningUnpublished: true` | KDV |

- **Hangi fatura tiplerinde:** GİB on kodun hepsini
  `$istisnaTaxExemptionReasonCodeType` listesine koyar; Common şematronu
  (`TaxExemptionReasonCodeCheck`) o listedeki kodu belge vergi özetinde yalnız
  ISTISNA, IADE, IHRACKAYITLI, SGK, YTBISTISNA ve YTBIADE tiplerinde kabul eder.
  Kütüphanede `documentType: 'ISTISNA'`; matris, seçim listesi ve katı kurulum
  bunu izler.
- **001 ve KONAKLAMAVERGISI:** kod listesi özetindeki eşleme tablosu 001'i
  KONAKLAMAVERGISI tipine bağlar, ama şematron bu tipte belge düzeyi 001'i
  reddeder. Canlı şematronda ölçüldü: KONAKLAMAVERGISI + 0059 %0 + 001 →
  `TaxExemptionReasonCodeCheck`: "Uyumsuz fatura tipi: 'KONAKLAMAVERGISI'. Vergi
  istisna muhafiyet kodu : '001' için fatura tipi
  ISTISNA,IADE,IHRACKAYITLI,SGK,YTBIADE veya YTBISTISNA olabilir." Kütüphane de
  bu tipte `INVALID_EXEMPTION_FOR_TYPE` verir.
- **501:** GİB listesinde var, anlamı hiçbir GİB belgesinde tanımlı değil.
  Kütüphane geçerli kabul eder. `ExemptionDefinition` yeni isteğe bağlı
  `meaningUnpublished` alanını taşır; bugün yalnız 501'de `true`.
  **Adı belgeye `cbc:TaxExemptionReason` olarak yazılır.** Common şematronu
  İSTİSNA'da KDV tutarı 0 olan 0015 alt toplamında gerekçeyi zorunlu ve boş
  olmayan ister (`TaxExemptionReasonCheck`, `TaxExemptionReasonCodeCheck`);
  yalnız kod yazmak mümkün değildir. GİB adı olmadığı için ad anlam iddia
  etmez: "İstisna Kodu 501".
- Testler kod kümelerini paketteki XML'den okur (bütün kodlar, istisna, özel
  matrah, ihraç kayıtlı); on kodun her biri TEMELFATURA İSTİSNA'da, kendi
  vergisinin alt toplamında, katı kurulumdan ve canlı şematrondan geçer
  (`__tests__/calculator/exemption-gib-codelist.test.ts`).

### Eklenen — KDV dışı vergide istisna kodu: `taxes[].exemptionCode`

GİB pratiği: ÖTV istisnasında "fatura tipi olarak İSTİSNA seçilip ÖTV 0 geçilir
ve ilgili ÖTV istisna kodu seçilir" (GİB forumu, bug 28107 ve 26888). 5.2.0'ın
tek giriş yolu `kdvExemptionCode`du, yani her istisna kodu KDV alt toplamına
yazılıyordu.

- Yeni isteğe bağlı `SimpleLineTaxInput.exemptionCode`. Kod o verginin kalem ve
  belge alt toplamına adıyla (`TaxExemptionReason`) yazılır: ÖTV (0071,
  0073–0077) %0 → 101–108 ya da 151; konaklama vergisi (0059) %0 → 001.
  `SessionPaths.lineTaxExemptionCode(i, ti)`.
- Hesap motoru alt toplamı (vergi kodu, oran, istisna kodu) ile gruplar:
  aynı ÖTV oranında 101 ve 102 taşıyan kalemler ayrı alt toplam olur.
  `CalculatedTaxSubtotal.exemptionCode` yeni isteğe bağlı alan. Kodsuz
  girdide gruplama anahtarı ve çıktı 5.2.0 ile aynıdır.
- Yeni dışa açık `getExemptionTypeForTax(vergiKodu)`: '0015' → 'KDV', ÖTV
  kodları → 'OTV', '0059' → 'KONAKLAMA', öbürleri `undefined`. Cephe 364 → 365.
- Yeni hatalar (builder `basic` + `strict`, `InvoiceSession.validate()`):
  - `EXEMPTION_TAX_TYPE_MISMATCH` — kod verginin türüne uymuyor: ÖTV ya da
    konaklama kodu KDV alt toplamında (`kdvExemptionCode: '101'`) ya da başka
    vergide; KDV kodu (301 …) ÖTV/konaklama alt toplamında; istisna kodu
    alamayan vergide (1047 …) kod.
  - `TAX_EXEMPTION_REQUIRES_ZERO_PERCENT` — `exemptionCode` oranı 0 olmayan
    vergide.
- **151 istisnası (geriye uyum):** 151 "ÖTV — İstisna Olmayan Diğer"dir ve doğru
  yeri ÖTV %0 alt toplamıdır. 5.2.0 onu `kdvExemptionCode` ile KDV alt
  toplamında kabul ediyordu; reddetmek önceden geçerli girdiyi kırardı. KDV'de
  kabul edilmeye ve KDV seçicisinde sunulmaya devam eder.
- Canlı şematron (24.08.2026): İSTİSNA + KDV %0 (301) + ÖTV 0071 %0 (101)
  geçer; İSTİSNA + KDV %0 (310) + 0059 %0 (001) geçer
  (`__tests__/calculator/non-kdv-tax-exemption.test.ts`).

### Eklenen — `getAvailableExemptions` vergi türü parametresi

`getAvailableExemptions(tip, vergiTürü?)` ve
`InvoiceSession.getAvailableExemptions(vergiTürü?)`. Varsayılan (ya da `'KDV'`)
KDV istisna kodu seçicisinin listesidir ve `uiState.availableExemptions` budur:
KDV alt toplamında kabul edilen kodlar. **5.2.0 listeleri aynen korunur; tek
fark 501'in eklenmesidir.** 101–108 ve 001 KDV listesine girmez; `'OTV'`,
`'KONAKLAMA'` ve `'SGK'` açık süzgeçtir:

| Çağrı | 5.2.0 | Bu sürüm |
|---|---|---|
| `getAvailableExemptions('SATIS')` (ve SATIŞ grubu tipler) | 151, 351, 555 | aynı |
| `getAvailableExemptions('SGK')` | SGK sembolik kodları + İSTİSNA kodları | aynı + 501 |
| `getAvailableExemptions('ISTISNA')` (ve İSTİSNA kodlarını sunan tipler) | 201–350 | aynı + 501 |
| `getAvailableExemptions('ISTISNA', 'OTV')` | — | 101–108 |
| `getAvailableExemptions('SATIS', 'OTV')` | — | 151 |
| `getAvailableExemptions('ISTISNA', 'KONAKLAMA')` | — | 001 |
| `getAvailableExemptions('SGK', 'SGK')` | — | 7 SGK sembolik kodu |

20 fatura tipinin hepsinde `getAvailableExemptions(tip)` ve
`uiState.availableExemptions` 5.2.0 kaynağından dondurulmuş listelerle
karşılaştırılır (`__tests__/calculator/available-exemptions-5.2.0.test.ts`,
`__tests__/fixtures/available-exemptions/5.2.0.json`): çıkan kod yok, sıra
aynı, eklenen yalnız 501.

### Düzeltilen — vazgeçilen KDV kaleminde KDV dışı vergiler toplamdan düşüyordu (KN-092)

YATIRIMTESVIK + ISTISNA ve EARSIVFATURA + YTBISTISNA kaleminde GİB yalnız
vazgeçilen KDV'yi (`CalculationSequenceNumeric = -1`) fatura tutarı
hesabının dışında bırakır (Yatırım Teşvik kılavuzu V1.1 §2.1.4).
`calculateDocument` ise kalemin **bütün** vergilerini atlıyordu, satır
`TaxTotal/TaxAmount` koşulsuz 0 yazılıyordu. Fiyat 1.000, KDV %20 kalemde:

| Kalem vergisi | 5.2.0 Payable / TaxAmount | Bu sürüm |
|---|---|---|
| yalnız KDV | 1.000,00 / 0,00 | 1.000,00 / 0,00 (değişmedi) |
| ÖTV 0071 %10 | 1.000,00 / 0,00 | **1.100,00 / 100,00** |
| stopaj 0003 %10 | 1.000,00 / 0,00 | **900,00 / 100,00** |
| KDV tevkifatı 9015 %50 | 1.000,00 / 0,00 | 1.000,00 / 0,00 (değişmedi) |

- Yeni yüklem `phantomLineCountedTaxes` (iç işlev, dışa açık değil): toplam
  dışında kalan yalnız KDV (0015) ve matrahı hesaplanan KDV olan vergiler
  (`baseIsCalculatedVat`, bugün 9015). Öbür vergiler fantomsuz yoldaki
  işaretleriyle girer (ÖTV ekler, stopaj düşer).
- Hesap motoru (`TaxInclusiveAmount`, `PayableAmount`, belge `TaxAmount`) ve
  XML eşleyicisi (satır `TaxAmount`) aynı yüklemi okur. KDV alt toplamının -1
  işareti ve vazgeçilen KDV tutarı değişmedi.
- Regresyon testi 30 KDV dışı vergi kodunu dört fantom fikstüründe sınar;
  beklenti bağımsızdır: aynı kalemlerle fantomsuz belgenin (e-Fatura SATIŞ,
  e-Arşiv YTBSATIŞ) hesabı eksi vazgeçilen KDV ve 9015
  (`__tests__/calculator/phantom-kdv-other-taxes.test.ts`).

### Testler — ülke kodları (T-KOD-8)

Kütüphanede ülke adı → kod eşlemesi **yoktur**: kod addan türetilmez,
`cbc:IdentificationCode` yalnız çağıranın `countryCode` /
`originCountryCode` değeriyle ve olduğu gibi yazılır. `SimpleInvoiceInput`
ülke kodu alanı taşımaz. GİB `$CountryCodeList`'in tamamı (254 değer, ISO
dışı `CTR` dahil) `cac:Country` ve `cac:OriginCountry` altına harfi harfine
geçer; basit girdide ülke adından kod üretilmez
(`__tests__/utils/country-codes-gib.test.ts`). Kod değişikliği yok.

### Çıktı değişimi

Ölçüm (main 374ce6b ↔ bu dal, aynı girdiler):

| Örneklem | Koşum | XML birebir aynı |
|---|---|---|
| Kütüphane fikstürleri (`examples/` 33, `examples-matrix/` geçerli 113 + geçersiz 49, golden 10; 4 fantom fikstürü dahil) × `strict`/`basic`/`none` × builder/oturum | 1.230 | 1.230 |
| 4 fantom fikstürü × 30 KDV dışı vergi kodu, %10, `none` | 120 | 4 (yalnız 9015) |
| İSTİSNA, `kdvExemptionCode` = yeni 10 kodun her biri, `none` | 10 | 0 |
| İSTİSNA, `taxes[].exemptionCode` (0071 + 101, 0059 + 001), `none` | 2 | 0 |

- **Fantom kalem:** değişen 116 XML'de değişen eleman yalnız belge ve satır
  `TaxTotal/TaxAmount`, `TaxInclusiveAmount`, `PayableAmount` ve yazıyla tutar
  notu (`cbc:Note`). %1 ve %33 oranlarıyla aynı tarama aynı eleman kümesini
  verdi. Katı kurulumun hükmü 120 durumun 120'sinde aynı (4171 iki sürümde de
  başka kuralla red). Canlı şematron hükmü 120'sinde aynı (116 geçer → geçer,
  4171'de 4 red → red); şematron toplam eşitliğini denetlemez.
- **Yeni kodlar `kdvExemptionCode`ta, `validationLevel: 'none'`:** main kodu
  KDV alt toplamına `cbc:TaxExemptionReason` **olmadan** yazıyordu (kod
  tanımsızdı, adı yoktu); canlı şematron 10'unda da `TaxExemptionReasonCheck`
  ile reddediyordu. Bu dal adı da yazar ("İhracat İstisnası", 501'de "İstisna
  Kodu 501"); şematron vergi türünü denetlemediği için geçer. `basic`/`strict`te
  101–108 ve 001 bu yerde `EXEMPTION_TAX_TYPE_MISMATCH` alır (main'de
  `UNKNOWN_EXEMPTION_CODE`); 501 geçer.
- **`taxes[].exemptionCode`:** main alanı tanımıyor, ÖTV/konaklama alt toplamını
  kodsuz yazıyordu; bu dal kod ve adı yazar.

### Açık kalanlar (bu sürümde değiştirilmedi)

- `getAvailableExemptions('TEVKIFATIADE')` ve `('YTBTEVKIFATIADE')` İSTİSNA
  kodlarını sunuyor (`invoice-rules.ts`, IADE grubu `case`'i), ama matris ve
  şematron bu tiplerde onları reddediyor.
- 9015 fantom kalemde toplam dışında kalır ama -1 taşımaz; şematron -1'i yalnız
  0015'te arar.
- Elle kurulmuş `InvoiceInput`ta (doğrudan `InvoiceBuilder`) ÖTV/konaklama alt
  toplamındaki **KDV** istisna kodu reddedilmez: 5.2.0 bunu kabul ediyordu ve
  şematron geçiriyor; reddetmek MAJOR olur. Basit girdi yolunda
  (`taxes[].exemptionCode`) reddedilir.
- 151'in KDV alt toplamında kabulü geriye uyum içindir; bir sonraki MAJOR'da
  kaldırılabilir.
- 151 ve SGK sembolik kodları (SAGLIK_ECZ, SAGLIK_HAS, SAGLIK_OPT, SAGLIK_MED,
  ABONELIK, MAL_HIZMET, DIGER) KDV seçicisinde kalır. İkisi de KDV alt
  toplamında kabul ediliyor ve kütüphanenin ürettiği XML canlı şematrondan
  geçiyor. Seçiciden çıkarılmaları tüketicide ÖTV satır seçicisi geldikten
  sonra, ayrı bir sürümde ve sahip kararıyla yapılır.

### Sürüm önerisi: MINOR

`docs/surum-politikasi.md` §1:

- XML çıktısı değişiyor (KN-092, yasaya aykırı toplamın düzeltilmesi; yeni
  kodların adı) → en az MINOR, "Çıktı değişimi" yukarıda.
- Önceden geçerli olup artık hata veren girdi yok: yeni hatalar yalnız 5.2.0'da
  tanımsız olan kodlarda (101–108, 001, eskiden `UNKNOWN_EXEMPTION_CODE`) ve
  yeni `exemptionCode` alanında çıkar; 151 KDV'de kabul edilmeye devam eder.
- Kaldırılan ya da daralan ad yok. Eklenenler: `ExemptionDefinition.
  meaningUnpublished`, `type` birliğine `'KONAKLAMA'`,
  `SimpleLineTaxInput.exemptionCode`, `CalculatedTaxSubtotal.exemptionCode`,
  `getAvailableExemptions`'a isteğe bağlı ikinci parametre,
  `getExemptionTypeForTax`. `getAvailableExemptions` varsayılan listeleri 5.2.0
  ile aynı, yalnız 501 eklendi (20 tipte test edildi); hiçbir liste daralmadı.

### Tüketici için

- **KDV seçicisi:** `uiState.availableExemptions` 5.2.0 ile aynı, yalnız 501
  eklendi. 501'i (`meaningUnpublished === true`) seçim listesinde gösterme.
- **ÖTV/konaklama kalemi:** vergi satırına istisna kodu seçicisi eklenirse
  seçenekler `getAvailableExemptions(tip, getExemptionTypeForTax(vergiKodu))`;
  kod `taxes[i].exemptionCode`a, oran 0 ile yazılır.
- `ExemptionDefinition.type` üzerinde her değeri ele alan (`never` denetimli)
  bir `switch` varsa `'KONAKLAMA'` eklenmelidir.
- ÖTV ya da stopaj taşıyan yatırım teşvik istisna kalemi olan belgelerde
  ödenecek tutar ve vergi toplamı değişir; yalnız KDV'li fantom kalem
  değişmez.

## [5.2.0] — 2026-11-03

> **İHRAÇ KAYITLI 702: tek etkin kapsam. Belge vergi özeti istisna koduna göre
> gruplanıyor.** Kütüphanenin dört katmanı (satır bayrakları, oturum
> doğrulaması, katı kurulum, öneri kuralları) 702 sorusuna artık GİB
> şematronuyla aynı cevabı veriyor. Karışık istisna kodlu belgede özet satır
> kodlarıyla tutarlı. Kalemleri belge kodunu taşıyan (ya da kodsuz) belgelerin
> XML'i 5.1.0 ile **birebir aynı**; kütüphanenin 627 fikstür koşumunda fark 0.
> Tek istisna: KDV oranı > 0 ama KDV tutarı 0 olan kalem (bedelsiz, %100
> iskonto). O kalemin kalem düzeyi istisna kodu artık yazılmaz; kalem kodsuz
> olsa bile.
> 5.1.0'da katı kurulumdan ve GİB'den geçen hiçbir girdi 5.2.0'da hata vermiyor
> (12.000 rastgele belge + 3.080 tip × kod çifti, ölçüldü).

### Düzeltilen — belge vergi özeti istisna koduna göre gruplanmıyordu

`buildTaxTotals` KDV alt toplamlarını yalnız (vergi kodu, oran) ikilisiyle
grupluyor, istisna kodunu **belge** kodundan yazıyordu. Karışık İHRAÇ KAYITLI
belgede (satırlar 702 + 701) özet tek alt toplam ve "701" taşıyordu, satırlar
"702" diyordu. GİB'in 702 kuralı (`TaxExemptionReasonCodeCheck`, Common:326)
özetten tetiklendiği için atlanıyordu: 701 satırında GTİP'i olmayan belge
şematrondan **geçiyordu**.

- Anahtar artık (vergi kodu, oran, kalemin özete taşıdığı istisna kodu).
  Kalemin kodu `resolveSummaryExemptionCode` ile çözülür:
  - KDV'den istisna kalem (oran 0 ya da vazgeçilen KDV) kendi kodunu taşır,
    kodu yoksa belge kodunu;
  - KDV'li kalem belge kodunu taşır. Kalem düzeyinde de kodu yazılmaz; 555 gibi
    belge düzeyi kodlar eskisi gibi çalışır;
  - **İHRAÇ KAYITLI'da kalemin kendi kodu yalnız 701–704 ise özete taşınır.**
    GİB bu tipte kalemde istisna listesindeki kodlara (301, 350, 2xx …) izin
    verir (Common:320); kütüphanenin özet kuralı 701–704 ister
    (`validateIhracKayitli`). Böyle kalem 5.1.0'daki gibi belge koduna (yoksa
    701) katılır, kalem XML'i kendi kodunu korur. Bu girdilerin XML'i 5.1.0 ile
    aynıdır ve GİB'den geçer.
- **Parçalar kuruşa en büyük kalan yöntemiyle dağıtılır.** XML'e yazılan
  parçaların toplamı, bölünmeden yazılacak tek alt toplamın XML değerine
  (vergi kodu, oran) başına **birebir** eşittir; matrah ve vergi ayrı ayrı.
  `TaxTotal/TaxAmount`, `LegalMonetaryTotal` ve hesap motoru çıktısı
  (`calculation`, `InvoiceSession.calculation`) **değişmedi**; hesap motoru
  (vergi kodu, oran) ikilisinde kalır. Bölünen parçaların `InvoiceInput`
  değerleri 2 ondalıklıdır.
- KDV'li alt toplam hiç bölünmez. Özel matrah ek alt toplamı satırlardan
  gelmediği için bölünmez.
- Kapsam 702 ile sınırlanmadı. 301/302/350/2xx (İSTİSNA, İHRACAT, KAMU),
  308/339 (vazgeçilen KDV, e-Fatura ve e-Arşiv), 701-704 ve 801/802 çok kodlu
  belgeler bölünmüş özetle canlı şematrondan geçiyor. Bağımsız incelemede 15
  bölünmüş belge, sahte imza eklenince tam UBL-TR XSD'den de geçti.

### Düzeltilen — KDV'li ama KDV tutarı 0 olan kalem istisna sayılıyordu

Kalem XML'i istisna kodunu "KDV tutarı 0" diye yazıyordu. Bedelsiz ya da %100
iskontolu %20 kalemde kalem kendi kodunu (ör. 702), özet belge kodunu (701)
yazıyordu. Böyle kalem istisna değildir; KDV'si matrah 0 olduğu için 0'dır.
Artık üç yer aynı yüklemi okur (`isKdvExemptLine`: oran 0 ya da vazgeçilen KDV):
kalem XML'i, belge özeti ve 702 kapsamı.

- Bu kalemin kalem düzeyi `TaxExemptionReasonCode` ve `TaxExemptionReason`'ı
  artık yazılmaz. Kalem kodsuzsa da böyledir: 5.1.0 oraya belge kodunu ya da tip
  varsayılanını (İHRAÇ KAYITLI'da 701, İSTİSNA'da 350) yazıyordu.
- Vazgeçilen KDV kalemi (YTB İSTİSNA) etkilenmez; kodunu eskisi gibi yazar.
- GİB kalem düzeyinde istisna kodu denetlemez: Main şematronunda kalem
  `TaxExemptionReasonCheck` bağlamı yorum satırıdır. Belge düzeyi kural özetten
  karşılanır.
- **İzlenecek:** GİB bu kalem düzeyi kuralı açarsa, KDV'li ve tutarı 0 kalemde
  gerekçe yazılmadığı için XML reddedilir (5.1.0 gerekçe yazıyordu). Şematron
  paketi güncellendiğinde bakılacak yerlerden biridir.

### Düzeltilen — İHRAÇ KAYITLI 702 kapsamının dört ayrı tanımı

"702 var mı, hangi satırlar GTİP ister" sorusunu dört yer dört ayrı biçimde
cevaplıyordu:

| Yer | 5.1.0 tetiği | Hangi satırlar |
|---|---|---|
| Satır bayrakları (`deriveLineFieldVisibility`) | satırın **kendi** kodu 702 | yalnız o satır |
| Katı kurulum (`validateIhrackayitli702`) | bir satır alt toplamında 702 | bütün satırlar |
| Oturum (`validateInvoiceState` B-78.3) | **belge** kodu 702 | bütün satırlar |
| GİB şematronu | belge vergi **özetinde** 702 | bütün satırlar |

Tek tanım (`isIhracKayitli702Scope`): tip İHRAÇ KAYITLI ve (belge vergi
özetinde 702 veya KDV'den istisna bir satırın kodu 702).
`SimpleInvoiceInput` katmanında özet henüz kurulmamıştır.
`isIhracKayitli702Invoice` her kalemin özete taşıyacağı kodu eşleyicinin
gruplamada kullandığı fonksiyonla öngörür.

- **Satır bayrakları:** kapsam açıkken `showCommodityClassification`,
  `showAlicidibsatirkod` ve `showSaticidibsatirkod` **bütün satırlarda** true.
  `deriveLineFieldVisibility` belge kodunu ve bütün satırları okur. Bunlar
  verilmezse eski imzayla yalnız o satırı okur.
- **Oturum:** satır eklenince, güncellenince, silinince ya da
  `update(lines[i]…)` çağrılınca bütün satırların bayrakları yeniden türetilir.
  Bir satırın kodu öbür satırların kutusunu açar ya da kapatır. Belge düzeyi
  kararlar bir kez hesaplanır; maliyet satır sayısıyla doğrusal kalır
  (aşağıda "Performans").
- **`validateInvoiceState`:** yeni isteğe bağlı alan `ihracKayitli702Scope`.
  `InvoiceSession` bu alanı her zaman verir. Verilmezse eski davranış geçerlidir:
  yalnız belge kodu okunur.
- **Katı kurulum:** belge özeti ve istisna satırları okunur.
- **Öneriler** (`ihrackayitli/702-gtip-required`, `…-alicidib-required`):
  kapsamdaki bütün satırlara hatırlatma yapılır.
- **Belge kodu tek başına kapsamı açmaz.** Bütün satırlar kendi koduyla 702
  dışını seçmişse 702 XML'e yazılmaz ve GİB kuralı çalışmaz. Kapsamı açmak katı
  kurulumu GİB'den katı yapardı. Belge kodu 701–704 dışı koda sahip ya da kodsuz
  bir kaleme uygulanırsa kapsamı yine açar.
- **KDV'li satırın kendi 702 kodu kapsamı açmaz.** Bu kod XML'e yazılmaz;
  portalda istisna seçicisi de bu satırda gizlidir (`showKdvExemptionCodeSelector`).

Kusur notundaki altı durumda dört yerin hükmü:

| Durum (İHRAÇ KAYITLI) | 5.1.0 katı · bayrak · oturum · şematron | 5.2.0 (dördü) |
|---|---|---|
| satırlar 702 + 701, yalnız 702 satırında GTİP/ALICI | hata · yalnız 702 satırı · hata · **geçerli** | hata · bütün satırlar · hata · geçersiz |
| satırlar 702 + 701, iki satırda dolu | OK · yalnız 702 satırı · OK · geçerli (özet 701) | OK · bütün satırlar · OK · geçerli (özet 702 + 701) |
| belge 702, satırlar kodsuz, iki satırda dolu | OK · **hiçbir satır** · OK · geçerli | OK · bütün satırlar · OK · geçerli |
| belge 702, satırlar 702 + 701, yalnız 702 satırında dolu | hata · yalnız 702 satırı · hata · geçersiz | hata · bütün satırlar · hata · geçersiz |
| belge 701, satırlar 702 + 701, iki satırda dolu | OK · yalnız 702 satırı · OK · geçerli (özet 701) | OK · bütün satırlar · OK · geçerli (özet 702 + 701) |
| belge 702, iki 701 satırı, birinde GTİP yok | **OK** · kapalı · hata · **geçersiz** | OK · kapalı · OK · geçerli (özet 701) |

Tablo testi canlı şematronla: `__tests__/validators/ihrackayitli-702-scope.test.ts`.

### Eklenen

- Dışa açık: `isIhracKayitli702Scope`, `resolveSummaryExemptionCode`,
  `SummaryExemptionContext`, `isIhracKayitli702Invoice`,
  `ihracKayitli702SummaryCodes`, `IhracKayitli702ScopeInput`. Cephe 358 → 364
  ad. Düşen ya da daralan ad yok.
- Oturum uyarısı `DOCUMENT_EXEMPTION_CODE_UNUSED` (`severity: 'warning'`,
  **engellemez**). Bütün istisna kalemleri kendi kodunu taşıdığı için belge
  istisna kodu hiçbir kaleme uygulanmıyorsa ve kod XML'in **hiçbir yerine**
  yazılmıyorsa `validate()` bunu söyler. Örnek: belge 702, kalemler 701.
  ÖZEL MATRAH'ta belge kodu özel matrah ek alt toplamına yazılır; orada uyarı
  çıkmaz. Katı kurulum (`SimpleInvoiceBuilder`) uyarı kanalı taşımaz; uyarı
  yalnız oturumdadır.

### Performans

Oturumda satır bayrakları her yazımda bütün satırlar için yeniden türetilir ve
702 kapsamı bütün satırları okur. Kapsam yazım başına bir kez hesaplanır
(iç işlev, dışa açık değil); maliyet satır sayısıyla doğrusaldır. Ölçüm
(İHRAÇ KAYITLI, 20 `update`, güncelleme başına):

| Satır | Kapsamda (702 + 701, GTİP'siz): 5.1.0 | ilk 5.2.0 adayı | 5.2.0 | Kapsam dışı (hepsi 701): 5.1.0 | 5.2.0 |
|---|---|---|---|---|---|
| 100 | 0,5 ms | 0,9 ms | 0,6 ms | 0,4 ms | 0,5 ms |
| 1.000 | 1,7–2,1 ms | 17,6 ms | 2,0–2,3 ms | 1,2–1,3 ms | 1,2–1,5 ms |
| 3.000 | 3,6–4,4 ms | 140 ms | 5,9–6,1 ms | 2,2–2,3 ms | 2,4–2,6 ms |

Kapsamdaki belgede kalan fark işin kendisinden gelir: GTİP hatırlatması ve
hatası artık yarısı yerine bütün satırlar için üretilir.

### Çıktı değişimi

İki yer değişir:

- **Belge vergi özeti** (`TaxTotal/TaxSubtotal`), istisna kodu taşıyan alt
  toplamlarda. KDV'den istisna bir kalemin kendi kodu belge kodundan farklıysa,
  ya da belge kodu yokken kalemlerde birden çok kod varsa özet bölünür ya da
  satırların kodunu yazar. İHRAÇ KAYITLI'da 701–704 dışı kalem kodu bu kurala
  girmez.
- **Kalem düzeyi istisna kodu**, yalnız KDV oranı > 0 ama KDV tutarı 0 olan
  kalemde (bedelsiz, %100 iskonto): artık yazılmaz, kalem kodsuz olsa bile.

Toplamlar ve bu ikisinin dışındaki her eleman aynı kalır. Ölçüm (5.1.0 npm
tarball'ı ↔ 5.2.0, aynı girdiler; canlı xslt-service):

| Örneklem | Koşum | XML birebir aynı |
|---|---|---|
| Kütüphane fikstürleri (`examples/`, `examples-matrix/` geçerli + geçersiz, golden) × `strict`/`basic`/`none` | 627 | 627 |
| Rastgele fatura, tohum 20261103 (26 şablon, 8 tip ailesi, 1–5 kalem, ÖTV/tevkifat/döviz/iskonto, gürültü kodları), `none` | 6.000 | 2.199 (426'sı iki sürümde de kurulamadı) |
| Aynı üretici, tohum 20261104, `none` | 6.000 | 2.130 (420'si iki sürümde de kurulamadı) |
| Ayrı bir üretici (uygulayıcının; matris şablonları, 1–4 kalem), kalemlerin %12'si bedelsiz ya da %100 iskontolu (1.718 kalem, çoğu KDV'li), `none` | 6.000 | 4.207 (282'si iki sürümde de aynı hata) |

XML'i değişen 3.365 + 3.438 + 1.448 belgede:

| Kontrol | Sonuç |
|---|---|
| Kök `TaxTotal` dışında değişen belge | İlk iki örneklemde 0 (bu kalem sınıfı yok). Bedelsiz/%100 iskontolu örneklemde **583**; **583'ü de** yalnız KDV'li, tutarı 0 kalem alt toplamından istisna kodu ve gerekçesinin silinmesiyle açıklanıyor, açıklanamayan 0 |
| Bu 583 belgede canlı şematron | 478 geçer → geçer, 96 red → red, 9 geçer → red. 9'unun hepsi iki sürümde de katı kurulumda hata; kural kök özetteki `TaxExemptionReasonCodeCheck`, kalem silinmesi değil |
| Belge `TaxTotal/TaxAmount` değişen | 0 |
| (vergi kodu, oran) başına Σ `TaxableAmount` ve Σ `TaxAmount`, XML değerleriyle | **0 kuruş fark** |
| İmza dışı yeni XSD hatası (belge başına) | 0 |

Canlı şematronda "geçerli → geçersiz" olan 600 + 598 `none` XML'in hepsi iki
sürümde de katı kurulumda hata veren girdilerdir. Kalemin yanlış ya da bu tipte
GİB'in kabul etmediği kodu artık özete taşınıyor (ör. İSTİSNA'da 308/339), ya da
GİB'in 702 kuralı artık doğru tetikleniyor.

### Katı kurulumun hükmü

| Ölçü | 5.1.0 | 5.2.0 |
|---|---|---|
| Katı OK ama GİB şematronu red (GİB'in reddedeceği belge kesilebiliyor), 12.000 rastgele belge | 59 | **0** |
| Aynısı, bedelsiz/%100 iskontolu örneklem (6.000) | 16 | 16 — aynı 16 belge; YTBİADE'de %100 iskontolu kalem, `YatirimTesvikLineKDVCheck`. Bu sürümün değişikliğiyle ilgisiz, iki sürümde aynı |

| Katı geçiş | Tohum 20261103 | Tohum 20261104 | Bedelsiz/%100 iskontolu | Not |
|---|---|---|---|---|
| OK → OK | 2.844 | 2.870 | 3.823 | |
| **OK → hata** | 12 | 19 | 0 | **Hepsinin** 5.1.0 XML'i GİB şematronundan reddediliyordu |
| hata → OK | 59 | 61 | 23 | Hepsinin 5.2.0 XML'i GİB'den geçiyor |
| hata → hata | 3.085 | 3.050 | 2.154 | |

- **Yeni hata veren, 5.1.0'da GİB'den geçen girdi: yok.** Fikstürlerde 627
  koşumda 0. 18.000 rastgele belgede 0 (bedelsiz/%100 iskontolu örneklem
  dahil). Tip × kod taramasında 0: 14 şablon ×
  110 istisna kodu × 2 belge kodu kipi = 3.080 çift, iki %0 kalem. Bu taramada
  5.2.0'ın ilk hâli 328 çifti (İHRAÇ KAYITLI + 2xx/3xx) düşürüyordu; bu
  sürümde 0.
- **Yeni hata veren, 5.1.0'da GİB'in reddettiği girdi.** İki sınıf:
  - Belge kodu 702, kodu 702 olan istisna satırı yok, 702'yi yalnız KDV'li ya
    da 701–704 dışı kodlu satır miras alıyor ve bir satırda GTİP/ALICI eksik.
    5.1.0 özeti 702 yazıyordu, şematron reddediyordu, katı kurulum geçiriyordu.
  - Elle kurulmuş `InvoiceInput`: özette 702 var, istisna satırlarında yok,
    GTİP eksik. Yeni katı kurulum özeti de okur.
- **Hata vermeyi bırakan girdi.** Rastgele örneklemde 120 belge; hepsinin 5.2.0
  XML'i GİB'den geçiyor. Sınıflar:
  - Bütün istisna kalemleri kendi kodunu taşıyor ve 5.1.0'ın özete yazdığı
    yanlış belge kodu artık XML'e girmiyor. Örnekler: SATIŞ'ta belge 801;
    İSTİSNA'da belge 555 (`REDUCED_KDV_RATE_NOT_ALLOWED`); İHRAÇ KAYITLI'da
    belge 801/555 ve kalemler 70x.
  - Belge kodu 702, bütün satırlar kendi koduyla 701. 5.1.0'da oturum hata
    veriyordu ve XML GİB'den geçmiyordu (özet 702). Artık özet 701.
  - KDV'li, KDV tutarı 0 kalemin kendi 702 kodu artık kapsamı açmıyor.

### Sürüm: neden MINOR

`docs/surum-politikasi.md` §1:

- XML çıktısı değişiyor → en az MINOR, "Çıktı değişimi" başlığı yukarıda.
- Kaldırılan ya da daralan ad yok (cephe 358 → 364). `validateInvoiceState`a
  isteğe bağlı bir alan eklendi; verilmezse eski davranış sürer.
- "Önceden geçerli bir girdinin artık hata vermesi" MAJOR'dır. Bu sürümde yeni
  hata veren her girdi 5.1.0'da GİB şematronunun **reddettiği** XML'i
  üretiyordu (yukarıda, ölçüldü). Bu, §1'deki "GİB kuralına aykırı çıktının
  düzeltilmesi" maddesidir: en az MINOR, ölçülerek duyurulur. 5.1.0'da katı
  kurulumdan ve GİB'den geçen girdilerden hata vermeye başlayan yok. 5.1.0'daki
  "bilinçli istisna" emsal olarak **kullanılmadı**.

### Tüketici için

- Karışık 702 belgesi (702 + başka kod) artık doğru özetle üretilir. Portalın
  geçici "karışık 702 reddi" kapısı kaldırılabilir; GİB'in "702 varsa her
  satırda GTİP + ALICIDIBSATIRKOD" kuralını katı kurulum ve şematron birlikte
  uygular.
- Satır bayrakları 702 kapsamında bütün satırlarda açıktır. Portalın kendi
  "etkin 702" hesabı `isIhracKayitli702Invoice` ile değiştirilebilir. İki fark
  var: belge kodu 702 ama satırların hepsi 701–704 içinden 702 dışıysa kapsam
  kapalıdır; KDV'li satırın kendi 702 kodu kapsamı açmaz.
- "Satır kodu özette de var" diye genel bir tutarlılık kapısı kurulursa iki
  sınıf bilerek dışlanmalı: İHRAÇ KAYITLI'da 701–704 dışı kalem kodu (5.1.0
  davranışı) ve İADE/SGK (özet istisna kodu taşımaz; 5.1.0 ile aynı).
- `DOCUMENT_EXEMPTION_CODE_UNUSED` bir uyarıdır; gönderim kapısı yalnız
  `severity: 'error'` okumalıdır.

## [5.1.0] — 2026-09-28

> **Genel belge düzeyi iskonto/artırım KALDIRILDI; sürüm politikası yazıldı,
> eksik etiketler geriye dönük atıldı.** Belge düzeyi kalem içermeyen HER belgede
> XML ve hesap çıktısı 5.0.0 ile **birebir aynı**. Yuvarlamada değişiklik YOK.

### Kaldırılan — genel belge düzeyi iskonto/artırım

5.0.0'da açılan genel düzlem belge iskontosu (`documentAllowanceCharges`, HKS dışı
profiller) `TaxExclusive`/`TaxInclusive`/`Payable`'ı kaydırıyor ama **KDV'yi yeniden
hesaplamıyordu**: 100 TL + %20 KDV + %10 belge iskontosu → matrah 90,00, KDV
**20,00** (doğrusu 18,00; KDVK md.25/a). Aynı XML'de `TaxExclusiveAmount` 90,00 iken
`TaxSubtotal/TaxableAmount` 100,00 yazıyordu. Artırımda da aynısı oluyordu.
Ölçüm: rastgele 1.000 faturaya belge iskontosu/artırımı eklendiğinde 5.0.0,
üretebildiği 994 XML'in 972'sinde matrahı KDV'yi yeniden hesaplamadan kaydırdı.

- Masraf düzlemi dışında verilen her `documentAllowanceCharges` kalemi
  **`DOCUMENT_ALLOWANCE_CHARGE_UNSUPPORTED`** hatası verir: *"Belge düzeyi
  iskonto/artırım desteklenmiyor; iskontoyu satırlara dağıtın"*. HKS masraf kodu
  taşıyan kalem eskisi gibi "yanlış profil" (`INVALID_VALUE`) hatası alır.
- Kapı iki yerdedir: girdi doğrulayıcısı (`validateHksCharges`,
  `InvoiceSession.validate()`) ve XML üretimi (`mapSimpleToInvoiceInput`).
  İkincisi doğrulama seviyesinden bağımsızdır: `validationLevel: 'none'` ve
  `buildUnsafe` iskontoyu **sessizce düşürmez**, hata verir. Oturum hatayı tek
  kez bildirir.
- Hesap motoru bu kalemleri hesaba katmaz: `calculation.documentAllowanceCharges`
  masraf düzlemi dışında boş dizidir, matrah ve KDV kaymaz.
- **Geçiş:** iskontoyu kalemlere dağıtıp `lines[i].allowancePercent` olarak verin.
  Satır iskontosu KDV matrahını doğru küçültür (100 TL, %10 → matrah 90,00, KDV
  18,00). Kütüphane dağıtım yardımcısı **sunmaz**; hangi kaleme ne kadar
  düşüleceği çağıranın kararıdır.
- `examples-matrix/valid/temelfatura-satis-document-indirim` geçersiz senaryolara
  taşındı (`invalid/document-allowance-charge-unsupported/…-belge-iskontosu`), belge
  artırımı için ikinci bir geçersiz senaryo eklendi.

### Değişmeyen — HKS komisyoncu masraf düzlemi

`HKS`+`KOMISYONCU` ve `EARSIVFATURA`+`HKSKOMISYONCU` düzleminde
`documentAllowanceCharges` aynen çalışır: 18 kodluk kapalı küme (`HKS_CHARGE_CODES`,
KDV ikizleri `HKS_CHARGE_VAT_TWIN` — `reason + "KDV"` türetimi yok),
`chargeIndicator: false`, toplam `ChargeTotalAmount`a yazılır ve **yalnız ödenecek
tutardan düşülür**; satış matrahına ve KDV'ye dokunmaz. API adı, tipler
(`SimpleDocumentAllowanceChargeInput`, `CalculatedDocumentAllowanceCharge`) ve oturum
dörtlüsü (`add/update/remove/setDocumentAllowanceCharge(s)`) değişmedi. Ölçüm: 2.500
rastgele HKS masraflı belgede (2.000 `HKS/KOMISYONCU` + 500
`EARSIVFATURA/HKSKOMISYONCU`) XML ve hesap çıktısı 5.0.0 ile birebir aynı.

### Çıktı değişimi

Yalnız masraf düzlemi dışında `documentAllowanceCharges` veren girdiler: bunlar
artık XML üretmez, hata verir. Başka hiçbir çıktı değişmedi. Ölçüm (5.0.0 npm
tarball'ı ↔ 5.1.0, aynı girdiler):

| Örneklem | Belge | XML birebir aynı |
|---|---|---|
| Rastgele fatura (146 fikstür şablonundan, 62 profil/tip, 1–39 satır, 2–4 ondalıklı fiyat, iskonto, tevkifat, ÖTV/ÖİV/damga zinciri, döviz) | 10.000 | 10.000 |
| Kütüphanenin fatura fikstürleri (`examples/`, `examples-matrix/valid/`) | 146 | 145 (1'i iki sürümde de aynı doğrulama hatası) |
| Rastgele e-SMM + e-MM | 4.000 | 4.000 |
| Rastgele HKS masraflı belge | 2.500 | 2.500 |

Hesap motoru çıktısı (`monetary`, vergi alt toplamları, satırlar) 10.000 faturanın
10.000'inde birebir aynı.

### Yuvarlama — değişiklik YOK

Hesap tam hassasiyetle yapılır; tutarlar yalnız XML serileştirmesinde 2 haneye
yuvarlanır. GİB şematronu toplam eşitliğini denetlemez. Bu bilinçli bir karardır;
sonucu (XML'in kendi içinde kuruş düzeyinde tutmayabilmesi) README "Yuvarlama ve
iskonto" bölümünde ve `docs/surum-politikasi.md` §4'te örnekleriyle yazıldı.

### Sürüm politikası ve etiketler

- **`docs/surum-politikasi.md`** — semver kuralları (XML çıktısını değiştiren her
  sürüm en az MINOR ve "Çıktı değişimi" başlığı taşır; tip/API kaldırma MAJOR),
  her yayında `vX.Y.Z` etiketi + GitHub Release + CHANGELOG girdisi zorunluluğu,
  yayın kontrol listesi, yuvarlama davranışı.
- **Bilinçli istisna:** önceden geçerli bir girdinin hata vermesi kurala göre MAJOR'dır.
  5.1.0 MINOR yayımlandı: bilinen tek tüketici bu yüzeyi yalnız HKS masraf
  düzleminde kullanıyor (o düzlem değişmedi) ve kaldırılan yüzey yanlış vergi
  üretiyordu.
- **`prepublishOnly` yayın kapısı** — `scripts/check-release.mjs`: çalışma ağacı
  temiz, HEAD'de `v<version>` etiketi var, CHANGELOG'da girdi var. Sonra
  `test:strict` ve `build`.
- **Geriye dönük etiketler (15):** `v1.0.0`, `v1.1.1`, `v1.4.1`, `v2.2.2`, `v4.1.1`,
  `v4.1.2`, `v4.1.5`, `v4.1.6`, `v4.4.2`, `v4.5.0`, `v4.5.1`, `v4.5.2`, `v4.5.3`,
  `v4.6.0`, `v5.0.0`. Her biri, npm tarball'ındaki `dist/` dosyalarını **bayt bayt**
  yeniden üreten commit'e atıldı. 8 sürüm (1.1.0, 1.2.0–1.2.3, 1.3.0, 1.4.0, 1.4.2)
  için böyle bir commit depoda yok; bunlar etiketlenmedi. Tablo ve yöntem:
  `docs/surum-politikasi.md` §6.
- CHANGELOG'da npm'de hiç yayımlanmamış 9 girdi (2.0.0, 2.1.0, 4.1.3, 4.1.4, 4.2.0,
  4.3.0, 4.4.0, 4.4.1, 4.5.5) silinmedi, başlıklarına **"yayımlanmadı"** ve
  içeriklerinin npm'e ilk çıktığı sürüm yazıldı.

## [5.0.0] — 2026-09-22

> **S0→S5d: GÜVENLİK AĞI, UBL BİLEŞENLERİNİN TEKLEŞMESİ, KURAL KATMANI, KLASÖR
> MİMARİSİ, İKİ YENİ BELGE TİPİ.** 4.6.0 sonrasında biriken işin tamamı
> (52 commit).
>
> 🔴 **Bu blok bir kez yanlış yazılmıştı.** "Test-only; `src/` ve üretilen XML
> DEĞİŞMEDİ" diyordu — o cümle yalnız S0 için doğruydu ve S1/S2/S3 onu geride
> bıraktı. Aşağısı commit geçmişi okunarak yeniden yazılmıştır.
>
> Ölçüm: **147 test dosyası / 3326 test / 0 kırmızı / 0 skip**
> (`npm run test:strict`, doğrulayıcı ayakta).
>
> ### Niçin MAJOR — ölçüm
>
> Karar commit mesajlarına değil, **yayınlanmış `4.6.0` tarball'ının indirilip
> yerelle karşılaştırılmasına** dayanıyor.
>
> **Kaldırılan ad / daralan tip YOK.** Cephe 257 → 358 ad; düşen 0, `value`/`type`
> niteliği değişen 0. Dışa verilen 19 sabit nesnenin hiçbirinden anahtar düşmedi;
> `SessionPaths`in 139 yol şablonunun **tamamı birebir aynı** (+13 yeni).
> Yani `import` satırları ve yol tabanlı `update()` çağrıları olduğu gibi çalışır.
>
> **Kıran şey DAVRANIŞ.** 4.6.0'ın KENDİ fikstürleri iki sürümden de geçirildi
> (37 örnek + 120 matris senaryosu × `strict`/`basic` = **314 koşum**):
>
> | Sonuç | Koşum | Ne |
> |---|---|---|
> | 🔴 Geriledi | 9 | 4.6.0 XML üretiyordu, 5.0.0 **reddediyor** — HKS mal sahibi (K9, yalnız `strict`) ve üç YOLCUBERABER XSD kapısı (`strict` **ve** `basic`) |
> | 🟡 Çıktı değişti | 4 | DORSE plakası artık ayrı `cac:ShipmentStage` düğümünde |
> | ⚪ Birebir aynı | 301 | Katmanlaştırma (UBL→UBL-TR→belge) **çıktı-nötrdür** |
>
> Korpusun görmediği bir eksen ayrıca doğrudan ölçüldü: `taxes: [{ code: '9015' }]`
> taşıyan aynı girdide `PayableAmount` **700,00 → 1.100,00**.

### ⚠️ Kırıcı davranışlar

- 🔴 **HKS satış ikizinde mal sahibi kimlikleri artık ZORUNLU (K9).**
  `MALSAHIBIADSOYADUNVAN` + `MALSAHIBIVKNTCKN` ikilisi **UYARI → HATA** oldu.
  Kapsam GİB `general.xslt`ten ölçüldü ve eski uyarı kapsamından **dardır**:
  (`HKS` + `SATIS`) **veya** (`EARSIVFATURA` + `HKSSATIS`). `KOMISYONCU` kapsam
  DIŞIDIR (GİB'in kendi `HKS-Ornek2.xml`i orada mal sahibi hiç taşımaz).
  **Bedel bilerek kabul edildi**: şematronda `MALSAHIBI*` geçen tek bir assert
  yoktur — yani GİB'in kabul edeceği bir belgeyi artık biz reddediyoruz.
  Etkisi `validationLevel: 'strict'` ile sınırlıdır; `'basic'` etkilenmez.
- 🔴 **`9015` (KDV Tevkifatı) matrahı: satır tutarı → HESAPLANAN KDV.**
  `taxes: [{ code: '9015', percent: 50 }]` veren bir tüketicinin **tutarları
  değişir**. KDV %20'li 1.000,00'lik bir satırda 4.6.0 tevkifatı 5 kat şişiriyordu:
  ölçüm `PayableAmount` **700,00 → 1.100,00**. Kanıt GİB'in kendi örneği
  (`YTB_Tevkıfat_Efatura.xml`): tevkifat `TaxableAmount`ı KDV'dir.
- 🔴 **DORSE plakası ayrı `cac:ShipmentStage` düğümüne taşındı.** 4.6.0 dorseyi
  çekicinin yanına ikinci bir `cbc:LicensePlateID` olarak yazıyordu; UBL
  `RoadTransportType`ta bu alan **1..1**'dir, yani üretilen XML XSD'den kalıyordu.
  Girdi aynı, **çıkan XML farklı**.
- **`cac:Country` yalnız `countryCode` verildiğinde artık HİÇ YAZILMAZ.**
  GİB `CountryType` sekansı
  `IdentificationCode` (0..1) → `Name` (**minOccurs=1**); yalnız kod yazan blok
  XSD'den düşüyordu. Canlı doğrulayıcıyla kanıtlandı («"Country" elementinin
  içeriği eksik. Zorunlu element(ler): Name.»). Korpusta bu girdiyi veren senaryo
  YOK — 158 üretilmiş XML'in hiçbiri değişmedi.
- **`issue-date-range` artık e-İrsaliyeye de bağlı.** GİB'in ORTAK kuralı
  (`Common_Schematron:169-170`) `InvoiceInput`e bağlı bir fonksiyonun gövdesine
  gömülüydü; e-İrsaliye onu HİÇ almıyordu. 1999 tarihli ya da gelecek yıla
  düzenlenmiş bir irsaliye kütüphaneden sessizce geçiyordu — artık geçmiyor.
- **Üç YOLCUBERABER + bir e-İrsaliye XSD kardinalite kapısı açıldı.** Bu girdiler
  bugüne kadar da GEÇERSİZ XML üretiyordu; kural onları bozmadı, **bozuk
  olduklarını görünür yaptı**: `Person/FirstName`+`FamilyName` 1..1,
  `IdentityDocumentReference/IssueDate` 1..1, `Party/PostalAddress` 1..1,
  `RoadTransportType/LicensePlateID` 1..1.
- **`cac:Shipment/cbc:ID` artık zorunlu emit.** İrsaliye tarafı `cbcOptionalTag`
  kullanıyordu: `shipmentId: ''` verildiğinde eleman sessizce düşüyor, belge
  XSD'den kalıyordu. Artık boş değer açık hata verir.

### Eklendi

- **Canlı GİB doğrulaması için güvenlik ağı (S0).** `__tests__/support/validator.ts`
  (`/v1/validate` sözleşmesi + `probeValidator()` — port değil SÖZLEŞME yoklar),
  vitest `globalSetup` kapısı ve `npm run test:strict` (`REQUIRE_VALIDATOR=1`).
  Doğrulayıcı VAR → koşar; YOK + bayrak → koşum KIRMIZI; YOK + bayraksız →
  **SKIPPED** (passed DEĞİL) + başta ve sonda göze batan uyarı.
- **Sekans tabloları artık GİB XSD'sinden ÜRETİLİYOR.** `scripts/generate-sequences.ts`
  + `npm run generate:sequences` / `verify:sequences` (koşum: `npm test` ve
  `prebuild`). Üretecin okuduğu üç XSD `schemas/ubl-tr/` altında repoda
  (`.npmignore`da — yayınlanan pakete girmez). Elle kopyalanan stok OASIS
  tablolarının taşıdığı fazlalıklar döküldü (ör. `PRICE_SEQ` −12: GİB'in
  `PriceType`ı TEK elemandır; eski tabloda `PricingExchangeRate` İKİ KEZ yazılıydı).
- **Sekans bekçisi.** Emit edilen her çocuk elemanın tablonun ÜYESİ olduğunu ve
  sıranın tablonun ALT-DİZİSİ olduğunu doğrular. XML diskten okunmaz, koşum anında
  üretilir — snapshot'lar birlikte tazelense bile bekçi kırmızı kalır.
- **Çoklu araç GERÇEKTEN destekleniyor** — `buildVehicleStages(plates, drivers)`:
  N çekici plakası → N `cac:ShipmentStage`. XSD `RoadTransportType/LicensePlateID`
  1..1 olduğu için bir aşama en fazla bir plaka taşır. Sürücüler GİB'in tek
  yayımlanmış desenini (Kılavuz §2.3.21 + `Irsaliye-Ornek1.xml`) izleyerek İLK
  aşamada toplanır; girdide plaka↔sürücü bağı olmadığı için eşleme uydurulmaz.
- **YOLCUBERABER girdi YÜZEYİ genişledi** (Gümrük İşlemleri Kılavuzu V1.8 §4.2.1):
  `PartyInput.passportIssueDate` · `SimpleBuyerCustomerInput.{firstName,
  familyName, passportIssueDate}` · `SimpleTaxRepresentativeInput.{address,
  district, city, country, zipCode}` + 8 yeni session-path. Alanlar OPSİYONELDİR;
  zorunluluk kardinalite kapılarından gelir. `2005-01-01` sabitini kütüphane
  KOYMAZ (veri uydurmak olurdu), çağıran verir.
- **`DOCUMENT_ID_REGEX`** — desen fatura kuralı değil, GİB'in e-belge numarası
  kuralıdır (fatura + irsaliye + iade referansı aynı; e-SMM/e-MM de kullanacak).
  `INVOICE_ID_REGEX` **aynı `RegExp` nesnesini gösteren geriye-uyumlu takma ad**
  olarak dışa açık kalır.
- **`DespatchValidationStage`** (`'document'` | `'session'`) — irsaliye
  doğrulayıcısı artık "bitmiş belge" ile "düzenlenmekte olan form" ayrımını
  yapıyor. Varsayılan `'document'`; çağrı şekli değişmeyen her çağıran eski
  davranışı aynen alır.
- **Üç XSD kardinalite yüklemi + bağlama tablosu** — `rules/xsd-cardinality-rules.ts`
  (saf yüklem) ve `rules/cardinality-bindings.ts` (bağlama). `validateCommon`dan
  koşar, `validateByProfile`dan DEĞİL: bunlar profil şartı değil UBL tip tanımıdır.
- **`DeliveryInput.despatch`** · `ShipmentStageModel` · `DespatchDimensions.trailerPlates`
  · `AddressFields` · `PartyBodyModel`.
- **Cephe tamlık bekçisi.** `__tests__/public-api.snapshot.txt` (260 ad) +
  `npm run generate:api`. Tip denetçisiyle ölçer — `export * from` zincirlerini
  metin araması göremez. Ad kaybı, anlam daralması (`value+type` → `type`) ve
  çalışma zamanında bulunmayan `value` ayrı ayrı kırmızıya düşer.
- **Katman bekçisi.** `documents/* → ubltr/ → ubl/` tek yönlülüğünü ve kardeş
  belge türlerinin birbirini görmemesini ölçer; devralınan yedi ihlal
  gerekçeleriyle sayılı ve liste iki yönden kapalı (ne büyür ne eskir).

### Değişti

- 🔴 **Klasör mimarisi üç katmana ayrıldı (S4).** `ubl/` (belge türü BİLMEZ:
  primitives · sequences · components · namespaces) → `ubltr/` (belge türü BİLMEZ:
  vocabulary · rules/{global,shared}) → `documents/` (İNCE BAĞLAYICI: invoice ·
  despatch-advice). 48 dosya taşındı, 85 dosyanın import yolu yeniden bağlandı.
  **Cephe DEĞİŞMEDİ** — `src/index.ts`in 260 adı bire bir duruyor, çıktı byte-nötr.
- 🔴 **Kural = yüklem ⟂ bağlama (S3).** GİB kendi şematronunu böyle böler
  (Common: 132 soyut kural / 283 assert / 0 context · Main: 9 pattern / 0 assert /
  122 context / 209 `extends`); bizde bu ayrım YOKTU. Artık belge türü BİLMEYEN saf
  yüklemler (`documentIdRule`, `uuidRule`, `dateFormatRule`, `timeFormatRule`,
  `issueDateRangeRule`, `enumValueRule`) ve belge başına VERİ tablosu var. Zincir
  anlamı eski `else if` merdiveninin birebiridir (ilk ihlalde durulur).
- 🔴 **Elle yazılmış UBL ikizleri kalktı (S2).** Tek `ShipmentType` · tek `ItemType`
  · tek `PartyType` gövdesi · tek `AddressType` · tek `CountryType`. Öncesinde
  `cac:Shipment` iki, `cac:Item` iki, taraf üreticisi DÖRT ayrı yerde yazılıydı ve
  hiçbiri diğeriyle aynı davranmıyordu. `cac:SignatoryParty` eski hâlinde
  `serializeParty` çıktısını `.split('\n').filter(...)` ile AYIKLIYORDU.
- **`DespatchItemInput` artık `ItemInput`** (`CarrierPartyInput = PartyInput`
  deseni). İrsaliye kalemi faturanınkiyle AYNI 12 slotu tanır; üst küme olduğu
  için geriye uyumlu.
- **Kök açılış etiketi ve ad alanları tekleşti** — `rootOpenTag(root, ns)` +
  `namespacesFor(root)`. `INVOICE_NAMESPACES` / `DESPATCH_NAMESPACES` yerinde ve
  jenerik şablon-literal tipi sayesinde LİTERAL tiplerini koruyor.
- **Kök sekans tabloları artık GERÇEKTEN kullanılıyor.** `INVOICE_SEQ` /
  `DESPATCH_SEQ` tanımlıydı ama hiçbir yerden çağrılmıyordu — sıra elle
  `parts.push()` ile kuruluyordu, tablo ile kod arasında bağ yoktu. Ayrıca 7 ölü
  tablo ve 17 tablosuz UBL tipi bağlandı; bekçinin kapsamı 29 → 47 tabloya çıktı.
- **`prepublishOnly` → `npm run test:strict`.** Canlı GİB kanıtı olmadan paket
  yayınlanamaz.

### Düzeltildi

- **`cac:CarrierParty/cac:PostalAddress` hiç basılmıyordu** — UBL-TR'de 1..1 olduğu
  için **şoför verilmeyen HER irsaliye GİB kapısında reddediliyordu**, `validate()`
  ise TEMİZ diyordu. Kök neden: irsaliye, faturanın baştan beri kullandığı ortak
  taraf serileştiricisinden SAPMIŞTI.
- **TCKN taşıyıcının `cac:Person` bloğu sessizce kayboluyordu** — eşleyici
  `firstName`/`familyName` dolduruyor, serileştirici hiçbir yere yazmıyordu.
- **`unitCode="Adet"` ham hâliyle GİB'e gidiyordu** (`GeneralUnitCodeCheck`).
  `resolveUnitCode` fatura yolunda hesaplayıcıda koşuyor, irsaliyede
  koşmuyordu — ikilik yamayla değil KÖKÜNDEN kaldırıldı.
- **İrsaliye oturumunda belge numarası zorunlu sanılıyordu.** Tamamen doldurulmuş
  bir irsaliye ekranda "İrsaliye numarası zorunludur" diyordu; numara gönderim
  anında seri/numara motorundan gelir, form düzenlenirken alan BOŞ OLMALIDIR —
  kullanıcıya kapatamayacağı bir hata gösteriliyordu.
- **N plaka TEK `cac:RoadTransport` içine basılıyordu** → `cvc-complex-type.2.4.d`.
  Kusur şematronda görünmez; mevcut `LicensePlateIDCheck` yalnız ALT sınıra
  bakıyordu, üst sınıra kimse bakmıyordu.
- **Dorse/römork plakası yanlış slottaydı** — kanonik yer
  `cac:TransportHandlingUnit/cac:TransportEquipment/cbc:ID` (B-49); iki fikstür
  XSD-geçersiz çıktı donduruyordu.
- **YOLCUBERABERFATURA UI uyarısı XSD kapılarının GERİSİNDE kalmıştı.**
  `yolcuBuyerComplete` yalnız `nationalityId` + `passportId`e bakıyordu; S3'ün
  kardinalite kapıları (`FirstName`/`FamilyName`/`IssueDate` 1..1) eksik üç alanı
  SERT hataya çevirdiği için ekran TEMİZ görünüyor, belge üretim anında
  duruyordu. Bayrak beş alana çıktı (ad · soyad · uyruk · pasaport no · pasaport
  veriliş tarihi) ve aracı kurumun posta adresi için kendi `field`i olan ikinci
  bir bayrak eklendi (`yolcuTaxRepresentativeComplete` →
  `taxRepresentativeParty.city`).
- **`__tests__/serializers/address-extensions.test.ts` geçersiz çıktıyı
  KİLİTLİYORDU** — test canlı kanıtla birlikte tersine çevrildi (`cac:Country`).

### Notlar

- **Yeşil test doğruluk kanıtı değildir.** Bu bloktaki kusurların çoğu 2731 yeşil
  testin arasından geçip canlı GİB kapısında yakalandı; snapshot "eskisiyle aynı
  mı?" diye sorar, "doğru mu?" diye değil — ve yanlış XML'i de dondurur.
- **Kalan bilinen açık:** üretilen 158 XML'in tamamında `UBLExtensions` bulgusu var
  (imzalayıcının işi, ayrı konu). Katman bekçisinin `KNOWN_DEBT` listesindeki yedi
  bağımlılık ihlali de burada duruyor: sözlüğün gövdesi hâlâ `calculator/` altında.

### S5a — e-SMM (Serbest Meslek Makbuzu) katmanı

> **ÜÇÜNCÜ BELGE TÜRÜ.** `src/documents/self-employed-voucher/` — UBL `Invoice`
> kökü · `ProfileID=EARSIVBELGE` · `InvoiceTypeCode=SERBESTMESLEKMAKBUZU`.
>
> 🔴 **GİB e-SMM GÖVDESİ İÇİN FORMAT DAYATMAZ.** Yayınlanmış kılavuz / XSD /
> şematron YOKTUR; normatif olan yalnız e-Arşiv RAPOR katmanıdır. Bu yapı BİZİM
> sözleşmemizdir — ama UBL-TR ortak kurallarını GÖNÜLLÜ izler. Katmanlı mimarinin
> "ortak kurallar bedava devralınır" iddiası burada sınandı ve tuttu: künye
> yüklemlerinin (numara biçimi, ETTN, tarih aralığı, kapalı liste) ve taraf
> kurallarının HİÇBİRİ yeniden yazılmadı, tek satırlık bağlamalarla devralındı.
>
> Ölçüm: **139 test dosyası / 3050 test / 0 kırmızı / 0 skip** (`npm run test:strict`,
> doğrulayıcı ayakta). Mevcut fatura/irsaliye çıktıları **BYTE-NÖTR** — 168 XML
> snapshot'ının ve üretilmiş yol dosyalarının hiçbiri değişmedi.

#### Eklendi

- **`SelfEmployedVoucherBuilder` · `SimpleSelfEmployedVoucherBuilder` ·
  `SelfEmployedVoucherSession`** (+ `SelfEmployedVoucherSessionPaths`, üreteçten).
  Oturum `InvoiceSession`/`DespatchSession` ile AYNI yüzeyi taşır: 4 ortak yol
  kapısı, aynı olay adları ve SIRASI, aynı satır CRUD / `unset` / taraf kimlikleri.
  Görünürlük türetimi ve `type/profile-changed` olayları BİLEREK YOKTUR — e-SMM'de
  profil ve tip tek değerlidir, türetilecek karar yoktur.
- **Vergi kümesi TİP DÜZEYİNDE `{0003, 0015, 9015}`e daraltıldı.**
  `cac:WithholdingTaxTotal` bu belgede **yapısal olarak kurulamaz** — girdi
  tipinde alan yoktur (doğrulama kuralı değil, tip güvencesi; çoklu plaka dersi).
- **Döviz desteği.** TRY dışı belgede `cac:PricingExchangeRate/cbc:CalculationRate`
  ZORUNLU ve en fazla 6 ondalık (şematron `CurrencyCodeCheck`). Dövizli e-SMM
  normatif olarak öngörülmüştür (rapor `dovizKuru` V1.12'den beri zorunlu).
- **Golden + 5 senaryoluk matris**: stopajsız · stopajlı · KDV tevkifatlı (9015) ·
  dövizli · istisna (KDV=0). Hepsi CANLI GİB doğrulayıcısından geçirilir; sekans
  bekçisinin korpusuna da eklendiler.
- **Katman bekçisine kapsam testi**: `src/documents/` altındaki her klasörün
  `LAYER_PREFIXES` tablosunda olduğu doğrulanır. Kapsam dışı bir klasör `leaf`
  sayılır ve kardeş/yukarı kuralı ona HİÇ uygulanmaz — yani bekçi onu sessizce
  geçirirdi.

#### Düzeltildi

- 🔴 **`9015` (KDV Tevkifatı) matrahı: satır tutarı → HESAPLANAN KDV.**
  `taxes: [{ code: '9015', percent: 50 }]` verildiğinde motor matrahı
  `lineExtensionAmount` alıyordu; KDV %20'li bir satırda tevkifat **5 KAT** büyük
  çıkıyordu. Şematron toplam eşitliğini denetlemediği için hata SESSİZDİ.
  Kanıt GİB'in kendi örneği (`YTB_Tevkıfat_Efatura.xml`: 225,00 · %10 KDV =
  22,50 · tevkifat matrahı **22,50** · %90 → 20,25) ve kod listesinin oranları
  KDV'nin kesri olarak vermesi (`602 → 9/10`).
  Düzeltme koda değil **VERİYE** yazıldı: `TaxDefinition.baseIsCalculatedVat`.
  `withholdingTaxCode` yolu (→ `cac:WithholdingTaxTotal`) matrahı zaten KDV'den
  alıyordu; iki düzlemin aynı tutarı verdiği artık teste çivili.
  **Mevcut çıktılar etkilenmedi** — hiçbir fikstür 9015'i `taxes[]` üzerinden
  kullanmıyordu (byte-nötr, ölçüldü).

#### Notlar

- ~~🔴 **`TaxInclusiveAmount` konvansiyonu KAYNAKSIZDIR.**~~ **→ S5c'de KAPANDI.**
  O gün kütüphane iki okuma arasında seçim yapamıyordu ve kararı bir sabitte
  (`SELF_EMPLOYED_VOUCHER_TAX_INCLUSIVE_CONVENTION`) GÖRÜNÜR tutmakla yetinmişti.
  Kullanıcının üretim çıktısı soruyu kapattı, sabit ve alternatif dal kaldırıldı.
  Eşitlik `9015` ve `0003` eksenlerinin İKİSİNDE de ölçüldü — ayrıntı için
  aşağıdaki **S5c** bloğuna bakın.
- **Doğrulayıcıya `type=earchive` + `profile=unsigned-esmm` ile gidilir.**
  `EARSIVBELGE` ve `SERBESTMESLEKMAKBUZU` `UBL-TR_Codelist.xml`'de YOKTUR, bu
  yüzden Main şematron profilsiz çağrıda belgeyi DAİMA reddeder
  (`ProfileIDCheck` + `InvoiceTypeCodeCheck`). Bastırmanın sahte yeşil olmadığı
  ayrıca test edilir: profil kaldırılınca belge düşer ve düşme sebebi TAM OLARAK
  o iki kuraldır.
- **XSD kapısı faturayla AYNI konumda.** Ölçüldü (2026-09-17, :8081, şema paketi
  `2026-08-05-08-07-52`): PROFİLSİZ koşumda imzasız ara-ürün İKİ hata verir (boş
  `ext:ExtensionContent` + eksik `cac:Signature` → "AccountingSupplierParty bu
  konumda geçersiz"); `profile=unsigned-esmm` ile geriye TEK hata kalır (yalnız
  `ExtensionContent` — profil `cac:Signature` şartını da gevşetir). Aynı iki hata
  fatura golden'larında da birebir görülür: kütüphanenin imza üretmemesinden gelen
  bilinen sınırdır, e-SMM'e özgü yeni bir açık değildir.
- **Yanlışlıkla reddedilmeyenler** (üçü de ölçülüp dayanaksız bulundu):
  `PaymentMeans` zorunlu DEĞİL (12 gerçek belgenin 0'ında var) · "0003 yalnız
  belge düzeyinde" kuralı YOK · "7 gün" kuralı YOK (VUK 236/237 tahsilat anını
  söyler). Satıcı `cac:Person`a da kilitlenmez (noter / adi ortaklık VKN'li olabilir).
- **Fikstürler SENTETİKTİR.** 12 gerçek prod e-SMM'in yalnız YAPISI okundu;
  içerik hiçbir yere kopyalanmadı.

### S5b — e-MM (Müstahsil Makbuzu) katmanı

> **DÖRDÜNCÜ BELGE TİPİ — ve ilk `CreditNote` köklü olanı.** `src/documents/
> producer-receipt/`, e-SMM ile AYNI 12 dosyalık iskelette. Ölçüm: **143 test
> dosyası / 3153 test / 0 kırmızı / 0 skip** (`npm run test:strict`, doğrulayıcı
> ayakta); e-MM payı 97 test. Kanıt 27 gerçek prod e-MM belgesinin YAPISAL
> ölçümüdür — içerik hiçbir yere kopyalanmadı.
>
> 🔴 **AYRI KATMAN, AMA KOPYA DEĞİL.** e-SMM ile profil aynı (`EARSIVBELGE`),
> kök FARKLI (`CreditNote` ↔ `Invoice`). Ayrılık ortak gövdeyi çoğaltmadan
> yapıldı: oturum gövdesi, builder gövdesi, kur/kalem kuralları, e-Arşiv eşleme
> yardımcıları ve satır tabanı aritmetiği ALT KATMANLARDA TEK KOPYA.

#### Eklendi

- **`CreditNote` kökü ortak katmanda.** `CREDIT_NOTE_SEQ` + `CREDIT_NOTE_LINE_SEQ`
  GİB XSD'sinden ÜRETİLDİ (`schemas/ubl-tr/maindoc/UBL-CreditNote-2.1.xsd`, mevcut
  iki XSD ile aynı paketten — SHA-256'lar tutuyor). `CREDIT_NOTE_NAMESPACES` +
  `serializeCreditNoteLine` (gövde ORTAK bileşenlerden; ikinci bir kalem üreticisi
  yazılmadı).
- **`ProducerReceiptBuilder` / `SimpleProducerReceiptBuilder` /
  `ProducerReceiptSession`** + ham/simple girdi, doğrulama, toplam zinciri ve
  üretilmiş yol yüzeyi (`ProducerReceiptSessionPaths`). Cephe 304 → 348 ad;
  hiçbir ad düşmedi.
- **Ortak gövdeler (S5b'de çıkarıldı, e-SMM de onlara taşındı):**
  `session/document-session.ts` (`DocumentSession`, ~330 satırlık tekrar),
  `documents/shared/builder-base.ts` (`UblDocumentBuilder`),
  `ubltr/rules/shared/currency-rules.ts`, `ubltr/rules/shared/line-rules.ts`,
  `ubltr/rules/shared/validation-stage.ts`, `ubltr/mapping/earsiv-mapping.ts`,
  `calculator/line-calculator.ts → calculateLineBase`.

#### 🔴 Ölçülenler (tahmin değil)

- **TARAF ROLLERİ TERSİNE.** Müstahsil makbuzunu satıcı değil ALICI düzenler
  (VUK 235). 27/27 prod belgede `AccountingCustomerParty` = müstahsil
  (`cac:Person` + TCKN), `AccountingSupplierParty` = tüccar (`PartyName` + VKN).
  Girdi yüzeyi bu yüzden `issuer` / `producer` adlarını taşır — tüketici hangi
  tarafı nereye yazacağını tahmin etmez.
- **TOPLAM ZİNCİRİ ÇIKARIR.** 25/25 ölçülebilir prod belgede
  `TaxInclusiveAmount = TaxExclusiveAmount − Σ TaxSubtotal.TaxAmount` ve
  `PayableAmount = TaxInclusiveAmount`. UBL-TR'nin genel formülü (`TIA = TEA + Σ`)
  e-MM'de HARFİYEN UYGULANMAZ. e-SMM'deki KAYNAKSIZ konvansiyon sabitinin muadili
  burada YOKTUR — çünkü karar değil ölçüm var.
- **KDV YOKTUR, her alt toplam KESİNTİDİR.** Kapalı küme `{0003, 8001, SGK_PRIM}`.
  `SGK_PRIM` GİB kod listesinde YOK; KAYNAKSIZ olarak işaretlendi (dayanağı 25/27
  prod belge + şematronun onu reddetmemesi).
- **`CustomizationID` sorusu ÖLÇÜMLE KAPANDI.** Canlı şematron kuralının kendi
  metni "'TR1.2' veya 'TR1.2.1' olmalıdır" diyor; ikisi de yeşil geçiyor (ayrı
  test). Yürürlükteki değer `TR1.2` — 27/27 prod belge onu taşıyor.
- **BASTIRILAN KURAL SAYISI: 0.** e-SMM iki assert'i bastıran bir profile
  (`unsigned-esmm`) muhtaçtı; e-MM'de hiçbir profile gerek yok ve imzasız belge
  XSD'den DE temiz geçiyor (`CreditNoteType`ta `cac:Signature` 0..n,
  `ext:UBLExtensions` 0..1 — GİB bu şemayı daraltmamış).
- **⚠️ ŞEMATRONUN SESSİZLİĞİ.** `CreditNote` kökünde GİB şematronu `ProfileID`,
  `CreditNoteTypeCode` ve `TaxTypeCode` için HİÇBİR assert koşturmaz — uydurma
  değerler geçer. Kütüphanedeki kapalı kümeler bu yüzden TEK gerçek kapıdır ve
  sessizlik teste ÇİVİLENDİ ki yarın "şematron zaten bakıyor" diye silinmesin.
- **Yanlışlıkla reddedilmeyenler:** `PaymentMeans` zorunlu DEĞİL (27 belgenin
  0'ında var) · müstahsil TCKN'e kilitlenmez (ortaklık/tüzel kişi olabilir) ·
  teslim tarihi = düzenleme tarihi DAYATILMAZ · stopaj oranı dayatılmaz (prod'da
  %2 ve %4 ikisi de görüldü).

#### Düzeltildi

- **Yol üreteci takma adları GEÇİŞLİ çözüyor.** `resolveAlias` TEK HOP atıyordu;
  zincir üç adıma çıkınca (`ProducerReceiptSendMethod → EArchiveSendMethod →
  literal union`) alan yol yüzeyinden SESSİZCE DÜŞÜYORDU —
  `session.update('sendMethod', …)` `UNKNOWN_PATH` alırdı. Kusur ortaklaştırmayla
  görünür oldu; e-SMM'de zincir tek adımlıktı.
- **Katman bekçisinin tek YUKARI-import borcu kapandı.** Aşama tipi
  (`ValidationStage`) ortak katmana inince
  `ubltr/rules/shared/header-bindings.ts → documents/despatch-advice/validators.ts`
  kenarı (üstelik döngüseldi) ortadan kalktı; `KNOWN_DEBT` listesi 7 → 6.
- **Fikstürler SENTETİKTİR.** 27 gerçek prod e-MM'in yalnız YAPISI okundu;
  içerik (ad, VKN/TCKN, adres, tutar) hiçbir yere kopyalanmadı.

### S5c — e-SMM `TaxInclusiveAmount` kararı KAPANDI

> **KOD DEĞİL, BELİRSİZLİK DEĞİŞTİ.** Üretilen hiçbir XML etkilenmedi: 202 XML'in
> **202'si byte-exact AYNI** (örnek + matris korpusu yeniden üretilip SHA-256 ile
> karşılaştırıldı). Ölçüm: **144 test dosyası / 3157 test / 0 kırmızı / 0 skip**
> (`npm run test:strict`, doğrulayıcı ayakta).

#### ⚠️ Kırıcı olabilecek — CEPHE DARALMASI

- **`SELF_EMPLOYED_VOUCHER_TAX_INCLUSIVE_CONVENTION` (değer) ve
  `SelfEmployedVoucherTaxInclusiveConvention` (tip) KALDIRILDI.** Cephe
  **348 → 346**. İkisini de içe aktaran bir tüketici artık derlenmez; tutulacak
  bir davranış YOKTUR, çünkü sabit zaten tek değerdeydi (`'gross-plus-vat'`) ve
  alternatif dal hiç kullanılmamıştı. Yapılacak şey ithali SİLMEKTİR.
  > ℹ️ Bu daralma **geliştirme İÇİDİR**: iki ad S5b'de eklendi, S5c'de kaldırıldı;
  > ikisi de hiçbir zaman yayınlanmadı. 4.6.0 → 5.0.0 yolunda **hiçbir ad
  > kaybolmaz** (bkz. sürüm başlığındaki ölçüm).

#### Değişti

- **Konvansiyon anahtarı artık YOK — kod tek yolu yazıyor.** `TIA = brüt +
  hesaplanan KDV`; stopaj ve KDV tevkifatı yalnız `PayableAmount`ı etkiler.
  Kullanıcı kararı (2026-09-17): *"stopajı aynı faturadaki ve e-MM'deki gibi
  uygulayacaksın; tutar onlarda nasıl hesaplanıyorsa o şekilde hesaplanacak."*
  Dayanak, kullanıcının ÜRETİM şablonunun kendi çıktısıdır (2.000 hizmet ·
  %20 KDV = 400 · %40 KDV tevkifatı = 160 → **Vergiler Dahil 2.400** ·
  **Ödenecek 2.240**). Bu çıktı, UBL-TR formülünün harfi harfine okunuşunu
  (aynı belgede 2.560) DIŞLIYOR; eski `'ubltr-formula'` dalı böylece ölü koda
  düştü ve kaldırıldı.
- **"🔴 KAYNAKSIZ KARAR — stopajlı prod örneği BEKLENİYOR" notu kalktı.**
  Yerine gerçek gerekçe yazıldı: kullanıcı kararı + fatura düzlemiyle ÖLÇÜLMÜŞ
  şekil eşitliği.

#### Eklendi

- **Fatura düzlemiyle eşitlik TESTE ÇİVİLENDİ** —
  `__tests__/self-employed-voucher/invoice-parity.test.ts` (5 test). Aynı
  girdiden fatura hattı ile e-SMM hattı karşılaştırılır; karşılaştırma yardımcı
  fonksiyonda DEĞİL **üretilen XML'de** yapılır, çünkü iki serileştirme yolu
  ayrıdır. Ölçüt faturanın OLAĞAN kesinti düzlemidir (`cac:WithholdingTaxTotal`)
  ve eşitlik `9015` ile `0003` eksenlerinin İKİSİNDE de dört parasal alanda
  (`LineExtensionAmount` · `TaxExclusiveAmount` · `TaxInclusiveAmount` ·
  `PayableAmount`) doğrulanır. Kullanıcının üretim çıktısındaki
  2.000/400/160/2.400/2.240 ayrı bir vaka olarak çivilidir. Çivinin ısırdığı
  mutasyonla kanıtlandı: TIA'yı UBL-TR formülüne çevirmek **11**, faturanın
  `TaxTotal` dalına çevirmek **12** test kırıyor (golden XML'ler dahil).

#### 🔴 Ölçülenler (tahmin değil)

- **e-SMM, faturanın `cac:WithholdingTaxTotal` semantiğinin BİREBİR aynısını
  üretiyor — İKİ EKSENDE de.** Faturanın kesintiyi taşıdığı OLAĞAN düzlem odur
  (`SimpleLineInput.withholdingTaxCode` onu üretir) ve orada kesinti `TIA`yı HİÇ
  GÖRMEZ; düşüm yalnız `PayableAmount`ta olur. Ölçülen tablo:

  | Eksen | Girdi | Hat | TIA | Ödenecek |
  |---|---|---|---|---|
  | `9015` KDV tevkifatı | 2.000 · %20 KDV · kesinti 160 | fatura `withholdingTaxCode:'601'` | 2.400 | 2.240 |
  | `9015` KDV tevkifatı | aynı | e-SMM `vatWithholdingPercent:40` | 2.400 | 2.240 |
  | `0003` gelir stopajı | 10.000 · %20 KDV · kesinti 2.000 | fatura `withholdingTaxCode:'801'` | 12.000 | 10.000 |
  | `0003` gelir stopajı | aynı | e-SMM `incomeTaxWithholdingPercent:20` | 12.000 | 10.000 |

  Tek fark UBL DÜZLEMİDİR: e-SMM `cac:WithholdingTaxTotal` TAŞIYAMAZ — girdi
  tipinde `withholdingTaxTotals` alanı yoktur (tip güvencesi, doğrulama kuralı
  değil) ve GİB e-SMM'de `9015`i `cac:TaxTotal` altında ister. `0003` ile `9015`
  arasındaki fark ise MATRAHTIR (biri brüt, öteki hesaplanan KDV), konvansiyon
  farkı değil.
- **⚠️ TUZAK — faturanın `cac:TaxTotal` dalı BAŞKA sayı verir.** Kesinti
  `taxes:[{code}]` ile verilirse motor `baseStat:false` kodlarını NEGATİF yazar ve
  `TIA` da iner (2.000 · %40 tevkifat → 2.240; 10.000 · %20 stopaj → 10.000).
  O dal faturanın OLAĞAN yolu DEĞİLDİR ve eşitliğin ölçütü de değildir;
  `PayableAmount` orada da AYNIDIR. Sayı teste çivilendi ki bu dala bakıp e-SMM'i
  "tutarsız" sanan biri onu sessizce bozmasın.
- **`withholdingTaxCode` `0003`/`9015` KABUL ETMEZ** (`Geçersiz tevkifat kodu`).
  Liste KDV tevkifat kodlarıdır (6xx kısmi / 8xx tam) ve matrah DAİMA hesaplanan
  KDV'dir. `withholdingTaxPercent` de şu an her kod için işlevsizdir: tek
  `dynamicPercent` kodu olan `650` 4.2.0'da çıkarılmıştı. Eşitlik testinde
  eksen 2 için `801` (tam tevkifat %100) seçilmesinin tek sebebi kesinti tutarını
  2.000'e eşitleyip karşılaştırmayı BİREBİR yapmaktır.

#### Notlar

- **e-MM farkı ÇELİŞKİ DEĞİL.** `producer-receipt/totals.ts`te `TIA = brüt −
  kesinti` ölçülmüştür (25/25 prod belge) ve doğrudur: e-MM'de müstahsil KDV
  mükellefi olmadığı için **ÇIKIŞ KDV'Sİ YOKTUR**, dolayısıyla "eklenecek" vergi
  de yoktur. İki dosyaya karşılıklı birer açıklama notu kondu ki gelecekte biri
  bunu tutarsızlık sanıp birini bozmasın. İkisinin ORTAK yanı **ödenecek tutarın
  kesinti düşülerek** bulunmasıdır.

### S5d — HKS masraf düzlemi, oturum dizi makinesi ve künye/mal sahibi kapıları

#### Eklendi

- **Belge düzeyi masraf yüzeyi — `documentAllowanceCharges`.** Komisyoncu
  faturasının TANIMLAYICI özelliği kütüphanede hiç yoktu; korpusun tamamında
  0 `AllowanceCharge` bloğu üretiliyordu. Yeni yüzey:
  `SimpleDocumentAllowanceChargeInput` (`chargeIndicator` · `reason` · `percent`
  · `amount` · `baseAmount`), hesaplanmış karşılığı
  `CalculatedDocumentAllowanceCharge`, ve beş yeni `SessionPaths` girdisi.
  `amount` OTORİTEDİR; verilmezse `percent` belge `LineExtensionAmount`ından
  türetilir. `baseAmount` verilmedikçe `cbc:BaseAmount` **yazılmaz** (GİB'in HKS
  örneğinde masraf kalemleri taban taşımaz).
- **HKS masraf kod taksonomisi** — `HKS_CHARGE_CODES` (18 kapalı kod),
  `HKS_CHARGE_CODE_SET`, `HKS_CHARGE_LABELS` (ekran etiketleri),
  `HKS_CHARGE_VAT_TWIN` (masraf ↔ KDV ikizi eşlemesi),
  `HKS_CHARGE_PLANE_FORBIDDEN_TAX_CODES`, `isHksChargePlane`.
  `reason` HKS düzleminde bu kümeden biri olmak ZORUNDADIR; diğer profillerde
  serbest metin kalır.
- **TERS İŞARETLİ toplam zinciri.** HKS masraf düzleminde GİB'in kendi örneğinde
  blokların tamamı `chargeIndicator: false` olduğu hâlde toplam
  `ChargeTotalAmount`a yazılır ve ödenecekten **düşülür** — yani bu düzlemde
  bayrak toplam yönünü BELİRLEMEZ. Ölçüm: 3.000,00 + 300,00 KDV − 244,50 =
  **3.055,50**.
- **Mera Fonu (`9040`) — e-MM'in dördüncü kesinti ekseni.**
  `PRODUCER_RECEIPT_TAX_TYPE_CODES` artık `0003` · `9040` · `8001` · `SGK_PRIM`.
- **Oturum dizi-alanı makinesi** (`src/session/array-field.ts`). `lines`
  dörtlüsü üç ayrı oturum gövdesinde elle yazılıydı. Makine **ortak tabanda
  değil** modül düzeyinde durumsuz bir fabrikadır — `InvoiceSession` ve
  `DespatchSession` `DocumentSession`dan TÜREMEZ (o yalnız e-SMM/e-MM'in
  tabanıdır), dördü de fabrikaya ulaşır. Sözleşme mevcut davranışın BİREBİR
  kopyasıdır: `ekle/güncelle/sil` → yaz → `afterWrite` → olay → `afterChange`;
  `setLines` olay YAYMAZ. Metot adları, olay adları (`line-added`/`-updated`/
  `-removed`), yük şekilleri ve sınır dışı indeksin sessiz no-op'u korundu.
  Ölçüm: korpusun 121/121 `output.xml`i byte-ÖZDEŞ.
- **Faturada masraf dörtlüsü** — `addDocumentAllowanceCharge` ·
  `updateDocumentAllowanceCharge` · `removeDocumentAllowanceCharge` ·
  `setDocumentAllowanceCharges`; olaylar `document-allowance-charge-added`/
  `-updated`/`-removed`. Ortak tabana KONMADI: belge düzeyi masraf yalnız
  faturaya aittir, paylaşılan şey makinedir. Silme kaydırır, **yeniden
  sıralamaz** (GİB `general.xslt` blokları belge sırasında çizer).
- **`isHksKunyeNoScope` / `isHksOwnerFieldScope` / `isHksOwnerRequiredScope`** —
  kapsam yüklemleri dışa açıldı; tüketici aynı kapıyı ekranında da kurabilir.

#### Değişti

- **Künye kapısı e-Arşiv ikizine de açıldı (K10-a).** 19 karakterli `KUNYENO`
  zorunluluğu yalnız `HKS` profilinde koşuyordu; `EARSIVFATURA` + `HKSSATIS`
  düzlemi kuralı HİÇ almıyordu. Kapsam `isHksKunyeNoScope`ta tek kaynağa bağlandı.
- **Mal sahibi kuralı İKİ ŞİDDETE ayrıldı, kopya çıkarılmadı.**
  `validateHksOwnerRequired` (**HATA**, satış ikizi) ve `validateHksOwnerFields`
  (**UYARI**, kalan HKS tipleri). Uyarı dalı artık zorunluluk kapsamında SUSAR —
  aynı ihlal iki dille söylenmez.

#### Düzeltildi

- **`documentAllowances` ÖLÜ alanı.** Ad üç fikstür dosyasında geçiyordu ama
  `src/` içinde **sıfır isabeti** vardı: alan kütüphanede YOKTU ve sessizce
  düşüyordu. Belge düzeyi iskontonun tek örneği hiçbir şey üretmiyordu.
  Ad `documentAllowanceCharges`e çekildi (iki isim yan yana KALMADI) ve gerçekten
  çalışıyor. **Yayınlanmış yüzeye etkisi yok**: `documentAllowances` 4.6.0'ın
  `.d.ts`inde de hiç yoktu — ölü ad yalnız korpustaydı.
- **Eksik alanın YAPRAĞI kuralın kendisinden çıkıyor** — mal sahibi hatası artık
  hangi alanın (`ADSOYADUNVAN` mı `VKNTCKN` mi) eksik olduğunu satır numarasıyla
  söylüyor; tek bir genel mesaj değil.

## [4.6.0] — 2026-09-15

> **e-İRSALİYE OTURUM KATMANI.** İkinci belge tipi. Amaç mimari tutarlılık: dışarıdan
> bakan biri BİR oturumu tanıdığında diğerlerini de tanımalı. Sıradaki tipler
> (e-SMM / e-Müstahsil Makbuzu) aynı deseni izleyecek.
>
> 🔴 **FATURA DAVRANIŞI DEĞİŞMEDİ.** `session-paths.generated.ts` byte-identik;
> 2603 mevcut testin tamamı yeşil (toplam 128 dosya / 2723 test). Kanıt yalnız sayı
> değil: 157 belge byte-exact XML snapshot'ıyla karşılaştırılıyor.

### Added

- **`DespatchSession`** — `InvoiceSession`'ın yapısal aynası. `update()` / `unset()` /
  satır CRUD / `validate()` / `buildXml()` / `uiState` / olay yayma; olay SIRASI
  faturayla birebir. Faturada olup irsaliyede olmayanı TAŞIMAZ: `calculate()`,
  hesaplama, mükellefiyet, ihracat kilidi, istisna/tevkifat, öneri motoru,
  profil↔tip uzlaşma matrisi.
- **`SimpleDespatchInput` + `mapSimpleToDespatchInput`** — `SimpleInvoiceInput`
  deseninde: taraflar `sender`/`customer`, `datetime` TEK alan (SDK `issueDate` +
  `issueTime`e böler), `type`/`profile` düz string.
- **Ortak oturum çekirdeği (`src/session/`)** — `runPathGates` (update()'in 4 katmanı),
  `diffVisibility`, `checkIndexBounds`, `ValidationWarning`. 🔴 SAF: emit ETMEZ, veri
  döner; olay sırası oturumun sözleşmesidir ve buraya gömülseydi sessizce kayardı.
- **Ortak taraf eşleyicisi (`utils/party-mapper.ts`)** + `utils/tax-id.ts`. Tip başına
  kopyalansaydı 4.5.5'te düzeltilen "uzunluk değil içerik" hatası tip başına doğardı.
- **Yol üreteci tip-parametrik** (`GeneratorTarget` tablosu) — ikinci hedef
  `despatch-session-paths.generated.ts` (118 yol).
- `DespatchLineInput.note` → `cbc:Note`, `DespatchItemInput.description` →
  `cac:Item/cbc:Description`. Simple katmanında karşılıkları vardı ama ham katmanda
  YOKTU → veri sessizce düşüyordu.

### Fixed

- **`DESPATCH_ACTUAL_BEFORE_ISSUE`** — fiili sevk anı düzenleme anından ÖNCE olamaz
  (e-İrsaliye Uygulama Kılavuzu V1.2 §10). Şematronda karşılığı YOK; kapı bizde.
  MATBUDAN istisnası korundu (matbu belge ertesi gün e-İrsaliyeye çevrilebilir).
- **Yol üretecinde `TYPE_ALIASES` sızıntısı** — modül düzeyinde global Map'ti ve hiç
  temizlenmiyordu; iki hedef aynı süreçte üretilirse birinci dosyanın alias'ları
  ikinciye SIZARDI. Hedefe yerelleştirildi; sızıntıyı yakalayan fixture'lı test var.

### Notes

- Fiili sevk anı verilmezse **"şimdi" YAZILMAZ**, boş bırakılır ve doğrulayıcı bildirir.
  Sevkin ne zaman başladığı dış dünyaya ait bir olgudur; uydurmak posta kodunu
  `'00000'` yazmakla aynı hata sınıfıdır (VUK 227/3).
- String enum'lara DOKUNULMADI: üreteç `SimpleDespatchInput`'u hedeflediği için
  nominal-enum sorunu yapısal olarak düştü.

## [4.5.5] — 2026-09-11 — yayımlanmadı

> ⚠️ **npm'de yayımlanmadı.** Bu girdideki değişiklikler npm'e ilk kez **4.6.0** ile çıktı.

> 4.5.4 YAYIMLANMADI; içeriği bu sürümde toplandı. İki iş var: **İHRACAT
> kusurlarının onarımı** (`Fixed`) ve **çoklu iade referansı desteği** (`Added`).
> İkisi de canlı GİB paketiyle ölçüldü (MimForge `xslt-service`), tahmin edilmedi.

### Added

- **`billingReferences` — bir iade faturası ARTIK BİRDEN ÇOK asıl faturayı
  referanslayabilir.**

  Simple API bugüne kadar tek referans tanıyordu (`billingReference`). Bunun bir
  GİB kısıtı OLMADIĞI ölçüldü:

  | Kapı | Kaynak | Ölçüm |
  |---|---|---|
  | XSD | `UBL-Invoice-2.1.xsd:29` | `<xsd:element ref="cac:BillingReference" minOccurs="0" maxOccurs="unbounded"/>` → çoğul SERBEST |
  | XSD | `UBL-CommonAggregateComponents-2.1.xsd:808` | `BillingReferenceType` içinde `cac:InvoiceDocumentReference` 0..1 → doğru şekil "N adet `BillingReference`, her birinde TEK referans" |
  | Şematron | `IADEInvioceCheck` (`UBL-TR_Common_Schematron.xml:361-362`) | SAYI değil ORAN denetler: `count(…[DocumentTypeCode='IADE' ve 16 haneli ID]) = count(…hepsi)`. Kuralın kendi metni zaten **"iade fatura sayısı kadar … elemanı içermelidir"** diyor. |
  | Canlı | `xslt-service` `/v1/validate` | 2 ve 3 referanslı İADE faturaları → `validSchematron: true`, şematron hatası SIFIR. Negatif kontrol (2. referansın ID'si 16 hane değil) aynı kuralı DÜŞÜRÜYOR — kural gerçekten değerlendiriliyor, sessiz geçiş yok. |

  Alan şekli mevcut çoğul alanların (`despatchReferences`, `additionalDocuments`)
  desenine birebir uyar; `SessionPaths.billingReferencesId(i)`,
  `update('billingReferences[0].id', …)` ve `unset('billingReferences')` çalışır.

  🔴 **Tekil `billingReference` BOZULMADI ve kaldırılmadı.** `@deprecated`
  işaretlidir ama süresiz korunur; çoğul alan verilmediğinde (ya da boş dizi
  olduğunda) tek elemanlı liste gibi işlenir. Tekil ↔ tek elemanlı çoğul
  **birebir aynı XML** üretir, bu bir testle çipalandı. Önceliği yorumlayan TEK
  yüklem `resolveBillingReferences()`'tir (dışa aktarıldı), böylece mapper /
  oturum / doğrulayıcı ayrışamaz.

  Doğrulama da referans BAŞINA işler: desen kontrolü her referansa ayrı uygulanır
  ve hata yolu etkin alana göre üretilir (`billingReferences[1].id`, tekil
  kullanımda eskisi gibi `billingReference.id` — portal bölüm eşlemesi bozulmaz).

### Fixed

- 🔴 **11 KARAKTERLİK yabancı vergi numarası TCKN sanılıyordu → boş `cac:Person`
  → XSD reddi.**

  Çıkarım kuralı `taxNumber.length === 11 → TCKN` idi. Alman KDV numarası
  `"DE123456789"` TAM 11 KARAKTERDİR; kütüphane bunu gerçek kişi sanıp
  `party-serializer`'da `cac:Person` düğümü açıyor, ad/soyad olmadığı için
  düğümün içi boş kalıyordu. Canlı XSD:

  ```
  Satır 87, Sütun 20: "Person" elementinin içeriği eksik.
         Zorunlu element(ler): FirstName.
  ```

  Ayrım artık **uzunluk değil, içerik + bağlam**:

  | Kapı | Nerede | Kural |
  |---|---|---|
  | İçerik | `resolveTaxIdType` (`simple-invoice-mapper`) | TCKN = TAM 11 HANE **RAKAM** (`TCKN_REGEX`). Harf içeren 11 karakter TCKN olamaz. |
  | Bağlam | `buildBuyerCustomer` | `partyType === 'EXPORT'` (IHRACAT) ise çıkarım hiç yapılmaz → her zaman `VKN`. İhracat alıcısı tanım gereği yurt dışındadır ve yabancı numara TAM 11 HANE RAKAM da olabilir (İtalyan "partita IVA"), o yüzden tek başına içerik kapısı yetmez. |
  | Savunma | `serializePersonBlock` | İçi BOŞ `cac:Person` ASLA yazılmaz — çocuksuz `PersonType` her zaman XSD-geçersizdir. Veri UYDURULMAZ, yalnız geçersiz düğüm yazılmaz. |

  **Yurt içi davranış DEĞİŞMEDİ**: 11 haneli RAKAM hâlâ TCKN'dir (gerçek kişi
  `cac:Person` bloğu üretilir), 10 haneli VKN bozulmadı. İkisi de golden
  çıpalarıyla kilitlendi. `YOLCUBERABERFATURA` (`TAXFREE`) BİLEREK kapsam
  dışında bırakıldı: oradaki alıcı bir gerçek kişidir (yolcu) ve o profilin
  kendi XSD açıkları ayrı bir iştir — bu turda ölçülmedi, dokunulmadı.

- 🔴 **`TransportModeCode` şematronda ZORUNLU, doğrulayıcıda "varsa doğrula"
  idi.**

  `LineDeliveryCheck` (`UBL-TR_Common_Schematron.xml:434`) IHRACAT'ta bu kodu
  zorunlu tutar ve kural iki şıklıdır: **satır YA DA belge** düzeyinde dolu
  olmalıdır. Doğrulayıcı ise `!== undefined` kapısıyla alanı fiilen opsiyonel
  sayıyor, eksikliği hiç bildirmiyordu.

  Doğrulayıcı artık şematronun iki-şıklı hâlini birebir kurar ve
  `shipmentStages[]` şeklini de okur (serileştirici ikisini de basar; yalnız
  birini denetlemek geçerli belgede yanlış hata üretirdi).

  🔴 **Eksik değer UYDURULMAZ.** Serileştirici hiçbir varsayılan basmaz
  (öneri motorundaki `4 — Havayolu` bir ÖNERİdir, sessiz varsayılan değil);
  kullanıcı vermediyse kapı doğrulayıcıda, AÇIK hatayla kapanır. İçi tamamen
  boş kalacak `cac:ShipmentStage` düğümleri de artık yazılmaz.

  Kabul edilen kod kümesi ölçüldü ve değişmedi: `$TransportModeCodeList`
  (`UBL-TR_Codelist.xml:33`) = `0-9`, on kod. Şematron paketi bu kodlara AD
  VERMEZ; kütüphanede de ad sözlüğü yoktur, uydurulmadı.

### Changed

- **İHRACAT fixture'ları artık `review: "schematron-verified"`.** Üçü de
  `auto-ok` damgasıyla duruyordu ve ÜÇÜ DE GİB'in reddettiği XML üretiyordu.
  `transportModeCode` eklendi, çıktılar canlı GİB paketine soruldu:
  `validSchematron = true`. Aynı eksik `examples/18`, `examples/19` ve
  `examples/99-showcase-ihracat-full` senaryolarında da vardı — onlar da
  düzeltildi.
- **Yeni golden çıpası `i-ihracat-yabanci-alici`** — iki kusuru da tek belgede
  kilitler ve canlı şematrondan temiz geçer.
- **`SessionPaths` üreticisi çakışan dizi anahtarlarını çözer (D-11).**
  `billingReferences` tekilleştirilince kardeş alan `billingReference` ile aynı
  anahtarı üretiyordu (`billingReferenceId`) ve nesne literali derlenemezdi.
  Kural GENELDİR, elle bakılan istisna listesi değildir: tekil hâli bir kardeş
  alanın adıysa ÇOĞUL ad korunur → `billingReferencesId(i)`. Üretilen dosyada bu
  tur SIFIR silme, yalnız ekleme vardır — geriye uyumun makine kanıtı.

## [4.5.3] — 2026-09-08

Tek bir kusur: **"geçerli mi" diye soran yüklem, GİB'in değil EKRANIN listesine
bakıyordu.** Üretilen XML DEĞİŞMEDİ, yeni GİB kuralı YOK.

### Fixed

- 🔴 **`isValidPaymentMeansCode` GİB'in kabul ettiği 68 kodu "geçersiz" sayıyordu.**

  Ödeme şekli kodu için ortalıkta ÜÇ ayrı liste vardı ve hiçbiri diğerini
  bilmiyordu:

  | Yer | İçerik | Durum |
  |---|---|---|
  | şematron `$PaymentMeansCodeTypeList` (`UBL-TR_Codelist.xml:58`) | **75 kod** | GİB gerçeği |
  | `PAYMENT_MEANS_CODES` (`config/constants.ts`) | 20 kod | ölü sabit — TÜKETİCİSİ YOKTU |
  | `PAYMENT_MEANS_DEFINITIONS` (`payment-means-config.ts`) | 7 kod + Türkçe ad | UI önerileri |

  `isValidPaymentMeansCode` üçüncüsüne, yani **7'lik öneri listesine** bakıyordu.
  Kütüphanede onu çağıran bir doğrulayıcı olmadığı için fatura kesmeyi
  engellemiyordu; ama yüklem adıyla "GİB bunu kabul eder mi" sorusunu vaat ettiği
  için tüketicisini yanıltıyordu — MimForge portalı ödeme şekli seçicisini bu
  yediye kilitlemişti ve `30` (Havale) gibi meşru bir kod SEÇİLEMİYORDU.

  Yüklem artık şematron kümesini okur. Küme GERÇEKTEN dayatılıyor, ölçüldü:
  `PaymentMeansCodeCheck` (`UBL-TR_Common_Schematron.xml:407-409`) →
  `inv:Invoice/cac:PaymentMeans/cbc:PaymentMeansCode` (`Main:292-294`).

### Changed

- **`PAYMENT_MEANS_CODES` şematron kümesinin TEK tanımı oldu** (20 → 75 kod:
  `1-53`, `60-67`, `70`, `74-78`, `91-97`, `ZZZ`). Silinmedi, çünkü kümenin bir
  yerde yaşaması gerekiyordu ve diğer şematron kod kümeleri de (`UNIT_CODES`,
  `PACKAGING_TYPE_CODES`, `LICENSE_PLATE_SCHEME_IDS`) orada yaşıyor. Ara kodlar
  (54-59, 68-69, 71-73, 79-90, 98-99) şematronda YOKTUR; liste "1-99 arası" diye
  genellenmedi, ELLE yazıldı.

  ⚠️ **Paket dışına AÇILMADI.** 4.5.1'in dışa açma ölçütü "(a) genel bir bayrak
  alanı bu kümeyi istiyor, (b) başka genel erişimci YOK" idi; burada (b)
  sağlanmıyor — `isValidPaymentMeansCode` zaten genel erişimcidir. Tüketici
  kümeyi kopyalamak yerine yüklemi çağırır.

- **`PAYMENT_MEANS_DEFINITIONS` (7 kod) ÖNERİ listesi olarak kaldı**; adı ve
  JSDoc'u bunu açıkça söyler. GİB kılavuzu yalnız bu yediyi Türkçe adlandırır;
  kalan 68 kodun Türkçe karşılığı YOKTUR ve **uydurulmadı** — ekranda kendi
  koduyla görünürler. Aynı asimetri kap cinsinde de var (~400 geçerli kod, 27
  adlandırılmış); çözüm de aynı: adlandırılmışlar öneri, kalanlar serbest giriş.

- `getPaymentMeansDefinition` sözleşmesi netleşti: yalnız ADI olan 7 kod için
  tanım döner; geçerli ama adsız kodda `undefined`. "Geçerli mi" sorusu ona
  DEĞİL, `isValidPaymentMeansCode`'a sorulur.

### Tests

- `__tests__/calculator/payment-means-config.test.ts` kümeyi artık **şematron
  XML'inden okuyup** karşılaştırır (elle kopyalanan beklenti, düzeltilen hatanın
  tekrarı olurdu). Şematron paketi güncellenip sabit güncellenmezse test kırılır.
  Ayrıca "öneri ≠ geçerlilik" ayrımı kilitlendi: `30`, `31`, `49`, `50`, `51`,
  `60`, `70`, `97` geçerli AMA öneri listesinde yok.

## [4.5.2] — 2026-09-08

Bir **kusur** ve onu üreten **kök sebep**. Yeni GİB kuralı YOK, üretilen XML
DEĞİŞMEDİ; değişen tek şey, kuralların hangi belgelerde GÖRÜNÜR olduğu.

### Fixed

- 🔴 **e-Arşiv YTB belgelerinde yatırım teşvik alanlarının HİÇBİRİ açılmıyordu.**

  Kullanıcı bildirimi: «e-Arşiv YTB tipli belgelerde, yatırım teşvik için gerekli
  alanların hiçbiri açılmıyor.» Ölçüldü, teşhis kesindi:

  | Katman | Kapsam | Doğru mu |
  |---|---|---|
  | `profile-requirement-validator.ts` | `YATIRIMTESVIK` **veya** `EARSIVFATURA`+YTB tipi | ✅ |
  | `line-field-visibility.ts:98` | `profile === 'YATIRIMTESVIK'` | ❌ |
  | `invoice-rules.ts:394` (belge) | `profile === 'YATIRIMTESVIK'` | ❌ |
  | `invoice-rules.ts:579` (`ytbNo`) | `profile === 'YATIRIMTESVIK'` | ❌ |
  | `invoice-rules.ts:593` (`ytbAllKdvPositive`) | `profile === 'YATIRIMTESVIK'` | ❌ |

  Sonuç: e-Arşiv YTB'de kütüphane "zorunlu" diyor ama alanı hiç göstermiyordu —
  kullanıcı hatayı görüp dolduracak yer bulamıyordu. Artık **harcama tipi**
  (`showItemClassificationCode`), **makine teçhizat sıra no**
  (`showProductTraceId`), **makine ID** (`showSerialId`), **YTB numarası**
  (`showYatirimTesvikNo`) ve **harcama tipi sütunu**
  (`showCommodityClassification`) e-Arşiv düzleminde de açılır.

  Kapsanan tipler şematronun `$YatirimTesvikEArsivInvoiceTypeCodeList`
  değişkeninden BİREBİR alındı (`UBL-TR_Codelist.xml:67`): `YTBSATIS`,
  `YTBIADE`, `YTBISTISNA`, `YTBTEVKIFAT`, **`YTBTEVKIFATIADE`**. Sonuncusu
  ÜRETİM seçim listesinde yoktur ama gelen/kayıtlı belge o tiple açılabildiği
  için görünürlük onu da kapsar.

- **YTB önerileri e-Arşiv düzleminde hiç üretilmiyordu.** Aynı kapsam kusurunun
  öneri motorundaki kopyası: `yatirim-tesvik/itemclass-default`,
  `.../makine-traceid-required`, `.../makine-serialid-required`,
  `.../insaat-suggest-itemclass-02` artık temel kapsamı;
  `kdv/ytb-istisna-suggest-308` ve `.../339` ise ISTİSNA dar kapsamını kullanır.
  Alan o düzlemde zorunluysa yardımın da orada olması gerekir.

- **`ytbAllKdvPositive` (B-78.2) İADE ailesinde yanlış-pozitif üretiyordu.**

  `YatirimTesvikKDVCheck` (Common:495-497) kendi metninde
  `IADE/TEVKIFATIADE/YTBIADE/YTBTEVKIFATIADE` tiplerini **HARİÇ** tutar — iade
  belgesinde KDV'nin pozitif olması beklenmez. Eski kod yalnız profile baktığı
  için `YATIRIMTESVIK + IADE`'de olmayan bir hatayı bildiriyordu. Kural artık
  şematronun kendi elemesini uygular (`isYatirimTesvikKdvScope`).

### Changed

- 🔑 **Şematron kapsam yüklemleri TEK KAYNAĞA taşındı:
  `src/config/schematron-scopes.ts`.**

  Bu kusur sınıfı paketi **ÜÇ KEZ** vurdu — HKS mal sahibi/künye alanları
  (4.4.0), `SARJANLIK` kalem seri numarası (4.5.0), şimdi yatırım teşvikin
  tamamı. Kök sebep her seferinde aynıydı: **iki düzlemli bir şematron kuralının
  kapsamı, doğrulayıcı ile görünürlükte AYRI AYRI yazılmıştı**; biri güncellenip
  diğeri unutuluyordu. Yeni modül o yeri kurar:

  | Yüklem | Şematron karşılığı |
  |---|---|
  | `isYatirimTesvikScope` | `...ContractDocumentReferenceIDCheck`, `...CommodityClassificationCheck`, `...ItemClassificationCodeCheck`, `...ItemInstanceCheck` (temel kapsam) |
  | `isYatirimTesvikKdvScope` | `...KDVCheck`, `...LineKDVCheck` (temel kapsam **eksi** İADE ailesi) |
  | `isYatirimTesvikIstisnaScope` | `...ItemClassificationCodeIstisnaCheck`, `...IstisnaCalculationSequenceNumericCheck`, `...TaxExemptionReasonCode308Check`, `...339Check` (dar EŞLEŞME) |

  Okuyan yerler: `profile-requirement-validator`, `line-field-visibility`,
  `invoice-rules`, `invoice-session`, `profile-validators`,
  `yatirim-tesvik-validator`, `phantom-kdv-rules`, `suggestion-rules/
  yatirim-tesvik-suggestions`, `suggestion-rules/kdv-suggestions`.
  **Kopya bırakılmadı.**

  ⚠️ **Körü körüne genelleme YAPILMADI — kural kural okundu:**
  - `YatirimTesvikInvoiceTypeCodeCheck` (Common:369-371) e-Arşiv düzlemini
    **KAPSAMAZ**: yalnız `ProfileID='YATIRIMTESVIK'` yazar. Dokunulmadı.
  - `TaxExemptionReasonCodeCheck` (Common:318) e-Arşiv dalında
    `ProfileID='EARSIVFATURA'` **ARAMAZ**, yalnız tipin listede olmasına bakar —
    ortak yükleme bağlanmadı, kapsamı daralırdı
    (`validateYatirimTesvikExemptionScope` kendi koşulunu korudu).
  - ISTİSNA dörtlüsü temel kapsamın alt kümesi DEĞİL, ayrı bir eşleşmedir.

- **`yatirim-tesvik-validator.isYatirimTesvikScope` → `isYatirimTesvikKdvScope`
  (dahili ad; eski hâli `src/index.ts`'te dışa açık DEĞİLDİ).** Eski ad tuzaktı:
  aynı isimli ama farklı anlamlı ikinci bir yüklem
  `profile-requirement-validator` içinde yaşıyordu (o İADE ailesini elemez).
  Ad artık anlamıyla eşit.

### Added

- **Üç kapsam yüklemi ana giriş noktasından dışa aktarıldı**
  (`isYatirimTesvikScope`, `isYatirimTesvikKdvScope`,
  `isYatirimTesvikIstisnaScope`). 4.5.1'in ölçütünü karşılarlar: paketin dışa
  açtığı görünürlük bayraklarının HANGİ belgede açıldığını bunlar belirler ve
  başka genel erişimcileri yoktu — tüketici koşulu elle aynalamak zorundaydı
  (`isPhantomKdvCombination` dışa açık değil ve MimForge portalında
  `isYatirimTesvikExemptionScope` adıyla kopyalanmış durumda). **Portal tarafında
  değişiklik GEREKMEZ**; ayna istenirse artık silinebilir.

### Verified

- **Canlı şematron** (xslt-service `:8081`, `POST /v1/validate`,
  `profile=unnumbered-invoice`, `parameters=[{key:'type',value:'efatura'|'earchive'}]`):

  | Senaryo | Sonuç |
  |---|---|
  | `YATIRIMTESVIK+SATIS` · alanlar BOŞ | 3 ihlal (`ContractDocumentReferenceID`, `CommodityClassification`, `ItemClassificationCode`) |
  | `EARSIVFATURA+YTBSATIS` · alanlar BOŞ | **aynı 3 ihlal** |
  | `YATIRIMTESVIK+ISTISNA` · alanlar BOŞ | 6 ihlal (+ `KDVCheck`, `LineKDVCheck`, `ItemClassificationCodeIstisnaCheck`) |
  | `EARSIVFATURA+YTBISTISNA` · alanlar BOŞ | **aynı 6 ihlal** |
  | Dördü de · alanlar DOLU | **0 ihlal** |
  | `EARSIVFATURA+SATIS` (YTB dışı) · alanlar BOŞ | 0 ihlal — YTB kuralı tetiklenmiyor |

- `__tests__/calculator/yatirim-tesvik-earsiv-plane.test.ts` (48 test): beş YTB
  tipinin her biri için e-Arşiv düzlemi kalem görünürlük haritasının e-Fatura
  muadiliyle **birebir eşit** olduğunu, `EARSIVFATURA+SATIS`'ta hiçbirinin
  açılmadığını, `ytbNo` / `ytbAllKdvPositive` kapsamlarını ve öneri
  kapsamlarını kilitler.
- Tüm paket: **113 dosya / 2448 test yeşil** (taban 112/2398), `tsc --noEmit`
  temiz, `verify:paths` yeşil, `build` başarılı. Üretilen XML'de fark YOK
  (`examples` + `examples-matrix` snapshot'ları değişmedi).

## [4.5.1] — 2026-09-08

İki **eksik**; ikisi de "GİB izin veriyor, kütüphane sunmuyor" sınıfından.
Kural değişikliği YOK, davranış daralması YOK.

### Added

- **`SATICIDIBSATIRKOD` alanı — İhraç Kayıtlı satıcı DİB satır kodu.**

  Şematron `IhracKayitliPartyIdentificationIDTypeCheck`
  (`schematrons/UBL-TR_Common_Schematron.xml:462`) **İKİ** schemeID'ye izin verir
  (`UBL-TR_Codelist.xml:66`):

  ```xml
  <sch:let name="IhracKayitliPartyIdentificationIDType"
           value="',SATICIDIBSATIRKOD,ALICIDIBSATIRKOD,'"/>
  ```

  Kural **OLUMSUZ** kurulmuştur: "`cac:CustomsDeclaration/cac:IssuerParty/
  cac:PartyIdentification` altında bu ikisi DIŞINDA schemeID bulunmasın." Yani
  satıcı kodu **İZİNLİ**, zorunlu değil. Kütüphanede karşılığı hiç yoktu —
  kullanıcı GİB'in kabul ettiği bir beyanı yapamıyordu.

  Zorunluluk yalnız `ALICIDIBSATIRKOD`'a aittir (`TaxExemptionReasonCodeCheck`,
  Common satır 326: 12 hane GTİP + 11 hane alıcı kodu) ve **DOKUNULMADI**.

  | Katman | Değişiklik |
  |---|---|
  | `simple-types.ts` | `SimpleLineDeliveryInput.saticidibsatirkod?: string` |
  | `session-paths.generated.ts` | `SessionPaths.lineDeliverySaticidibsatirkod(i)` (üretildi) |
  | `line-field-visibility.ts` | `showSaticidibsatirkod` |
  | `simple-invoice-mapper.ts` | aynı `IssuerParty` altında ikinci `cac:PartyIdentification` |

  🔴 **Uzunluk dayatılmadı.** 11 hane şartı 702 kuralında YALNIZ
  `ALICIDIBSATIRKOD` için yazılıdır; `SATICIDIBSATIRKOD` şematron paketinde
  (20260701) sadece kod listesinde geçer — hiçbir uzunluk/biçim şartı yoktur.
  Var olmayan bir kuralı dayatmak kullanıcının geçerli beyanını reddetmek olurdu.

  **Görünürlük kararı:** `showSaticidibsatirkod` koşulu `showAlicidibsatirkod`
  ile **AYNI** (`type=IHRACKAYITLI` + satır `kdvExemptionCode='702'`). İkisi de
  tek bir şematron bağlamına aittir; alanın yazıldığı `cac:CustomsDeclaration`
  ağacı bu akış dışında anlamsızdır. Görünürlük ≠ zorunluluk: alan görünür, boş
  bırakılabilir. Ayrı bayrak tutulur ki portal "zorunlu" rozetini yalnız ALICI
  koduna koyabilsin.

  **Üretim şekli:** iki kod TEK `cac:CustomsDeclaration`, TEK `cac:IssuerParty`
  altında iki `cac:PartyIdentification` olur (sıra ALICI → SATICI; mevcut
  belgelerin çıktısı bit-bire aynı kalır). Alan boşsa o kimlik HİÇ üretilmez;
  ikisi de boşsa `CustomsDeclaration` hiç doğmaz.

- **Beş kod listesi ana giriş noktasından dışa aktarıldı.**

  `YATIRIM_TESVIK_ONLY_EXEMPTION_CODES` `config/constants.ts:237`'de tanımlıydı
  ama `src/index.ts`'te YOKTU (`dist/index.js`'te de yoktu) — tüketici kümeyi
  elle aynalamak zorunda kalıyor, ayna kütüphaneyle güncellenmiyordu.

  Aynı sınıftan dört sabit daha açıldı. Ölçüt: **(a)** paketin ZATEN dışa açtığı
  bir görünürlük bayrağının seçenek kümesi olmak, **(b)** `configManager`
  üzerinden başka genel erişimcisi bulunmamak.

  | Sabit | Besleyen bayrak |
  |---|---|
  | `YATIRIM_TESVIK_ONLY_EXEMPTION_CODES` | `showExemptionCodeSelector` |
  | `YTB_ITEM_CLASSIFICATION_CODES` | `showItemClassificationCode` |
  | `ADDITIONAL_ITEM_ID_SCHEME_IDS` | `showAdditionalItemIdentifications` |
  | `DELIVERY_TERM_CODES` | `showLineDelivery` |
  | `TRANSPORT_MODE_CODES` | `showLineDelivery` |

  Ölçütü karşılamayanlar **bilerek kapalı** kaldı: rol/kural kümeleri
  (`PROFILE_TYPE_MATRIX`, `WITHHOLDING_ALLOWED_TYPES`, `TAX_4171_ALLOWED_TYPES`,
  `YATIRIM_TESVIK_*_TYPES`, `KDV_ZERO_EXEMPTION_EXCLUDED_TYPES` — hepsinin genel
  bir çözücüsü var: `getAllowedTypesForProfile`, `deriveFieldVisibility`),
  `configManager` türevleri (`UNIT_CODES`, `PACKAGING_TYPE_CODES`,
  `*_EXEMPTION_REASON_CODES`, `WITHHOLDING_TAX_TYPE_WITH_PERCENT` —
  `*_DEFINITIONS` ve `isValid*` zaten dışa açık) ve biçim regexleri
  (`TCKN_REGEX`, `VKN_REGEX`, `DATE_REGEX`, `DECIMAL_REGEX`, `TR_IBAN_REGEX`,
  `POSTAL_ZONE_REGEX`, `SEVKIYAT_NO_REGEX`, `ETIKET_NO_REGEX`,
  `*_LICENSE_PLATE_*`, `ENERJI_*`, `ESU_RAPOR_*`, `ACCOUNTING_COST_CODES`,
  `PAYMENT_MEANS_CODES`, `DEMIRBAS_KDV_EXEMPTION_CODES`,
  `NON_ISTISNA_REASON_CODES`). Genel API sözleşmesi gereksiz genişletilmedi.

### Canlı şematron ölçümü (xslt-service :8081, paket 2026-08-04-14-42-12)

`profile=unnumbered-invoice`, `parameters=[{key:'type',value:'efatura'}]`,
TEMELFATURA + IHRACKAYITLI + 702 senaryosu:

| # | Senaryo | XSD | Şematron | İhlal |
|---|---|---|---|---|
| 1 | yalnız `ALICIDIBSATIRKOD` | ✅ 0 | ✅ 0 | — |
| 2 | `ALICIDIBSATIRKOD` + `SATICIDIBSATIRKOD` | ✅ 0 | ✅ 0 | — |
| 3 | yalnız `SATICIDIBSATIRKOD` | ✅ 0 | ❌ 1 | `TaxExemptionReasonCodeCheck` |

3. senaryonun tek ihlali beklenen olandır: «IHRACKAYITLI fatura tipinde 702
Muafiyet sebebi için GTİP ve Alıcı Satır Kodu bilgisi girilmelidir». Whitelist
kuralı (`IhracKayitliPartyIdentificationIDTypeCheck`) hiç ihlal edilmedi —
`SATICIDIBSATIRKOD` gerçekten geçerli bir schemeID. 2. senaryo ise ikinci
`cac:PartyIdentification`'ın **XSD'ce de** geçerli olduğunu kanıtlar.

## [4.5.0] — 2026-09-07

Beşi de kullanıcının **canlı portal testinde** çıkan kusurlar; hepsi
xslt-service (`:8081`, `profile=unnumbered-invoice`, `type=efatura`) üstünde
ÖNCE/SONRA ölçülerek doğrulandı.

### Fixed

- **`DocumentReference` bloklarında `cbc:IssueDate` düşüyordu — SGK, ESURaporID,
  YTB hepsi tek kökten.**

  UBL-TR şeması `DocumentReferenceType/cbc:IssueDate`'i **1..1**'e daraltır
  (standart UBL 2.1'de 0..1'dir). Tarih yazılmayınca GİB doğrulayıcısı iki
  farklı mesaj veriyordu ve ikisi de aynı kusurun yüzüydü:

  | Durum | GİB mesajı | Görüldüğü yer |
  |---|---|---|
  | Tarihten sonra başka eleman VAR | «"DocumentTypeCode" elementi bu konumda geçersiz. Bu noktada beklenen: IssueDate.» | SGK'nın üç ek belgesi (3 hata) |
  | Tarihten sonra eleman YOK | «"AdditionalDocumentReference" elementinin içeriği eksik. Zorunlu element(ler): IssueDate.» | SARJ'ın ESURaporID belgesi |
  | Aynısı sözleşme referansında | «"ContractDocumentReference" elementinin içeriği eksik…» | `ytbIssueDate` verilmeyen YTB faturaları |

  🔴 Bu bir **SIRA** hatası DEĞİLDİR: `DOCUMENT_REFERENCE_SEQ` dizisi zaten UBL
  sırasındaydı (`ID → CopyIndicator → UUID → IssueDate → DocumentTypeCode …`) ve
  `emitInOrder` diziyi izliyor. Mesaj yanıltıcı; kök neden eksik elemandı.
  `xsd-sequence.ts`e bu yanılgıyı bir daha yaşamamak için not düşüldü.

  Düzeltme TEK yerde: `serializeAdditionalDocument` ve
  `serializeContractReference` artık `IssueDate`'i **zorunlu** yazar ve
  çağırandan bir `fallbackIssueDate` alır (belgenin kendi `IssueDate`'i).
  Mapper tarafında da her üretilen ek belge (SGK / EXT_* / e-Arşiv gönderim
  tipi / XSLT şablonu) ve kullanıcının verdiği tarihsiz ek belgeler belge
  tarihine düşer; `simple.datetime` verilmeyen çağrılarda tarih artık
  kaybolmuyor. Tarih hiçbir yerden bulunamazsa serileştirici **fırlatır** —
  sessizce şema-geçersiz XML üretmez.

- **SARJ/SARJANLIK dönemi saatleri `HH:mm` yazılıyordu (XSD `xs:time` reddi).**

  Portalın saat girişi (`<input type="time">`) saniyesiz üretiyor; değer XML'e
  olduğu gibi geçiyordu → «"00:00" değeri saat (hh:mm:ss) formatına uygun
  değil» + şematron `EnerjiInvoicePeriodCheck`. Yeni `normalizeTime`
  (`src/utils/formatters.ts`) saniyeyi tamamlar; `serializePeriod` ve
  `cbc:IssueTime` bu yoldan geçer, mapper da `InvoiceInput` katmanındaki
  doğrulayıcılar tel biçimini görsün diye aynı normalizasyonu uygular.
  Kullanıcı `HH:mm` yazmaya devam edebilir — zorlanmaz.

- **SARJANLIK kalem seri numarası için girilecek alan görünmüyordu.**

  Şematron `EnerjiItemInstanceSerialIDCheck` her kalemde
  `cac:Item/cac:ItemInstance/cbc:SerialID` ister ve kütüphane bunu zaten
  uyarıyordu; ama `showSerialId` görünürlük bayrağı yalnız YATIRIMTESVIK'i
  kapsadığı için tüketici arayüzü alanı hiç göstermiyordu — kullanıcı hatayı
  görüyor, dolduracak yeri bulamıyordu (HKS'te yaşanan kusurun aynısı).
  `deriveTypeProfileFlags`'e `isSarjAnlik` eklendi; `showSerialId` artık
  «YATIRIMTESVIK + harcama tipi 01» **veya** «SARJANLIK» ile açılıyor.
  Alan (`SimpleLineInput.serialId`) ve yol (`SessionPaths.lineSerialId(i)` →
  `lines[i].serialId`) zaten vardı, yalnız görünürlük eksikti.

### Added

- **IADE ailesinde referans fatura numarası DESEN denetimi.** Şematron
  `IADEInvioceCheck` yalnız uzunluğa bakıyor (16 karakter), bu yüzden
  `abc-2026-00000002` gibi desensiz değerler GİB kapısına kadar gidiyordu.
  `validateProfileRequirements` artık `INVOICE_ID_REGEX` (TEK kaynak — ikinci
  desen yazılmadı) ile 3 hane seri + 4 hane yıl + 9 hane sıra kontrolü yapar;
  mesaj Türkçe ve örnekli: «…(ör: ABC2026000000002)». Boş referans burada hata
  değildir (taslak meşrudur; "zorunludur" uyarısı `invoice-rules`ta).

- **ESURaporID biçim denetimi oturum katmanında.** SARJ'da `schemeID=ESURaporID`
  ek belgesinin `cbc:ID`'si GUID, `cbc:IssueDate`'i `20xx-AA-GG` olmalı
  (`EnerjiESURaporIDCheck`). Eskiden yalnız VARLIK kontrol ediliyordu.

- `TIME_INPUT_REGEX` (`src/config/constants.ts`) — saat GİRDİ deseni
  (`HH:mm` veya `HH:mm:ss`, saat/dakika/saniye aralıkları denetimli).
  `TIME_REGEX` XML'e yazılan tel biçimi olarak kalır.

### Changed

- `validateEnerjiInvoicePeriod` artık `HH:mm` girdiyi **hata saymaz** (çıktı
  zaten normalize ediliyor); `24:00`, `15:0` gibi gerçekten geçersiz değerler
  yakalanmaya devam eder.
- `examples/14-yatirimtesvik-iade/output.xml` — `ContractDocumentReference`
  artık `IssueDate` taşıyor (canlı XSD hatası bu örnekte de vardı).

### Tests

Madde başına ayrı dosya (47 yeni test):

- `__tests__/serializers/document-reference-issue-date.test.ts` — yedek tarih,
  eleman sırası, tarihsiz+yedeksiz çağrının fırlatması, `datetime`'sız SGK
  faturasının uçtan uca üç ek belgesinin de tarihli çıkması.
- `__tests__/serializers/enerji-time-format.test.ts` — `normalizeTime` tablosu,
  dönem serileştirmesi, uçtan uca SARJ, ESURaporID GUID/tarih denetimi.
- `__tests__/calculator/sarjanlik-serial-id.test.ts` — görünürlük matrisi,
  `SessionPaths.lineSerialId` yolu, `cbc:SerialID` XML çıktısı, kuralın
  gevşetilmediğinin kanıtı.
- `__tests__/validators/iade-billing-reference-format.test.ts` — desen
  tablosu, 4 IADE tipi kapsamı, IADE dışı tipin kapsam dışılığı, boş referans.
- `__tests__/validators/ytb-line-scoped-requirements.test.ts` — **regresyon
  kalkanı**: YTB harcama tipi 01 zorunlulukları belge geneline yayılmaz
  («1 makine + 1 yazılım» senaryosu). Kütüphane tarafı zaten doğruydu.

### Canlı şematron ölçümü (xslt-service :8081)

| Senaryo | ÖNCE (XSD + şematron) | SONRA |
|---|---|---|
| SGK (`datetime` yok) | 3 + 0 = **3** | **0** |
| SARJ (`HH:mm` + tarihsiz ESURaporID) | 5 + 2 = **7** | **0** |
| SARJANLIK (seri no boş) | 4 + 2 = **6** | **1** (yalnız seri no — artık portalda girilebilir) |
| SARJANLIK (seri no dolu) | 4 + 1 = **5** | **0** |
| IADE (desensiz referans) | 0 + 1 = **1** | **1** (GİB haklı) — fark: kütüphane artık GİB'e gitmeden söylüyor |
| IADE (desenli referans) | — | **0** |

## [4.4.2] — 2026-09-05

### Fixed

- **YTB harcama tipi 01 zorunluluğu YANLIŞ alanları arıyordu
  (`YatirimTesvikItemInstanceCheck`).**

  `src/validators/profile-requirement-validator.ts` simple-input katmanında
  kuralı marka + model olarak uyguluyordu. Şematronun
  (`schematrons/UBL-TR_Common_Schematron.xml:491-493`) istediği ÜÇ alan şunlar:

  | Şematron yolu | GİB ret metnindeki ad | simple alan |
  |---|---|---|
  | `cac:Item/cbc:ModelName` | Makine Adı | `model` |
  | `cac:Item/cac:ItemInstance/cbc:ProductTraceID` | Makine Teçhizat Sıra No | `productTraceId` |
  | `cac:Item/cac:ItemInstance/cbc:SerialID` | Makine ID | `serialId` |

  🔴 `cbc:BrandName` (Marka) kuralda **HİÇ GEÇMİYOR**. Sonuç iki yönlü hataydı:
  marka boşken uydurma hata veriyorduk (yanlış pozitif) ve sıra no + makine ID
  eksikken hiç uyarmıyorduk (yanlış negatif) — kullanıcı eksiği ancak GİB
  kapıda «Yatırım Teşvik Faturasında Harcama Tipi 01 için Makine Adı, Makine
  Teçhizat Sıra No ve Makine ID alanları belirtilmelidir.» reddiyle öğreniyordu.

  Hata mesajları artık GİB'in ret metnindeki adlandırmayı birebir kullanır;
  yollar (`lines[i].model`, `lines[i].productTraceId`, `lines[i].serialId`)
  doğrudan simple alanlarını gösterir ki tüketici (portal) alanı bulup
  odaklayabilsin.

- **YTB kapsam koşulu şematronla hizalandı.** `tip.startsWith('YTB')` yerine
  şematron değişkeni `$YatirimTesvikEArsivInvoiceTypeCodeList` esas alındı
  (mevcut `YATIRIM_TESVIK_SCHEMATRON_EARSIV_TYPES` sabiti — 5 tipin tamamı,
  `YTBTEVKIFATIADE` dahil). Önek eşleşmesi hem profil koşulunu (`EARSIVFATURA`)
  atlıyor hem de listede olmayan YTB* tiplerini sessizce kapsıyordu. Kapsam
  `YatirimTesvikCommodityClassificationCheck` ve
  `YatirimTesvikContractDocumentReferenceIDCheck` ile paylaşıldığı için bu
  düzeltme üç kuralı birden hizalar.

### Tests

- `__tests__/validators/profile-requirement-ytb-item-instance.test.ts` (18 test):
  üç alanın her birinin eksikliği ayrı ayrı, üçü birden, satır indeksi
  korunumu, harcama tipi 02 kapsam dışı, 5 YTB e-Arşiv tipi kapsam içi,
  liste dışı YTB* önekinin kapsam dışı olması ve **marka boşken hata
  VERİLMEDİĞİNİ** kanıtlayan regresyon testi.

## [4.4.1] — 2026-09-05 — yayımlanmadı

> ⚠️ **npm'de yayımlanmadı.** Bu girdideki değişiklikler npm'e ilk kez **4.4.2** ile çıktı.

### Fixed

- **`InvoiceSession` YAPICISI türetilmiş durumu kurmuyordu — `update()` yolundan
  farklı bir `uiState` üretiyordu.**

  Yapıcı profil/tip uzlaşmasını KENDİ elleriyle yapıyordu
  (`profile ?? 'TICARIFATURA'`, `type ?? 'SATIS'`), `update('profile'|'type', …)`
  yolu ise `resolveTypeForProfile` / `resolveProfileForType` çözücülerini
  çağırıyordu. İki ayrı kopya, iki ayrı gerçek:

  | Girdi | Yapıcı (eski) | `update()` |
  |---|---|---|
  | `{ type: 'SARJ' }` | profil `TICARIFATURA` (SARJ o profilde YOK) | `ENERJI` ✓ |
  | `{ type: 'TEKNOLOJIDESTEK' }` | `TICARIFATURA` | `EARSIVFATURA` ✓ |
  | `{ type: 'YTBSATIS' / 'HKSSATIS' / … }` | `TICARIFATURA` | `EARSIVFATURA` ✓ |
  | `{ type: 'IADE' }` | `TICARIFATURA` (IADE kabul etmez) | `TEMELFATURA` ✓ |
  | `{ profile: 'ENERJI' }` | tip `SATIS` (ENERJI'de YOK) | `SARJ` ✓ |
  | `{ profile: 'YOLCUBERABERFATURA' / 'OZELFATURA' }` | tip `SATIS` | `ISTISNA` ✓ |

  Kayıtlı bir taslak her zaman YAPICIDAN açıldığı için (`replaceSession`)
  tüketici yanlış profil/tip çifti ve yanlış `allowedTypes` görüyordu.

  Uzlaşma artık TEK fonksiyonda: `resolveInitialProfileType()`
  (`src/calculator/invoice-rules.ts`, dışa aktarıldı). Boş oturumun varsayılan
  çiftinden başlayıp verilen alana tek bir `update()` uygulanmış gibi çözer —
  yani iki yol aynı ilkelleri kullanır. Beyan edilmiş profil+tip çifti
  UYUMSUZ OLSA BİLE korunur; sessiz düzeltme `validateCrossMatrix`'in
  `CROSS_MATRIX` hatasını yutardı.

- **`uiState.warnings` yapıcıdan sonra BOŞ kalıyordu.** Aynı desenin ikinci yüzü:
  `update()` yolu `onChanged() → validate()` ile uyarıları dolduruyordu, yapıcı
  hiç doldurmuyordu. Doğrulama boru hattının saf çekirdeği `_computeValidation()`
  olarak ayrıldı; `validate()` ile yapıcı ONU ortak kullanır. Yapıcı olay
  YAYINLAMAZ ve öneri hattını çalıştırmaz — `_lastSuggestions` erken dolarsa ilk
  `suggestion` diff'i sessizce yutulurdu (T-4 kontratı korundu).

- **`updateUIState()` uyarıları siliyordu.** `deriveUIState` uyarı üretmez, bu
  yüzden her çağrı `warnings`'i `[]`'a çekiyordu. `session.calculate()` doğrudan
  çağrıldığında ardından `validate()` gelmediği için uyarılar kayboluyordu.
  Artık mevcut anlık görüntüden taşınır.

- **`calculate()` KULLANICININ SEÇTİĞİ PROFİLİ eziyordu.** Tip açıkça
  seçilmediğinde `resolveInvoiceType` satırlardan tip türetir; tevkifat yoksa
  `SATIS` döner. Profil `ENERJI` (tipler `SARJ`/`SARJANLIK`) iken bu benimseniyor,
  ardından `resolveProfileForType` profili `TEMELFATURA`'ya çeviriyordu. Artık
  türetilen tip mevcut profilin kümesinde değilse benimsenmez — otomatik tespit
  profilin ALTINDA çalışır, yerine değil. B-41'in tevkifat tespiti korundu.

### Added

- `resolveInitialProfileType()` + `ResolvedProfileType` dışa aktarıldı.
- `__tests__/calculator/invoice-session-constructor-parity.test.ts` (54 test):
  erişilebilir TÜM profiller ve TÜM tipler için "yapıcı yolu ≡ `update()` yolu"
  paritesi — `allowedTypes` değil, `uiState`'in TAMAMI karşılaştırılır.

### Notes

- Yapıcı ile `update()` arasında BİLEREK korunan tek fark: `update()` bir
  ETKİLEŞİM kapısıdır ve `isExport`/`liability` zarfını `path-error`
  (`PROFILE_EXPORT_MISMATCH`, `PROFILE_LIABILITY_MISMATCH`) ile uygular; yapıcı
  SADIK OKUMA yoludur, beyan edileni korur ki doğrulayıcılar raporlayabilsin.
  `IHRACAT` yalnız `isExport: true` ile kurulur.

## [4.4.0] — 2026-09-05 — yayımlanmadı

> ⚠️ **npm'de yayımlanmadı.** Bu girdideki değişiklikler npm'e ilk kez **4.4.2** ile çıktı.

### Changed

- **HKS iki düzleme ayrıldı: e-Fatura (`HKS`) ve e-Arşiv (`EARSIVFATURA`).**

  Hal faturasının tipi kesildiği düzleme göre değişir; kütüphane bunu tek düzlem
  sanıyordu ve ikisini de yanlış yere koyuyordu:

  | Düzlem | ProfileID | InvoiceTypeCode |
  |---|---|---|
  | e-Fatura | `HKS` | `SATIS` / `KOMISYONCU` (+ `ISTISNA`, `TEVKIFAT`) |
  | e-Arşiv | `EARSIVFATURA` | `HKSSATIS` / `HKSKOMISYONCU` |

  `PROFILE_TYPE_MATRIX` değişiklikleri:
  - `HKS` = `SATIS`, `ISTISNA`, `TEVKIFAT`, `KOMISYONCU` (bu SIRAYLA —
    `resolveTypeForProfile` boş girdide `allowed[0]`'ı seçer; varsayılan tip
    `HKSSATIS`'ten `SATIS`'e döndü).
  - `HKSSATIS`/`HKSKOMISYONCU` → `EARSIVFATURA` kümesine taşındı. Orada HİÇ
    yoklardı: HKS'in e-Arşiv düzlemi bugüne kadar **hiç erişilemiyordu**.
  - `KOMISYONCU` `HKS`'e YENİ eklendi: e-Fatura düzleminde komisyoncu faturası
    hiç kesilemiyordu. GİB kısıtı değil, kütüphane boşluğuydu.

  Şematron HKS'e tip kısıtı **koymuyor** — tek kural `HKSInvioceCheck` (her
  kalemde 19 karakterli `KUNYENO`). Beş kombinasyon da canlı şematronla
  doğrulandı (xslt-service :8081, paket 20260701): `HKS+SATIS`,
  `HKS+KOMISYONCU`, `HKS+TEVKIFAT`, `EARSIVFATURA+HKSSATIS`,
  `EARSIVFATURA+HKSKOMISYONCU` — beşi de 0 ihlal.

### Removed

- **`TEVKIFATIADE` ve `YTBTEVKIFATIADE` seçim listelerinden çıkarıldı —
  ÜRETİMDE SUNULMUYOR, GELEN BELGEDE TANINIYOR.**

  İkisi de `PROFILE_TYPE_MATRIX`'in TÜM profillerinden kaldırıldı
  (`TEMELFATURA`, `TICARIFATURA`, `KAMU`, `ILAC_TIBBICIHAZ`, `YATIRIMTESVIK`,
  `IDIS`, `EARSIVFATURA`, `HKS`). Gerekçe iki ölçüme dayanır:

  1. Şematronda **ayırt edici kuralları yok**: onları anan üç kural
     (`IADEInvioceCheck`, `YatirimTesvikKDVCheck`, `YatirimTesvikLineKDVCheck`)
     hep `IADE`/`YTBIADE` ile aynı VEYA-grubuna koyar.
  2. `WITHHOLDING_ALLOWED_TYPES`'ta değiller → **tevkifat toplamı taşıyamazlar**
     (`GeneralWithholdingTaxTotalCheck`). Tevkifat taşıyamayan bir "tevkifat
     iadesi", `IADE`'nin adı farklı bir kopyasıdır.

  🔴 **Enum ve okuma yolu KORUNDU**: `InvoiceTypeCode.TEVKIFATIADE` /
  `.YTBTEVKIFATIADE` duruyor; `IADE_GROUP`, `IADE_GROUP_TYPES`, `isIade`
  türetmeleri, `billingReference` zorunluluğu ve `CODE_351_FORBIDDEN_TYPES`
  aynen kaldı. Başka entegratörden bu tiplerle gelen fatura okunur/gösterilir.

  Tevkifatlı iadenin doğru yapısı (4.1.5'ten beri): tip `IADE` + kalemde
  tevkifat kodu.

- **`examples-matrix/_lib/specs.ts`'ten 9 ölü senaryo kaydı silindi.** 4.1.5'te
  bu fixture'ların klasörleri silinmişti (GİB'in reddettiği XML üretiyorlardı)
  ama spec kayıtları unutulmuştu; `matrix:scaffold` idempotent olduğu için
  eksik klasörü **yazar** — yani kayıtlar silinmiş fixture'ları her an geri
  getirebilirdi.

### Added

- **HKS künye kuralı satır-bazlı: satır başına TAM BİR `KUNYENO`.**

  Şematron `HKSInvioceCheck` satır-bazlı DEĞİL, SAYIM-bazlıdır:
  `count(geçerli KUNYENO) = count(cac:InvoiceLine)`. Bu bir deliktir — 1. satırda
  iki künye + 2. satırda hiç künye olan belge `2 = 2` verir ve **şematrondan
  geçer**, oysa 2. satır künyesizdir. Canlı sonda doğrulandı: böyle bir belge
  0 ihlalle yeşil döndü.

  `hks-kunyeno-validator` artık satır başına tam bir künye arar (0 → hata,
  2+ → hata). Şematronu geçen belgelerin ALT kümesini üretiriz; tersi GİB'de
  reddedilecek belge üretirdi.

- **`hks-owner-validator` — HKS mal sahibi alanları (UYARI seviyesi).**

  `MALSAHIBIADSOYADUNVAN` + `MALSAHIBIVKNTCKN` birlikte bulunmalı (biri var
  diğeri yoksa uyarı) ve VKN/TCKN 10 veya 11 hane sayısal olmalı.

  🔴 **Bilinçli olarak UYARI, hata değil**: bu bir gözlemdir, yazılı GİB kuralı
  değil. Şematronda `MALSAHIBI*` geçen tek bir assert yok; VKN/TCKN uzunluk
  kuralları yalnız `PartyIdentification`'a bakar ve
  `$AdditionalItemIdentificationIDType` kod listesi hiçbir assert tarafından
  kullanılmıyor (schemeID serbest). Kural hata yapılsaydı GİB'in kabul ettiği
  geçerli belgeler üretilemez hâle gelirdi.

  Kapsam: `HKS` + (`SATIS`/`ISTISNA`/`TEVKIFAT`) ve `EARSIVFATURA` + `HKSSATIS`.
  Komisyoncu tipleri kapsam DIŞI — orada mal sahibi ilişkisi faturanın
  taraflarıyla kurulur, kalem kimliğiyle değil.

  Uyarılar `InvoiceSession.validate()`'in kural-tabanlı uyarı dizisine katılır
  (`severity:'warning'`), hata köprüsüne DEĞİL — belge kurulumunu bloke etmez.

- **Fixture'lar** (hepsi canlı şematronla doğrulandı, `review:'schematron-verified'`):
  `hks-satis-baseline`, `hks-komisyoncu-baseline`, `hks-satis-coklu-kunye`
  (üçü eski `hks-hkssatis-*`/`hks-hkskomisyoncu-*` yerine),
  `hks-satis-malsahibi` (künye + mal sahibi üçlüsü, gerçek üretim belgesinin
  şekli) ve `earsivfatura-hkssatis-baseline` (e-Arşiv düzlemi).

  `examples/23-hks-satis` de e-Fatura düzlemine (`SATIS`) taşındı.

### Fixed

- **`isHks` alan-görünürlük bayrağı e-Arşiv düzlemini de kapsıyor.** Bayrak
  yalnız `profile === 'HKS'`'e bakıyordu; e-Arşiv düzlemi açılınca
  `EARSIVFATURA + HKSSATIS/HKSKOMISYONCU` belgelerinde kalem kimlik alanı
  (`showAdditionalItemIdentifications`) HİÇ görünmeyecek, kullanıcı künyeyi
  girecek yeri bulamayacaktı. ⚠️ Bu bir GÖRÜNÜRLÜK genişlemesidir; künye
  ZORUNLULUĞU hâlâ yalnız `ProfileID=HKS`'tedir (şematron kuralı profile
  bağlıdır) ve `hks-kunyeno-validator` bunu değiştirmez.

## [4.3.0] — 2026-09-05 — yayımlanmadı

> ⚠️ **npm'de yayımlanmadı.** Bu girdideki değişiklikler npm'e ilk kez **4.4.2** ile çıktı.

### Added

- **GİB'in reddettiği kurallar oturum doğrulamasına taşındı — kullanıcı artık
  önizlemeye basmadan uyarılıyor.**

  Kaplama seferi ölçtü: GİB'in reddettiği 41 senaryonun **12'sinde** tüketici
  arayüzü SESSİZDİ. Kurallar kütüphanede vardı ama `InvoiceInput` katmanındaydı;
  oradan yalnız `SimpleInvoiceBuilder`'ın strict yolu geçer, `InvoiceSession`
  görmez. Portal önizlemeyi `validationLevel:'none'` ile kurduğu için hiçbir
  kapıya takılmıyorlardı.

  Yeni `simple-format-validator` (biçim + çekirdek zorunluluk):

  | alan | kural |
  |---|---|
  | `uuid` | zorunlu + 8-4-4-4-12 biçimi |
  | `datetime` | ISO 8601 (`YYYY-MM-DDTHH:mm:ss`) |
  | `sender`/`customer.taxNumber` | doluysa 10 (VKN) veya 11 (TCKN) hane |
  | `sender`/`customer.city`, `.district` | zorunlu — UBL `PostalAddress` şart koşar, eksikse `buildXml` FIRLATIR |

  `profile-requirement-validator` genişletildi:

  | kural | ne ister |
  |---|---|
  | `EnerjiPartyIdentificationPlakaCheck` | SARJ/SARJANLIK — alıcıda `PLAKA` kimliği (biçim denetimli) |
  | `EnerjiInvoicePeriodCheck` | SARJ/SARJANLIK — dönem, başlangıç/bitiş **saatleriyle** |
  | `EnerjiItemInstanceSerialIDCheck` | SARJANLIK — her kalemde seri numarası |
  | `YatirimTesvikCommodityClassificationCheck` | YTB — kalemde harcama tipi |
  | `YatirimTesvikContractDocumentReferenceIDCheck` | YTB — 6 haneli teşvik belge numarası |

  Sonuç: **41 GİB reddinin 40'ında** portal önceden uyarıyor (kalan 1 ihracat,
  kapsam dışı). Hatalı senaryoların tamamına bakıldığında koruma **46/47**.

  Tüm kurallar "doluysa doğru olmalı" biçimindedir; boş taslak alanı hata
  üretmez (istisna: `uuid`, portal onu mount'ta yazar).

## [4.2.0] — 2026-09-04 — yayımlanmadı

> ⚠️ **npm'de yayımlanmadı.** Bu girdideki değişiklikler npm'e ilk kez **4.4.2** ile çıktı.

MimForge kaplama seferinin (534 önizleme, 73/73 profil×tip çifti) kütüphane
tarafındaki bulguları. İhracat profilleri (`IHRACAT`, `YOLCUBERABERFATURA`)
bilinçli olarak KAPSAM DIŞI — onlara ayrı bir ekran gelecek.

### Fixed

- **İHRAÇ KAYITLI faturanın TAMAMI XSD'den düşüyordu.** İki eksik birden:

  1. `cac:CustomsDeclaration`, UBL'in zorunlu kıldığı `cbc:ID` olmadan doğrudan
     `cac:IssuerParty` yazıyordu → «"IssuerParty" elementi bu konumda geçersiz.
     Beklenen: ID.»
  2. ID eklendikten sonra ikinci kat çıktı: UBL-TR `PartyType` bu bağlamda
     **PartyIdentification + PartyName + PostalAddress** üçünü birden ister;
     yalnız kimlik yazılan belge «"IssuerParty" elementinin içeriği eksik» ile
     reddediliyordu.

  `IssuerParty` artık ad ve adresi **alıcıdan** türetiyor — "Alıcı DİB Satır
  Kodu" zaten alıcıya aittir, veri uydurulmaz. Etkilenen: TEMELFATURA,
  TICARIFATURA, KAMU, ILAC_TIBBICIHAZ, IDIS, EARSIVFATURA × `IHRACKAYITLI`.
  Canlı şematronla doğrulandı.

- **Birim kodu FAIL-OPEN'dı.** `resolveUnitCode()` tanımadığı değeri olduğu gibi
  döndürüyor, serileştirici XML'e yazıyordu; `isValidUnitCode()` var olduğu hâlde
  hiçbir doğrulayıcıdan çağrılmıyordu. Uydurma birim sessizce belgeye giriyor,
  GİB kapıda reddediyordu. Artık `validateSimpleLineRanges` kontrol ediyor.

  Canlı kanıt: konaklama vergisi fixture'ları listede HİÇ OLMAYAN `'Gece'`
  birimini kullanıyordu (doğrusu `'DAY'`); ayrıca `'Kg'`/`'KG'` yazan üç fixture
  vardı (doğrusu `'KGM'`).

### Added

- **`profile-requirement-validator`** — GİB şematronunda VAR ama oturum doğrulama
  boru hattında OLMAYAN üç kural simple-input katmanına taşındı; artık
  `InvoiceSession.validate()` (dolayısıyla tüketici arayüzü) belge kurulurken
  uyarır, kullanıcı reddi GİB kapısında öğrenmez:

  | kural | ne ister |
  |---|---|
  | `EnerjiESURaporIDCheck` | YALNIZ `SARJ` — `schemeId="ESURaporID"` ek belgesi |
  | `YatirimTesvikItemInstanceCheck` | YTB harcama tipi `01` — kalemde marka + model |
  | `DemirbasKDVTaxExemptionCheck` | `555` kodu KDV `0` ile kullanılamaz |
  | KAMU profili | alıcı kurum (`buyerCustomer`) ve VKN/TCKN'si |
  | Fatura numarası deseni | DOLUYSA `^[A-Z0-9]{3}20[0-9]{2}[0-9]{9}$` (boş numara meşrudur) |

  Üçüncüsü kütüphanenin KENDİ `30-feature-555-demirbas-kdv` örneğini kırdı: o
  örnek `kdvPercent: 0` ile GİB'in reddettiği belge üretiyordu (düzeltildi).
  Birincisi ilk yazımda `SARJANLIK`'ı da kapsıyordu; `enerji-sarjanlik-baseline`
  fixture'ı anında kırıldı — şematron o kuralı yalnız `SARJ`'a koyar.

### Removed

- **`AFF` ve `AKQ` birim kodları** — canlı GİB paketi ikisini de
  `GeneralUnitCodeCheck` ile reddediyor. 79 birimin tamamı tek tek denendi;
  kalan 77'si temiz.

- **Tevkifat kodu `650` ("Diğer")** ve onunla birlikte **dinamik-yüzde tevkifat
  özelliği**. Şematron kodu ve oranı BİRLİKTE
  (`concat(',',TaxTypeCode,Percent,',')`) sabit listede arar; serbest oranlı bir
  tevkifat kodu bu tasarımda mümkün değildir. 53 kodun tamamı tek tek denendi,
  yalnız bu düştü.

  `showWithholdingPercentInput` artık `'650'` dizgisine değil kodun kendi
  `dynamicPercent` niteliğine bakıyor: bugün daima `false`, GİB ileride serbest
  oranlı bir kod tanımlarsa kendiliğinden çalışır.

### Breaking

- `WITHHOLDING_TAX_DEFINITIONS` 53 → **52** kod, `UNIT_DEFINITIONS` 79 → **77**.
  `'650'`, `'AFF'`, `'AKQ'` kullanan girdiler artık `INVALID_VALUE` alır.
- Geçersiz `unitCode` artık `validationLevel: 'basic' | 'strict'` altında hata
  üretir (önceden sessizce geçiyordu).

## [4.1.6] — 2026-09-04

### Fixed

- **4.1.5 tevkifat düzeltmesi YARIM KALMIŞTI: sütun geliyordu ama hücreler
  tıklanamıyordu.**

  Tevkifat izin kuralı kütüphanede İKİ yerde yaşıyordu ve 4.1.5 yalnız birini
  düzeltti:

  | seviye | dosya | 4.1.5 sonrası |
  |---|---|---|
  | belge | `invoice-rules.ts` · `deriveFieldVisibility` | ✅ düzeltildi |
  | satır | `line-field-visibility.ts` · `deriveLineFieldVisibility` | ❌ eski inanç |

  Satır seviyesi hâlâ `isTevkifat || isTevkifatIade` diyordu. Portalda sütun
  BAŞLIĞI belge seviyesinden, HÜCRE ise satır seviyesinden beslendiği için tip
  `IADE`'de sütun görünüyor ama düzenlenemiyordu (canlı görüldü).

  İronik olarak `line-field-visibility.ts`'in kendi başlık yorumu şunu iddia
  ediyordu: *"Type/profile flag türetimleri ortak — duplikasyon yok."* Tevkifat
  kuralında bu doğru değildi.

  Artık iki seviye de `WITHHOLDING_ALLOWED_TYPES`'tan okuyor
  (`TypeProfileFlags.canCarryWithholding`). `isTevkifatIade` geriye uyum için
  duruyor ama artık tevkifat iznini BELİRLEMİYOR — JSDoc'ta yazılı.

### Added

- **Ayrışma kapanı**: `TÜM fatura tiplerinde iki seviye hemfikir` testi, 20 tipin
  her birinde belge ve satır kapılarını karşılaştırır. Tek bir tipte ayrışma
  kırmızıya döner — bu kusurun üçüncü kez dönmesini engeller.

## [4.1.5] — 2026-09-04

### Fixed

- **Tevkifatlı iade tam ters kodlanıyordu: GİB'in yasakladığı tip açık, izin
  verdiği tip kapalıydı.**

  Kütüphane `cac:WithholdingTaxTotal`'a DOKUZ tipte izin veriyordu; şematron
  YEDİ tipe izin verir. Fazladan olan ikisi tam da "tevkifatlı iade" için
  eklenmiş `TEVKIFATIADE` ve `YTBTEVKIFATIADE` idi.

  `UBL-TR_Common_Schematron.xml` · `GeneralWithholdingTaxTotalCheck`, birebir:

  > "cac:WithholdingTaxTotal elamanı varken fatura tipi TEVKIFAT, YTBTEVKIFAT,
  > IADE, YTBIADE, SGK, SARJ ve SARJANLIK olabilir."

  Canlı pakette (şematron `2026-08-04`) ölçüldü:

  | kombinasyon | GİB |
  |---|---|
  | `TEVKIFATIADE` + `WithholdingTaxTotal` | ❌ RED |
  | `YTBTEVKIFATIADE` + `WithholdingTaxTotal` | ❌ RED |
  | `IADE` + `WithholdingTaxTotal` | ✅ GEÇER |

  Aynı yanlış inanç UI kapısında da vardı (**B-79**: "sade IADE'de selector
  gereksiz, yalnız TEVKIFATIADE'de göster") — yani kütüphane doğru senaryoyu
  gizleyip yanlışını öneriyordu. Sahadaki doğru yapı: **tip `IADE` + kalemde
  tevkifat kodu**.

  Düzeltilenler:

  - `WITHHOLDING_ALLOWED_TYPES` 9 → 7 (şematronun birebir listesi)
  - `deriveFieldVisibility` · `showWithholdingTaxSelector` artık o listeden
    okunuyor; B-79 dalı kaldırıldı
  - `invoice-rules.ts`'teki ayrı 7'lik yerel dizi tek kaynağa bağlandı
    (kütüphane iki farklı gerçeğe inanıyordu)
  - Hata mesajından yanlış iki tip çıkarıldı

- **`examples-matrix`'te on fixture GİB'in reddedeceği XML üretiyordu** ve hepsi
  `review: "auto-ok"` damgalıydı. Her biri canlı şematrona soruldu:

  - 9'u `IADE`/`YTBIADE` tipine taşındı ve **temiz geçtiği ölçülerek**
    `review: "schematron-verified"` yapıldı; slug'lar da dürüstleştirildi
    (`*-tevkifatiade-*` → `*-iade-tevkifatli-*`)
  - `ticarifatura-tevkifatiade-baseline` **negatif fixture'a çevrildi**
    (`invalid/invalid-value/invalid-value-tevkifatiade-withholding-yasak`):
    senaryo kurtarılamaz, çünkü `InvoiceTypeCodeCheck` "Fatura tipi IADE iken
    fatura profili sadece TEMELFATURA, EARSIVFATURA, ILAC_TIBBICIHAZ,
    YATIRIMTESVIK, IDIS veya KAMU olabilir" der — `TICARIFATURA` listede yok

### Added

- `meta.json` · `review` üçüncü değer aldı: **`schematron-verified`**. Gerekçe
  somut — on fixture "auto-ok" damgasıyla hatalıydı; "iskele üretti" ile
  "GİB'in kendi kuralına soruldu" ayrı sinyallerdir.
- `FieldVisibility` JSDoc'u: `show*` bayrakları **"izinli mi"** demektir,
  "varsayılanda açık mı" DEĞİL. Üç seviye (izinli / varsayılan-açık /
  açılabilir) ayrıştırıldı; son ikisi tüketicinin ergonomi kararıdır.

### Known issues

- **Tevkifat kodu `650` ("Diğer", kütüphanenin TEK `dynamicPercent` kodu) canlı
  GİB paketinde reddediliyor** (`WithholdingTaxTotalCheck`). Tek değişkenli
  kanıt: aynı belgede `650` → `603` yapıldığında şematron temiz geçiyor. Yani
  "dinamik yüzde" özelliği şu anda GİB'in kabul etmediği XML üretiyor. Kod
  listesi kararı gerektirdiği için bu sürümde DEĞİŞTİRİLMEDİ;
  `temelfatura-iade-tevkifatli-dinamik-650` fixture'ı `needs-manual-check`
  damgasıyla bu kusuru pinler.

## [4.1.4] — 2026-09-04 — yayımlanmadı

> ⚠️ **npm'de yayımlanmadı.** Bu girdideki değişiklikler npm'e ilk kez **4.1.5** ile çıktı.

### Fixed

- **`InvoiceSession` ile doğrudan hesaplayıcı aynı girdiye FARKLI fatura tipi veriyordu.**

  ```
  aynı girdi (kalemde tevkifat kodu 624, tipe hiç dokunulmadı)
    InvoiceSession    → SATIS      ← GİB reddeder
    calculateDocument → TEVKIFAT   ← doğru
  ```

  **Neden**: yapıcı `type`'ı PEŞİNEN `'SATIS'` yazıyordu; `resolveInvoiceType`
  içindeki B-41 kuralı ("kullanıcı tipi verdiyse dokunma") bunu kullanıcı seçimi
  sanıyor ve otomatik tespit session yolunda hiç çalışmıyordu. `calculate()`
  içindeki `if (!this._input.type && …)` dalı da bu yüzden ÖLÜ KODDU.

  **Çözüm**: `_typeExplicit` bayrağı "varsayılan" ile "kullanıcı seçimi"ni ayırır —
  B-41'in korumak istediği ikincisidir. Bayrak `update()` içinde diff kontrolünden
  ÖNCE kurulur; aksi halde varsayılanla aynı olan `'SATIS'` bilerek seçildiğinde
  no-op'a düşer ve seçim sessizce ezilirdi.

  Davranış:

  | senaryo | sonuç |
  |---|---|
  | tipe hiç dokunulmadı + tevkifat satırı | `TEVKIFAT` (iki yol hizalı) |
  | kullanıcı açıkça `SATIS` + tevkifat satırı | `SATIS` korunur **+ 4.1.3 uyarısı** |
  | kullanıcı açıkça `TEVKIFATIADE` | korunur (B-41'in asıl amacı) |
  | tevkifatsız fatura | `SATIS`, değişmedi |

Test paketi: **102 dosya / 2207 test**, sıfır regresyon.

## [4.1.3] — 2026-09-04 — yayımlanmadı

> ⚠️ **npm'de yayımlanmadı.** Bu girdideki değişiklikler npm'e ilk kez **4.1.5** ile çıktı.

> ### HKS faturası kesilemiyordu; iki doğrulama kuralı UI yüzeyine hiç ulaşmıyordu
>
> Tüm kararlar **canlı GİB şematronuyla** ölçüldü (paket 20260701) — gerçek bir HKS
> faturası üzerinde tip değiştirilerek. Değişiklik **geriye uyumludur**: 32
> otomatik-çözüm noktasının hiçbiri değişmedi.

### Fixed

- **HKS profili yalnız HKSSATIS/HKSKOMISYONCU kabul ediyordu — GİB'den KATI.**
  Şematron `ProfileID`/`InvoiceTypeCode` çiftini yalnız ENERJI, ILAC_TIBBICIHAZ,
  YATIRIMTESVIK, IDIS profilleri ile `IADE`/`TEKNOLOJIDESTEK` tipleri için
  kısıtlıyor; **HKS hiçbirinde geçmiyor**. Sahada `HKS + SATIS` kesilen gerçek
  faturalar 0 ihlalle geçiyor, kütüphane onları üretemiyordu.

  Eklenen tipler (her biri canlı şematronla tek tek doğrulandı):
  `SATIS` · `ISTISNA` · `TEVKIFAT` · `TEVKIFATIADE`

  🔴 **`IADE` BİLEREK EKLENMEDİ** — `InvoiceTypeCodeCheck` reddediyor: *"Fatura tipi
  IADE iken profil sadece TEMELFATURA, EARSIVFATURA, ILAC_TIBBICIHAZ, YATIRIMTESVIK,
  IDIS veya KAMU olabilir"*. Ölçüldü.

  ⚠️ **Sıra korundu**: yeni tipler sona eklendi, `resolveTypeForProfile` boş girdide
  `allowed[0]`'ı seçtiği için HKS'in varsayılan tipi `HKSSATIS` kaldı.

- **Tevkifat–fatura tipi uyumsuzluğu SESSİZDİ.** `SATIS` tipli faturanın satırına
  tevkifat kodu verilince kütüphane **sıfır uyarıyla** `cac:WithholdingTaxTotal`
  üretiyordu; GİB `GeneralWithholdingTaxTotalCheck` ile reddediyor. Artık
  `validateInvoiceState` hata veriyor. (Kural strict-katmanda vardı ama session/UI
  yüzeyine hiç ulaşmıyordu.)

- **HKS'te KUNYENO kısıtı yoktu.** GİB'in HKS için TEK gerçek şartı
  (`HKSInvioceCheck`): her `cac:InvoiceLine` 19 karakterli `KUNYENO` taşımalı.
  Eksik KUNYENO'lu belge sessizce üretiliyordu. Yeni `hks-kunyeno-validator`
  hangi satırın eksik olduğunu söyleyerek hata veriyor.

### Ölçüm

```
HKS + SATIS/ISTISNA/TEVKIFAT/TEVKIFATIADE → şematron 0 ihlal
HKS + IADE                                 → InvoiceTypeCodeCheck (eklenmedi)
32 otomatik-çözüm noktası                  → hiçbiri değişmedi
uçtan uca: HKS+TEVKIFAT+WithholdingTaxTotal+KUNYENO → validSchematron TRUE
```

Test paketi: **102 dosya / 2207 test**, tamamı geçiyor.

### Bilinen açık

`WITHHOLDING_ALLOWED_TYPES` 9 tip sayıyor; şematron 7 sayıyor (`TEVKIFATIADE` ve
`YTBTEVKIFATIADE` fazladan). Canlı doğrulandı: `TEVKIFATIADE + WithholdingTaxTotal`
→ `GeneralWithholdingTaxTotalCheck` reddi. `examples-matrix/valid/**` altındaki 9
senaryo bu kombinasyonu üretiyor. Ayrı iş kalemi — davranış değişikliği kararı gerektiriyor.

## [4.1.2] — 2026-09-04

> ### 🔴 0 KDV'li fatura GİB kapısında REDDEDİLİYORDU
>
> İstisna kodu KALEM üzerinde verildiğinde — formların normal yolu — belge
> seviyesi `TaxTotal` istisnasız üretiliyordu. Kalem XML'i doğru, belge toplamı
> eksik olduğu için fatura reddediliyordu.

### Fixed

- 🔴 **Belge seviyesi `cac:TaxTotal/cac:TaxSubtotal`, kalem istisna kodunu taşımıyordu.**

  **Kanıt** (GİB Schematron, `TaxExemptionReasonCheck`):
  ```
  ../../cbc:InvoiceTypeCode = 'IADE' or … or not(cbc:TaxAmount = 0)
  or not(cac:TaxCategory/cac:TaxScheme/cbc:TaxTypeCode = '0015')
  or string-length(normalize-space(cac:TaxCategory/cbc:TaxExemptionReason)) > 0
  ```
  `SATIS` + KDV %0 + kalem kodu `351` üretiminde:

  | | `TaxExemptionReasonCode` |
  |---|---|
  | `cac:InvoiceLine/cac:TaxTotal` | `351` ✅ |
  | belge `cac:TaxTotal` | **yok** ❌ → kural ihlali |

  **Neden**: kalem seviyesi `line.kdvExemptionCode ?? belge` önceliğini uyguluyordu
  (`buildLine`), belge seviyesi ise YALNIZ `calc.taxExemptionReason.kdv`'yi —
  yani `SimpleInvoiceInput.kdvExemptionCode`'u — okuyordu. Kod yalnız kalemde
  verildiğinde bu değer `null` kalıyor; `shouldAddExemption` doğru şekilde `true`
  dönmesine rağmen yazılacak bir değer olmuyordu.

  **Çözüm**: belge seviyesi subtotal, kodu bulamadığında katkı veren kalemlerden
  türetiyor (`resolveSubtotalExemptionFromLines`, `kdvPercent === subtotal.percent`
  eşleşmesi). Belge kodu varsa davranış AYNEN korunur → değişiklik toplayıcıdır.

### Ölçüm

```
kalem 351, KDV 0            → belge kodu 351   (eskiden yok — ihlal)
belge 351 (eski yol)        → belge kodu 351   (değişmedi)
iki kalem, ikisi de 351     → belge kodu 351
KDV %20, istisna yok        → kod yok         (değişmedi)
```

Test paketi: **100 dosya / 2169 test**, tamamı geçiyor.

## [4.1.1] — 2026-09-04

> ### İstisna kodu seçim listesi ile doğrulayıcı ayrışıyordu
>
> `SATIS` faturasında KDV %0 kalem açan kullanıcıya istisna kodu soruluyor ama
> seçebileceği **hiçbir kod sunulmuyordu**. Değişiklik **geriye uyumludur**:
> bugüne kadar dolu dönen hiçbir liste değişmedi, yalnız boş dönenler doldu.

### Fixed

- 🔴 **`getAvailableExemptions` 9 fatura tipinde boş dizi döndürüyordu** — kütüphanenin
  kendi parçaları birbiriyle çelişiyordu:

  | parça | `SATIS` + KDV %0 senaryosunda |
  |---|---|
  | `EXEMPTION_DEFINITIONS` | `351`, `555`, `151` → `documentType: 'SATIS'` |
  | `TAX_EXEMPTION_MATRIX` | `CODE_351_ALLOWED_TYPES` SATIS içeriyor, `requiresZeroKdvLine: true` |
  | `KDV_ZERO_SUGGEST_351` | kullanıcıya **351'i öneriyor** |
  | `getAvailableExemptions` | **`[]`** |

  Yani kütüphane "351'i kullan" deyip 351'i listeye koymuyordu.

  **Neden**: seçim listesi, doğrulayıcıdan AYRI bir `switch`ti ve `default: return []`
  ile bitiyordu. Aynı veriden iki farklı kuralla türetilen iki yapı kaçınılmaz olarak
  ayrışır. Artık bilinmeyen tipler `TAX_EXEMPTION_MATRIX`'ten türetiliyor — "bu tipe
  izin verilen istisnalar" sorusunun tek bir cevabı var. Açık `case`'ler korundu
  (B-45 karma senaryoları, SGK'nın ISTISNA kodlarını da alması).

- **`documentType: 'SATIS'` kayıtları doğrulama matrisinden düşüyordu.** `buildMatrix`
  bu kayıtları `continue` ile eliyor, ardından `151`/`351`/`555` elle geri ekleniyordu.
  Sonuç: `configManager` üzerinden (örn. veritabanından) eklenen yeni bir SATIS kodu
  tanımlanabiliyor ama kullanılamıyordu — `validateExemptionCode` ona
  `UNKNOWN_EXEMPTION_CODE` veriyordu. Artık dar bir varsayılan küme
  (`SATIS`/`TEVKIFAT`/`KOMISYONCU`) ile matrise giriyorlar; bilinen üçünün kendi
  kuralları yine üzerine yazılıyor.

### Ölçüm

20 fatura tipinin tamamı için önce/sonra — **bozulan 0, kazanılan 9**:

```
SATIS · TEVKIFAT · KOMISYONCU                 0 → 3   (351, 555, 151)
HKSSATIS · HKSKOMISYONCU · KONAKLAMAVERGISI
TEKNOLOJIDESTEK · YTBSATIS · YTBTEVKIFAT      0 → 1   (351)
ISTISNA · IADE ailesi · SGK
OZELMATRAH · IHRACKAYITLI                     değişmedi
```

Test paketi: **100 dosya / 2169 test**, tamamı geçiyor.

## [4.1.0] — 2026-08-25

> ### 🔴 UYUMLULUK DÜZELTMESİ — tevkifatlı faturalar GİB kapısında reddediliyordu
>
> Bu sürümdeki düzeltmelerin tamamı **canlı GİB doğrulayıcısıyla** (Schematron paketi
> **20260701**, XSD `2026-08-05`) ölçülmüştür — tahmin yoktur. Davranış değişiklikleri
> **geriye uyumludur**: hiçbir varsayılan değişmedi, yeni bayrak varsayılan olarak
> kapalıdır.

### Fixed

- 🔴 **Tevkifat `cbc:Percent` artık ONDALIKSIZ yazılıyor** (`"90.00"` → `"90"`).
  4.0.0'da tevkifatlı **her fatura** GİB tarafından REDDEDİLİYORDU.

  **Kanıt** (canlı, `POST /v1/validate`):
  ```
  ruleId : WithholdingTaxTotalCheck
  mesaj  : Uyumsuz vergi tipi yüzdesi: '606' vergi tipinin yüzdesi '90.00' olamaz
  ```

  **Neden**: `UBL-TR_Common_Schematron.xml:312` kod ile oranı BİTİŞİK tek bir anahtara
  çevirip kod listesinde arıyor —
  `concat(',', TaxTypeCode, Percent, ',')`. `UBL-TR_Codelist.xml:17` listesi tamamen
  ondalıksızdır (`,60130,60140,…,60690,…,801100,`), yani `606`+`90` → `,60690,` ✅ ama
  `606`+`90.00` → `,60690.00,` ❌ hiçbir zaman eşleşemez.

  ⚠️ `cac:TaxTotal` altındaki **KDV `Percent`'i 2 basamakta KALDI** (`"20.00"`) — o
  bağlama bağlı hiçbir şematron kuralı yoktur (`decimalCheck` yalnız 6 parasal bağlama
  uygulanır), dolayısıyla değiştirmek hiçbir uyum sorununu çözmez, yalnızca yerleşik
  çıktıyı kırardı. İki alanın farklı biçimlenmesi bilinçlidir.

- 🔴 **`cbc:MultiplierFactorNumeric` 1 → 4 basamak** — iskonto oranı SESSİZCE bozuluyordu.

  4.0.0 sabit 1 basamak yazıyordu: `%15 → "0.1"`, `%12,5 → "0.1"`, `%5 → "0.1"`,
  `%1 → "0.0"`, `%3 → "0.0"`. `Amount`/`BaseAmount` doğru kaldığı için belge **kendi
  içinde tutarsızlaşıyordu** (oran × taban ≠ tutar). Depodaki bir örnekte bu canlı
  olarak görüldü: `0.1 × 200,00 = 20` iken `Amount` `10,00` idi; artık `0.05` yazılıyor.

  Şematronda bu alan **hiç geçmez** (iki dosyada da sıfır eşleşme) → format serbest.
  4 basamak ile %0,01'e kadar iskonto ifade edilebilir.

- 🟠 **`InvoicedQuantity` / `DeliveredQuantity` / `PriceAmount` 2 → 6 basamak** —
  hassas miktar ve birim fiyat imha oluyordu: `0,125 kg → "0.13"`, `0,004 kg → "0.00"`,
  `0,0035 TL → "0.00"`.

  Şematron bu alanlara format kuralı KOYMAZ: `InvoicedQuantityCheck`
  (`UBL-TR_Common_Schematron.xml:411`) yalnız `count(@unitCode)=1` denetler.

  ⚠️ **Parasal `*Amount` alanları 2 basamakta KALDI.** `decimalCheck`
  (`UBL-TR_Common_Schematron.xml:229`) noktadan sonra en fazla 2 hane şart koşar ve
  `UBL-TR_Main_Schematron.xml`'de TAM 6 bağlama bağlıdır: `LegalMonetaryTotal`'ın beş
  alanı (`LineExtensionAmount`, `TaxExclusiveAmount`, `TaxInclusiveAmount`,
  `AllowanceTotalAmount`, `PayableAmount`) + belge düzeyi `TaxTotal/TaxAmount`.
  `cac:Price/cbc:PriceAmount` bu listede **değildir**, bu yüzden ayrıldı.

- 🟡 **`SimpleBuyerCustomerInput.taxOffice` eklendi** — alan tipte yoktu, dolayısıyla
  IHRACAT/KAMU alıcısının vergi dairesi hiç yazılamıyordu. Artık
  `cac:BuyerCustomerParty/cac:Party/cac:PartyTaxScheme/cac:TaxScheme/cbc:Name` alanına
  eşleniyor (`sender`/`customer` ile aynı desen). `SessionPaths`'e de aktı
  (`buyerCustomer.taxOffice`).

- 🔴 **`configManager` enjeksiyon dikişi tamamlandı** — enjekte edilen kod hesaplanıyor
  ama `InvoiceBuilder.validate()` strict modu tarafından REDDEDİLİYORDU.

  `configManager` beş listeyi (vergi / tevkifat / istisna / birim / para birimi)
  runtime'da override edebiliyordu; ama `constants.ts`'teki türev whitelist `Set`'leri
  (`TAX_TYPE_CODES`, `WITHHOLDING_TAX_TYPE_CODES`,
  `WITHHOLDING_TAX_TYPE_WITH_PERCENT`, `ISTISNA_/OZEL_MATRAH_/IHRAC_…_CODES`,
  `UNIT_CODES`) **import anında bir kez** hesaplanıyordu. Hesaplayıcılar
  `configManager`'ı, doğrulayıcılar donmuş `Set`'i okuduğu için ikisi ayrışıyordu.

  Türev koleksiyonlar artık `configManager` her değiştiğinde **YERİNDE** tazeleniyor
  (`src/config/derived-config.ts`). **Geriye uyumlu**: nesneler hâlâ gerçek
  `Set`/`Map`, kimlikleri sabit, TypeScript imzaları aynı — mevcut
  `import { TAX_TYPE_CODES } from 'json2ubl-ts'` kullanımları bozulmaz.

  Aynı kusurun taşıdığı diğer statik okumalar da `configManager`'a bağlandı:
  `TAX_EXEMPTION_MATRIX` (cross-check-matrix), `type-validators` ve
  `simple-line-range-validator` içindeki `WITHHOLDING_TAX_MAP`,
  `simple-invoice-mapper` içindeki `EXEMPTION_MAP`.

  `CURRENCY_CODES` **birleşim** olarak türetilir (68 kodluk taban liste ∪
  `configManager.currencies`) — daralma OLMAZ, yalnız enjekte edilen yeni kodlar eklenir.

### Added

- **`BuilderOptions.includeUblExtensions`** (varsayılan **`false`**) — `true` iken kök
  elemanın İLK çocuğu olarak boş `ext:UBLExtensions` iskeleti yazılır:

  ```xml
  <ext:UBLExtensions><ext:UBLExtension><ext:ExtensionContent/></ext:UBLExtension></ext:UBLExtensions>
  ```

  **Neden**: GİB `UBL-Invoice-2.1.xsd` kök sequence'ında `ext:UBLExtensions` ilk
  elemandır; iskelet yokken XSD *"UBLVersionID elementi bu konumda geçersiz. Bu noktada
  beklenen: UBLExtensions."* ile düşer. İmzayı kendi atan tüketiciler (sunucu tarafı
  mühürleme) XAdES'i `ExtensionContent` içine yazar.

  **Varsayılan neden `false`**: kütüphane imza üretmez ve yerleşik tüketicilerin
  çoğunda zarfı/imzayı entegratör ekler — koşulsuz emit onların çıktısını değiştirirdi.
  `InvoiceBuilder`, `DespatchBuilder` ve `SimpleInvoiceBuilder` destekler
  (`UBL-DespatchAdvice-2.1.xsd` kök sequence'ı da aynı elemanla başlar).

- **`formatDecimalRange(value, min, max)`** (`src/utils/formatters.ts`, **dahili** — kardeşi
  `formatDecimal` gibi public API'ye açılmadı) — üç düzeltmenin ortak temeli. En az `min`, en fazla `max` ondalık yazar; aradaki fazlalık sıfırları
  atar. `min`, mevcut çıktı biçimini korumak içindir — bu sayede `1` miktarı yine
  `"1.00"` üretir ve depodaki 161 örnek çıktısından **hiçbiri** miktar/fiyat yüzünden
  değişmedi.

- **`cbcOptionalUnitPriceTag`** (`src/utils/xml-helpers.ts`, **dahili**) — birim fiyatı parasal
  `cbcOptionalAmountTag`'ten ayırır; `decimalCheck` kapsamının doğru uygulanmasını sağlar.

- **Golden-file regresyon seti** — `__tests__/golden/` (8 senaryo, 45 test): basit satış,
  çok-oranlı KDV, %15 satır iskontosu, 606/%90 tevkifat, tevkifat+iskonto bileşimi,
  istisna (KDV 0 + kod 351), EUR + kur, e-Arşiv, hassas miktar/birim fiyat. Her golden
  **canlı GİB doğrulayıcısına** gönderilir; servis erişilemezse testler **atlanır**
  (sessizce geçmez). Set ayrıca 4.0.0 davranışını geri koyup şematronun gerçekten
  reddettiğini kanıtlayan bir negatif test içerir.

- **`__tests__/utils/formatters.test.ts`** — `formatDecimalRange` birim testleri
  (16 test: min koruması, hassasiyet kurtarma, float artefaktı, negatif, kenar durumlar).

- 🔴 **`9015` (KDV Tevkifatı) vergi kodu** — `tax-config.ts` artık GİB Schematron
  `$TaxType` listesinin **31 kodunun tamamını** taşıyor (önceki: 30).

  `9015` Sprint 2'de bilinçli olarak atlanmıştı: UBL-TR Kod Listeleri v1.42/v1.43
  belgesinde Türkçe etiketi yoktur (`audit/sprint-02-exemption-todo.md`). Ama GİB
  whitelist'leri (`UBL-TR_Codelist.xml` §TaxType, `EArsiv.xsd`, `eArsivVeri.xsd`)
  kodu KABUL EDİYOR ve ESMM (serbest meslek makbuzu) akışı kodu ŞART KOŞUYOR —
  kütüphane reddettiği için ESMM belgeleri geçemiyordu.

  Etiket **uydurulmadı**: GİB'in kendi normatif görüntüleme şablonları
  (`eInvoice_Base.xslt`, `eArchive_Base.xslt`) `TaxTypeCode=9015` taşıyan
  subtotal'ları "Tevkifata Tabi İşlem Tutarı" / "Tevkifata Tabi İşlem Üzerinden
  Hes. KDV" başlıklarıyla — `WithholdingTaxTotal` ile birebir aynı başlıklarla —
  basar. Etiketin kaynağı yeni **opsiyonel** `TaxDefinition.labelProvisional`
  alanıyla işaretlendi (resmî etiket yayımlanınca kaldırılmalı).

  `baseStat: false, baseCalculate: false` — tevkifat KDV matrahını değiştirmez,
  toplam vergiden düşer (`0003` Gelir Vergisi Stopajı ile aynı davranış sınıfı).

- **`refreshDerivedConfig()`** — türev whitelist'leri elle yeniden hesaplayan kaçış
  kapağı. Normalde gerekmez; `configManager` her değiştiğinde otomatik tetiklenir.

- **`__tests__/config/config-injection-seam.test.ts`** (20 test) — enjeksiyon dikişinin
  delili: enjeksiyon öncesi RED → sonrası KABUL → `reset()` sonrası tekrar RED;
  her mutasyon yolunun tazelediği; geriye uyumluluk (`instanceof Set`, kimlik sabitliği,
  `CURRENCY_CODES` daralmadı); `9015` ile ESMM benzeri belge üretimi.

### Notes

- **Kütüphane imzasız belge üretir; bu bilinçli sınır XSD tarafından karşılanmaz.**
  Canlı ölçümde imzasız çıktı `validSchematron: true` (tüm iş kuralları temiz) ama
  `validSchema: false` verir; TAM İKİ hata imza yokluğundandır: (1) `ExtensionContent`
  boş olamaz, (2) `cac:Signature` yoktur. Her ikisi de imzalayıcı tarafından
  eklendiğinde XSD **tamamen geçer** — bu, golden setinde pozitif olarak test edilir.
  `cac:Signature` üretimi bu sürümün kapsamı dışındadır.

- **Kod listesi sapma ölçümü (Schematron 20260701 `UBL-TR_Codelist.xml` ile diff).**
  Ölçüldü, uygulanmadı — kararı bekleyen üç kalem:

  | Liste | GİB | Kütüphane | Durum |
  |---|---|---|---|
  | `TaxType` | 31 | **31** | ✅ `9015` ile kapandı |
  | `WithholdingTaxType` | 52 | 53 | ✅ üst küme (`650` dinamik kodu fazladan) |
  | `WithholdingTaxTypeWithPercent` | 64 | 152 | ⚠️ 7 kombinasyon EKSİK |
  | `istisnaTaxExemptionReasonCodeType` | 94 | 84 | ⚠️ 10 kod EKSİK |
  | `ozelMatrahTaxExemptionReasonCodeType` | 12 | 12 | ✅ |
  | `ihracExemptionReasonCodeType` | 4 | 4 | ✅ |

  **Tevkifat — YAPISAL sınırlama.** `WithholdingTaxDefinition` kod başına TEK bir
  `percent` tutuyor; GİB 8 koda **iki oran** veriyor. Kütüphane her birinde yalnız
  yüksek oranı taşıdığı için şu 7 geçerli kombinasyon reddediliyor:
  `60130` (601 %30), `60350` (603 %50), `60950` (609 %50), `61270` (612 %70),
  `61370` (613 %70), `61550` (615 %50), `62740` (627 %40).
  **Öneri:** `percent: number` → `percent: number | number[]` yerine **geriye uyumlu**
  `percent: number` (varsayılan/önerilen oran) + yeni opsiyonel
  `alternatePercents?: number[]` alanı. `deriveWithholdingCombos` her ikisini de üretir;
  hesaplayıcı `percent`'i varsayılan alır, kullanıcı açıkça alternatifi verirse onu kullanır.
  Böylece hiçbir mevcut çıktı değişmez, yalnız whitelist genişler.

  **İstisna — eksik 10 kod:** `001`, `101`–`108`, `501`. Bunlar GİB'in hem genel
  `$TaxExemptionReasonCodeType` hem `$istisnaTaxExemptionReasonCodeType` listesinde var
  ama `exemption-config.ts`'te yok. **Öneri:** kodları resmî Türkçe adlarıyla eklemek —
  ad kaynağı doğrulanmadan eklenmemeli (`9015`'te uygulanan N1 disiplini). `501` için
  `cross-check-matrix.ts` zaten "Schematron özel, config'de yok" şerhini taşıyor.

  **`308`/`339` daraltması — KAPSANMIŞ DURUMDA.** 20260701 paketinde bu iki kod genel
  listeden çıkarılıp `$YatirimTesvikTaxExemptionReasonCodeType`'a taşındı. Kütüphane
  bunu 4.0.0'da uyguladı: `YATIRIM_TESVIK_ONLY_EXEMPTION_CODES` +
  `validateYatirimTesvikExemptionScope` (hata kodu
  `EXEMPTION_REQUIRES_YATIRIMTESVIK_SCOPE`, 4.0.0 tablosu md. 6). Kodlar
  `exemption-config`'te `documentType: 'ISTISNA'` olarak KALIR — bu doğrudur, çünkü
  GİB'in `$istisnaTaxExemptionReasonCodeType` listesi de ikisini hâlâ içerir;
  daraltma ayrı bir kuralla (profil/tip kapsamı) uygulanır. Kütüphane tarafında
  ek iş YOKTUR. ⚠️ Tek şerh: daraltma **koşulsuz** uygulanır, `issueDate` bakmaz —
  paketin yürürlüğü 14.09.2026 (4.0.0 sürüm notunda bilinçli karar olarak belgelendi).

## [4.0.0] — 2026-08-24

> ### ⚠️ BREAKING — daha önce GEÇERLİ sayılan girdiler artık REDDEDİLİYOR
>
> Bu sürüm, GİB'in **27.07.2026** duyurusuyla yayımladığı **Schematron 20260701** ve
> **UBL-TR Kod Listeleri v1.43** paketine uyum getirir. **Yürürlük: 14.09.2026.**
>
> Yeni zorunluluklar **koşulsuz** uygulanır — `issueDate`'e bakan geçiş dönemi davranışı
> **yoktur**. Kütüphane 14.09.2026 sonrası doğru olanı üretir. Yükseltmeden önce aşağıdaki
> altı maddeyi girdilerinizle karşılaştırın.

### Artık reddedilen girdiler

| # | Daha önce geçerliydi | Artık | Hata kodu |
|---|---|---|---|
| 1 | Plakasız `DespatchAdvice` | ❌ | `DESPATCH_LICENSE_PLATE_REQUIRED` |
| 2 | `InvoicePeriod`'suz SARJ/SARJANLIK | ❌ | `ENERJI_INVOICE_PERIOD_REQUIRED` |
| 3 | `ESURaporID` referansı olmayan SARJ | ❌ | `ENERJI_ESU_RAPOR_ID_REQUIRED` |
| 4 | Alıcıda `PLAKA` kimliği olmayan SARJ/SARJANLIK | ❌ | `ENERJI_CUSTOMER_PLAKA_REQUIRED` |
| 5 | `SerialID`'siz SARJANLIK kalemi | ❌ | `ENERJI_ITEM_SERIAL_ID_REQUIRED` |
| 6 | YATIRIMTESVIK/YTB* dışı profilde 308 veya 339 istisna kodu | ❌ | `EXEMPTION_REQUIRES_YATIRIMTESVIK_SCOPE` |

Ayrıca plaka değerleri artık formata tabi: TR plakalar
`^(0[1-9]|[1-7][0-9]|8[01])[A-Z]+[0-9]+$`, yabancı plakalar `^[A-Z0-9_-]+$`.

### Added

- **`PeriodInput.startTime` / `endTime`** — `cbc:StartTime` / `cbc:EndTime`. Tüm
  `InvoicePeriod` kullanımlarına açık (yalnız ENERJI'ye kısıtlı değil); XSD hepsinde
  izin verir. `SimplePeriodInput` eşleniği ve 2 yeni `SessionPaths` girdisi dahil.
- **`AdditionalDocumentInput.schemeId`** — `cbc:ID/@schemeID`. SARJ faturalarında
  `ESURaporID` taşıyıcısı. `SimpleAdditionalDocumentInput` eşleniği + `SessionPaths` girdisi.
- **`LicensePlateSchemeId` tipi** — 6 değerli union: `PLAKA`, `DORSE`, `DORSEPLAKA`,
  `YABANCIPLAKA`, `YABANCIDORSE`, `YABANCIDORSEPLAKA` (önceden 2 değer).
- **İstisna kodu 233** — *2942 Sayılı Kamulaştırma Kanunu Kapsamında Taşınmazların
  Kamulaştırmayı Yapan Devlet ve Kamu Tüzel Kişilerine Devri* (Kısmi İstisna).
- **`src/validators/enerji-validator.ts`** — dört Enerji/Şarj kuralı.
- Yeni sabitler: `TR_LICENSE_PLATE_REGEX`, `FOREIGN_LICENSE_PLATE_REGEX`,
  `FOREIGN_LICENSE_PLATE_SCHEME_IDS`, `ENERJI_PLATE_REGEX`, `ENERJI_PLATE_MAX_LENGTH`,
  `ENERJI_PERIOD_MIN_DATE`, `ESU_RAPOR_ID_SCHEME_ID`, `ESU_RAPOR_ISSUE_DATE_REGEX`,
  `YATIRIM_TESVIK_ONLY_EXEMPTION_CODES`, `YATIRIM_TESVIK_SCHEMATRON_EARSIV_TYPES`.

### Changed

- **`InvoiceTypeCode=IADE` artık `KAMU` profilinde de geçerli**
  (`IADEInvioceCheck`). "IADE → TEMELFATURA" otomatik düşürmesi korundu; kullanıcının
  açık KAMU seçimi ezilmez.
- **İstisna kodu 229 metni** v1.43 PDF ile birebir eşitlendi: `17/2-b` öneki kaldırıldı,
  "Darülacezeye" ibaresi eklendi.
- **`showInvoicePeriod`** SARJ/SARJANLIK'ta da `true` — alan gizliyken kullanıcı artık
  zorunlu olan veriyi giremiyordu.
- Enerji kuralları `validationLevel: 'basic'`'te de çalışır (`crossMatrix` ile aynı
  gerekçe: GİB kapıda reddediyor, geç yakalanması pahalı).

### Fixed

- **İDİS sevkiyat numarası `ES-` prefix'ini de kabul ediyor**
  (`SEVKIYAT_NO_REGEX`: `/^SE-\d{7}$/` → `/^(SE|ES)-\d{7}$/`). Gevşetme — geriye
  dönük uyumlu, mevcut `SE-*` değerleri etkilenmez.

### Bilinçli olarak KAPSAM DIŞI

Bilgi katmanı (`gib-claude-skills`) CHANGELOG'unda yer alan ama bu kütüphaneyi
ilgilendirmeyen değişiklikler — kütüphane yalnız `Invoice` ve `DespatchAdvice` üretir:

| Değişiklik | Gerekçe |
|---|---|
| EArsiv.xsd v1.1_8 (`aliciType` → `xs:choice`, `esuRaporID` 1..n) | Kütüphane e-Arşiv **raporu** üretmiyor; yalnız EARSIVFATURA UBL faturası |
| `erreceipt` alias + `UserOptionCode` 171-174 + `AuthorizedWorkScope` yasağı | HR-XML kullanıcı hesabı belgesi kütüphanede yok |
| e-Müstahsil SMS doğrulama (zorunluluk 5.11.2026) | e-MM belge tipi kütüphanede yok |
| 509 GT e-Arşiv eşiği (1/1/2026'dan tutar-bağımsız) | Belge **üretim** kuralı değil; "hangi belgeyi keseyim" kararı tüketicide |

### Yenilenen örnekler

`examples/25-enerji-sarj` ve `examples-matrix/valid/enerji/*` (3 senaryo) yeni zorunlu
alanlarla güncellendi — **çıktı XML'leri değişti**. `enerji-sarj-coklu-sarj` iki
`ESURaporID` taşıyor (e-Arşiv Paketi v1.1_8 `esuRaporID` 1..n genişlemesi).
5 yeni negatif matris senaryosu eklendi.

### Test

`1917 → 2081` (+164). `matrix:run` 169/169. Plan: [audit/sprint-09-plan.md](./audit/sprint-09-plan.md).

---

## [3.0.0] — 2026-08-03

> ### ⚠️ DAVRANIŞ DEĞİŞİKLİĞİ — mevcut tüketicilerin ÇIKTISI DEĞİŞİYOR
>
> Bu sürümden itibaren **her faturaya**, notların **İLKİ** olarak `YAZIYLA:#...#` biçiminde
> bir "yazıyla tutar" notu eklenir. **Opsiyon yoktur, kapatılamaz.** Byte-bazlı XML
> karşılaştırması / snapshot testi yapan her tüketicinin altın çıktıları kırılacaktır.
> Yükseltmeden önce beklenen çıktılarınızı yeniden üretin.
>
> Bu değişiklik **yalnız `Invoice`** belgelerini etkiler. `DespatchAdvice`'ta parasal dip
> toplam yoktur; irsaliye çıktıları **hiç değişmez**.

### Added — "yazıyla tutar" notu (`YAZIYLA:#...#`)

Tutarın yazıyla yazılması her tüketicinin ayrı ayrı, tutarsız biçimde çözdüğü bir işti.
Artık kütüphane çözüyor: kullanıldığı her yerde aynı ve doğru.

**Biçim — SAHADAN ÖLÇÜLDÜ, UYDURULMADI**

```
YAZIYLA:#<TAMSAYI YAZIYLA> <BÜYÜK BİRİM> <KESİR YAZIYLA> <KÜÇÜK BİRİM>#

YAZIYLA:#ÜÇ BİN İKİ YÜZ KIRK ÜÇ TÜRK LIRASI ELLİ ALTI KURUŞ#
YAZIYLA:#ALTI YÜZ ALTMIŞ BİN TÜRK LIRASI#                     ← kuruş sıfır
```

Biçim **88 gerçek fatura notundan** (kullanıcının indirdiği belgeler) bayt düzeyinde
çıkarıldı. Sabit olduğu doğrulananlar: `YAZIYLA:#` öneki (88/88), `#` soneki (88/88),
tam sayı **ve** kesirin ikisinin de yazıyla yazılması, kuruş sıfırken kesir kısmının
hiç yazılmaması.

**🔬 Doğrulama:** 88 saha notunun tamamı `PayableAmount`tan yeniden hesaplandı —
**kelime ve birim adı farkı SIFIR**. 22 kayıt bayt-bayt aynı; kalan 66 kayıt yalnız
ayırıcı boşluk karakterinde ayrılıyor (aşağıya bakınız).

**🔴 Sahada İKİ ÜRETİCİ var — hangisini uyguladık ve neden**

Büyük birim ile kesir arasındaki ayırıcı sahada tek tip **değil**:

| Üretici | Kuruş varken | Kuruş sıfırken | Kayıt |
|---|---|---|---|
| **A** | `TÜRK LIRASI⏎ ELLİ ALTI KURUŞ#` | `TÜRK LIRASI⏎#` | 66 (44 LF + 22 CR) |
| **B** | `TÜRK LIRASI ELLİ ALTI KURUŞ#` | `TÜRK LIRASI#` | 22 |

Aynı tutarın (`25576,03`) **her iki biçimde de** kayıtlı olması, bunun tek üreticinin
tutarsızlığı değil iki AYRI üretici olduğunun kanıtıdır.

**B uygulandı.** Gerekçe: (a) `cbc:Note` içine gömülü ham satır sonu kırılgandır —
XSLT/HTML görüntüleyicide zaten boşluğa çöker ama XML'i bayt bazlı karşılaştıran herkesi
görünmez bir karakterle uğraştırır; (b) tek satırlık biçim sahada atteste ve talep edilen
biçimdir; (c) A biçimine geçmek gerekirse `MAJOR_MINOR_SEPARATOR` tek satırlık bir
değişikliktir.

**🔴 Kuruş sıfırken kapanış `#`inden önce BOŞLUK YOKTUR.** 88 kaydın **hiçbirinde**
`LIRASI #` (boşluk + `#`) geçmiyor; 38 kayıtta geçen `LIRASI⏎#` bir **satır sonudur**,
boşluk değil. Boşluk bırakmak sahadaki hiçbir üreticiyle eşleşmeyen **üçüncü** bir
varyant üretirdi.

**Kaynak:** `cac:LegalMonetaryTotal/cbc:PayableAmount` — belgede yazan dip toplam.
Not, `cbc:PayableAmount`ın yazdığı string'in **birebir aynı yuvarlamasından**
(`formatDecimal(x, 2)`) türetilir; not ile XML'deki tutar hiçbir koşulda ayrışamaz.

**Biçim kararları**

| Durum | Karar | Gerekçe |
|---|---|---|
| Kesir | **Yazıyla** — `,56` → `ELLİ ALTI KURUŞ`, `,05` → `BEŞ KURUŞ` | Sahadan ölçüldü; kesir de saf sayı okuma modülünden geçer |
| Kuruş sıfır (`182,00`) | Kesir kısmı **hiç yazılmaz** → `... TÜRK LIRASI#` | Sahadan ölçüldü (53 kayıt) |
| Sıfır tutar (`0,00`) | `YAZIYLA:#SIFIR TÜRK LIRASI#` | Not koşulsuz eklendiği için atlanmaz; `SIFIR` doğru okunuş, kuruş da sıfır olduğu için kesir yukarıdaki kuralla düşer |
| Negatif tutar | `EKSİ` öneki → `YAZIYLA:#EKSİ YÜZ TÜRK LIRASI#` | UBL-TR'de `PayableAmount` negatif olmamalıdır (iade belgeleri pozitif tutar + farklı tip koduyla düzenlenir), ama işaret **sessizce yutulmaz**. Yuvarlama sonrası sıfırlanan negatifler (`-0,001`) `EKSİ` almaz |
| Okunamayan tutar | Not **hiç yazılmaz** | `NaN`/`Infinity`/güvenli tam sayı aralığı dışı: kozmetik bir not yüzünden serializer patlayıp geçerli belge üretilememesi kabul edilemez |

**Para birimine göre birim adları** (`config/amount-in-words-config.ts` — genişletilebilir)

Her ad ya **ÖLÇÜLDÜ** ya da **seçildi**; ayrım tabloda ve kodun yorumlarında işaretlidir.

| Kod | Büyük birim | Küçük birim |
|---|---|---|
| `TRY` | `TÜRK LIRASI` — **ÖLÇÜLDÜ** (86 kayıt) | `KURUŞ` — **ÖLÇÜLDÜ** (33 kayıt) |
| `USD` | `AMERIKAN DOLARI` — **ÖLÇÜLDÜ** (1 kayıt) | `SENT` — seçildi |
| `EUR` | `AVRO` — **ÖLÇÜLDÜ** (1 kayıt), `EURO` değil | `SENT` — seçildi |
| `GBP` | `İNGİLİZ STERLİNİ` — seçildi | `PENİ` — seçildi |

**🔴 `TÜRK LIRASI` ve `AMERIKAN DOLARI` noktasız `I` (U+0049) ile yazılır.** Türkçe yazım
kuralına göre `LİRASI` / `AMERİKAN` doğru olurdu; saha standardı böyle **değil** — 86
kaydın hiçbirinde noktalı `İ` yok. Amaç alanı birebir eşlemektir, bu bilinçli bir
"yanlış yazım", düzeltmeyin. Buna karşılık **seçilen** adlar (GBP) doğru Türkçe yazımla
yazılır — saha taklidi yalnız ölçülen adlar için geçerlidir.

**Bilinmeyen kur kodunda** büyük birim = **ISO kodunun kendisi** (`YAZIYLA:#İKİ CHF ELLİ
KURUŞ#`), küçük birim = `KURUŞ`. Gerekçe: (a) kod belgede yazanın aynısıdır, asla
uydurulmaz; (b) Türkçe bir notta 1/100 alt biriminin genel karşılığı "kuruş"tur;
(c) tablo dışa açık — bir kur için doğru ad gerekiyorsa tek satır eklenir. Kur kodu
boş/eksikse `TRY` varsayılır.

`calculator/currency-config.ts`teki `CURRENCY_DEFINITIONS` **kullanılmadı**: oradaki `unit`
alanı 30 kodun 26'sında boş, `subunit` değerleri karışık dilde ve çoğuldur (`Cents`, `Pence`,
`Øre`). Not Türkçe ve büyük harf olmak zorunda olduğundan ayrı tablo tutuldu.

**Yeni public API**

- `numberToTurkishWords(n)` — saf sayı okuma (`utils/turkish-number-words.ts`); para birimi,
  UBL veya fatura bilmez. Hem lira hem kuruş tarafı buradan geçer.
  `TURKISH_ZERO_WORD`, `TURKISH_MINUS_WORD`, `MAX_READABLE_INTEGER`.
- `formatAmountInWordsNote(amount, currencyCode)` — not metni; okunamayan tutarda `null`.
- `isAmountInWordsNote(note)`, `AMOUNT_IN_WORDS_PREFIX/SUFFIX/NOTE_PATTERN`.
- `AMOUNT_IN_WORDS_UNITS`, `getAmountInWordsUnits(code)`, `DEFAULT_MINOR_UNIT`,
  `DEFAULT_CURRENCY_CODE_FOR_WORDS`, tip `AmountInWordsUnits`.

### Changed

- 🔴 **`serializeInvoice` her faturaya `YAZIYLA:#...#` notunu İLK not olarak yazar.**
  Tüketicinin `notes` dizisi sırasını koruyarak arkadan gelir.
- 🔴 **Tüketicinin elle yazdığı yazıyla-notları artık serileştirmede ATILIR.**
  `notes` içinde `^\s*#?\s*YAZ[Iı]YLA\s*:` desenine uyan girdiler yazılmaz. Aksi halde
  belgede birbiriyle çelişen iki "yazıyla" notu bulunabilirdi; v3.0.0'da bu notun tek
  kaynağı kütüphanedir. Girdi nesnesi (`InvoiceInput.notes`) değiştirilmez — eleme yalnız
  serileştirme anındadır.
- **Altın çıktılar yeniden üretildi.** `examples/` (38) + `examples-matrix/` (123) = 161
  dosyanın **150'sinde tek fark eklenen `<cbc:Note>YAZIYLA:#...#</cbc:Note>` satırıdır**;
  değişmeyen 11 dosya irsaliyedir. İki dosyada (`examples/02`, `examples/03`) ek olarak elle
  yazılmış eski `YAZIYLA: ...` notu kaldırıldı — yerini hesaplanan not aldı. Başka hiçbir
  alan kaymadı; 150 dosyanın tamamı `PayableAmount`tan yeniden hesaplanarak doğrulandı.
- `__tests__/integration/line-item-fields.test.ts`: satır notu iddiaları artık tüm XML'i
  değil yalnız `cac:InvoiceLine` bloğunu tarar (belge seviyesinde artık her zaman bir
  `cbc:Note` vardır).

### Notlar

- **Şema uyumu:** `cbc:Note` UBL 2.1'de `TextType`'tır (`xsd:string`); UBL-TR XSD'sinde
  uzunluk kısıtı, UBL-TR Şematron'unda (`UBL-TR_Main/Common_Schematron.xml`) `cbc:Note`
  kuralı **yoktur**. Üretilen not tipik olarak < 100 karakterdir. Kısıt riski yok.
- Not içeriği XML-özel karakter üretmez; yine de mevcut `escapeXml` yolundan geçer.
- Not **tek satırdır** — içinde `\r` veya `\n` bulunmaz.

### Tests

+105 test (1812 → 1917, 91 dosya).

**Saha kanıtı testleri** — gerçek faturalardaki üç kayıt birebir üretiliyor
(`3243,56` · `41813,35` · `660000,00`), artı 6 rastgele kayıt ve ölçülen iki yabancı para
kaydı (`3810,00 EUR → AVRO`, `10000,00 USD → AMERIKAN DOLARI`). Kuruş sıfırken kapanış
`#`inden önce boşluk olmadığı ve notun tek satır olduğu ayrıca kilitlendi.

**Türkçe sayı okumanın tuzaklarının her biri ayrı test:** `1`↔`100`↔`1000`
(`BİR YÜZ`/`BİR BİN` yasağı), `1.000.000` → `BİR MİLYON` (bin'den farklı),
`101`/`1001`/`1100`/`11000`, sıfırlı grupların atlanması, basamak adları
(`BİN/MİLYON/MİLYAR/TRİLYON/KATRİLYON`), sıfır, negatif, ondalık/NaN/aralık dışı,
Türkçe büyük harf doğruluğu (noktalı `İ` / noktasız `I`).

**Kuruş alanı ayrıca kapsandı:** `,05` → `BEŞ KURUŞ`, `,15` → `ON BEŞ KURUŞ`,
`,00` → kesir kısmı hiç yok; 1–99 arası her kuruş değerinin okunabildiği ve nottaki
kesirde hiç rakam kalmadığı döngüyle doğrulandı.

**Yuvarlama tutarlılığı:** `1,999` → `İKİ TÜRK LIRASI`, `999,995` → `BİN TÜRK LIRASI`,
`1,006` → `BİR KURUŞ` — not her zaman `cbc:PayableAmount`ın yazdığı değeri okur.

## [2.3.1] — 2026-08-01

**İki hata düzeltmesi; ikisi de belgeye/akışa gerçek olmayan bir sonuç veriyordu.**

### 🔴 Düzeltildi — gece yarısı reddi (B-65 regresyonu)

`validateCommon` `issueDate` üst sınırını `new Date().toISOString().slice(0, 10)` ile, yani
**UTC gününden** okuyordu. Türkiye UTC+3 olduğu için her gece **00:00–03:00 (TR)** arasında UTC
hâlâ bir önceki gündedir; o üç saatte düzenlenen ve tarihi DOĞRU olan her Türk faturası
"gelecek tarihli" diye reddediliyordu. Kütüphane fiilen **her gün üç saat fatura üretemez**
hâle geliyordu.

Schematron `TimeCheck` (Common_Schematron:169) "gelecekte olamaz" der ve "gelecek" GİB'in
takvimine göredir — GİB Türkiye saatiyle çalışır. Artık sabit UTC+3 aritmetiğiyle hesaplanıyor
(Türkiye 2016'dan beri yaz saati uygulamıyor; `Intl`e bağımlılık yok, ICU'suz derlemelerde de
doğru çalışır). Sahte saatli iki regresyon testi eklendi.

### 🟡 Düzeltildi — uydurma posta kodu

`mapParty` bilinmeyen posta kodunu `'00000'` ile dolduruyordu. `00000` geçerli bir Türk posta
kodu değildir; belgeye gerçek olmayan veri yazılıyordu. `cbc:PostalZone` UBL'de seçimlidir
(`AddressType`, minOccurs=0) ve serializer zaten `cbcOptionalTag` kullanıyor — bilinmiyorsa
eleman artık **hiç yazılmıyor**.

`examples-matrix` altın çıktıları yeniden üretildi: **116 dosyanın tamamında tek fark**
kaldırılan `<cbc:PostalZone>00000</cbc:PostalZone>` satırıdır.

## [2.3.0] — 2026-07-31

**B-102 — "Tipte var, XML'de yok" sınıfının sistematik denetimi.** B-101 tekil bir hata değil, bir SINIF hatasıydı. Bu turda `SimpleInvoiceInput` ağacının **135 leaf alanının tamamı** TypeScript Compiler API ile çıkarılıp `src/` altındaki property-read'lerle mekanik olarak karşılaştırıldı. **9 alan** hiçbir yerde okunmuyordu; 1 alan daha koşullu olarak düşüyordu. Bu değişiklikler 2.3.0 ile yayınlandı.

### Denetim tablosu (135 leaf alan tarandı)

| Alan | Tipte | Mapper okuyor mu (önce) | UBL karşılığı | Durum |
|---|---|---|---|---|
| `lines[].brand` | ✔ | ✖ | `cac:Item/cbc:BrandName` | ✅ düzeltildi |
| `lines[].buyerCode` | ✔ | ✖ | `cac:Item/cac:BuyersItemIdentification/cbc:ID` | ✅ düzeltildi |
| `lines[].sellerCode` | ✔ | ✖ | `cac:Item/cac:SellersItemIdentification/cbc:ID` | ✅ düzeltildi |
| `lines[].manufacturerCode` | ✔ | ✖ | `cac:Item/cac:ManufacturersItemIdentification/cbc:ID` | ✅ düzeltildi |
| `lines[].origin` | ✔ | ✖ | `cac:Item/cac:OriginCountry/cbc:Name` | ✅ düzeltildi |
| `lines[].note` | ✔ | ✖ | `cac:InvoiceLine/cbc:Note` | ✅ düzeltildi |
| `lines[].delivery.packageId` | ✔ | ✖ | `…/cac:ActualPackage/cbc:ID` | ✅ düzeltildi |
| `lines[].delivery.packageQuantity` | ✔ | ⚠ koşullu | `…/cac:ActualPackage/cbc:Quantity` | ✅ düzeltildi |
| `sender.alias` | ✔ | ✖ | **YOK** — zarf/SBDH seviyesi | 📝 belgelendi |
| `customer.alias` | ✔ | ✖ | **YOK** — zarf/SBDH seviyesi | 📝 belgelendi |

Kalan 125 alan ya mapper'da ya da hesaplama motorunda (`line-calculator` / `document-calculator`: `kdvPercent`, `allowancePercent`, `withholdingTaxCode`, `withholdingTaxPercent`) okunuyor — hepsi çıktıya ulaşıyor.

### Fixed
- 🔴 **`lines[].brand` / `buyerCode` / `sellerCode` / `manufacturerCode` / `origin` / `note` SESSİZCE kayboluyordu.** B-101 ile birebir aynı sınıf: alan `SimpleLineInput`'ta tanımlı, `simple-invoice-mapper` onu hiç okumuyor. Kanıt yine kütüphanenin kendinden geldi — `examples/12-yatirimtesvik-satis-makina` ve 9 matrix senaryosu `brand` veriyordu, üretilmiş `output.xml`'lerin hiçbirinde `cbc:BrandName` yoktu.
- 🔴 **`ITEM_SEQ`'te slotlar vardı ama emitter'ları yoktu.** `BrandName`, `Buyers/Sellers/ManufacturersItemIdentification`, `OriginCountry` sıra tablosunda zaten listeliydi; `serializeItem` bunlar için hiç emitter tanımlamamıştı. Yani hata iki katmanda birden vardı (mapper okumuyor + serializer yazmıyor).
- 🔴 **`cac:ActualPackage` element sırası XSD'ye AYKIRIYDI.** Serializer `PackagingTypeCode`'u `Quantity`'den **önce** yazıyordu; GİB `PackageType` sırası `ID → Quantity → … → PackagingTypeCode`'tur. İki alan birlikte verildiğinde çıktı şema-geçersizdi. Kütüphanede bu kombinasyonu üreten test/örnek olmadığı için hata bugüne dek görünmemişti. `xmllint` ile hem eski sıranın **reddedildiği** hem yeni sıranın **geçtiği** doğrulandı.
- ⚠ **`packageQuantity` koşullu düşüyordu.** `cac:ActualPackage` YALNIZ `packageTypeCode` verildiğinde üretiliyordu; tek başına miktar (veya yeni `packageId`) verildiğinde sessizce yok sayılıyordu. Artık üç alandan herhangi biri paketi doğurur.

### Added
- `ItemInput`: `brandName`, `buyersItemIdentification`, `sellersItemIdentification`, `manufacturersItemIdentification`, `originCountryName`, `originCountryCode`.
- `InvoiceLineInput.notes?: string[]` — `cbc:Note` (XSD `maxOccurs="unbounded"`). `SimpleLineInput.note` tek değer olduğu için mapper onu tek elemanlı diziye sarar.
- `ActualPackageInput.id` — `cac:ActualPackage/cbc:ID`.
- `PACKAGE_SEQ` (`xsd-sequence.ts`) — `PackageType` sıra tablosu.
- `line-serializer`: `itemIdentificationBlock()` ve `originCountryBlock()` yardımcıları.

### Changed
- **`cac:OriginCountry` yalnız ülke ADI varken emit edilir.** GİB `CountryType`'ta `cbc:Name` **minOccurs=1**'dir; sadece `originCountryCode` verilmişse blok hiç yazılmaz — eksik veriyle şema-geçersiz belge üretmemek için.
- `examples/12`, `examples/14` ve 9 matrix senaryosunun `output.xml`'i yeniden üretildi (artık `cbc:BrandName` içeriyorlar — daha önce kaybolan veri).
- `session-paths.generated.ts` regenerate (JSDoc değişiklikleri; path SAYISI değişmedi).

### Notes — karşılığı olmayan alanlar
- **`SimplePartyInput.alias` (sender + customer) — UBL-TR Invoice'ta karşılığı YOKTUR.** Etiket (`urn:mail:defaultpk@…`) faturaya değil **zarfa** aittir (GİB e-Fatura Paketi SBDH: `<sender alias="…"/>` / `<receiver alias="…"/>`). GİB `PartyType`'ında etiket için tanımlı eleman yoktur; `cbc:EndpointID` şemada bulunsa da UBL-TR kılavuzunda bu amaçla kullanılmaz — oraya yazmak standart dışı olurdu. e-Arşiv'de etiket kavramı hiç yoktur. **Tipten çıkarmak public API'de kırıcı olurdu**, bu yüzden alan korundu ve JSDoc'ta "XML'e YAZILMAZ, zarf seviyesindedir" olarak açıkça belgelendi. Zarf üretimi kütüphanenin sorumluluk sınırı dışıdır (aynı sınır `UBLExtensions`/imza için de geçerli).

### Notes — doğrulama kaynakları (tahmin değil)
- **Yerleşim:** GİB UBL-TR 1.2.1 pakedi `xsdrt/common/UBL-CommonAggregateComponents-2.1.xsd` → `ItemType` (`Description → Name → Keyword → BrandName → ModelName → Buyers… → Sellers… → Manufacturers… → AdditionalItemIdentification → OriginCountry → CommodityClassification → ItemInstance`), `InvoiceLineType` (`ID → Note → InvoicedQuantity → …`), `PackageType` (`ID → Quantity → … → PackagingTypeCode`), `CountryType` (`IdentificationCode 0..1 → Name 1..1`), `ItemIdentificationType` (yalnız `cbc:ID`).
- **GİB–OASIS sıralama farkı:** B-101'de GİB, `DeliveryType`'ta `CarrierParty`/`DeliveryParty` sırasını OASIS'e göre TERS çevirmişti. Bu turda dokunulan **dört tipin hiçbirinde** (`ItemType`, `InvoiceLineType`, `PackageType`, `CountryType`) böyle bir sapma YOKTUR — GİB, OASIS UBL 2.1 göreli sırasını korumuştur. Yine de tüm sıralar OASIS'ten değil GİB pakedinden okundu.
- **Uçtan uca kanıt:** altı yeni alanın tamamını + paket bloğunu içeren IHRACAT faturası, imza/zarf iskeleti tamamlandıktan sonra `xmllint --schema xsdrt/maindoc/UBL-Invoice-2.1.xsd` doğrulamasından **geçer**; aynı belgenin eski `ActualPackage` sırasıyla üretilmiş hâli **reddedilir**.
- **Schematron:** UBL-TR Main/Common Schematron'da `BrandName`, `OriginCountry`, `*ItemIdentification` ve `InvoiceLine/cbc:Note` üzerinde hiçbir kısıt yok. Tek ilgili kural `ActualPackage/cbc:PackagingTypeCode`'un kod listesinde olmasıdır (zaten `package-type-code-config` ile karşılanıyor). Eklenen bloklar Schematron-nötr.
- **`'basic'` kipi KIRILMADI ve yeni zorunluluk EKLENMEDİ.** Tüm alanlar opsiyonel `cbc`/`cac` elemanlarıdır; boş/verilmemiş alanda hiçbir element emit edilmez. `basic` ile `strict` çıktıları birebir aynıdır (test ile sabitlendi). Public API tamamen additive — kırıcı değişiklik yok.

### Test
- `__tests__/integration/line-item-fields.test.ts` (+22) — emisyon, `ItemType`/`InvoiceLineType`/`PackageType` XSD sırası, `OriginCountry` Name-zorunluluğu, çok değerli `cbc:Note`, boş-string koruması, basic≡strict eşitliği, `alias`'ın XML'e yazılmadığının sözleşme testi.
- 1788 → 1810 (+22). Mevcut 1788 testin tamamı yeşil kaldı.

---

**B-101 — İnternet satışı kargo/teslim bilgisi XML'e yazılıyor.** Bu değişiklikler 2.3.0 ile yayınlandı.

### Fixed
- 🔴 **`onlineSale.carrierName` / `carrierTaxNumber` / `deliveryDate` SESSİZCE kayboluyordu.** Alanlar `SimpleOnlineSaleInput` tipinde tanımlıydı, ancak `simple-invoice-mapper` bunları hiç okumuyordu — kullanıcı doldursa bile üretilen XML'de tek iz kalmıyordu. Kütüphanenin kendi `examples/21-earsiv-satis-basic` örneği `carrierName: 'Hızlı Kargo A.Ş.'` + `carrierTaxNumber` veriyor, işlenmiş `output.xml`'de hiçbiri yoktu. Artık `cac:Delivery` bloğuna yazılıyorlar:
  - `deliveryDate` → `cac:Delivery/cbc:ActualDeliveryDate`
  - `carrierTaxNumber` → `cac:Delivery/cac:CarrierParty/cac:PartyIdentification/cbc:ID` (`schemeID` 10 hane→`VKN`, 11 hane→`TCKN`)
  - `carrierName` → `cac:CarrierParty/cac:PartyName/cbc:Name` (TCKN ise ayrıca `cac:Person/FirstName`+`FamilyName`)
- **`DELIVERY_SEQ`'te `CarrierParty` slotu yoktu** — eleman verilse de XSD sırasına yerleştirilemezdi. Eklendi ve **`DeliveryParty`'den ÖNCE** konumlandırıldı: GİB UBL-TR daraltılmış `DeliveryType`'ta sıra bu yöndedir, OASIS UBL 2.1'de ise TERSİDİR (`DeliveryParty` → `CarrierParty`). UBL-TR belgesi ürettiğimiz için GİB sırası bağlayıcı.

### Added
- `DeliveryInput.actualDeliveryDate` ve `DeliveryInput.carrierParty` (`PartyInput`).
- `SimpleOnlineSaleInput`'a taşıyıcı adres alanları: `carrierDistrict`, `carrierCity`, `carrierAddress`, `carrierCountry` (varsayılan `"Türkiye"`). **Gerekçe:** UBL-TR `PartyType`'ta `cac:PostalAddress` **zorunludur** (`minOccurs` verilmemiş = 1) ve içinde `CityName` + `CitySubdivisionName` zorunludur (B-35) — il/ilçe olmadan şema-geçerli `CarrierParty` üretilemez.
- `serializePartyAs(party, tagName, indent)` — `PartyType` içeriğini istenen `cac:` etiketiyle sarmalar. `cac:CarrierParty` XSD'de `PartyType`'tır; içinde ayrıca `<cac:Party>` sarmalı YOKTUR.
- `validators/online-sale-validator.ts` — `validateOnlineSaleShipment()` + `canBuildCarrierParty()`.

### Changed
- **Yalnız `validationLevel: 'strict'`**: internet satışında (`isOnlineSale === true`) `deliveryDate` ve taşıyıcı bilgisi zorunlu; taşıyıcı bilgisi verilmişse blok tam olmalı (`carrierTaxNumber` + `carrierName` + `carrierCity` + `carrierDistrict`); VKN/TCKN 10 veya 11 hane olmalı.
  - **`'basic'` (varsayılan) davranışı KIRILMADI**: eksik adreste `CarrierParty` sessizce atlanır, `ActualDeliveryDate` yine de yazılır. Bu alanlar bugüne dek zaten yok sayıldığı için eksik gönderen mevcut tüketiciler hatasız çalışmaya devam eder.
- `examples/21-earsiv-satis-basic` girdisine `carrierDistrict` / `carrierCity` / `deliveryDate` eklendi; `output.xml` yeniden üretildi (artık `cac:Delivery` bloğunu içeriyor).
- `session-paths.generated.ts` regenerate (1170 → 1206 satır, +4 yeni kargo alanı). Generator boyut korkuluğunun üst sınırı 1200 → 1300.

### Notes — doğrulama kaynakları (tahmin değil)
- **Yerleşim:** GİB UBL-TR 1.2.1 pakedi `xsdrt/common/UBL-CommonAggregateComponents-2.1.xsd` → `DeliveryType` sırası `… EstimatedDeliveryPeriod → CarrierParty → DeliveryParty → Despatch → DeliveryTerms → Shipment`; `<xsd:element name="CarrierParty" type="PartyType"/>`. `xsdrt/maindoc/UBL-Invoice-2.1.xsd` → `InvoiceType` sırası `… TaxRepresentativeParty → Delivery → PaymentMeans …`.
- **Zorunluluk:** e-Arşiv Raporu Kılavuzu §3.3.2.17 `fatura/internetSatisBilgi` → `gonderiBilgileri/gonderimTarihi` (kardinalite 1) ve `gonderiBilgileri/gonderiTasiyan` (kardinalite 1, `kisiType`). v1.17 (22.05.2024) ile gönderim bilgileri zorunlu hâle geldi. UBL bu iki veriyi taşımazsa entegratör geçerli e-Arşiv raporu üretemez.
- **Uçtan uca kanıt:** üretilen `examples/21` çıktısı, imza/zarf iskeleti (`ext:UBLExtensions` + `cac:Signature` — kütüphanenin belgelenmiş sorumluluk sınırı DIŞI) tamamlandıktan sonra `xmllint --schema xsdrt/maindoc/UBL-Invoice-2.1.xsd` doğrulamasından **geçer**.
- **Schematron:** UBL-TR Main/Common Schematron'da fatura seviyesinde `Delivery`/`CarrierParty` kısıtı yok (mevcut kurallar yalnız `DespatchAdvice` bağlamında). Eklenen blok Schematron-nötr.
- **`onlineSale` verilmezse profil `TICARIFATURA`** davranışı BİLEREK değiştirilmedi — profil seçimi çağıranın sorumluluğudur (e-Fatura mı e-Arşiv mi kararı mükellef sorgusuna dayanır, kütüphane bunu bilemez).

### Test
- `__tests__/integration/online-sale-delivery.test.ts` (+18) — emisyon, XSD sırası, TCKN gerçek kişi ayrıştırma, basic/strict farkı, geriye dönük uyum.
- 1770 → 1788 (+18). Mevcut 1770 testin tamamı yeşil kaldı.

## [2.2.6] — 2026-04-30

**Library Suggestions Patch (Mimsoft greenfield F5 ENGELLEYİCİ).** Tek küçük additive öneri — generator extension.

### Added
- **`additionalDocuments[i].attachment.*`** alt-field'ları için 5 SessionPaths path entry (Library Öneri #9):
  - `additionalDocumentAttachmentFilename(i)` — `string`
  - `additionalDocumentAttachmentMimeCode(i)` — `string`
  - `additionalDocumentAttachmentData(i)` — `string` (base64)
  - `additionalDocumentAttachmentEncodingCode(i)` — `string | undefined` (UBL spec genelde `'Base64'`, mapper fallback)
  - `additionalDocumentAttachmentCharacterSetCode(i)` — `string | undefined` (mapper fallback `'UTF-8'`)
  - 5 yeni `update()` template literal overload (`InvoiceSessionUpdateOverloads` interface'i otomatik genişledi — generator-driven, Sprint 8l.2 pattern).
- **Generator inline literal sub-object desteği** (`scripts/generate-session-paths.ts` → `extractInlineLiteralFields()` helper) — single `{...}` form (array değil); Sprint 8j.2'deki `Array<{...}>` / `{...}[]` desteğinin tamamlayıcısı. Şu an kütüphane çapında tek etkilenen field: `SimpleAdditionalDocumentInput.attachment`.

### Changed
- **`session-paths.generated.ts`** regenerate (1140 → 1170 line). Side effect yok — yalnızca yeni 5 path + 5 overload + `__InlineObj_SimpleAdditionalDocumentInput_attachment` synthetic interface.

### Test
- `__tests__/calculator/simple-additional-document-attachment.test.ts` (+4) — 5 path round-trip, attachment optional, `unset('additionalDocuments')` cleanup, UBL mapper smoke (XML çıktısında `cbc:EmbeddedDocumentBinaryObject` element'leri).
- `__tests__/scripts/generate-session-paths.test.ts` — Sprint 8j.2'de eklenen "still skips single inline literals" testi inverse edildi → "includes single inline literal sub-object paths" (artık 5 path üretiliyor).
- 1766 → 1770 (+4)

### Notes
- **Tip alanı (`SimpleAdditionalDocumentInput.attachment`) ve UBL Attachment mapper v2.2.5'te zaten mevcuttu** — bu patch sadece SessionPaths/update() yüzeyini açtı. Mimsoft öneri 1.5-4 saat scope öngörüyordu (mapper genişletme dahil); kod incelemesi sonucu 30-60 dakika scope (sadece generator extension).
- F5 (additional-documents-section) Mimsoft `yarn upgrade json2ubl-ts@2.2.6` sonrası başlatılabilir.

### Migration v2.2.5 → v2.2.6

API değişikliği yok, additive — `yarn upgrade json2ubl-ts@2.2.6` yeterli.

```typescript
import { InvoiceSession, SessionPaths } from 'json2ubl-ts';

const session = new InvoiceSession();
session.update(SessionPaths.additionalDocumentId(0), 'DOC-001');
// File upload (FileReader → base64) sonucu attachment alanları:
session.update(SessionPaths.additionalDocumentAttachmentFilename(0), 'fatura.pdf');
session.update(SessionPaths.additionalDocumentAttachmentMimeCode(0), 'application/pdf');
session.update(SessionPaths.additionalDocumentAttachmentData(0), '<base64-encoded-data>');
session.update(SessionPaths.additionalDocumentAttachmentEncodingCode(0), 'Base64');

// UBL XML üretiminde attachment cac:Attachment / cbc:EmbeddedDocumentBinaryObject olarak çıkar.
const xml = session.buildXml();
```

## [2.2.5] — 2026-04-29

**Library Suggestions Patch (Mimsoft greenfield F2.C2.6 + C2.9).** Tek küçük additive öneri uygulandı.

### Added
- **`PartyIdentificationSchemeId`** literal union public re-export (Library Öneri #7) — 27 UBL TR-Identifier şema kodu (B-69, `PartyIdentification.schemeID`). Tüketicilerin `Record<PartyIdentificationSchemeId, string>` narrow map (label/option dropdown) kurması için gerekli. Önceden lokal türetim (S-8 sınırı) gerekiyordu; v2.2.5 ile cast'siz `import type { PartyIdentificationSchemeId } from 'json2ubl-ts'`.
  - VKN/TCKN literal union'a **dahil edilmedi** (bunlar `party.taxNumber` alanında ayrı yönetilir; UI akışında "ek tanımlayıcı" rolünde kullanılan kodlar için narrow tip).
  - Runtime `PARTY_IDENTIFICATION_SCHEME_IDS` seti (29 entry, TCKN+VKN dahil) **değişmedi** — despatch validator'ları (`despatch-validators.ts`) bu seti `set.has(schemeId)` ile string kabul ederek kullanıyor.

### Test
- Public re-export integration (Öneri #7, +3): `__tests__/integration/exports.test.ts`
- 1763 → 1766 (+3)

### Migration v2.2.4 → v2.2.5

API değişikliği yok, additive — `yarn upgrade json2ubl-ts@2.2.5` yeterli.

```typescript
import {
  PARTY_IDENTIFICATION_SCHEME_IDS,
  type PartyIdentificationSchemeId,
} from 'json2ubl-ts';

// Mimsoft greenfield F2.C2.9 — narrow label map (drift mitigation):
const PARTY_IDENTIFICATION_SCHEME_LABELS: Record<PartyIdentificationSchemeId, string> = {
  MERSISNO: 'MERSİS No',
  MUSTERINO: 'Müşteri No',
  // ... library yeni scheme eklerse Mimsoft TS hatası alır → label eklenmesi zorunlu
};

// Runtime set hâlâ string kabul eder (validator uyumu):
PARTY_IDENTIFICATION_SCHEME_IDS.has('TCKN');  // ✓ true (despatch için)
```

## [2.2.4] — 2026-04-29

**Library Suggestions Patch (Mimsoft greenfield F1.C1.x).** İki öneri uygulandı; biri additive public re-export, biri TS 5.7+ inference uyumsuzluğu için generator-driven overload bloğu.

### Added
- **6 public type re-export'u** (Library Öneri #5):
  - `Suggestion`, `SuggestionRule`, `SuggestionSeverity` (`suggestion-types.ts`)
  - `PathErrorPayload`, `PathErrorCode` (`invoice-session.ts`)
  - `LineFieldVisibility` (`line-field-visibility.ts`, direkt re-export — modül zinciri kısaltma)
  - Önceden inferred type (`SessionEvents['suggestion'][number]`) ile erişiliyordu; v2.2.4 ile cast'siz `import type { Suggestion } from 'json2ubl-ts'` mümkün.
- **`SuggestionSeverity`** literal union ayrı tip alias olarak çıkarıldı (`'recommended' | 'optional'`); önceden `Suggestion.severity` field'ında inline literal idi.
- **`InvoiceSessionUpdateOverloads`** interface'i (generator output, `session-paths.generated.ts`) — declaration merging ile `InvoiceSession` class'ına 130+ spesifik literal `update()` overload enjekte eder.
- **`scripts/check-ts57-strict.sh`** + **`npm run check:ts57`** — Mimsoft tüketici tsconfig simülasyonu (TS 5.7.3 + bundler moduleResolution + strict). CI hook'u olarak gelecekte eklenebilir.

### Changed
- **`InvoiceSession.update()`** method imzası yeniden organize edildi (Library Öneri #6 — TS 5.7+ inference fix):
  - Class'ta sadece **implementation imzası** var: `update(path: string, value: unknown): void`.
  - Tüm public overload'lar `InvoiceSessionUpdateOverloads` interface'inde (declaration merging ile enjekte).
  - Sebep: TS 5.4–5.7 arasında template literal type inference davranışı değişti; `keyof SessionPathMap` template literal placeholder key'lerini (`'X[${number}].Y'`) distributive union'da match etmiyor; `<P extends keyof SessionPathMap>` generic catch-all'ı declaration merging'le incompatible. Çözüm: TÜM path entry'leri için spesifik literal overload üretmek (doc-level + fonksiyonel) — generator-driven, sürdürülebilir.
  - Runtime davranış değişmedi — sadece public type surface yeniden organize edildi. Mevcut tüm tüketici kodları çalışmaya devam eder.

### Fixed
- **TS 5.7+ strict + bundler `moduleResolution` ortamında fonksiyonel `SessionPaths.X(i)` path'lerinin `update()` çağrısında `TS2345` hatası** (Library Öneri #6).
  - Sprint 8k.2'deki narrow `as` template literal cast TS 5.3.3'te yeterliydi fakat TS 5.7'de yetersizdi.
  - v2.2.4 ile `InvoiceSessionUpdateOverloads` interface'i 130+ spesifik literal overload üretir; Mimsoft action helper pattern'i (`forEach + i: number → SessionPaths.X(i) → update(path, value)`) **cast'siz** çalışır.
  - Mimsoft'taki **15 cast satırı + `LIBRARY-SUGGESTION-#6 PENDING` etiketleri** `yarn upgrade json2ubl-ts@2.2.4` sonrası silinebilir.
  - Doğrulama: `npm run check:ts57` (TS 5.7.3 + Mimsoft tsconfig) → 0 hata.

### Test
- Public re-export integration (Öneri #5, +6): `__tests__/integration/exports.test.ts`
- Action helper pattern overload smoke (Öneri #6, +7): `__tests__/integration/session-paths-action-helper.test.ts`
- 1750 → 1763 (+13)

### Migration v2.2.3 → v2.2.4

API değişikliği yok, additive — `yarn upgrade json2ubl-ts@2.2.4` yeterli.

```typescript
// v2.2.3'te workaround/cast gerekiyordu, v2.2.4'te cast'siz çalışır:
import {
  InvoiceSession,
  SessionPaths,
  type Suggestion,
  type PathErrorPayload,
  type LineFieldVisibility,
} from 'json2ubl-ts';

const session = new InvoiceSession();

// Öneri #5 — public tipler:
session.on('suggestion', (s: Suggestion[]) => { ... });
session.on('path-error', (e: PathErrorPayload) => { ... });

// Öneri #6 — action helper pattern cast'siz:
[{ schemeId: 'MERSISNO', value: '0001' }].forEach((id, i) => {
  session.update(SessionPaths.senderIdentificationSchemeId(i), id.schemeId);  // ✓ cast yok
  session.update(SessionPaths.senderIdentificationValue(i), id.value);
});
```

## [2.2.3] — 2026-04-28

**Library Suggestions Patch (Mimsoft greenfield prerekuizitleri).** Mimsoft monorepo greenfield refactor (`audit/greenfield/99-library-suggestions.md`) için 4 öneri uygulandı. Tüm değişiklikler additive, breaking change yok. Sprint 8k (8 atomik commit, 1724→1750 test, +26).

### Added

- **`SimpleSgkType` literal union public re-export'u** (Library Öneri #1, Sprint 8k.1) — `simple-types.ts`'te tanımlı olan tip ana paket entry'sinden public olarak erişilebilir hale geldi:
  ```typescript
  import type { SimpleSgkType } from 'json2ubl-ts';
  const t: SimpleSgkType = 'SAGLIK_ECZ';
  ```
- **`InvoiceSession.removeIdentification(party, index)`** API (Library Öneri #4, Sprint 8k.4) — sender/customer/buyerCustomer identifications array'inde belirli index'i siler. Path-based `update()` API'si index kaydırma yapamadığı için KAMU MUSTERINO / IDIS SEVKIYATNO ekle-sil akışında kritik. Tek elemanlı array sonrası undefined yapılır (XML'de `<cbc:ID schemeID=""/>` üretiminden kaçınır).
- **`InvoiceSession.setIdentifications(party, ids)`** API — identifications array'ini tamamen değiştirir; `undefined` veya `[]` geçildiğinde field undefined yapılır. `deepEqual` no-op (aynı içerik → emit yok).
- **`IdentificationParty`** tip union public export — `'sender' | 'customer' | 'buyerCustomer'`.

### Changed

- **`UnsetScope`** literal union'a `'despatchReferences'` ve `'additionalDocuments'` eklendi (Library Öneri #3, Sprint 8k.3). Array composite reset için tip-güvenli API. Implementation kodu değişmedi — Sprint 8j.3'teki generic `delete` pattern bu scope'lara doğal şekilde uygulanır.
- **Generator script** (`scripts/generate-session-paths.ts`) `renderEntry()` fonksiyon path return değerlerine narrow `as` template literal cast eklendi (Library Öneri #2, Sprint 8k.2). Önceki:
  ```typescript
  senderIdentificationSchemeId: (i: number) => `sender.identifications[${i}].schemeId`,
  ```
  Sonra:
  ```typescript
  senderIdentificationSchemeId: (i: number) =>
    `sender.identifications[${i}].schemeId` as `sender.identifications[${number}].schemeId`,
  ```
  → `update<P extends keyof SessionPathMap>(...)` generic'iyle cast'siz assign edilebilir (compile-time tip güvenliği). Tüm fonksiyon path'leri için defensive uygulandı (sadece identifications değil — tutarlılık).

### Test

- 1724 → 1750 (+26):
  - `__tests__/integration/exports.test.ts` (+4) — `SimpleSgkType` public export smoke test
  - `__tests__/calculator/session-paths-narrow-type.test.ts` (+4) — narrow literal `keyof SessionPathMap` assignability + cast'siz `update()` integration
  - `__tests__/calculator/invoice-session-unset.test.ts` (+6) — `unset('despatchReferences')` + `unset('additionalDocuments')` set/unset/idempotent/remount
  - `__tests__/calculator/invoice-session-identifications.test.ts` (+12) — `removeIdentification` (5 senaryo + event) ve `setIdentifications` (replace/empty/undefined/event/no-op/no-mount)
- 162 examples-matrix regression: hiçbir senaryo bozulmadı (tüm değişiklikler additive).

### Migration v2.2.2 → v2.2.3

API değişikliği yok, additive — `yarn upgrade json2ubl-ts@2.2.3` yeterli.

```typescript
// v2.2.2'de cast/workaround gerekiyordu, v2.2.3'te cast'siz çalışır:
import {
  InvoiceSession,
  SessionPaths,
  type SimpleSgkType,
  type IdentificationParty,
} from 'json2ubl-ts';

const session = new InvoiceSession();
session.update(SessionPaths.senderIdentificationSchemeId(0), 'MERSISNO');  // narrow type
session.removeIdentification('customer', 0);                                // splice API
session.unset('despatchReferences');                                         // array reset
```

## [2.2.2] — 2026-04-28

**Browser/Next.js uyumluluğu — `deepEqual` browser-safe inline.** Mimsoft Next.js Turbopack ortamında v2.2.1'in `InvoiceSession.update()` her path çağrısında runtime hata atması düzeltildi.

### Fixed

- **`deepEqual` browser-safe inline implementation** (`src/calculator/session-path-utils.ts`). v2.2.1 `import { isDeepStrictEqual } from 'node:util'` kullanıyordu; Next.js Turbopack `next/dist/compiled/util/util.js` polyfill'inde `isDeepStrictEqual` export edilmemesi nedeniyle browser'da `TypeError: ... is not a function` atıyordu. Hata `InvoiceSession.update(path, value)` her diff-detection çağrısında tetikleniyordu, dolayısıyla form ilk render'da crash ediyordu. Şimdi `Object.is` + structural compare ile inline yazıldı; Node ve browser ortamlarında deterministik çalışır. Davranış uyumu korundu: NaN === NaN (Object.is), +0 ≠ -0, plain object / array structural eşitlik. Date/RegExp/Map/Set kapsam dışı (Mimsoft input modelinde yok).

### Migration Guide (v2.2.1 → v2.2.2)

API değişikliği yok, sadece bug fix. Mimsoft ve diğer browser tüketicileri için `yarn upgrade json2ubl-ts@2.2.2` yeterli; herhangi bir kod değişikliği gerekmez.

---

## [2.2.1] — 2026-04-28

**Migration Hotfix.** Mimsoft monorepo migration (v1.4.2 → v2.2.0) için 3 kritik blocker fix'i. Tüm değişiklikler additive, breaking change yok. Sprint 8j (7 atomik commit, 1694→1724 test, +30).

### Added

- **`SessionPaths` runtime export** (Bulgu 1): generated dosyada (`src/calculator/session-paths.generated.ts`) `SessionPaths` constant mevcuttu fakat ana paket entry'sinden re-export edilmiyordu. README'deki `import { SessionPaths } from 'json2ubl-ts'` örnekleri artık runtime'da çalışır. `SessionPathMap` tipi de re-export edildi.
- **Party identifications path entries** (Bulgu 2 — 6 yeni entry):
  - `senderIdentificationSchemeId(i)` / `senderIdentificationValue(i)` — `sender.identifications[i].schemeId/value`
  - `customerIdentificationSchemeId(i)` / `customerIdentificationValue(i)` — `customer.identifications[i].schemeId/value`
  - `buyerCustomerIdentificationSchemeId(i)` / `buyerCustomerIdentificationValue(i)` — `buyerCustomer.identifications[i].schemeId/value`
  - Mimsoft kritik senaryolar: IDIS profili → SEVKIYATNO, KAMU profili → MUSTERINO (B-83), HKS profili → KUNYENO, çoklu schemeId (yolcu profilleri).
  - **NOT:** Plan'da `taxRepresentativeParty.additionalIdentifiers` belirtilmişti fakat `SimpleTaxRepresentativeInput` tip kontratında bu alan yok (sadece `vknTckn`/`label`/`name`) — kapsamdan çıkarıldı.
- **`InvoiceSession.unset(scope)`** (Bulgu 3): v1.x'in `setBillingReference(undefined)` semantiğinin path-based API karşılığı. `update('billingReference.id', undefined)` tip uyumsuz, empty string ise XML'de boş alan üretir; `unset(scope)` composite'i tamamen kaldırır.
  - **`UnsetScope`** union tipi: `'billingReference' | 'paymentMeans' | 'ozelMatrah' | 'sgk' | 'invoicePeriod' | 'buyerCustomer' | 'taxRepresentativeParty' | 'eArchiveInfo' | 'onlineSale' | 'orderReference' | 'liability'`.
  - Davranış: önceki value undefined ise no-op (idempotent); composite scope `_input[scope]` delete + `field-changed` event; liability scope `_liability = undefined` + `field-changed` + `liability-changed` event; `isExport=true` + scope==='liability' → `path-error` LIABILITY_LOCKED_BY_EXPORT (M10 simetrisi).
  - `updateUIState()` + `onChanged()` tetiklenir.
  - Sub-field path ile remount: D-6 sub-object create devam eder — `unset` sonrası `update('billingReference.id', 'X')` composite'i yeniden oluşturur.

### Changed

- **`InvoiceSession.update()` index bound check** (Sprint 8j.2): party identifications çoklu append için kritik.
  - Parent array `undefined` + `index===0` → kabul (D-6 sub-object create ile boş array oluşturulur).
  - `index === current.length` artık kabul (next-append, yeni element).
  - `index > current.length` reddedilir (sparse skip korunur).
  - Mevcut bound check testleri korunuyor (`lines[5]` length=0, `taxes[1]` undefined hâlâ INDEX_OUT_OF_BOUNDS).
- **Generator script** (`scripts/generate-session-paths.ts`): inline literal array desteği — `Array<{...}>` ve `{...}[]` form'ları AST'den parse edip synthetic interface'e indirger; `addSubObjectEntries` sub-object array dalı eklendi.

### Fixed

- `SessionPaths` runtime'da yoktu (Sprint 8h.1 export hatası).
- Party-level identifications array'leri SessionPathMap'ten eksikti.

### Test

- 1694 → 1724 (+30):
  - SessionPaths public export (8j.1): +6 test (`__tests__/integration/session-paths-export.test.ts`)
  - Party identifications (8j.2): +7 test (`__tests__/calculator/session-paths-party-identifications.test.ts`) + 1 generator regression test güncellemesi
  - `unset(scope)` (8j.3): +16 test (`__tests__/calculator/invoice-session-unset.test.ts`)
- 162 examples-matrix regression: hiçbir senaryo bozulmadı (tüm değişiklikler additive).

### Migration v2.2.0 → v2.2.1

Geri uyumlu — `npm install json2ubl-ts@2.2.1` ile yeterli.

```typescript
// v2.2.0'da çalışmıyordu, v2.2.1'de çalışır:
import { SessionPaths, InvoiceSession } from 'json2ubl-ts';

const session = new InvoiceSession();
session.update(SessionPaths.senderIdentificationSchemeId(0), 'MERSISNO');
session.unset('billingReference');
```

## [2.2.0] — 2026-04-27

**SuggestionEngine (AR-10 Faz 2).** Reactive InvoiceSession Faz 2: validator-error'lardan ayrı **advisory** kanal — "bu varsayılanı seçmek istemez misin?" tarzı UI önerileri. 23 kural, batch event payload, primary key bazlı diff. Sprint 8i (15 atomik commit, 1407→1694 test, +287). Faz 1 + Faz 2 birlikte tek release.

### Added

- **`Suggestion` tip** + **`SuggestionRule` interface** (T-6 deklaratif): `path`, `value`, `reason`, `severity` (recommended|optional), `ruleId` (namespace `{domain}/{slug}`), opsiyonel `displayLabel`/`displayValue`.
- **`runSuggestionEngine(input, ui)`** (`src/calculator/suggestion-engine.ts`): pure function, full liste döner (T-2, T-7).
- **`diffSuggestions(prev, next)`** primary key bazlı diff (T-2): `${ruleId}::${path}` key, value/reason/severity değişimi changed tetikler. Object reference karşılaştırma yapılmaz (R3 mitigation).
- **`suggestion` event** (T-3 batch payload): `Suggestion[]` — yeni veya değişmiş öneriler. Boş diff (added=0 && changed=0) → emit YOK. `removed` array hesaplanır ama emit edilmez (T-4 — `suggestionResolved` event yok, sonraki tick'te yokluğu UI fark eder).
- **`InvoiceSession._lastSuggestions`** private field — diff state. Engine pure, session diff stateful (T-2 ile uyumlu).
- **`InvoiceSession._runSuggestionPipeline()`** — `validate()` sonunda otomatik çağrılır. Event sıralaması §4.2: 16. `warnings` → 17. engine → 18. diff → 19. `suggestion`.
- **23 suggestion kuralı** domain bazlı (T-6, `src/calculator/suggestion-rules/`):
  - **KDV (7):** `kdv/zero-suggest-351`, `kdv/ytb-istisna-suggest-308`, `kdv/ytb-istisna-suggest-339`, `kdv/exemption-mismatch-tax-type`, `kdv/manual-exemption-suggest-line-distribution`, `kdv/reduced-rate-suggest-1`, `kdv/reduced-rate-suggest-8-10`
  - **Tevkifat (5):** `withholding/tevkifat-default-codes`, `withholding/650-percent-required`, `withholding/profile-tevkifat-suggests-ticarifatura`, `withholding/exemption-conflict`, `withholding/ytb-tevkifat-itemclass-required`
  - **IHRACKAYITLI (3):** `ihrackayitli/702-default-suggestion`, `ihrackayitli/702-gtip-required`, `ihrackayitli/702-alicidib-required`
  - **YATIRIMTESVIK (4):** `yatirim-tesvik/itemclass-default`, `yatirim-tesvik/makine-traceid-required`, `yatirim-tesvik/makine-serialid-required`, `yatirim-tesvik/insaat-suggest-itemclass-02` (heuristic, R5 izleme)
  - **Delivery (3):** `delivery/ihracat-incoterms-required`, `delivery/gtip-format-12-digit`, `delivery/transport-mode-suggest-ihracat`
  - **Misc (2):** `currency/exchange-rate-required`, `paymentmeans/iban-format-tr`
- **Suggestion ↔ Validator dikhotomi paralel kontratı** (master plan §3.3): aynı path için iki kanal paralel emit edilebilir; UI iki mesajı yan yana sunar (kırmızı hata + mavi öneri). Test enforcement: `__tests__/calculator/invoice-session-dichotomy.test.ts`.
- **Performance benchmark** (R2 mitigation): suggestion engine ≤5ms (gerçek 0.010-0.027ms — 500x altı), toplam pipeline ≤15ms (gerçek 0.137ms — 100x altı). `__tests__/benchmarks/suggestion-engine.bench.test.ts`.
- **Examples session parity regression**: 34 invoice senaryo (`__tests__/examples/session-parity.test.ts`) + 116 invoice examples-matrix (`__tests__/examples-matrix/full-session-parity.test.ts`) = **150 senaryo regression**. İrsaliye senaryoları skip (DespatchBuilder, kapsam dışı).
- **README §2.X**: SuggestionEngine API rehberi (Faz 2, v2.2.0+).

### Changed

- **`InvoiceSession.buildXml()`** `allowReducedKdvRate` opt-in **artık builder'a geçiriliyor** (Sprint 8h hijyen fix — 30-feature-555 senaryosu yakaladı).
- **`SessionEvents` interface**: `suggestion: Suggestion[]` event tipi eklendi.
- **Event sıralaması**: 19 event'ten 20 event'e (suggestion son adım, sıralama §4.2 kilitli).

### Sapmalar (Plan'a Göre)

Plan §3'de 25 kural önerilmişti, **23 kural net**:
1. **Kural 4 ertelendi** (`kdv/zero-clear-exemption-on-rate-change`): transition state gerektiriyor (engine pure prensibi — T-2 ile çakışıyor). Sprint 8j'ye ertelendi (R6).
2. **`paymentmeans/payment-means-code-default` ATLANDI**: `SimplePaymentMeansInput.meansCode` required (boş olamaz, kural tetiklenmez).
3. **S-6 path sequence converter Sprint 8j'ye ertelendi**: Sprint 8h.9'daki `buildSessionFromInput` `initialInput` pattern'i zaten XML output regression değerini sağlıyor. Path sequence formatı (50+ ardışık update) **incremental flow** test eder; bu Sprint 8j'ye ertelendi.

### Migration Guide (v2.1.0 → v2.2.0)

Faz 2 **fully backward compatible** — mevcut kod değişmeden çalışır. Sadece yeni `suggestion` event listener eklenir:

```typescript
// v2.2.0: yeni suggestion event listener
import { InvoiceSession } from 'json2ubl-ts';
import type { Suggestion } from 'json2ubl-ts/calculator/suggestion-types';

const session = new InvoiceSession({ /* ... */ });

session.on('suggestion', (suggestions: Suggestion[]) => {
  for (const s of suggestions) {
    showAdvisoryHint({
      path: s.path,            // 'lines[0].kdvExemptionCode'
      value: s.value,          // '351'
      reason: s.reason,        // Türkçe tooltip
      severity: s.severity,    // 'recommended' | 'optional'
    });
  }
});

// User accepts → session.update kullanılır
session.update(suggestion.path as any, suggestion.value);
```

Detay: `README.md` §2.X, `audit/sprint-08i-tasarim.md`.

---

## [2.1.0] — 2026-04-27 — yayımlanmadı

> ⚠️ **npm'de yayımlanmadı.** Bu girdideki değişiklikler npm'e ilk kez **2.2.0** ile çıktı.

**Reactive InvoiceSession (AR-10) — Faz 1 / Çekirdek.** Mimsoft Next.js entegrasyonu için path-based update API + field-level events + line-level FieldVisibility + validator pipeline + B-78 köprü. Sprint 8h (14 atomik commit).

### BREAKING CHANGES

- **18 setter kaldırıldı.** Tek mutate gateway: `update(path, value)`.
  - Kaldırılanlar: `setSender`, `setCustomer`, `setBuyerCustomer`, `setType`, `setProfile`, `setLiability`, `setCurrency`, `setBillingReference`, `setPaymentMeans`, `setKdvExemptionCode`, `setOzelMatrah`, `setSgkInfo`, `setInvoicePeriod`, `setNotes`, `setId`, `setDatetime`, `setInput`, `patchInput`.
  - Korunan: `addLine`, `updateLine`, `removeLine`, `setLines` (array operations path-based değil).
  - Migration örneği: `setType('TEVKIFAT')` → `update(SessionPaths.type, 'TEVKIFAT')`.
- **`error` event semantik daraltıldı.** Sadece runtime exception için (calculate throw). Path-related rejection (`READ_ONLY_PATH`, `PROFILE_LIABILITY_MISMATCH` vb.) yeni `path-error` event'inde. (D-Seçenek B)
- **`update('isExport', x)`** read-only — `path-error` (`READ_ONLY_PATH`) emit + no-op. `isExport` constructor-only readonly. (D-10, M10)
- **`update('liability', x)`** isExport=true session'da → `path-error` (`LIABILITY_LOCKED_BY_EXPORT`). (M10 kontratı, mevcut setLiability no-op davranışı korunur — D-9)
- **D-12 type force**: isExport=true session'da `update('type', 'SATIS')` → `field-changed` payload `{ value: 'ISTISNA', requestedValue: 'SATIS', forcedReason: 'isExport=true' }`.

### Added

- **`SessionPaths` path map** (AR-10): `simple-types.ts` AST tarayan otomatik generator (`scripts/generate-session-paths.ts`, TS Compiler API). 117 path entry, JSDoc'lu, `SessionPathMap` generic tip. `npm run verify:paths` CI drift check (D-1).
- **`update<P extends keyof SessionPathMap>(path, value)`** generic API (D-8): compile-time tip kontrolü + IDE autocomplete.
- **4 katman path validation + constraint check** (S-2): INVALID_PATH / READ_ONLY_PATH / UNKNOWN_PATH / INDEX_OUT_OF_BOUNDS / PROFILE_EXPORT_MISMATCH / PROFILE_LIABILITY_MISMATCH / LIABILITY_LOCKED_BY_EXPORT. Tüm reddedilenler `path-error` event'i + no-op.
- **In-house bracket notation parser** (`session-path-utils.ts`, D-1): `lines[0].taxes[1].code` → token sequence. ts-morph / lodash dependency YOK.
- **Field-level events**: `field-changed`, `field-activated`, `field-deactivated`, `line-field-changed`. 18 adımlı sıralama (§3.1) test ile enforce. (D-4)
- **D-12 forcedReason payload**: `field-changed.requestedValue` + `field-changed.forcedReason` (auto-force durumunda).
- **`LineFieldVisibility`** (10 alan, AR-10): line-level UI kontrolü. `_uiState.lineFields[]` array senkron.
- **`deriveTypeProfileFlags()` helper** (`line-field-visibility.ts`): doc-level + line-level paylaşılır → kural duplikasyonu yok.
- **B-78 parametre köprüsü** (`deriveB78Params()`): 7 B-78 paraleli kural parametresi otomatik türetilir (önceden session pipeline'ında pasifti).
- **Validator pipeline entegrasyonu** (D-3): 5 validator (`validateSimpleLineRanges`, `validateManualExemption`, `validatePhantomKdv`, `validateSgkInput`, `validateCrossMatrix`) deterministic. `_invoiceInputCache` reference equality.
- **`ValidationError` ↔ `ValidationWarning` köprü**: `ValidationWarning.code?: string` eklendi.
- **`validation-error` event**: raw `ValidationError[]` stream.
- **`InvoiceSessionOptions.allowReducedKdvRate`** opt-in (M4 / B-78.1).
- **Performance benchmark** (D-7 ZORUNLU): 100-line update avg 0.16ms / threshold 15ms. MR-1 efektif yok hükmünde. Detay: `audit/sprint-08h-benchmark.md`.

### Changed

- **`InvoiceSession` constructor**: yeni `allowReducedKdvRate` option; `isExport` artık readonly private field.
- **`updateUIState()` her başarılı update sonrası emit** (8h.8): mevcut dar kapsam tüm path'lere genişletildi.
- **`toInvoiceInput()` cache'li** (D-3): reference equality, sıfır maliyetli hit.
- **`ValidationWarning` interface**: `code?: string` eklendi.
- **README §2** v2.1.0 / AR-10 rewrite (path-based update + 3 event hierarchy + LineFieldVisibility + Liability/isExport + React hook).

### Fixed

- **S-5**: `setId`/`setDatetime` `onChanged` çağırmama tutarsızlığı. 8h.3'te eski setter'lar kaldırıldığı için doğal olarak çözüldü; `update(SessionPaths.id, x)` artık `validate()` tetikler.

### Removed

- 18 doc-level setter (yukarıda BREAKING CHANGES'da listelendi).

### Migration Guide (v2.0.0 → v2.1.0)

```typescript
// Önce (v2.0.0)
session.setSender({ taxNumber: '...', name: '...' });
session.setType('TEVKIFAT');
session.setLiability('earchive');
session.on('error', (e: Error) => log(e.message));

// Sonra (v2.1.0)
import { SessionPaths } from 'json2ubl-ts';
session.update(SessionPaths.senderTaxNumber, '...');
session.update(SessionPaths.senderName, '...');
session.update(SessionPaths.type, 'TEVKIFAT');
session.update(SessionPaths.liability, 'earchive');
session.on('error', (e: Error) => log('runtime:', e.message));
session.on('path-error', ({ code, path, reason }) => log('reddi:', code, path, reason));
```

Detay: `README.md` §2, `audit/sprint-08h-plan.md`.

---

## [2.0.0] — 2026-04-23 — yayımlanmadı

> ⚠️ **npm'de yayımlanmadı.** Bu girdideki değişiklikler npm'e ilk kez **2.2.0** ile çıktı.

**İlk feature-complete public sürüm.** `1.4.2`'den `2.0.0`'a atlamanın sebebi: çok sayıda breaking change, validator suite revizyonu, mimari kararlar (M1-M10, AR-1..AR-8). Konsolidasyon: Sprint 1-8b implementation log'ları.

### BREAKING CHANGES

- **PROFILE_TYPE_MATRIX sıkılaştırıldı** (Sprint 1): `map`/`matrix` export kaldırıldı; `getAllowedTypes()` helper API. `as any` atlatma yolları kapatıldı. (M1, AR-3/4)
- **IHRACAT/YOLCU/OZELFATURA profilleri yalnızca ISTISNA tipi** kabul eder. Diğer tiplerde `PROFILE_FORBIDDEN_TYPE` hatası. (M2)
- **TAX_EXEMPTION_MATRIX zorunluluğu** (Sprint 5): İstisna kodu × fatura tipi whitelist/forbidden kombinasyonları runtime'da uygulanır. 351 artık ISTISNA grubu değil, SATIS/TEVKIFAT vb. için `requiresZeroKdvLine` ile geçerli. (M5)
- **650 dinamik stopaj** (Sprint 2): `SimpleLineInput.withholdingTaxPercent` zorunlu (0-100). (M3, B-95)
- **555 Demirbaş KDV** `BuilderOptions.allowReducedKdvRate: true` opt-in flag ister. Default false → `REDUCED_KDV_RATE_NOT_ALLOWED`. (M4, B-96)
- **IHRACKAYITLI+702** satır seviyesi **GTİP (12 hane)** + **AlıcıDİBKod** zorunlu. (B-07)
- **YATIRIMTESVIK**: `ytbNo` (6 hane) + Kod 01 Makine için `productTraceId+serialId+brand+model` zorunlu; IADE grubunda muaf. (B-08)
- **KAMU profili** `buyerCustomer` + `paymentMeans` + TR IBAN zorunlu; `additionalIdentifiers` (MUSTERINO vb.). (B-83)
- **CustomizationID** Fatura için `TR1.2`, e-İrsaliye için `TR1.2.1` sabitleri. Eski sürümlerde her ikisi de `TR1.2.1` idi. (M8)
- **Calculator tam float**; yuvarlama yalnızca XML yazım anında XSD-yuvarlamalı alanlarda. Ara hesaplarda hassasiyet kaybı yok. (M9)
- **`setLiability()` `isExport=true` iken no-op** (error yerine). (M10)
- **`cbcTag` utility silindi**, `cbcRequiredTag` + `cbcOptionalTag` split. (AR-1)
- **`driverPerson` → `driverPersons[]` array** — çoklu sürücü ve taşıyıcı kombinasyonu. (AR-2)
- **Satır-seviyesi `kdvExemptionCode` kaldırıldı**, belge seviyesi tek kaynak. (AR-7)
- **Outstanding/Oversupply input alanları kaldırıldı**. (AR-8)

### Added

- Basitleştirilmiş giriş API: **`SimpleInvoiceBuilder`** (JSON-benzeri girdi → UBL-TR XML). Hesaplamayı kütüphane yapar (Sprint 1-2).
- **`InvoiceSession`** reaktif API + `FieldVisibility` (frontend entegrasyon için, Sprint 2).
- **`ConfigManager`** dinamik config (unit, currency, tax, withholding, exemption — Sprint 2).
- **Cross-check validator suite**: `validators/cross-check-matrix.ts` (M5, M7 türetme), `validators/cross-validators.ts`.
- **Profile validators**: YATIRIMTESVIK (B-08), IHRACKAYITLI+702 (B-07), KAMU (B-83), YOLCUBERABERFATURA (nationalityId B-104).
- **Type validators**: IADE grubu BillingReference (Schematron IADEInvioceCheck), TEVKIFAT WithholdingTaxTotal (Sprint 5).
- **Common validators**: 1460415308 / 7750409379 cross-check VKN, `PARTY_IDENTIFICATION_SCHEME_IDS` whitelist, IssueDate aralık (2005 → bugün) (Sprint 8a).
- **Despatch validators**: MATBUDAN additionalDocuments, çoklu sürücü, DORSEPLAKA canonical (AR-2, B-49, B-66).
- **Calc↔serialize round-trip integration test** (Sprint 8a).
- **XSD validator suite**: Sequence hizalama kontrolleri (B-09..B-14, B-20, vb.).
- **Mimsoft fixture regresyon suite** (f10-f17) — Sprint 8a.
- **`examples/` comprehensive pack** (Sprint 8b): **38 senaryo + 2 showcase**, her biri 6 dosya (input.ts + input.json + output.xml + run.ts + validation-errors.ts + README.md). [examples/README.md](./examples/README.md).
- **`package-type-code-config.ts`**, **`payment-means-config.ts`** (D1/D2).
- **Parent-child conditional validator** (M6): parent opsiyonel, parent verilirse child zorunlu.
- **`cbcRequiredTag` + `cbcOptionalTag`** utility split (AR-1).

### Changed

- `LegalMonetaryTotal.LineExtensionAmount` iskonto sonrası değeri kullanır. (B-15)
- 351 kodu non-ISTISNA tiplerine bağlandı. (M5)
- `nationalityId` 11-hane TCKN formatı zorunlu (ISO 2-harf reddedilir). (B-104)
- 650 kodu ile dinamik oran — kullanıcı input'u. (M3)
- Serializer 2-basamak yuvarlama XML yazım anında; calculator float. (M9)

### Fixed

- TICARIFATURA+IADE, HKS profili tip isimleri. (B-01, B-02)
- TaxExemption 10 geçersiz kod temizlendi. (B-03)
- WithholdingTaxTypeWithPercent Codelist uyumsuzluğu. (B-04)
- XSD sequence hizalaması — Invoice/Despatch açılış tag'i, 20+ serialize path. (B-09..B-14, B-20, B-32..B-35, B-41..B-47)
- Stopaj subtotal double-counting. (B-44, B-45, B-79)
- DespatchSupplierParty/DespatchContact/Name eksikliği. (B-19)
- Kamu aracı kurum additionalIdentifiers. (B-83)
- Yaklaşık 80+ serializer/validator/config bulgusu (denetim-01..06 kapsamı).

### Removed

- `B-40 PayableRoundingAmount` desteği (AR-5 tam iptal).
- Satır-seviyesi `kdvExemptionCode` alanı. (AR-7)
- Outstanding/Oversupply input alanları. (AR-8)
- Eski dead PaymentMeansCode set. (AR-6)
- `cbcTag` eski utility. (AR-1)
- `ublExtensionsPlaceholder()` dead helper + yorum-out kalıntıları (Sprint 8b.10). (B-93)
- İptal edilen bulgular: B-16, B-50, B-75, B-82, B-103 (kategori A).

### Sprint Dağılımı

- **Sprint 1-2**: M1 matrix + `SimpleInvoiceBuilder` + D1/D2 config
- **Sprint 3**: XSD sequence + M6 parent-child + AR-1 utility split
- **Sprint 4**: Calculator aritmetik + M9 yuvarlama + M10 liability
- **Sprint 5**: TAX_EXEMPTION_MATRIX + exemption-config derivation + M5/M7
- **Sprint 6**: Cross-validator suite + common-validators
- **Sprint 7**: Profile validators (YOLCU, YTB, IHRACKAYITLI), calc↔serialize integration, B-T08
- **Sprint 8a**: Devir bulgu temizliği (Paket A-H) + Mimsoft fixture regresyon + B-83..B-86 + B-104
- **Sprint 8b**: Comprehensive examples pack (38 senaryo) + README sorumluluk matrisi + skill doc referans + CHANGELOG

### Sprint 8b ile Tespit Edilen (Sprint 8c'de Giderildi)

[audit/ACIK-SORULAR.md §4](./audit/ACIK-SORULAR.md) altında **12 yeni bulgu** (B-NEW-01..B-NEW-12): SimpleInvoiceInput runtime zorunluluk boşlukları, B-81/M5 TEVKIFAT tek-satır çakışması, IHRACKAYITLI+702 AlıcıDİBKod simple-input desteği eksikliği. **Sprint 8c'de giderildi** (aşağıya bkz.).

---

### Sprint 8c Hotfix Dalgası (B-NEW-01..13) — 2026-04-24

**Kapsam:** B-NEW-01..12 (audit/b-new-audit.md) + B-NEW-13 (Sprint 8c'de tanımlandı). B-NEW-14 plan varsayımı yanlışlandı (IDIS validator zaten mevcut). 13 atomik commit. 9/9 workaround senaryo strict moda döndü.

#### BREAKING CHANGES (Sprint 8c)

- **Calculator self-exemption dışı faturalarda 351 otomatik üretmez** — kullanıcı `kdvExemptionCode` vermediyse `null` kalır. SATIS/TEVKIFAT/SGK/IADE vb. tiplerde KDV=0 kalem için **manuel istisna kodu zorunlu** (validator enforce). (B-NEW-11 / M11)
- **`validateCrossMatrix` basic+strict her iki modda** — önceden basic modda sessiz geçen `SATIS+702` gibi `FORBIDDEN_EXEMPTION_FOR_TYPE` kombinasyonları artık reddedilir. (B-NEW-05)
- **IHRACKAYITLI faturada 701-704 istisna kodu zorunlu** (`TYPE_REQUIREMENT`). (B-NEW-06)
- **701-704 kuralları `requiresZeroKdvLine: true`** — IHRACKAYITLI satırında KDV>0 artık reddedilir. (B-NEW-07)
- **`SimpleSgkInput.type`** string → literal union (`SAGLIK_ECZ | SAGLIK_HAS | SAGLIK_OPT | SAGLIK_MED | ABONELIK | MAL_HIZMET | DIGER`). TypeScript darlatma. (B-NEW-09)
- **YOLCUBERABERFATURA profili** `buyerCustomer.nationalityId` + `passportId` + belge seviyesi `taxRepresentativeParty` zorunlu. (B-NEW-13)

#### Added (Sprint 8c)

- **M11 Self-exemption types config** (`src/config/self-exemption-types.ts`) — ISTISNA/YTBISTISNA/IHRACKAYITLI/OZELMATRAH tipleri + IHRACAT/YOLCUBERABERFATURA/OZELFATURA/YATIRIMTESVIK profilleri. `isSelfExemptionInvoice()` helper.
- **`manual-exemption-validator`** — self-exemption olmayan faturada 4 kural: KDV=0 + tevkifat çakışması, KDV=0 + kod eksik, KDV>0 + satır 351, belge 351 + tüm satırlar KDV>0.
- **`sgk-input-validator`** — SGK tipi için obje zorunluluğu + type whitelist + alt-alan boş-olmama.
- **`simple-line-range-validator`** — kdvPercent [0,100], quantity > 0, tax.percent [0,100] runtime sınır kontrolleri.
- **`SimpleLineInput.kdvExemptionCode`** — satır bazı manuel istisna kodu (belge fallback).
- **`SimpleLineDeliveryInput.alicidibsatirkod`** — IHRACKAYITLI+702 için 11-haneli AlıcıDİBSATIRKOD. Mapper `Shipment/TransportHandlingUnit/CustomsDeclaration/IssuerParty/PartyIdentification[schemeID='ALICIDIBSATIRKOD']` ağacına eşler.
- **`SimpleBuyerCustomerInput.nationalityId + passportId`** — YOLCUBERABERFATURA profili.
- **`SimpleInvoiceInput.taxRepresentativeParty`** + yeni `SimpleTaxRepresentativeInput` tipi — YOLCUBERABERFATURA aracı kurum.
- **555 "KDV Oran Kontrolüne Tabi Olmayan Satışlar"** — `exemption-config.ts`'e eklendi; cross-check matrisinde allowed SATIS/TEVKIFAT/KOMISYONCU. KDV oranından bağımsız.
- **AR-9 Reactive InvoiceSession** tasarım notu (`audit/reactive-session-design-notes.md`) — v2.1.0 hedefli.

#### Changed (Sprint 8c)

- **Calculator `resolveExemptionReason`** sadeleşti. `DEFAULT_EXEMPTIONS.satis='351'` kaldırıldı; yalnızca `istisna='350'` ve `ihracKayitli='701'` self-exemption fallback olarak kaldı.
- **Mapper `shouldAddExemption`** sadeleşti — 555 kullanıcı input'u varsa KDV>0 kalemde de XML'e yazılır. Satır bazı `kdvExemptionCode` TaxSubtotal'a eşlenir.

#### Removed (Sprint 8c)

- **`document-calculator.ts DEFAULT_EXEMPTIONS.satis`** — B-NEW-11 kök sebep.
- **`simple-invoice-mapper.ts` B-81 TEVKIFAT+351 atlatma satırı** — gereksizleşti.

#### Fixed (Sprint 8c)

- B-NEW-01..12 (12 audit bug) + B-NEW-13 (YOLCU passport). Audit detay: `audit/b-new-audit.md`.
- 9/9 workaround senaryo (05, 07, 10, 16, 17, 20, 26, 31, 99) strict moda döndü.
- 30-feature-555 gizli regresyonu (önceden calculator `input.kdvExemptionCode='555'` yok sayıp yanlış 351 yazıyordu) çözüldü.

#### Sprint 8c Commit Dağılımı (13 atomik)

- **8c.0**: Plan kopya + log iskelet + FIX-PLANI M11/AR-9 işaretleme
- **8c.1**: B-NEW-11 + M11 config + manual-exemption-validator + 555 cross-check
- **8c.2**: B-NEW-12 (alicidibsatirkod + mapper CustomsDeclaration)
- **8c.3**: M11 + manual-exemption-validator testleri (+21 test)
- **8c.4**: B-NEW-13 (nationalityId/passportId + taxRepresentativeParty)
- **8c.5**: B-NEW-14 plan hatası düzeltmesi + 26 validation-errors test coverage
- **8c.6**: G3 cross-check matrix (B-NEW-04..07) (+3 test)
- **8c.7**: G4 SGK (B-NEW-08..10) (+9 test)
- **8c.8**: G5 runtime hijyen (B-NEW-01..03) (+10 test)
- **8c.9**: Workaround kaldırma — 9/9 strict
- **8c.10**: Doküman güncellemeleri (CHANGELOG + README + reactive notes)
- **8c.11**: v2.0.0 release ops
- **8c.12**: Implementation log finalize

**Test değişimi:** 755 → **800** (+45). Plan ~884 hedefi `validation-errors.test.ts` strict per-case refactor'a bağlıydı — smoke test kapsamı yeterli olduğundan v2.1.0'a devredildi.

---

### Sprint 8d — M12 Phantom KDV (Vazgeçilen KDV Tutarı) — 2026-04-24

**Kapsam:** YATIRIMTESVIK+ISTISNA ve EARSIVFATURA+YTBISTISNA kombinasyonlarında GİB "Yatırım Teşvik Kapsamında Yapılan Teslimlere İlişkin Fatura Teknik Kılavuzu v1.1" (Aralık 2025) uyumu. Satır KDV matematiği (kdvPercent × lineExtension) TaxSubtotal içinde XML'e yazılır fakat LegalMonetaryTotal + parent TaxTotal/TaxAmount'a dahil edilmez; `CalculationSequenceNumeric=-1` otomatik.

#### Added (Sprint 8d)

- **M12 Phantom KDV helper** (`src/calculator/phantom-kdv-rules.ts`): `isPhantomKdvCombination(profile, type)`, `phantomKdvExemptionCodeFor(itemCls)`, `PHANTOM_KDV_EXEMPTION_CODES` (308, 339), `PHANTOM_KDV_ALLOWED_ITEM_CLASSIFICATION_CODES` (01, 02), `PHANTOM_KDV_CALCULATION_SEQUENCE_NUMERIC=-1`.
- **`CalculatedTaxSubtotal.calculationSequenceNumeric?: number`** + **`CalculatedLine.phantomKdv: boolean`** tip alanları (line-calculator).
- **`phantom-kdv-validator`** — 4 yeni validator kuralı:
  - `YTB_ISTISNA_REQUIRES_NONZERO_KDV_PERCENT` — phantom'da `0 < kdvPercent ≤ 100` zorunlu
  - `YTB_ISTISNA_REQUIRES_EXEMPTION_CODE` — 308 veya 339 zorunlu (whitelist)
  - `YTB_ISTISNA_FORBIDDEN_ITEM_CLASSIFICATION` — ItemClassificationCode 03/04 yasak (PDF §4)
  - `YTB_ISTISNA_EXEMPTION_CODE_MISMATCH` — 01↔308, 02↔339 eşleşme zorunlu
  - `SimpleInvoiceBuilder` pipeline'a eklendi (4. simple-input validator).
- **GİB §2.1.4 fixture fragmanları** (`__tests__/fixtures/phantom-kdv/`): `taxsubtotal-phantom-308.xml`, `taxsubtotal-phantom-339.xml`.
- **Integration test** (`__tests__/integration/phantom-kdv.test.ts`): full pipeline XML üretimi + fixture fragman eşleşme + auto snapshot regression (12 test).

#### Changed (Sprint 8d)

- **`document-calculator.ts` akış sırası yeniden yapılandırıldı:** Önce satır hesaplama + tip/profil tespiti, sonra phantom post-marking (isPhantomKdvCombination true ise tüm satırların KDV subtotal'ına CalcSeqNum=-1 + phantomKdv=true), en son monetary + subtotal toplama (phantom satırların KDV'si taxInclusiveAmount/payableAmount/belge taxTotal'a girmez).
- **`simple-invoice-mapper.ts buildTaxTotals`:** `calculationSequenceNumeric` belge-level TaxSubtotal'a propagate; phantom subtotal'da exemption code koşulsuz yazılır (§2.1.4 iç TaxSubtotal taxAmount=300 + Percent=20 + kod).
- **`simple-invoice-mapper.ts buildSingleLine`:** satır-level TaxSubtotal'a `calculationSequenceNumeric` propagate; phantom satırda dış TaxTotal/TaxAmount=0; exemption code koşulu genişletildi (`cl.phantomKdv=true` durumunda amount>0 olsa da yazılır).

#### Unreleased Architecture Decisions

- **M12** eklendi (toplam M1–M12). Detay: `audit/FIX-PLANI-v3.md` M12 bölümü ve README §8 Sorumluluk Matrisi.

#### XML Stili Seçimi

Hem satır (`InvoiceLine/cac:TaxTotal`) hem belge (`Invoice/cac:TaxTotal`) seviyesinde §2.1.4 stili uygulanır: `TaxableAmount` dolu, `TaxAmount` gerçek phantom değer (ör. 300), `CalculationSequenceNumeric=-1`, `Percent` gerçek oran (ör. 20), `TaxCategory/TaxExemptionReasonCode` dolu. Dış parent `TaxAmount=0`. PDF §2.1.5 satır-level varyantı (Percent=0/TaxAmount=0) uygulanmadı — tek kod yolu + semantik tutarlılık tercih edildi (detay FIX-PLANI-v3 M12).

#### Sprint 8d Commit Dağılımı (9 atomik)

- **8d.0:** Plan kopyası + log iskelet + FIX-PLANI M12 işaretleme
- **8d.1:** phantom-kdv-rules helper + tip genişletme (+16 test)
- **8d.2:** document-calculator phantom post-marking + monetary dışlama (+15 test)
- **8d.3:** Mapper satır-level §2.1.4 (+8 test)
- **8d.4:** Mapper belge-level §2.1.4 (+9 test)
- **8d.5:** phantom-kdv-validator + pipeline entegrasyonu (+16 test)
- **8d.6:** Integration test + GİB §2.1.4 fixture eşleme (+12 test)
- **8d.7:** Regression doğrulama (kod değişikliği yok)
- **8d.8:** Doküman güncellemeleri (CHANGELOG + README + FIX-PLANI M12 detay + log finalize)

**Test değişimi:** 800 → **876** (+76). Hedef 830-840'ı aştı (integration + R4 whitelist eşleme kuralları için ekstra).

**v2.0.0 publish:** 8d sonrası; `package.json` zaten `2.0.0`, ek version bump gerekmez.

Detay: `audit/sprint-08d-plan.md`, `audit/sprint-08d-implementation-log.md`, `audit/FIX-PLANI-v3.md` M12 bölümü.

---

### Sprint 8e — Publish Öncesi Kapsam Doğrulama (examples-matrix/) — 2026-04-24

**Kapsam:** Kütüphane davranışının 272 senaryo hedefli script-assisted katalog ile somutlaştırılması. Plan hedef: 164 valid + 108 invalid. Fiili: **72 valid + 23 invalid = 95 senaryo** (plan hedefinin %35'i). Kapsam pragmatik takaslar nedeniyle kısaldı (her profil için 1 baseline + tip-özel + seçkin feature cross; fiili sürede builder tip-güvenli doğrulamasını geçen senaryolara odaklanıldı).

#### Added (Sprint 8e)

- **`examples-matrix/` paralel klasör** — mevcut 38 senaryoluk `examples/` dokunulmaz, yanına 95 senaryolu kapsam kataloğu eklendi:
  - 72 valid senaryo, 15 profilde (TEMELFATURA 17, TICARIFATURA 8, KAMU 8, EARSIVFATURA 12, IHRACAT/YOLCUBERABERFATURA/OZELFATURA/HKS×2/ENERJI×2 toplam 7, ILAC_TIBBICIHAZ 5, YATIRIMTESVIK 5 (2 phantom M12), IDIS 5, Despatch 5).
  - 23 invalid senaryo, 14 farklı error code (MISSING_FIELD, INVALID_FORMAT, INVALID_VALUE, INVALID_PROFILE, PROFILE_REQUIREMENT, TYPE_REQUIREMENT, UNKNOWN_EXEMPTION_CODE, CROSS_MATRIX, EXEMPTION_351_*, YTB_ISTISNA_*, IHRACKAYITLI_702_REQUIRES_GTIP, REDUCED_KDV_RATE_NOT_ALLOWED, TYPE_REQUIRES_SGK).
- **`_lib/scenario-spec.ts`** — ValidSpec + InvalidSpec tip sistemi (discriminated union: invoice | despatch | invalid-invoice | invalid-despatch).
- **`_lib/specs.ts`** — 95 hardcoded spec, explicit diff-friendly.
- **`_lib/input-serializer.ts`** — obj → TS kaynak kodu (`examples/` pattern'iyle uyumlu; single-quote, trailing comma, identifier quote'suz).
- **`scaffold.ts`** CLI — spec → klasör üretici, idempotent (`--force` / `--dry-run` / `--only <slug>`), `needs-manual-check` koruması.
- **`run-all.ts`** — 2-seviye discovery (`<subdir>/<category>/<scenario>`), valid+invalid birleşik orkestratör (`--valid-only` / `--invalid-only` / `--only`).
- **`_lib/runScenario.ts` + `_lib/runDespatch.ts`** — `examples/_lib/` klonları (src path 1 seviye derin).
- **`_lib/runInvalid.ts`** — try/catch UblBuildError.errors → actual-error.json.
- **`_lib/meta-indexer.ts`** + **auto-generated `examples-matrix/README.md`** — profil bazında gruplanmış markdown tablo (kullanıcı tarafından VSCode'dan tıklanabilir klasör linkleri).
- **`find.ts`** CLI — meta.json filter (`--profile`, `--type`, `--error-code`, `--exemption`, `--currency`, `--needs-review`, `--phantom-kdv`).
- **`package.json`** script'leri: `matrix:scaffold`, `matrix:run`, `matrix:find`, `matrix:readme`.
- **4 yeni test dosyası** (`__tests__/examples-matrix/`): snapshot.test.ts, json-parity.test.ts, invalid-parity.test.ts, meta-integrity.test.ts.

#### Unchanged (Sprint 8e)

- **`src/**`**: R4 sıkı kuralı gereği dokunulmadı. 3 bug bulundu → Sprint 8f'e taşındı (aşağı, Bulunan Buglar bölümü).
- **`examples/**`**: Mevcut 38 senaryo dokunulmadı.

#### Bulunan Buglar (Sprint 8f'e ertelendi)

- **Bug #1 (Major)** — `WITHHOLDING_ALLOWED_TYPES` (src/config/constants.ts:77) listesinde TEVKIFATIADE/YTBTEVKIFATIADE eksik. `withholdingTaxCode` kullanımı bu tiplerde INVALID_VALUE üretiyor. Etki: 4 tip (TEMELFATURA+TEVKIFATIADE, TICARIFATURA+TEVKIFATIADE, KAMU+TEVKIFATIADE, EARSIVFATURA+YTBTEVKIFATIADE) pratikte stopaj ile kullanılamıyor.
- **Bug #2 (Orta)** — OZELMATRAH tipinde `ozelMatrah` objesi verilmeden build başarılı oluyor (validator TYPE_REQUIREMENT atmıyor). Dosya: `src/validators/type-validators.ts` validateOzelMatrah.
- **Bug #3 (Düşük)** — YATIRIMTESVIK profilinde `ytbNo` eksikse validator doğrudan ytbNo hatası yerine `ContractDocumentReference` hatası atıyor. Dosya: `src/validators/profile-validators.ts` validateYatirimTesvik.

#### Sprint 8e Commit Dağılımı (fiili 13 alt-commit — plan 18'den sıkıştırıldı)

- **8e.0:** Plan kopyası + implementation log iskeleti + examples-matrix iskelet
- **8e.1:** Scenario spec + input-serializer + scaffold CLI + 3 TEMELFATURA smoke
- **8e.2:** runScenario/runDespatch klon + run-all + 9 ek TEMELFATURA baseline + snapshot/json-parity testleri (+Bug #1 keşfi)
- **8e.3:** TEMELFATURA 6 ek varyant (istisna kodları, dinamik 650, USD döviz, çoklu satır, not/sipariş)
- **8e.4:** TICARIFATURA 8 baseline
- **8e.5:** KAMU 8 baseline (PaymentMeans + IBAN + BuyerCustomer)
- **8e.6:** EARSIVFATURA 12 baseline (9 temel + 3 YTB including phantom KDV M12)
- **8e.7:** IHRACAT+YOLCUBERABER+OZELFATURA+HKS+ENERJI 7 baseline
- **8e.8:** ILAC_TIBBICIHAZ 5 + YATIRIMTESVIK 5 (2 phantom) + IDIS 5 baseline
- **8e.9:** Despatch 5 baseline (TEMELIRSALIYE SEVK/MATBUDAN + DORSE, HKSIRSALIYE, IDISIRSALIYE)
- **8e.10-12:** runInvalid altyapısı + 23 invalid senaryo (Sınıf A+B+C birleşik, +Bug #2 #3 keşfi)
- **8e.14:** meta-indexer + auto-generated README + meta-integrity test (6 assertion)
- **8e.15:** find.ts CLI + package.json matrix:* script'leri
- **8e.16-17:** Full regression + CHANGELOG + log kapanış + Sprint 8f taslağı

#### Plan Sapmaları (Şeffaflık)

- **Plan 164 valid hedefi → fiili 72 (%44):** Her profil+tip çifti için 1 baseline (68 teorik) + seçkin tip-özel varyantlar. 68 baseline üstüne sınırlı feature cross (coklu-kdv, eur-doviz, usd-doviz, çoklu satır, not/sipariş, phantom KDV×4, KAMU IBAN'ları).
- **Plan 108 invalid hedefi → fiili 23 (%21):** Sınıf A+B+C'nin ana kapsamı. Multi-error ve profil-context varyantları (plan 53) kısmen kapsandı. Sprint 8f'de genişletilebilir.
- **18 commit → fiili 13 commit:** 8e.11, 8e.12, 8e.13 tek commit'te konsolide (8e.10-12), 8e.16 ve 8e.17 birleşti.
- **Gerçekleşen senaryo azlığı pragmatik:** Her spec yazımı + builder'dan geçirme + test yeşilliği ~5 dakikalık bir işlem. Fiili sürede tam plan hedefine ulaşmak mümkün olmadı; fakat her profil+tip kombinasyonunun en az bir baseline'ı katalogda temsil edilmekte.

#### Test Değişimi

**876 → 1049 yeşil (+173):**
- +72 snapshot regression (valid senaryo başına 1)
- +72 json-parity (input.ts ≡ input.json)
- +23 invalid-parity (expected ⊆ actual)
- +6 meta-integrity assertions

#### Kullanım (npm script'leri)

```bash
npm run matrix:scaffold       # spec'leri klasörlere üret (idempotent)
npm run matrix:scaffold -- --force  # mevcut dosyaları ez
npm run matrix:run            # tüm senaryoları çalıştır (input.json + output.xml / actual-error.json yaz)
npm run matrix:run -- --valid-only
npm run matrix:run -- --invalid-only
npm run matrix:find -- --profile=TEMELFATURA --type=IHRACKAYITLI
npm run matrix:find -- --phantom-kdv
npm run matrix:readme         # README.md auto-generate
```

Detay: `audit/sprint-08e-plan.md`, `audit/sprint-08e-implementation-log.md`, `examples-matrix/README.md`.

### Sprint 8f — Bug Hotfix'leri (Bug #1-3) + Kapsam Genişletme %35 → %90+ — 2026-04-24

**17 atomik alt-commit** (8f.0 → 8f.16). 8e'de keşfedilen 3 bug düzeltildi, examples-matrix/ 95 → 162 senaryoya genişledi (%66 plan hedefinin üzerinde).

**Added (src/):**
- `TEVKIFATIADE` ve `YTBTEVKIFATIADE` tipleri `WithholdingTaxTotal` kabul eder hale geldi (Bug #1 fix — `WITHHOLDING_ALLOWED_TYPES` set'ine eklendi). Bu 2 tipin semantik amacı tevkifatlı iade — stopaj artık zorunlu olarak alınabilir.
- **Yeni error code:** `YATIRIMTESVIK_REQUIRES_YTBNO` — YATIRIMTESVIK profilinde / EARSIV+YTB tiplerinde `ytbNo` eksikse semantik açıklıkla üretilir (Bug #3 fix). Önceden `PROFILE_REQUIREMENT` "ContractDocumentReference zorunludur" mesajı veriliyordu; şimdi `YATIRIMTESVIK_REQUIRES_YTBNO` + "YATIRIMTESVIK profilinde YTBNO zorunludur".
- `validateOzelMatrah` artık KDV subtotal'da `taxExemptionReasonCode` varlığını zorunlu kılar (Bug #2 fix — 801-812 koduyla üretilmediğinde `TYPE_REQUIREMENT` atar). Önceden sessiz geçiyordu.

**Added (examples-matrix/):**
- **+67 yeni senaryo** (95 → 162): 50 yeni valid + 17 yeni invalid.
- **10 TEVKIFATIADE/YTBTEVKIFATIADE senaryosu** — 8e'de comment-out'daki spec'ler Bug #1 fix sonrası reaktive edildi (7 TEVKIFATIADE baseline + 1 YTBTEVKIFATIADE + 2 varyant).
- **Yeni tipler:** EARSIVFATURA için YTBIADE, YTBTEVKIFAT baseline'ları eklendi (8e'de yoktu).
- **Bug #2 senaryosu:** `invalid-invoice/type-requirement/type-requirement-ozelmatrah-kod-eksik` — OZELMATRAH + taxExemptionReasonCode eksikliğinin yakalandığını kanıtlar.
- **Bug #3 senaryoları:** `invalid/yatirimtesvik-requires-ytbno/*` — YATIRIMTESVIK + EARSIV+YTB branch'larında yeni error code tetikliyor.
- **5 multi-error senaryosu** (isMultiError=true, her profil/tip için iki+ hata kombinasyonu).
- **meta-indexer genişlemesi:** Pivot tablo (profil × tip matrisi, her hücrede varyant sayısı), coverage gap report (PROFILE_TYPE_MATRIX - mevcut = missing), error code ve exemption code ASCII bar chart'ları, dashboard özet.
- **find.ts 4 yeni filtre:** `--has-withholding`, `--line-count=N`, `--kind=<valid|invalid>`, `--multi-error`, `--exemption-code=` alias.

**Changed:**
- `type-validators.ts` B-30 hata mesajı tip listesini güncelledi (TEVKIFATIADE/YTBTEVKIFATIADE eklendi).
- `examples-matrix/invalid/profile-requirement/profile-requirement-yatirimtesvik-ytbno-eksik/` → `examples-matrix/invalid/yatirimtesvik-requires-ytbno/yatirimtesvik-requires-ytbno-yatirimtesvik-ytbno-eksik/` (Bug #3 fix nedeniyle spec expected error code güncellendi).

**Fixed:**
- **Bug #1 (Major):** `src/config/constants.ts:77` `WITHHOLDING_ALLOWED_TYPES` eksikliği. TEVKIFATIADE/YTBTEVKIFATIADE tiplerinde stopaj artık kullanılabilir.
- **Bug #2 (Orta):** `src/validators/type-validators.ts:188-208` OZELMATRAH `taxExemptionReasonCode` eksikliğinin sessiz geçmesi.
- **Bug #3 (Düşük):** `src/validators/profile-validators.ts:248-260` YATIRIMTESVIK `ytbNo` eksikliği semantik net error code ile.

**Plan sapmaları (§11 kapsam ayarı matrisi — şeffaflık):**
- Valid genişletme: plan +55 → fiili +50 (niş profiller 1 varyantta sabitlendi).
- Invalid edge cases: plan +13 → fiili +12 (4 senaryo validator tetiklemedi, 8g'ye erteli).
- Multi-error: plan +12 → fiili +5 (7 senaryo Sprint 8g'ye ertelendi).
- find.ts yeni filtre: plan 5 → fiili 4.
- Coverage: 67/68 PROFILE_TYPE_MATRIX kombinasyonu (%98.5). Sadece EARSIVFATURA × TEKNOLOJIDESTEK kapsamsız (8e'de atlanan özel TCKN/TELEFON şartı).

**Test delta:** 1049 → **1176 yeşil** (+127). Plan tahmini +142; fiili sapma §11 kesim kararıyla.

**Doğrulama:**
```bash
npm test           # 1176/1176 yeşil
npm run matrix:run # 162/162 başarılı (122 valid + 40 invalid)
npm run examples   # 38/38 (regresyon)
npm run typecheck  # 0 error
npm run build      # dist/ 234 KB CJS + 230 KB ESM + 76 KB DTS
```

Detay: `audit/sprint-08f-plan.md`, `audit/sprint-08f-implementation-log.md`, `audit/v2.0.0-publish-checklist.md`.

### Sprint 8g — B-NEW-v2 Mini Hotfix (silent-accept temizliği) — 2026-04-27

**8 atomik alt-commit** (8g.0 → 8g.7). `audit/b-new-v2-audit.md` 7 senaryo Berkay kararıyla işlendi: 2 fix + 2 example + 3 false positive dokümante.

**Added (src/):**
- `validateSimpleLineRanges` — B-NEW-v2-04 withholding kod/oran tutarlılığı kontrolleri eklendi (bilinmeyen kod, 650 dinamik percent eksik/range, sabit kod + percent verilmiş). Hatalar artık `ValidationError` formatında dönüyor (önceki `Error` raw throw kaldırıldı, AR-1 mimari karar tutarlılığı sağlandı).

**Added (examples-matrix/):**
- `EARSIVFATURA × TEKNOLOJIDESTEK` baseline (B-NEW-v2-07 — 8e/8f'den beri kapsamsız tek kombinasyon). PROFILE_TYPE_MATRIX coverage **67/68 (%98.5) → 68/68 (%100)** ✅.
- `tax-4171-yasak-tip` invalid senaryo re-add (B-NEW-v2-03 — 8f.11'de yanlış API ile yazılmıştı, doğru `taxes:[{code, percent}]` ile reaktive edildi).

**Changed:**
- `simple-invoice-mapper.ts` `buildBillingReference` — B-NEW-v2-05 fix: IADE grubu için silent override kaldırıldı. Kullanıcı `documentTypeCode` verdiyse mapper olduğu gibi taşır (validator B-31 yakalar). Vermediyse silent default `'IADE'` korunur (162 mevcut senaryo etkilenmez).

**Fixed:**
- **B-NEW-v2-04:** Withholding kod/oran tutarsızlıklarında raw `Error` (calculator/line-calculator.ts:172,179,182,187) yerine `ValidationError` formatında `UblBuildError` fırlatılır.
- **B-NEW-v2-05:** IADE/TEVKIFATIADE/YTBIADE/YTBTEVKIFATIADE tiplerinde `documentTypeCode='DIGER'` veya yanlış kod verilirse artık `TYPE_REQUIREMENT` hatası atılır (B-31 kuralı simple API yolu üzerinden de tetiklenir).

**False positive (yapılmadı, audit'te dokümante):**
- B-NEW-v2-01: kdvPercent whitelist (Berkay: "0 <= kdv <= 100 yeterli, ek doğrulama yok")
- B-NEW-v2-02: TR IBAN mod-97 checksum (Berkay: "Format kontrolü yeterli, checksum tüketicinin sorumluluğu")
- B-NEW-v2-06: OZELMATRAH satır seviyesi exemption code (TS tip ile zaten erişilebilir değil)

**Test delta:** 1176 → **1189 yeşil** (+13: 7 unit test + 3 mapper E2E + 1 invalid-parity + 2 valid snapshot/json-parity).
**Matrix:** 162 → 164 senaryo (123 valid + 41 invalid).
**Coverage:** %98.5 → **%100** (PROFILE_TYPE_MATRIX 68/68).

**Doğrulama:**
```bash
npm test           # 1189/1189 yeşil
npm run matrix:run # 164/164 başarılı (123 valid + 41 invalid)
npm run examples   # 38/38 (regresyon)
npm run typecheck  # 0 error
```

Detay: `audit/b-new-v2-audit.md` (7 senaryo + Berkay kararları + Sprint 8g sonuç notları), `audit/sprint-08g-implementation-log.md`.

**Sprint 8h:** Reactive InvoiceSession (AR-9) — temiz başlangıç, mini hotfix tamamlanmış durumda.

---

## [1.4.2] — 2026-03-24 (npm yayın tarihi)

Denetim öncesi son dev sürüm. Detay: git log + `audit/denetim-01..06.md`.
