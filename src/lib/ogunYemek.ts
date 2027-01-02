import { serp, TEMEL } from './bunuYap';
import type { Durum } from './depo';
import { listeDisi, makroHesapla, tarifMakro, type OzelBesin } from './diyet';
import { eksikler, gunKaydi, gunYaz, secimAnahtari, seciliKalemler } from './gunluk';
import type { UygulamaTarifi } from './oneri';
import { tarifAra } from './tarifBul';
import type { Kalem, Makro, Ogun } from './program';
import { stokFarki, stoktanDus, type Ihtiyac, type Parti } from './stok';
import type { Alet, OgunTuru, Sekil } from './tarif';
import { urunler } from './katalog';
import { proteinKaynagi, type Protein } from './protein';

export interface OgunYemegi {
  tarif: UygulamaTarifi;
  /** Tarifte olup öğünde olmayan, baharat dışı malzemeler. */
  yok: Ihtiyac[];
  /** Satır → tarifin kullandığı seçenek; tarif o satırı kullanmıyorsa yok. */
  secim: Record<number, number>;
}

/** Öğünde en çok protein veren satır; tarif bunu kullanmalı. */
function anaSatir(o: Ogun): number {
  let enIyi = 0;
  let enCok = -1;
  o.satirlar.forEach((s, i) => {
    const p = Math.max(
      ...s.map((k) =>
        k.urun ? makroHesapla([{ urun: k.urun, miktar: k.miktar ?? 100 }]).protein : 0,
      ),
    );
    if (p > enCok) [enIyi, enCok] = [i, p];
  });
  return enIyi;
}

/**
 * Öğünün malzemeleriyle (seçenekler dahil) yapılan tarifler. Programda olmayan
 * en çok bir malzemeye izin verilir; tam uyanlar önce gelir.
 */
export function ogunYemekleri(o: Ogun, tarifler: UygulamaTarifi[], adet = 5): OgunYemegi[] {
  const izinli = o.satirlar.flatMap((s) => s.flatMap((k) => (k.urun ? [k.urun] : [])));
  if (izinli.length === 0) return [];
  const ana = anaSatir(o);
  return tarifler
    .flatMap((tarif) => {
      const var_ = new Set(tarif.malzemeler.map((m) => m.urun));
      const secim: Record<number, number> = {};
      o.satirlar.forEach((s, i) => {
        const j = s.findIndex((k) => k.urun !== null && var_.has(k.urun));
        if (j >= 0) secim[i] = j;
      });
      const yok = listeDisi(tarif, izinli);
      return secim[ana] === undefined || yok.length > 1 ? [] : [{ tarif, yok, secim }];
    })
    .sort(
      (a, b) =>
        a.yok.length - b.yok.length ||
        Object.keys(b.secim).length - Object.keys(a.secim).length ||
        a.tarif.sure - b.tarif.sure,
    )
    .slice(0, adet);
}

export interface Pisirilecek extends OgunYemegi {
  /** Öğünün malzemeleriyle yapılıyor; değilse öğünün yerine geçer. */
  uyuyor: boolean;
  /** Öğünün ana proteinini kullanıyor; programda olmayan en çok bir malzemesi var. */
  eslesti: boolean;
  /** Bir kişilik. Öğünde olan malzemede programdaki miktar yazar. */
  malzemeler: Kalem[];
  makro: (ozel?: OzelBesin) => Makro;
}

const yuvarla = (n: number) => (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10);
const birKisilik = (t: UygulamaTarifi): Kalem[] =>
  t.malzemeler.map((m) => ({
    ...m,
    miktar: yuvarla(m.miktar / t.porsiyon),
    ham: '',
    adaylar: [],
  }));
const makroTopla = (l: Kalem[], ozel?: OzelBesin) =>
  makroHesapla(
    l.flatMap((k) =>
      k.miktar === null ? [] : [{ urun: k.urun, miktar: k.miktar, yenen: k.yenen }],
    ),
    ozel,
  );

function hazirla(o: Ogun, y: OgunYemegi, uyuyor: boolean, eslesti: boolean): Pisirilecek {
  const kisilik = birKisilik(y.tarif);
  if (!uyuyor)
    return {
      ...y,
      uyuyor,
      eslesti,
      malzemeler: kisilik,
      makro: (ozel) => makroTopla(kisilik, ozel),
    };
  const programdaki = o.satirlar.flatMap((s, i) => s[y.secim[i] ?? 0] ?? []);
  return {
    ...y,
    uyuyor,
    eslesti,
    malzemeler: kisilik.map(
      (m) => programdaki.find((k) => k.urun !== null && k.urun === m.urun) ?? m,
    ),
    makro: (ozel) => o.makro ?? makroTopla(programdaki, ozel),
  };
}

/** Yemeğin pişirildiği yer, tencerede undefined; kendi tarifinde yapılışından anlaşılır. */
export function pisirmeSekli(t: UygulamaTarifi): Alet | undefined {
  if (t.alet) return t.alet;
  if (t.sekil) return t.sekil === 'tencere' ? undefined : t.sekil;
  const metin = [t.ad, ...t.adimlar].join(' ').toLocaleLowerCase('tr');
  if (metin.includes('airfryer')) return 'airfryer';
  if (metin.includes('fırın')) return 'firin';
  if (/tencere|haşla/.test(metin)) return undefined;
  if (/(^|\s)tava/.test(metin)) return 'tava';
  return /piş|kavur|kızar|ocak|kayna|sote|ızgara|tost|közle|demle|ısıt|mikrodalga|erit/.test(metin)
    ? undefined
    : 'ocaksiz';
}

// Programda olmayan tek malzemeye ancak öğünün dengesini bozmuyorsa göz yumulur.
const MEYVE_VE_NISASTA = new Set([
  'patates',
  'tatli-patates',
  'avokado',
  'elma',
  'muz',
  'portakal',
  'mandalina',
  'armut',
  'cilek',
]);
const DONUK_SEBZE = new Set(['karisik-sebze', 'bezelye', 'donuk-ispanak', 'edamame']);
const AGIR_SOS = new Set(['mayonez', 'ketcap']);
/** Sebze ya da hafif sos; yağ, et, peynir, nişasta değil. */
export function hafifEk(urun: string | null): boolean {
  if (urun === null) return false;
  const reyon = urunler[urun]?.reyon;
  if (reyon === 'Manav') return !MEYVE_VE_NISASTA.has(urun);
  if (reyon === 'Sos ve baharat') return !AGIR_SOS.has(urun);
  return DONUK_SEBZE.has(urun);
}

export type Suzgec = Sekil;
export const sekleUyar = (t: UygulamaTarifi, s: Suzgec | null | undefined): boolean =>
  !s || (pisirmeSekli(t) ?? 'tencere') === s;

/** Pişirme şeklinin yanında seçilenler. */
export interface Secenek {
  kaynak?: Protein | null;
  /** En uzun pişirme süresi, dakika. */
  sure?: number | null;
  sekil?: Suzgec | null;
  /** Programdaki malzemeye bakılmaz; öğüne yakışan proteinli yemekler gelir. */
  serbest?: boolean;
}
export const secenegeUyar = (t: UygulamaTarifi, { kaynak, sure, sekil }: Secenek): boolean =>
  (!kaynak || proteinKaynagi(t) === kaynak) && (!sure || t.sure <= sure) && sekleUyar(t, sekil);

const ET =
  /tavuk|hindi(?!stan)|kiyma|kusbasi|biftek|bonfile|pirzola|dana|kuzu|kofte|mezgit|somon|levrek|cipura|hamsi|karides|balig/;
const SUTLU = /^yumurta$|^lor$|peynir|kasar|yulaf/;

/** Öğünde yenebilecek tarif türleri. */
export function ogunTurleri(o: Ogun): OgunTuru[] {
  const ad = o.ad.toLocaleLowerCase('tr');
  if (/kahvalt|sabah/.test(ad)) return ['kahvalti'];
  if (/ara|atıştır|gece/.test(ad)) return ['atistirmalik', 'kahvalti'];
  const l = o.satirlar.flat().flatMap((k) => k.urun ?? []);
  if (!l.some((u) => ET.test(u)) && l.some((u) => SUTLU.test(u))) return ['kahvalti'];
  return ['ana', 'salata'];
}
const EN_AZ: Record<OgunTuru, number> = {
  kahvalti: 10,
  ana: 18,
  salata: 18,
  corba: 18,
  atistirmalik: 8,
};

/** Seçilmemiş tek yemek; öğünün malzemeleriyle yapılıyorsa programdaki miktarlarla. */
export function yemekHazirla(o: Ogun, tarif: UygulamaTarifi): Pisirilecek {
  const [y] = ogunYemekleri(o, [tarif], 1);
  // Programda olmayan malzemesi varsa kalorisi ve stoku tarifin kendisinden hesaplanır.
  return hazirla(o, y ?? { tarif, yok: [], secim: {} }, y?.yok.length === 0, y !== undefined);
}

const AZAMI = 60;
const CESIT_ARAMA = 8;

/** Sırayı az bozarak, art arda aynı etle ve aynı yerde pişen yemek gelmesini önler. */
function cesitli(l: Pisirilecek[]): Pisirilecek[] {
  const kalan = [...l];
  const cikan: Pisirilecek[] = [];
  const et = (x?: Pisirilecek) => x?.tarif.malzemeler[0]?.urun;
  const yer = (x?: Pisirilecek) => x && pisirmeSekli(x.tarif);
  while (kalan.length > 0) {
    const son = cikan.at(-1);
    const aday = kalan.slice(0, CESIT_ARAMA);
    let i = aday.findIndex((x) => et(x) !== et(son) && yer(x) !== yer(son));
    if (i < 0) i = aday.findIndex((x) => yer(x) !== yer(son));
    cikan.push(...kalan.splice(Math.max(i, 0), 1));
  }
  return cikan;
}

/**
 * Öğün için önerilecek yemekler: yalnız öğünün ana proteinini kullananlar (programda olmayan
 * en çok bir malzemeyle); evde olan, kolay ve proteinli önde. Öğünde katalogdan ürün yoksa
 * ya da protein kaynağı seçildiyse öğüne yakışan proteinli yemekler. Aramada bütün tariflere bakılır. `secili` her zaman listededir.
 */
export function pisirilecekler(
  o: Ogun,
  tarifler: UygulamaTarifi[],
  stok: Parti[],
  bugun: string,
  arama = '',
  secili?: string,
  suzgec: Suzgec | null = null,
  secenek: Secenek = {},
): Pisirilecek[] {
  const araniyor = arama.trim() !== '';
  const turler = ogunTurleri(o);
  const programli = o.satirlar.some((s) => s.some((k) => k.urun !== null));
  const uyan = tarifler.filter(
    (t) => t.id === secili || (sekleUyar(t, suzgec) && secenegeUyar(t, secenek)),
  );
  const bulunan = tarifAra(uyan, arama);
  const l = [...bulunan.keys()]
    .map((t) => yemekHazirla(o, t))
    .filter(
      ({ tarif: t, eslesti, yok }) =>
        araniyor ||
        t.id === secili ||
        (programli && !secenek.kaynak && !secenek.serbest
          ? eslesti && yok.every((m) => hafifEk(m.urun))
          : turler.includes(t.ogun) && tarifMakro(t).protein >= EN_AZ[t.ogun]),
    )
    .map((x) => {
      const t = x.tarif;
      const sekil = pisirmeSekli(t);
      const puan =
        // Aramada adı tutan yemek önce gelir.
        (bulunan.get(t) ?? 0) * -10 +
        (x.uyuyor ? -3 : x.yok.length > 0 ? -1.5 : 0) +
        eksikler(stok, x.malzemeler, bugun).reduce(
          (n, k) => n + (k.urun && TEMEL.has(k.urun) ? 0.1 : 1.2),
          0,
        ) +
        t.sure / 20 -
        Math.min(tarifMakro(t).protein, 50) / 25 -
        (sekil === 'airfryer' || sekil === 'firin' ? 0.8 : sekil ? 0.4 : 0) +
        (t.bulasik ?? 2) * 0.2 +
        serp(t.id + bugun) * 0.4;
      return { x, puan };
    })
    .sort((a, b) => a.puan - b.puan)
    .map(({ x }) => x);
  if (araniyor) return l;
  // Programla birebir uyanlar, bir sebzesi fazla olanlardan önce gelir.
  const ilk = [...cesitli(l.filter((x) => x.uyuyor)), ...cesitli(l.filter((x) => !x.uyuyor))].slice(
    0,
    AZAMI,
  );
  const s = l.find((x) => x.tarif.id === secili);
  return s && !ilk.includes(s) ? [s, ...ilk] : ilk;
}

/** Öğünde yapılacak yemeği yazar; öğüne uymayan yemek öğünün malzemesinin yerine geçer. */
export function yemegiSec(d: Durum, tarih: string, o: Ogun, p: Pisirilecek): Durum {
  const temiz = yemegiBirak(d, tarih, o.ad);
  const k = gunKaydi(temiz, tarih);
  const secim = { ...k.secim };
  if (p.uyuyor) for (const [i, j] of Object.entries(p.secim)) secim[secimAnahtari(o.ad, +i)] = j;
  return gunYaz(temiz, tarih, {
    secim,
    yemek: { ...k.yemek, [o.ad]: p.tarif.id },
    ...(!p.uyuyor && {
      yerine: {
        ...k.yerine,
        [o.ad]: p.malzemeler.map(({ urun, ad, birim, miktar, yenen }) => ({
          urun,
          ad,
          birim,
          miktar: miktar ?? 0,
          ...(yenen !== undefined && { yenen }),
        })),
      },
    }),
  });
}

/** Öğün programdaki haline döner. */
export function yemegiBirak(d: Durum, tarih: string, ogun: string): Durum {
  const k = gunKaydi(d, tarih);
  const at = <T>(r: Record<string, T> | undefined) =>
    Object.fromEntries(Object.entries(r ?? {}).filter(([x]) => x !== ogun));
  return gunYaz(d, tarih, { yemek: at(k.yemek), yerine: at(k.yerine) });
}

/** Öğünün bugünkü besin toplamı. */
export function ogunBesini(o: Ogun, d: Durum, tarih: string | null): Makro {
  const kayit = tarih === null ? {} : gunKaydi(d, tarih);
  const programdaki = kayit.yerine?.[o.ad] === undefined ? o.makro : undefined;
  if (programdaki) return programdaki;
  const l = seciliKalemler(o, kayit);
  const t = {
    ...makroTopla(
      l.filter((k) => !k.makro),
      d.besin,
    ),
  };
  for (const { makro, miktar } of l)
    if (makro)
      for (const k of ['kcal', 'protein', 'karb', 'yag'] as const) t[k] += makro[k] * (miktar ?? 1);
  return t;
}

/** Öğünü yenmiş sayar, malzemesini stoktan düşer; mutfakta yetmeyeni de döner. */
export function ogunuYe(
  d: Durum,
  tarih: string,
  o: Ogun,
): { durum: Durum; eksik: ReturnType<typeof stoktanDus>['eksik'] } {
  const kayit = gunKaydi(d, tarih);
  const once = d.stok ?? [];
  const yenen = seciliKalemler(o, kayit).flatMap((k) =>
    k.miktar === null ? [] : [{ ...k, miktar: k.miktar }],
  );
  const { stok, eksik } = stoktanDus(once, yenen, tarih);
  const durum = gunYaz({ ...d, stok }, tarih, {
    yenen: [...(kayit.yenen ?? []), o.ad],
    yenenMakro: { ...kayit.yenenMakro, [o.ad]: { ...ogunBesini(o, d, tarih) } },
    dusulen: { ...kayit.dusulen, [o.ad]: stokFarki(once, stok) },
  });
  return { durum, eksik };
}
