import veri from '../veri/tabaklar.json';
import { urunler } from './katalog';
import type { UygulamaTarifi } from './oneri';
import type { Alet } from './tarif';

interface Malzeme {
  urun: string;
  miktar: number;
}
export interface AnaMalzeme {
  id: string;
  ad: string;
  /** Yemek adının başı: "Tavuklu". */
  on: string;
  grup: string;
  malzemeler: Malzeme[];
  secim: string;
  hazirlik: string;
  yontemler: { alet: Alet; sure: number; metin: string }[];
  pisti: string;
}
export interface TabakTuru {
  id: string;
  ad: string;
  tur: string;
  sure: number;
  /** Ana malzemenin yanında gereken kap; "isi" ana malzemeyle aynı alette pişer. */
  kap?: 'tava' | 'tencere' | 'isi';
  malzemeler: Malzeme[];
  hazirlik: string[];
  bitir: string[];
}
export interface Sos {
  id: string;
  ad: string;
  malzemeler: Malzeme[];
  adim: string;
}

export const {
  ana: ANALAR,
  tabak: TABAKLAR,
  sos: SOSLAR,
} = veri as unknown as {
  ana: AnaMalzeme[];
  tabak: TabakTuru[];
  sos: Sos[];
};

export interface TabakSecimi {
  ana: string;
  tabak: string;
  /** Boşsa sossuz. */
  sos: string;
  alet: Alet;
}

const ONEK = 'tabak-';
export const tabakMi = (id: string): boolean => id.startsWith(ONEK);
export const tabakKimligi = (s: TabakSecimi): string =>
  ONEK + [s.ana, s.tabak, s.sos, s.alet].join('.');

/** Aynı ürün iki parçada da varsa miktarlar toplanır; ana malzeme başta kalır. */
function topla(...listeler: Malzeme[][]): UygulamaTarifi['malzemeler'] {
  const t = new Map<string, number>();
  for (const { urun, miktar } of listeler.flat()) t.set(urun, (t.get(urun) ?? 0) + miktar);
  return [...t].map(([urun, miktar]) => ({
    urun,
    miktar,
    ad: urunler[urun]?.ad ?? urun,
    birim: urunler[urun]?.birim ?? 'g',
  }));
}
const yag = (l: Malzeme[]) => l.find((m) => m.urun === 'zeytinyagi')?.miktar ?? 0;

/** Seçilen ana malzeme, tabak ve sostan tek porsiyonluk tarif. */
export function tabakKur(s: TabakSecimi): UygulamaTarifi | null {
  const ana = ANALAR.find((x) => x.id === s.ana);
  const tabak = TABAKLAR.find((x) => x.id === s.tabak);
  const sos = SOSLAR.find((x) => x.id === s.sos);
  const yontem = ana?.yontemler.find((y) => y.alet === s.alet);
  if (!ana || !tabak || !yontem || (s.sos !== '' && !sos)) return null;
  const yaglar = [
    ['ana malzemeye', yag(ana.malzemeler)],
    ['tabağa', yag(tabak.malzemeler)],
    ['sosa', yag(sos?.malzemeler ?? [])],
  ].filter(([, n]) => n);
  // Tencere isteyen tabak tek aletle bitmez; "Ne yesem?" süzgecine de girmez.
  const tek = tabak.kap === undefined || tabak.kap === 'isi' || tabak.kap === s.alet;
  const alet = tek ? s.alet : tabak.kap === 'tava' && s.alet === 'ocaksiz' ? 'tava' : undefined;
  return {
    id: tabakKimligi(s),
    ad: `${ana.on} ${tabak.ad.toLocaleLowerCase('tr')}`,
    ozet: `${sos ? `${sos.ad} sosla. ` : ''}${ana.secim}`,
    sure: tabak.sure + yontem.sure,
    porsiyon: 1,
    ogun: tabak.tur === 'Çorba' ? 'corba' : 'ana',
    kendi: false,
    alet,
    malzemeler: topla(ana.malzemeler, tabak.malzemeler, sos?.malzemeler ?? []),
    adimlar: [
      ...(yaglar.length > 1
        ? [`Zeytinyağını ayır: ${yaglar.map(([ad, n]) => `${ad} ${n} g`).join(', ')}.`]
        : []),
      ...tabak.hazirlik,
      ana.hazirlik,
      yontem.metin,
      ana.pisti,
      ...(sos ? [`Sos: ${sos.adim}`] : []),
      ...tabak.bitir,
    ],
  };
}

/** "tabak-tavuk-gogsu.kabak-sandal.dereotlu.tava" → tarif; tanınmazsa null. */
export function tabakCoz(id: string): UygulamaTarifi | null {
  if (!tabakMi(id)) return null;
  const [ana = '', tabak = '', sos = '', alet = ''] = id.slice(ONEK.length).split('.');
  return tabakKur({ ana, tabak, sos, alet: alet as Alet });
}

/** Favoriye alınan tabaklar öğün planında da seçilebilsin diye tarif sayılır. */
export const favoriTabaklar = (favoriler: readonly string[] = []): UygulamaTarifi[] =>
  favoriler.flatMap((id) => tabakCoz(id) ?? []);
