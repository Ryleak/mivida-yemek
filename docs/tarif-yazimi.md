# Tarif nasıl yazılır

Okuyan kişi bu yemeği hiç yapmamıştır. Yanında kimse yok, elinde telefon var. Tarifi baştan sona okuduğunda aklında tek soru kalmamalı: ne kadar yağ, hangi tava, tava ne zaman ısındı, et nerede ne kadar bekledi, piştiğini nereden anlayacağım?

Kuralların sayılabilenlerini `src/lib/tarif.test.ts` denetler.

## 1. Biçim

- `adimlar`: 5–10 adım. Her adım `Başlık: anlatım` biçimindedir. Başlık 2–5 kelimedir ve işi söyler: `Tavuğu hazırla`, `Tavayı kızdır`, `Dinlendir`. Anlatım 2–6 kısa cümledir.
- `puf`: 2–4 madde. Neden, en sık yapılan hata ve nasıl kurtarılacağı, uygunsa saklama. Adımı tekrar etmez.
- `sure`: ilk hazırlıktan tabağa kadar geçen gerçek süre. Aynı anda yürüyen işler bir kez sayılır. İsteğe bağlı bekletme sayılmaz; zorunlu bekletme (hamurun dinlenmesi, pişenin soğuması) sayılır. Bir saat ve üstü zorunlu bekletme (dondurma, geceden ıslatma) ve çözdürme sayılmaz ama ilk adımda söylenir; bir saati aşan bekletme özette de yazar ("2 saat donar."). Süre şişirilmez: işler aynı anda yürütülecek biçimde sıralanır.
- Yağ: kızartmada bile listedeki yağ yenen yağ sayılır ve kaloriye girer. Yapışmaz tava ve ince yağ katmanı yeter; yağı artırmadan önce iki kez düşün.
- `kolay`: `true` ise tarif “Doğramadan” seçiminde çıkar. En çok üç ana malzeme (tuz, yağ, baharat sayılmaz; tercihen bir ya da iki), soğan ve sarımsak yok, hiçbir adımda doğrama, dilimleme, rendeleme yok. Hazır satılan biçim yazılır: kuşbaşı, fileto, donuk ıspanak, köz patlıcan. `tarif.test.ts` denetler.
- `sekil`: yemeğin asıl piştiği yer: `airfryer`, `firin`, `tava`, `tencere`, `ocaksiz`. Yalnız `alet` yazmayan tarifte.

## 2. Miktar

Miktar elle yazılmaz, işaretle yazılır. Uygulama kaşık karşılığını ve gramı kendisi basar, kişi sayısı değişince çarpar.

| Yazılan | Ekranda |
|---|---|
| `{zeytinyagi:5} zeytinyağını` | **1 tatlı kaşığı (5 g)** zeytinyağını |
| `{tavuk-gogsu} tavuk göğsünü` | **400 g** tavuk göğsünü |
| `{sogan} soğanı` | **yarım orta boy (80 g)** soğanı |
| `{yumurta} yumurtayı` | **2** yumurtayı |
| `{tuz:3} tuz` | **1 çay kaşığı (3 g)** tuz |

- `{urun}` listedekinin tamamıdır. İkiye bölünen malzeme her yerde `{urun:gram}` ile yazılır ve toplamı listedekine eşittir.
- İşaretten sonra boşluk ve ürünün adı gelir. İşarete ek yapıştırılmaz.
- Kılçığıyla tartılan balığa ve kemiğiyle tartılan ete listede `"butun": true` yazılır; protein ve kalori yenen payından (`YENEN_PAY`) hesaplanır. Filetoya ve kemiksiz ete yazılmaz.
- Listedeki her malzeme bir kez ve tam miktarıyla geçer. Sonraki adımda yalnız adı yazılır: "tavuğu tavaya al".
- `tuz`, `karabiber` ve `su` listede olmasa da kullanılır; miktarı hep yazılır: `{su:200} sıcak su`. Tuz ölçüsü: 500 g et için 5 g, 100 g sebze için 0,5–1 g, 1 litre makarna suyu için 10 g. Peynir, zeytin, turşu, soya sosu, sucuk, pastırma, bulyon ve konserve varsa azalt.
- Listede olmayan başka yiyecek yazılmaz, "istersen" diye bile. Yanında ne yeneceği de listeye bağlıdır.
- Püf noktasında miktar işareti kullanılmaz.

## 3. Her tarifte cevaplanacak sorular

**Hazırlık**
- Et, balık, kıyma nereden çıktı, ne kadar bekledi? Biftek, antrikot, bonfile, pirzola: pişirmeden 20–30 dakika önce dolaptan çıkar. Kıyma, tavuk, balık: pişireceğin ana kadar dolapta tut; tezgâhta bekletme.
- Bekletme varsa: nerede (dolapta), nasıl (üstü kapalı), kaç dakika; vaktin yoksa ne olur? Bekletme gerekmiyorsa gerekmediğini söyle.
- Kurulama: tavaya, sepete ya da tepsiye giden et, balık ve sebze kâğıt havluyla kurulanır.
- Kesim: ad ve ölçü birlikte. "2 cm'lik küp", "yarım santim kalınlığında yarım ay". "Yemeklik doğra" ilk geçtiğinde açıklanır (yarım santimden küçük küp).
- Çiğ et, tavuk ve balık yıkanmaz. İçi evde temizlenen bütün balık (hamsi gibi) soğuk suda bir kez durulanır, hemen kurulanır. Değdiği tahta ve bıçak sıcak, köpüklü suyla yıkanır.
- Bakliyat, pirinç, bulgur: yıkama, ıslatma süresi, suyun sıcaklığı.
- Konserve: süz, durula.

**Isı**
- Tava ya da tencerenin boyu ve cinsi (28 cm yapışmaz tava, geniş kalın tabanlı tencere).
- Boş tava kaç dakika, hangi ateşte ısındı? Hazır olduğu nasıl anlaşılır: bir damla su cızırdayıp yuvarlanır. Yağ ne zaman kondu: tava ısındıktan sonra; dalgalanınca hazırdır, duman çıkarsa fazla ısınmıştır.
- Yapışmaz tava boşken orta ateşte en çok 2 dakika ısıtılır.
- Fırın: kaç derece, alt-üst mü fanlı mı, kaç dakika önceden, hangi raf, tepside ne var. Derece alt-üst içindir; fanlıda 20 derece düşülür.
- Airfryer: kaç derece, kaç dakika boş çalıştı, sepet nasıl dizildi, kaçıncı dakikada çevrildi ya da sallandı.
- Ateş her değiştiğinde yazılır: kısık, orta, orta-yüksek, yüksek.

**Pişirme**
- Sıra ve nedeni: önce hangisi, sonra hangisi.
- Her işin dakikası ve o dakikada ne görüneceği: "4–5 dakika, kenarları şeffaflaşana kadar". Dakika da belirti de yazılır.
- Kapak açık mı kapalı mı, ne sıklıkta karıştırılıyor?
- Sıvı eklenince sıcak mı soğuk mu, malzemenin neresine geliyor?
- Pişti mi: kesince ne görülür, termometre kaç gösterir (§4).

**Bitiş**
- Dinlenme: nerede, kaç dakika, neden.
- Tadına bakma ve kıvam: koyuysa ne yapılır, suluysa ne yapılır.
- Tabağa nasıl konur? Son adım yalnız "sıcak ye" olmaz.

## 4. Ölçüler

**İç sıcaklık (en kalın yer)**

| Et | Derece | Belirtisi |
|---|---|---|
| Tavuk, hindi (kıyması dahil) | 74 | İçi beyaz, suyu berrak |
| Dana, kuzu kıyması | 71 | İçinde pembelik yok |
| Dana, kuzu bütün parça | 63, sonra 3 dakika dinlenme | Ortası pembe olabilir; bastırınca yaylanır |
| Dana, kuzu ciğeri, böbreği, yüreği | 71 | İçi açık kahverengi, kan akmaz; fazlası sertleştirir |
| Balık | 63 | Mat, çatalla yaprak yaprak ayrılır |
| Karides, kalamar | | Pembe ve mat, C harfi gibi kıvrık |
| Yumurtalı harç, yeniden ısıtılan yemek | 71 / 74 | Akışkan yer yok / dumanı tüter |

**Tava**

| Ne | Ateş | Süre |
|---|---|---|
| Tavuk göğsü 2–3 cm küp, tek sıra | orta-yüksek | 3 dk oynatmadan, sonra 4–6 dk çevirerek |
| Tavuk göğsü bütün, 2 cm'ye açılmış | orta | yüzü 5–7 dk |
| Biftek 2 cm | yüksek | yüzü 2–3 dk (orta az), 3–4 dk (orta) |
| Köfte 1,5 cm | orta | yüzü 4–5 dk |
| Balık filetosu 2 cm | orta | derili yüz 4–5 dk, öteki yüz 2–3 dk |
| Karides | orta-yüksek | yüzü 1,5–2 dk |
| Soğan yumuşatma | orta | 4–6 dk; karamelize 20–25 dk kısık |
| Sarımsak, salça, baharat | orta | sarımsak 30 sn, salça 1–2 dk, baharat 30 sn |

**Airfryer (3–5 dakika boş ısıtılmış)**

| Ne | Derece | Süre |
|---|---|---|
| Tavuk göğsü bütün 200 g | 190 | 14–18, yarıda çevir |
| Tavuk göğsü 3 cm küp | 200 | 9–12 |
| Kemiksiz but | 200 | 12–16 |
| Kemikli but, baget | 190 | 20–25 |
| Kanat | 200 | 20–24 |
| Köfte 2 cm | 190 | 9–12 |
| Biftek 2–2,5 cm | 200 | 8–12, yarıda çevir |
| Kuzu pirzola 2 cm | 200 | 8–10 |
| Somon 150 g | 190 | 8–11 |
| Beyaz balık filetosu | 190 | 8–11 |
| Karides | 200 | 5–7 |
| Patates 2 cm küp ya da 1 cm çubuk | 200 | 15–20, iki kez salla |
| Brokoli | 190 | 7–9 |
| Karnabahar | 190 | 11–14 |
| Kabak, biber | 190–200 | 9–12 |
| Patlıcan 2 cm küp | 200 | 13–16 |
| Kuşkonmaz, taze fasulye | 190–200 | 6–10 |
| Haşlanmış nohut | 200 | 13–16, iki kez salla |

**Ocak ve su**

- Pirinç pilavı: 20 dakika ılık tuzlu suda beklet, yıka; 1 ölçü pirince 1,5 ölçü sıcak su; kısık ateşte kapalı 12–14 dakika; ateşten alıp 15 dakika demle.
- Pilavlık bulgur: 1 ölçüye 2 ölçü sıcak su, 12–15 dakika, 10 dakika demle. İnce bulgur: ölçüsü kadar kaynar su, kapalı 10–15 dakika.
- Makarna: 100 grama 1 litre su ve 10 gram tuz; paket süresinden 1 dakika erken al, yarım su bardağı haşlama suyunu ayır.
- Kırmızı mercimek 15–20 dakika, yeşil mercimek 25–30, ıslatılmış nohut ve kuru fasulye 60–90 (düdüklüde 25–35).
- Yumurta kaynar suda: rafadan 6, kayısı 8, katı 10–11 dakika; sonra soğuk suda 2 dakika.
- Kemikli kırmızı et kısık ateşte 90–150 dakika, kuşbaşı 60–90.

**Saklama:** Pişen yemek 2 saat içinde dolaba girer. Et, tavuk, bakliyat yemeği 3 gün; balık, pilav, makarna, yumurta 1–2 gün; çorba 3 gün. Yeniden ısıtınca ortası da dumanı tütecek kadar ısınır.

Sayılar başlangıçtır; parçanın kalınlığına göre tarifte uyarlanır ve belirtisiyle birlikte yazılır.

## 5. Dil

- Sade Türkçe, "sen" dili, emir kipi: doğra, ısıt, bekle. Kısa cümle.
- Neden, bir cümleyle: "Kurula; ıslak et kızarmaz, haşlanır."
- Şunlar yazılmaz: "güzelce", "iyice pişir" (tek başına), "biraz yağ", "yeterince", "göz kararı", "gerektiği kadar", "afiyet olsun", yabancı terim, büyük harfle bağırma, uzun çizgi.
- Bir tarifte ne oluyorsa o yazılır. Aynı cümleler her tarife yapıştırılmaz; o yemeğin malzemesi, kıvamı ve riski anlatılır.
- Derece "200 derece" ya da "74 °C"; aralık "4–5 dakika".
- Metin özgündür. Başka siteden ya da kitaptan cümle alınmaz; yalnız süre ve sıcaklık gibi bilgiler karşılaştırılır.

## 6. Örnek

Tavuk sote, 2 porsiyon. Liste: tavuk göğsü 400, kapya biber 120, yeşil biber 80, domates 200, soğan 80, zeytinyağı 15.

```json
{
  "sure": 30,
  "sekil": "tava",
  "adimlar": [
    "Tavuğu hazırla: {tavuk-gogsu} tavuk göğsünü dolaptan pişirmeden hemen önce çıkar, yıkama. Kâğıt havluyla her yanını kurula; ıslak et kızarmaz, haşlanır. Liflerine dik yönde 3 cm'lik küpler doğra, parçalar eş boyda olsun ki aynı anda pişsin. Tahtayı ve bıçağı sıcak, köpüklü suyla yıka.",
    "Sebzeleri doğra: {sogan} soğanı yarım santim kalınlığında yarım ay kes. {kapya-biber} kapya biberi ve {biber} yeşil biberi çekirdeklerinden ayırıp parmak kalınlığında şerit yap. {domates} domatesi soyup 1 cm'lik küp doğra, suyunu da kapta tut. Hepsini ayrı ayrı beklet; tavaya farklı zamanda girecekler.",
    "Tavayı kızdır: 28 cm'lik geniş tavayı boşken orta-yüksek ateşte 2 dakika ısıt. Bir damla su cızırdayıp yuvarlanıyorsa hazırdır. {zeytinyagi:10} zeytinyağını koy, 20–30 saniyede dalgalanır; duman çıkarsa tavayı ateşten çek, biraz bekle.",
    "Tavuğu kızart: Tavuğu tavaya tek sıra, aralıklı yay ve 3 dakika hiç oynatma; altı altın rengi olunca kendiliğinden kalkar. Çevir, 3 dakika daha kızart. Tavuk su salarsa ateşi yükselt, suyunu çekene kadar bekle. Tabağa al; içi henüz pişmedi, sebzeyle tamamlanacak.",
    "Soğanı ve biberi çevir: Ateşi ortaya indir, aynı tavaya {zeytinyagi:5} zeytinyağını ve soğanı koy. 3 dakika, kenarları şeffaflaşana kadar karıştır. Biberleri ekle, 4 dakika daha çevir; yumuşasın ama diri kalsın. Dipteki kahverengi tortuyu spatulayla kazı, lezzet oradadır.",
    "Domatesle pişir: Domatesi suyuyla ekle, 4 dakika, ezilip koyulaşana kadar açıkta pişir. Tavuğu biriken suyuyla geri koy, {tuz:4} tuz ve {karabiber:1} karabiber at. Kapağı kapat, kısık-orta ateşte 5 dakika pişir.",
    "Kontrol et, dinlendir: En iri parçayı ortadan kes; içi bembeyaz, suyu berrak olmalı (74 °C). Pembeyse 2 dakika daha tut. Sosu suluysa kapağı açıp 1–2 dakika kaynat. Ocağı kapat, kapağı kapalı 3 dakika beklet, sosuyla tabağa al."
  ],
  "puf": [
    "Tavayı doldurma. Tavuk üst üste gelirse su salar ve haşlanır; tava küçükse iki seferde kızart.",
    "Tuzu en sona bırakmanın nedeni budur: baştan tuzlanan küp et tavada suyunu bırakır.",
    "Göğüs yerine but kullanırsan son pişirmeyi 5 dakika uzat; but daha geç pişer ama kurumaz.",
    "Saklama: Soğuyunca, en geç 2 saat içinde kapaklı kapta dolaba koy, 3 gün içinde ye. Tavada 2 kaşık suyla, dumanı tütene kadar ısıt."
  ]
}
```
