/**
 * Genel beslenme rehberi. Kişisel veri içermez.
 * Metinler makalelerden kopyalanmadı; bulgular kendi cümlelerimizle özetlendi.
 */

export interface BilgiBolumu {
  baslik: string;
  /** Yapılacaklar ya da açıklamalar; her biri tek fikir. */
  maddeler: readonly string[];
}

export interface BilgiKonusu {
  id: string;
  ad: string;
  ozet: string;
  bolumler: readonly BilgiBolumu[];
  /** KAYNAKLAR içindeki kimlikler. */
  kaynaklar: readonly string[];
}

export interface Kaynak {
  id: string;
  atif: string;
  bulgu: string;
}

export const KAYNAKLAR: readonly Kaynak[] = [
  {
    id: 'whittaker2021',
    atif: 'Whittaker ve Wu (2021), J Steroid Biochem Mol Biol',
    bulgu:
      'Düşük yağlı beslenme, erkeklerde testosteronu daha yüksek yağlı beslenmeye göre bir miktar düşürdü.',
  },
  {
    id: 'morton2018',
    atif: 'Morton ve ark. (2018), Br J Sports Med',
    bulgu:
      'Ağırlık antrenmanıyla birlikte proteini artırmak kas kazancını artırıyor; fayda günde yaklaşık 1,6 g/kg civarında düzleşiyor, üst güven sınırı 2,2 g/kg.',
  },
  {
    id: 'trommelen2023',
    atif: 'Trommelen ve ark. (2023), Cell Rep Med',
    bulgu:
      'Tek öğünde 100 g protein, 25 g’a göre daha büyük ve saatlerce süren bir kas yapımı yanıtı oluşturdu. "Bir öğünde en çok 30 g kullanılır" inancı doğru değil.',
  },
  {
    id: 'henselmans2022',
    atif: 'Henselmans ve ark. (2022), Nutrients',
    bulgu:
      'Çalışmaların çoğunda karbonhidrat miktarı ağırlık antrenmanı performansını belirgin etkilemedi; çok yüksek hacimli seanslarda etkisi olabilir.',
  },
  {
    id: 'schoenfeld2013',
    atif: 'Schoenfeld, Aragon ve Krieger (2013), J Int Soc Sports Nutr',
    bulgu:
      'Toplam protein eşitlenince idman çevresinde protein almanın kas ve kuvvete ayrı bir etkisi kalmadı; belirleyici olan günlük toplam.',
  },
  {
    id: 'kerksick2017',
    atif: 'Kerksick ve ark. (2017), J Int Soc Sports Nutr',
    bulgu:
      'Uzman kurul görüşü: 3–4 saatte bir 20–40 g (0,25–0,40 g/kg) kaliteli protein. Bir saati geçen yoğun egzersizde saatte 30–60 g karbonhidrat.',
  },
  {
    id: 'king2022',
    atif: 'King ve ark. (2022), Sports Medicine',
    bulgu:
      'Karbonhidrat almak toplam iş hacmini artırdı; fayda 45 dakikadan uzun idmanda ve uzun açlıktan sonra belirgindi.',
  },
  {
    id: 'helms2023',
    atif: 'Helms ve ark. (2023), Sports Medicine - Open',
    bulgu:
      '8 haftayı tamamlayan 17 kişide hızlı kilo almak en çok yağı artırdı, kas kalınlığında açık bir ek kazanç görülmedi. Küçük bir çalışma.',
  },
  {
    id: 'iraki2019',
    atif: 'Iraki ve ark. (2019), Sports',
    bulgu:
      'Kas kazanma dönemi için derleme: ihtiyacın yaklaşık %10–20 üstünde kalori; deneyimli sporcu alt sınıra yakın kalsın.',
  },
  {
    id: 'leidy2015',
    atif: 'Leidy ve ark. (2015), Am J Clin Nutr',
    bulgu:
      'Günde 1,2–1,6 g/kg protein ve öğün başına yaklaşık 25–30 g, iştah ve kilo denetimine yardım ediyor; etki orta düzeyde.',
  },
  {
    id: 'westerterp2004',
    atif: 'Westerterp (2004), Nutrition & Metabolism',
    bulgu:
      'Sindirim sırasında harcanan enerji: proteinde kalorisinin %20–30’u, karbonhidratta %5–10’u, yağda %0–3’ü.',
  },
  {
    id: 'gardner2018',
    atif: 'Gardner ve ark. (2018), JAMA',
    bulgu:
      '609 kişi, 12 ay: sağlıklı az yağlı ve az karbonhidratlı beslenme arasında kilo kaybı bakımından anlamlı fark çıkmadı.',
  },
  {
    id: 'hall2019',
    atif: 'Hall ve ark. (2019), Cell Metabolism',
    bulgu:
      '20 kişi çok işlenmiş yiyeceklerle günde yaklaşık 500 kcal fazla yedi ve iki haftada 0,9 kg aldı; işlenmemişlerle aynı kadar verdi.',
  },
  {
    id: 'holt1995',
    atif: 'Holt ve ark. (1995), Eur J Clin Nutr',
    bulgu:
      'Aynı kalorideki 38 besinden en tok tutan haşlanmış patates, en az tok tutan kruvasandı. Küçük gruplarla yapıldı.',
  },
  {
    id: 'bertoia2015',
    atif: 'Bertoia ve ark. (2015), PLoS Medicine',
    bulgu:
      '133 bin kişilik uzun süreli takip: meyve ve nişastasız sebzeyi artıranlar daha az kilo aldı; mısır, bezelye ve patateste tersi görüldü. Gözlemdir, neden göstermez.',
  },
  {
    id: 'kim2016',
    atif: 'Kim ve ark. (2016), Am J Clin Nutr',
    bulgu:
      '21 deneyin birleşimi: günde bir porsiyon baklagil 6 haftada ortalama 0,34 kg kayıp sağladı; etki küçük.',
  },
  {
    id: 'nishi2021',
    atif: 'Nishi ve ark. (2021), Obesity Reviews',
    bulgu: 'Deneylerde kuruyemiş yemek vücut ağırlığını anlamlı biçimde artırmadı.',
  },
  {
    id: 'reynolds2019',
    atif: 'Reynolds ve ark. (2019), Lancet',
    bulgu: 'En düşük hastalık riski günde 25–29 g lif alanlarda görüldü.',
  },
  {
    id: 'nieman2012',
    atif: 'Nieman ve ark. (2012), PLoS ONE',
    bulgu:
      '14 bisikletçide 75 km boyunca muz, spor içeceğiyle aynı performansı verdi. Araştırmayı bir muz şirketi destekledi.',
  },
  {
    id: 'vanvliet2017',
    atif: 'van Vliet ve ark. (2017), Am J Clin Nutr',
    bulgu:
      'İdmandan sonra tam yumurta, aynı proteini veren yumurta beyazından daha çok kas yapımı uyardı. 10 kişi, kısa süreli ölçüm.',
  },
  {
    id: 'hevia2021',
    atif: 'Hevia-Larraín ve ark. (2021), Sports Medicine',
    bulgu:
      'Protein 1,6 g/kg’a eşitlenince 12 haftada vegan ve karışık beslenenler benzer kas ve kuvvet kazandı.',
  },
  {
    id: 'guest2021',
    atif: 'Guest ve ark. (2021), J Int Soc Sports Nutr',
    bulgu:
      'Kafein 3–6 mg/kg performansı artırıyor; en sık kullanılan zaman egzersizden 60 dakika önce.',
  },
  {
    id: 'gardiner2023',
    atif: 'Gardiner ve ark. (2023), Sleep Medicine Reviews',
    bulgu:
      '24 çalışmanın birleşimi: kafein toplam uykuyu yaklaşık 45 dakika kısaltıyor; bir fincan kahveyi yatmadan yaklaşık 9 saat önce kesmek öneriliyor.',
  },
];

export const BILGI_KONULARI: readonly BilgiKonusu[] = [
  {
    id: 'beslenme',
    ad: 'Protein, karbonhidrat ve yağ',
    ozet: 'Ne kadar, ne zaman ve neden',
    kaynaklar: ['morton2018', 'trommelen2023', 'henselmans2022', 'whittaker2021'],
    bolumler: [
      {
        baslik: 'Protein',
        maddeler: [
          'Günde kilogram başına 1,6–2,2 g. Kalori açığındayken üst uca yakın dur.',
          'Günlük toplam, öğün sayısından önemlidir. Bir öğünde 30 g’dan fazlası da kullanılır; 3–5 öğüne bölmek pratik olduğu için önerilir.',
          'Yatmadan önceki öğünde protein almak gece boyunca kas yapımını destekler.',
        ],
      },
      {
        baslik: 'Karbonhidrat',
        maddeler: [
          'Karbonhidratın ağırlık performansına etkisi çoğu durumda küçüktür; miktarı kalori hedefine göre ayarla.',
          'Karbonhidratın büyük kısmını idmandan önceki ve sonraki öğünlere koy; dinlenme günü azaltılabilir.',
        ],
      },
      {
        baslik: 'Yağ',
        maddeler: [
          'Yağı toplam kalorinin %20’sinin altına indirme; çok düşük yağlı beslenme testosteronu düşürebilir.',
          'Zeytinyağı, yağlı balık, ceviz ve avokado gibi kaynakları tercih et.',
        ],
      },
      {
        baslik: 'Su',
        maddeler: [
          'Günde kilogram başına yaklaşık 35 ml, idmanda ayrıca 0,5–1 L.',
          'İdrarın açık sarıysa yeterli içiyorsun. Az su içmek bazı tahlil sonuçlarını da yalancı yüksek gösterir.',
        ],
      },
    ],
  },
  {
    id: 'yag-yakimi',
    ad: 'Yağ yakmak için beslenme',
    ozet: 'Hangi besin, ne kadar, hangi öğünde',
    kaynaklar: [
      'gardner2018',
      'leidy2015',
      'westerterp2004',
      'hall2019',
      'holt1995',
      'bertoia2015',
      'kim2016',
      'nishi2021',
      'reynolds2019',
    ],
    bolumler: [
      {
        baslik: 'Asıl kural',
        maddeler: [
          'Yağı tek bir besin yakmaz; harcadığından az kalori almak yaktırır. Günde 300–500 kcal açık yeterli.',
          'Az yağlı ya da az karbonhidratlı beslenmek arasında belirgin fark yok; sürdürebildiğini seç.',
          'Önemli olan saat değil toplam: akşam yenen yemek kendiliğinden yağa dönüşmez.',
          'Greyfurt, sirke, yeşil çay ve acı biberin etkisi tartıda fark yaratacak kadar büyük değil.',
        ],
      },
      {
        baslik: 'Tabağı böyle kur',
        maddeler: [
          'Yarısı sebze, dörtte biri yağsız protein, dörtte biri tahıl ya da patates.',
          'Her ana öğünde 25–40 g protein: 120–150 g çiğ tavuk, hindi ya da balık.',
          'Proteinin sindirimi karbonhidrat ve yağdan daha çok enerji harcar, üstelik tok tutar.',
          'Günde en az 25 g lif: sebze, meyve, baklagil ve tam tahıl.',
        ],
      },
      {
        baslik: 'En işe yarayanlar',
        maddeler: [
          'Protein: tavuk ve hindi göğsü, beyaz balık, ton balığı, yumurta beyazı, lor, skyr.',
          'Karbonhidrat: haşlanmış patates, yulaf, bulgur, baklagil.',
          'Meyve: çilek ve orman meyveleri, elma, armut, portakal.',
          'Yağ: günde bir avuç kuruyemiş ve ölçülmüş zeytinyağı.',
        ],
      },
      {
        baslik: 'Önce bunları azalt',
        maddeler: [
          'Şekerli içecek ve meyve suyu: doyurmadan kalori verir.',
          'Cips, bisküvi, hamur işi ve paketli tatlı: fark etmeden fazla yenir.',
          'Göz kararı dökülen yağ, sos ve paketten yenen kuruyemiş.',
        ],
      },
    ],
  },
  {
    id: 'kas-kazanma',
    ad: 'Kas kazanmak için beslenme',
    ozet: 'Protein, karbonhidrat ve kalori nasıl ayarlanır',
    kaynaklar: ['morton2018', 'kerksick2017', 'king2022', 'hevia2021', 'vanvliet2017'],
    bolumler: [
      {
        baslik: 'Üç şart',
        maddeler: [
          'İlerleyen ağırlık antrenmanı: besin tek başına kas yapmaz.',
          'Günde kilogram başına 1,6–2,2 g protein. 75 kg için 120–165 g.',
          'Yeterli kalori ve 7–9 saat uyku.',
        ],
      },
      {
        baslik: '30 g protein veren miktarlar',
        maddeler: [
          'Tavuk göğsü: 135 g çiğ.',
          'Somon: 150 g çiğ. Ton balığı: 120 g süzülmüş.',
          'Yumurta: 5 adet; ya da 2 yumurta ve 165 g yumurta beyazı.',
          'Süzme yoğurt: 330 g. Lor: 215 g.',
          'Kuru mercimek: 125 g. Bu çok büyük bir porsiyon; yarısını ye, kalanını yoğurt ya da yumurtayla tamamla.',
        ],
      },
      {
        baslik: 'Karbonhidrat ve yağ',
        maddeler: [
          'Karbonhidrat uzun idmanda daha çok set ve tekrar yapmana yardım eder; özellikle aç geldiysen.',
          'Pirinç, makarna, patates, yulaf, ekmek ve muz idman öğünlerinin temel kaynaklarıdır.',
          'Yağı kalorinin %20’sinin altına düşürme.',
        ],
      },
      {
        baslik: 'Bitkisel besleniyorsan',
        maddeler: [
          'Toplam protein yeterliyse kas kazancı benzer olabiliyor.',
          'Baklagil, soya ve tahılı gün içinde birleştir. Hiç hayvansal yemiyorsan B12 takviyesi gerekir.',
        ],
      },
    ],
  },
  {
    id: 'kilo-alma',
    ad: 'Sağlıklı kilo almak',
    ozet: 'Yağlanmadan, yavaş ve düzenli',
    kaynaklar: ['helms2023', 'iraki2019', 'morton2018'],
    bolumler: [
      {
        baslik: 'Ne kadar fazla',
        maddeler: [
          'İhtiyacının yaklaşık %10 üstünden başla; çoğu kişi için günde 200–300 kcal.',
          'Haftada vücut ağırlığının %0,25–0,5’i kadar artış hedefle: 70 kg için 175–350 g.',
          'Daha hızlı almak en çok yağı artırır.',
          'Ağırlık çalışmadan alınan kilonun çoğu yağ olur.',
        ],
      },
      {
        baslik: 'İştahın azsa',
        maddeler: [
          'Öğün sayısını 4–5’e çıkar; birini içecek yap.',
          'İçecek örneği: 300 ml süt, 1 muz, 50 g yulaf, 20 g fıstık ezmesi. Yaklaşık 600 kcal ve 22 g protein.',
          'Yemeğe bir yemek kaşığı zeytinyağı eklemek yaklaşık 90–120 kcal demektir.',
          'Suyu yemekten hemen önce değil, öğün aralarında iç.',
        ],
      },
      {
        baslik: 'Kalorisi yoğun iyi seçimler',
        maddeler: [
          'Kuruyemiş ve ezmeleri, tahin, zeytinyağı, avokado.',
          'Pirinç, makarna, kuru meyve, hurma.',
          'Tam yağlı süt ve yoğurt, peynir, somon, tam yumurta.',
        ],
      },
      {
        baslik: 'Ne zaman hekime',
        maddeler: [
          'İstemeden kilo veriyorsan ya da düzenli yediğin hâlde alamıyorsan hekime görün.',
        ],
      },
    ],
  },
  {
    id: 'ogun-zamani',
    ad: 'Ne zaman ne yenir',
    ozet: 'İdmandan önce, sonra ve gece',
    kaynaklar: [
      'schoenfeld2013',
      'kerksick2017',
      'king2022',
      'trommelen2023',
      'nieman2012',
      'guest2021',
      'gardiner2023',
    ],
    bolumler: [
      {
        baslik: 'Önem sırası',
        maddeler: [
          'Önce günlük kalori ve protein, sonra öğünlere dağılım, en son saat.',
          'İdmandan sonraki ilk yarım saatte protein almak şart değil; öncesinde yediysen acele etme.',
        ],
      },
      {
        baslik: 'İdmandan 2–4 saat önce',
        maddeler: [
          'Protein ve karbonhidrat birlikte: tavuk ve pilav, yumurta ve ekmek, yoğurt ve yulaf.',
          'Yağı ve lifi az tut: kızartma, baklagil ve çok çiğ sebze mideyi rahatsız edebilir.',
        ],
      },
      {
        baslik: 'İdmandan 30–60 dakika önce',
        maddeler: [
          'Yalnız acıktıysan hafif karbonhidrat: muz, iki üç hurma ya da bir dilim ekmek ve bal.',
          'Kahve içeceksen bu saatte; akşam idmanında atla.',
        ],
      },
      {
        baslik: 'İdman sırasında',
        maddeler: [
          'Bir saate kadar su yeter. Daha uzun ve yoğunsa saatte 30–60 g karbonhidrat düşün.',
        ],
      },
      {
        baslik: 'İdmandan sonra',
        maddeler: [
          'İki saat içinde normal bir öğün: 25–40 g protein, yanında karbonhidrat ve sebze.',
          'Aynı gün ikinci idman yoksa karbonhidratı aceleyle yüklemek gerekmez.',
        ],
      },
      {
        baslik: 'Akşam idmanı ve gece',
        maddeler: [
          'Geç bitiyorsa hafif ve az yağlı ye: whey ve muz ya da yoğurt ve meyve.',
          'Reflün varsa yatmadan önceki 2–3 saatte büyük ve yağlı öğün yeme.',
          'Dinlenme günü proteini aynı tut; karbonhidratı biraz azaltabilirsin.',
        ],
      },
    ],
  },
  {
    id: 'market',
    ad: 'Markette neye bak',
    ozet: 'Et, balık, konserve, ekmek ve sebze alırken',
    kaynaklar: [],
    bolumler: [
      {
        baslik: 'Et ve balık',
        maddeler: [
          'Tavuk ve hindide sade fileto seç; baharatlı pakette süt, soğan ya da acı olabilir.',
          'Kıymada yağ oranını sor. Katalogdaki yağsız kıyma 100 gramda yaklaşık 13 g yağ içerir; yağlısı daha kalorilidir.',
          'Antrikotun yağı kesimden kesime değişir; bonfile ve bifteği aynı kaloriyle hesaplama.',
          'Balıkta temizlenmiş fileto, karideste ayıklanmış ağırlık sayılır. Balık türlerini sırayla değiştir.',
        ],
      },
      {
        baslik: 'Konserve ve bakliyat',
        maddeler: [
          'Ton balığında suda olanı seç ve süzme ağırlığa bak.',
          'Nohut ve fasulyede sade ürünü al, tuzuna ve süzme miktarına bak.',
          '200 g haşlanmış mercimek, 200 g kuru mercimek demek değildir; tarifte hangisi yazıyorsa onu tart.',
          'Salatada tane kalan yeşil mercimek, çorbada kırmızı mercimek kullan.',
        ],
      },
      {
        baslik: 'Ekmek, sebze ve yağ',
        maddeler: [
          'Lavaşın adet ağırlığına bak; yufka ve lavaşın kalorisi aynı değildir.',
          'Dondurulmuş sebzenin sossuz olanını al.',
          'Yağı şişeden dökmek yerine tart; fazladan 10 g yağ yaklaşık 90 kalori ekler.',
          'Alerjin varsa susam, kuruyemiş, yumurta, buğday, soya, balık ve kabuklu deniz ürününü etikette ayrıca ara.',
        ],
      },
    ],
  },
  {
    id: 'guvenli-pisirme',
    ad: 'Güvenli pişirme',
    ozet: 'İç sıcaklık, çözdürme ve saklama',
    kaynaklar: [],
    bolumler: [
      {
        baslik: 'İçi kaç derece olmalı',
        maddeler: [
          'Tavuk ve hindi: 74 °C.',
          'Kıyma ve köfte: 71 °C.',
          'Bütün dana eti: 63 °C, sonra en az 3 dakika dinlendir.',
          'Balık: 63 °C.',
          'Yumurtalı yemekler: 71 °C.',
          'Dünden kalan yemek: yeniden 74 °C.',
        ],
      },
      {
        baslik: 'Mutfakta',
        maddeler: [
          'Etin rengi ya da dakika tek başına yetmez; en kalın yerinden ölç.',
          'Donmuş eti ve balığı buzdolabında çözdür.',
          'Çiğ etin değdiği tahta, bıçak ve tabağı yıkamadan başka yiyeceğe kullanma.',
          'Airfryer’ı içi boşken kâğıtla çalıştırma.',
          'Sepeti ya da tavayı doldurma; gerekirse iki seferde pişir.',
        ],
      },
      {
        baslik: 'Saklama',
        maddeler: [
          'Artanı sığ kapta hızla soğut, buzdolabına kaldır.',
          'Sosu ayrı taşı, yemeden önce ekle.',
          'Açılan konserveyi kutusunda bekletme, temiz kaba al.',
        ],
      },
    ],
  },
];

export const bilgiKonusu = (id: string) => BILGI_KONULARI.find((k) => k.id === id);
export const kaynakBul = (id: string) => KAYNAKLAR.find((k) => k.id === id);
