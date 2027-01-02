import { describe, expect, it } from 'vitest';
import { basligiAyir, miktarHatalari } from './adim';
import { urunler } from './katalog';
import { miktarYaz, tarifSemasi, type Tarif } from './tarif';

const tarif = (urun: string) => ({
  ad: 'Deneme',
  ozet: 'Deneme tarifi',
  sure: 10,
  porsiyon: 1,
  ogun: 'ana',
  malzemeler: [{ urun, miktar: 100 }],
  adimlar: ['Pişir.'],
});

describe('tarif', () => {
  it('katalogdaki ürünü kabul eder', () => {
    expect(tarifSemasi.safeParse(tarif('domates')).success).toBe(true);
  });

  it.each(['olmayan-urun', 'toString'])('katalogda olmayan ürünü reddeder: %s', (urun) => {
    expect(tarifSemasi.safeParse(tarif(urun)).success).toBe(false);
  });

  it('miktarı okunur yazar', () => {
    expect(miktarYaz('yumurta', 10)).toBe('10 adet');
    expect(miktarYaz('domates', 700)).toBe('700 g');
    expect(miktarYaz('tavuk-gogsu', 1500)).toBe('1,5 kg');
    expect(miktarYaz('kiyma', 281.25)).toBe('281 g');
    expect(miktarYaz('kimyon', 1.25)).toBe('1,3 g');
    expect(miktarYaz('yumurta', 12.5)).toBe('12,5 adet');
  });
});

// Yapılış "şunu yap" diye geçilmez; ölçütü docs/tarif-yazimi.md.
const tarifler = import.meta.glob<Tarif>('../content/tarifler/*.json', {
  eager: true,
  import: 'default',
});
const YASAK = /güzelce|göz kararı|gerektiği kadar|yeterince|afiyet olsun|biraz yağ|—/i;
const KUMES = /^(tavuk-(?!baharati|bulyon)|hindi-(gogsu|but|kiyma)|butun-tavuk|donuk-tavuk)/;
const KIYMA = /^(kiyma|yagsiz-kiyma|kuzu-kiyma|kofte-hazir|donuk-kofte)$/;
const BALIK =
  /^(mezgit|somon|levrek|cipura|hamsi|hamsi-fileto|uskumru|alabalik|dil-baligi|palamut|lufer|istavrit|sardalya|barbun|kalkan)$/;

function eksikleri(t: Tarif): string[] {
  const { adimlar, puf = [], malzemeler } = t;
  const l = miktarHatalari(t);
  const olmali = (kosul: boolean, neden: string) => {
    if (!kosul) l.push(neden);
  };
  olmali(adimlar.length >= 5 && adimlar.length <= 10, 'adım sayısı 5–10');
  olmali(puf.length >= 2 && puf.length <= 4, 'püf noktası 2–4');
  olmali(
    adimlar.every((a) => basligiAyir(a).baslik !== '' && basligiAyir(a).metin.length >= 60),
    'her adımın başlığı ve anlatımı',
  );
  const sekil = t.alet ?? t.sekil;
  olmali(sekil !== undefined, 'pişirme şekli');
  olmali(adimlar.join('').length >= (sekil === 'ocaksiz' ? 750 : 1100), 'ayrıntı');

  const metin = [...adimlar, ...puf].join(' ');
  const var_ = (d: RegExp) => malzemeler.some((m) => d.test(m.urun));
  olmali(!YASAK.test(metin), 'belirsiz söz');
  olmali(!puf.some((p) => p.includes('{')), 'püf noktasında miktar işareti');
  olmali(!var_(KUMES) || metin.includes('74'), 'tavuk ve hindide 74 °C');
  olmali(!var_(KIYMA) || /71|74/.test(metin), 'kıymada 71 °C');
  olmali(!var_(BALIK) || /63|yaprak yaprak/.test(metin), 'balığın piştiği');
  olmali(![KUMES, KIYMA, BALIK].some(var_) || /dolab|dolap/i.test(metin), 'etin nerede beklediği');
  if (sekil === 'airfryer') olmali(/boş/.test(metin) && /derece/.test(metin), 'ısı ve ön ısıtma');
  if (sekil === 'firin') olmali(/derece/.test(metin) && /raf/i.test(metin), 'derece ve raf');
  if (sekil === 'tava')
    olmali(/\d cm/.test(metin) && /ısıt|kızdır|ısın/i.test(metin), 'tavanın boyu ve ısıtılması');
  return l;
}

// "Doğramadan" seçimindeki tarif söz verdiği gibi olmalı: az malzeme, bıçak işi yok.
const SOS = /sosu?$|-sos$|pesto|mayonez|salca|teriyaki|ketcap|sriracha/;
const YAG = /^(su|zeytinyagi|aycicek-yagi|tereyagi|kabartma-tozu)$/;
const DOGRAMA =
  /(?<!\p{L})(doğra(yıp)?|dilimle(yip)?|rendele(yip)?|kıy(ıp)?|soyup|küp|şerit|yarım ay)(?!\p{L})/iu;
const anaMalzeme = ({ urun }: { urun: string }) =>
  !YAG.test(urun) && (urunler[urun]?.reyon !== 'Sos ve baharat' || SOS.test(urun));

describe('doğramadan yapılan tarif', () => {
  it.each(Object.entries(tarifler).filter(([, t]) => t.kolay))('%s', (_, t) => {
    expect(t.malzemeler.filter(anaMalzeme).length).toBeLessThanOrEqual(3);
    expect(t.malzemeler.filter((m) => /sogan$|^sarimsak$/.test(m.urun))).toEqual([]);
    expect(t.adimlar.filter((a) => DOGRAMA.test(a))).toEqual([]);
  });
});

describe('tarif yapılışı', () => {
  it.each(Object.entries(tarifler))('%s baştan sona anlatılmış', (_, t) => {
    expect(eksikleri(t)).toEqual([]);
  });
});
