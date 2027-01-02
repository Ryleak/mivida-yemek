# Yol haritası

Mivida'nın önceki fazları eski `life-app` reposundadır.

## Faz 1: Ayrı uygulama
- [x] Mutfak, son kullanma tarihi, alışveriş, öğün planı, diyet
- [x] 475 tarif (16’sı yeni)
- [x] Tabak kur: 16 ana malzeme, 41 tabak, 8 sos; favoriye alınan öğün planında seçilir
- [x] Bilgi: markette neye bak, güvenli pişirme
- [x] Katalogda haşlanmış yeşil mercimek ve soya içeceği
- [x] Eski kaydın ilk açılışta ve yedek dosyasından taşınması
- [x] İlk yayın (ana dala gönderme, GitHub Pages ayarı)
- [ ] Telefonda bir hafta kullanıp eksikleri yazma

## Faz 2: Günlük kullanım
- [x] Bugün’de son 7 gün: unutulan öğün sonradan işaretlenir
- [x] Plan dışı yenen: “2 yumurta” yaz ya da kalorisini gir; istenirse stoktan düşer
- [x] Kalori, protein ve su için hedef çubuğu; suyu geri alma
- [x] Ayarlar satır listesi; tema Cihaz / Açık / Koyu
- [x] Pencere parmakla çekilip kapatılır
- [x] Yemek’e özgü ikon, renk ve başlık yazısı (ADR-0011)
- [x] Geri düğmesi gelinen sayfaya döner; kaydırma yeri ve tarif süzgeci korunur
- [x] Onay ve yayın

## Faz 3: Haftayı planlama ve ölçme
- [x] Plan önümüzdeki yedi güne bakar; her günün öğününe önceden yemek seçilir
- [x] Haftanın yemekleri: seçilen öğüne yedi gün için öneri, eksikler alışverişe düşer
- [x] Protein kaynağı ve 15 dakika süzgeçleri: Tarifler, yemek seçme, Ne yesem?, haftalık öneri
- [x] “Pişirdim” hangi öğünde yendiğini sorar; kalorisi o güne yazılır
- [x] Haftam’da günlük kalori ve protein, hedef çizgisi, haftalık ortalama
- [x] Yenen öğünün kalorisi işaretlendiği anda yazılır; plan değişince geçmiş değişmez
- [x] Kendi tarifini düzenleme; porsiyon ve tür
- [x] 158 yeni pratik tarif: 16 protein kaynağı, 16 taban; hepsi en çok 25 dakika, 39’u en çok 15 dakika
- [x] 49 tarif daha: pankek, tost, köfte, sos, dondurma, tatlı ve içecekler
- [x] Tarifler’de yemek türü süzgeci (dürüm, sandviç, kâse, salata…); protein ve 15 dakika ile birlikte
- [x] 160 yeni et ve tavuk tarifi (30’u airfryer): kıyma, kuşbaşı, biftek, kuzu, sakatat, but, baget, kanat, hindi; Tarifler’de etin cinsi süzgeci
- [x] 24 yeni fırın tarifi: en çok 30 dakikada pişen kırmızı et (köfte, biftek, bonfile, kuzu, ciğer, sucuk, kavurma)
- [x] 162 yeni tarif: her protein, pişirme ve süre için boş kalan yerler (fırında 30 dakikada tavuk, 15 dakikada fırın, airfryer’da bakliyat, tencerede hızlı et, ocaksız et)
- [x] Süre (15, 30, 45, 60 dk) ve pişirme (airfryer, fırın, tava, tencere, ocaksız) seçimleri: Tarifler, yemek seçme, haftalık öneri; Ne yesem?’de süre
- [x] 1028 tarifin ve Tabak kur’un yapılışı baştan yazıldı: kaşık ölçüsü, ön ısıtma, bekletme, pişme belirtisi, püf noktası; ölçütü [tarif-yazimi.md](tarif-yazimi.md)
- [x] Kaç kişilik pişirildiği ve artan yemek: kalan porsiyon buzdolabına girer, öğünde seçilir
- [x] Halkalı hafta şeridi ve ay takvimi, patlıcan palet, tek özetli Bugün (ADR-0012)
- [x] Hep evde olsun: en az miktarın altına düşen listeye girer
- [x] Dün ve sık yenen ekleri tek dokunuşla yazma
- [x] Market fiyatı: yaklaşık liste tutarı, haftalık harcama, porsiyon maliyeti
- [x] Kolay bulma: Tarifler resimli çeşitlerle açılır, süzgeçler tek “Süz” penceresinde, geri hareketi süzgeçten girişe döner; arama yazım hatasını anlar
- [x] Tariften “Öğüne koy”; Yemek seç’te plana uyan azsa başka yemekler de gelir; Mutfak’ta arama; alışverişte “mutfağa koy” hep görünür
- [x] Alışverişte ürünün marketi ve markası; “1 aylık” liste: bozulmayanlar 4 haftalık, tazeler 7 günlük
- [x] Bekleyen değişiklik yoksa öteki cihazın kaydı sormadan alınır (ADR-0013)
- [x] 90 yeni “Doğramadan” tarifi: her protein kaynağından bir, iki, en çok üç malzemeyle, soğansız ve bıçaksız; Tarifler’de tek dokunuşluk “Doğramadan” seçimi, kataloğa köz patlıcan
- [x] 11 yeni proteinli kâse ve krema (yoğurt, skyr, labne, lor, protein puding, yulaf); ocaksız, en çok 20 dakika, 3’ü “Doğramadan”
- [x] Balık türü seçimi: Balık → levrek, palamut, lüfer… → fırın, airfryer, tava; et ve tavukta da aynı sıra. 10 yeni fırın balığı
- [x] 15 yeni tarif: ekmeksiz yulaf tostları, lor ve patates tabanlı pizza, lorlu bagel, chia ekmeği, karnabahar pilavı, brokoli gnocchi, yulaf barı
- [x] 7 yeni tarif: üç tavuk cebi, acılı tavuklu nohut salatası, kabaklı yulaf ekmeği, sebzeden dürüm, havuçlu yulaf pankeki
- [x] Bütün balıkta protein ve kalori yalnız yenen etten: 15 tarifte kılçık, baş ve iç düşüldü; stok ve alışveriş tam tartıda
- [x] Kemikli ette de aynısı: kanat, but, baget, bütün tavuk, pirzola, incik, kol, gerdan, kaburga (39 tarif)
- [x] Tarif ekranı son düzeltme: hızlı seçimler tek satır, dar telefonda ikişerli; bölüm ve adım başlıkları sıralı boyda, adımlar ferah; “Göster” pencereyi geldiği yere indirir; “kontrastı artır” ayarına uyar
- [ ] Telefonda deneme ve onay
