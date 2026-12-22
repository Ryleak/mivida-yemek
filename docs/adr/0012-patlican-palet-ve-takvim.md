# ADR-0012: Patlıcan palet ve halkalı takvim

- Durum: Kabul edildi · 2026-12-22
- Yerini aldığı: ADR-0011'in palet maddesi (ikonun biçimi, başlık yazısı ve tek sahne rengi kuralı sürer)

## Bağlam
Yeşil palet beğenilmedi. Gün şeridi yatay kayıyor, ekranda yarım kesiliyor ve yalnız son yedi günü gösteriyordu; daha eskisine hiçbir yerden gidilemiyordu.

## Karar
- **Palet:** ana renk patlıcan (`#6b2c74`), vurgu sarı. Açık temada mora çalan kırık beyaz, koyu temada mor-siyah zemin. İkonun zemini ile açık temanın ana rengi aynıdır.
- **Hafta şeridi:** yedi gün ekrana sığar, kesilmez. Her günün halkası o gün yenen öğün oranını gösterir. Haftalar arasında parmakla kaydırılır.
- **Ay takvimi:** başlıktaki takvim düğmesiyle açılır; gün başına halka ve kalori yazar. Bugün bir yıl geriye, Plan dört hafta ileriye gider.
- **Adres:** plan günü tarihle yazılır (`#ogunler/2026-12-24`); eski hafta günü bağlantıları (`#ogunler/4`) çalışmaya devam eder.

## Sonuçlar
- Geçmişte bir günü işaretlemek için gereken yer artık takvimdir; ayrı bir geçmiş ekranı yoktur.
- Uygulamayı ana ekrana eklemiş kişide eski ikon, uygulama yeniden eklenene kadar görünebilir.

## Reddedilen seçenekler
- Yeşilin başka tonları: sorun ton değil, rengin kendisiydi.
- Kayan uzun gün şeridi: hangi haftada olunduğu anlaşılmıyor, kenarda yarım gün kalıyor.
