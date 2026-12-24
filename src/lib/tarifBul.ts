import { duzle } from './katalog';
import type { UygulamaTarifi } from './oneri';
import { PROTEINLER, proteinKaynagi } from './protein';
import { OGUN_TURLERI, SEKILLER } from './tarif';
import { YEMEK_TURLERI, yemekTuru } from './yemekTuru';

interface Kelimeler {
  ad: string[];
  malzeme: string[];
  /** Yemeğin çeşidi, proteini, piştiği yer: "çorba", "balık", "fırın". */
  cesit: string[];
}
const bulunan = new WeakMap<UygulamaTarifi, Kelimeler>();
const bol = (metin: string) => duzle(metin).split(' ').filter(Boolean);

function kelimeleri(t: UygulamaTarifi): Kelimeler {
  const eski = bulunan.get(t);
  if (eski) return eski;
  const kaynak = proteinKaynagi(t);
  const sekil = t.alet ?? t.sekil;
  const yeni = {
    ad: bol(t.ad),
    malzeme: bol(t.malzemeler.map((m) => m.ad).join(' ')),
    cesit: bol(
      [
        OGUN_TURLERI[t.ogun],
        YEMEK_TURLERI[yemekTuru(t)],
        kaynak && PROTEINLER[kaynak],
        sekil && SEKILLER[sekil],
        t.kolay && 'kolay basit doğramadan',
      ]
        .filter(Boolean)
        .join(' '),
    ),
  };
  bulunan.set(t, yeni);
  return yeni;
}

/** Yazılanı içeren kelime var mı; "et" gibi kısa yazı yalnız kelime başında aranır. */
const icerir = (l: string[], k: string) =>
  l.some((w) => w.startsWith(k) || (k.length > 2 && w.includes(k)));

function puan(t: UygulamaTarifi, k: string): number {
  const { ad, malzeme, cesit } = kelimeleri(t);
  if (ad.some((w) => w.startsWith(k))) return 4;
  if (icerir(ad, k)) return 3;
  if (icerir(malzeme, k)) return 2;
  return cesit.some((w) => w.startsWith(k)) ? 1 : 0;
}

/** İki kelime arasındaki harf farkı; yan yana iki harfin yer değiştirmesi bir sayılır. */
function harfFarki(a: string, b: string): number {
  let onceki: number[] = [];
  let satir = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const yeni = [i];
    for (let j = 1; j <= b.length; j++) {
      let n = Math.min(
        (satir[j] ?? 0) + 1,
        (yeni[j - 1] ?? 0) + 1,
        (satir[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        n = Math.min(n, (onceki[j - 2] ?? 0) + 1);
      yeni.push(n);
    }
    onceki = satir;
    satir = yeni;
  }
  return satir[b.length] ?? 0;
}

/** "tavuklu" → tavuk, "mercmek" → mercimek. */
function benzer(k: string, w: string): boolean {
  if (w.length >= 4 && k.startsWith(w)) return true;
  if (k.length < 4 || w.length < 4) return false;
  const izin = k.length >= 7 ? 2 : 1;
  return [-1, 0, 1].some((n) => harfFarki(k, w.slice(0, k.length + n)) <= izin);
}

const topla = (kelimeler: string[], olc: (k: string) => number): number => {
  let toplam = 0;
  for (const k of kelimeler) {
    const n = olc(k);
    if (n === 0) return 0;
    toplam += n;
  }
  return toplam;
};

/**
 * Yazılan her kelimeye uyan tarifler ve puanı: adında geçen, yalnız malzemesinde geçenden önce
 * gelir. Hiçbiri uymazsa yazım hatası ve ek sayılıp en yakın kelimelere bakılır.
 */
export function tarifAra(tarifler: UygulamaTarifi[], arama: string): Map<UygulamaTarifi, number> {
  const kelimeler = bol(arama);
  const bul = (olc: (t: UygulamaTarifi, k: string) => number) =>
    new Map(
      tarifler.flatMap((t) => {
        const n = topla(kelimeler, (k) => olc(t, k));
        return n > 0 ? [[t, n] as const] : [];
      }),
    );
  if (kelimeler.length === 0) return new Map(tarifler.map((t) => [t, 0]));
  const tam = bul(puan);
  if (tam.size > 0) return tam;
  return bul((t, k) => {
    const tamPuan = puan(t, k);
    if (tamPuan > 0) return tamPuan;
    const { ad, malzeme } = kelimeleri(t);
    return ad.some((w) => benzer(k, w)) ? 2 : malzeme.some((w) => benzer(k, w)) ? 1 : 0;
  });
}
