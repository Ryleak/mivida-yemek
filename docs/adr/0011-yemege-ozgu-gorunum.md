# ADR-0011: Yemek'e özgü görünüm

- Durum: Kabul edildi · 2026-12-22
- İlgili: ADR-0010 (üç ayrı uygulama), CLAUDE.md §4 ekran standardı

## Bağlam
Üç uygulama aynı tasarımı paylaşıyordu. İkonun rengi ekranların rengini tutmuyordu; telefonda Yemek ile Rutin birbirinden ayırt edilemiyordu. Ekran içinde de pişirme aletine göre mavi, turuncu, mor zeminler vardı.

## Karar
- **İkon:** yeşil zeminde M harfi; sol ayağı çatal, sağ ayağı bıçak, ortasında tabak. Tek renk çizilir, 34 pikselde de okunur. Maskeli sürümde her şey ortadaki güvenli dairenin içindedir.
- **Palet:** yaprak yeşili ana renk, sarı vurgu, açık temada yeşile çalan kırık beyaz, koyu temada koyu yeşil zemin. İkonun zemini ile açık temanın ana rengi aynıdır (`#3a7216`).
- **Tek sahne rengi:** alete ya da konuya göre zemin rengi yoktur; aleti simge ve yazı söyler.
- **Başlık yazısı:** `Baloo 2 Variable` (yerel paket, SIL OFL). Yuvarlak hatlı, Türkçe harfleri tam. `Barlow Condensed` kaldırıldı; başlıklar artık büyük harfe çevrilmez.
- Renk çiftlerinin kontrastı `src/stil/tema.test.ts` ile iki temada denetlenir (WCAG AA).

## Sonuçlar
- Stil dosyaları kardeş uygulamalarla artık birebir kopya değildir; `tema.css` oradan aynen alınmaz. Mantık dosyaları (ADR-0010 listesi) ortak kalır.
- Uygulamayı ana ekrana eklemiş kişide eski ikon, telefon yenileyene ya da uygulama yeniden eklenene kadar görünebilir.

## Reddedilen seçenekler
- Sahanda yumurta ikonu: denendi, beğenilmedi; uygulamanın adını da çağrıştırmıyordu.
- Sarı tabak: küçük boyda yumurta sarısı gibi okunuyor.
