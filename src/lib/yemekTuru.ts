import { urunler } from './katalog';
import type { UygulamaTarifi } from './oneri';

/** Yemeğin biçimi; Tarifler'de seçilir. */
export const YEMEK_TURLERI = {
  durum: 'Dürüm ve lavaş',
  sandvic: 'Sandviç ve tost',
  kase: 'Kâse',
  salata: 'Salata',
  corba: 'Çorba',
  makarna: 'Makarna',
  tahil: 'Pilav ve tahıl',
  sebze: 'Sebzesi bol',
  sicak: 'Sıcak tabak',
  kahvalti: 'Kahvaltı',
  atistirmalik: 'Tatlı ve atıştırmalık',
} as const;
export type YemekTuru = keyof typeof YEMEK_TURLERI;

// İlk uyan alınır: "kıtır lavaşlı kâse" kâsedir, "makarna salatası" makarnadır.
const ADLAR: [YemekTuru, RegExp][] = [
  ['corba', /çorba/],
  ['kase', /kâse|kase/],
  ['makarna', /makarna|erişte|noodle/],
  ['durum', /dürüm|lavaş|gözleme|taco|fajita/],
  ['sandvic', /sandviç|tost|burger|ekmek kebabı|açık ekmek/],
  ['salata', /salata/],
  ['tahil', /pilav|kısır|tabule|yulaf$|karabuğday|kinoa|pirinç/],
];
const SEBZE_G = 200;

const sebzeGrami = (t: UygulamaTarifi): number =>
  t.malzemeler.reduce(
    (n, { urun, miktar }) =>
      urun && urun !== 'patates' && urunler[urun]?.reyon === 'Manav' && urunler[urun].birim === 'g'
        ? n + miktar
        : n,
    0,
  ) / t.porsiyon;

export function yemekTuru(t: UygulamaTarifi): YemekTuru {
  if (t.ogun === 'atistirmalik') return 'atistirmalik';
  const ad = t.ad.toLocaleLowerCase('tr');
  const tur = ADLAR.find(([, d]) => d.test(ad))?.[0];
  // Kahvaltının yulafı pilavla, omleti sıcak tabakla karışmaz.
  if (t.ogun === 'kahvalti') return tur === 'durum' || tur === 'sandvic' ? tur : 'kahvalti';
  if (tur) return tur;
  if (t.ogun === 'corba' || t.ogun === 'salata') return t.ogun;
  return sebzeGrami(t) >= SEBZE_G ? 'sebze' : 'sicak';
}

/** Kahvaltılık tost hem sandviçte hem kahvaltıda bulunur. */
export const turdeMi = (t: UygulamaTarifi, tur: YemekTuru): boolean =>
  yemekTuru(t) === tur || (tur === 'kahvalti' && t.ogun === 'kahvalti');
