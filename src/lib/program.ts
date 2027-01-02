import { z } from 'zod';
import { satirOku } from './ayristir';
import { duzle, type Birim } from './katalog';

// Program, kullanıcının yazdığı metin olarak saklanır; ekranlar her seferinde metinden okur (ADR-0004).
export const programSemasi = z.looseObject({
  /** Haftanın günü (0 pazar) → o günün metni. */
  ogun: z.record(z.string(), z.string()).optional(),
});
export type Program = z.infer<typeof programSemasi>;

export const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
export const GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
/** Ekranda hafta pazartesi başlar. */
export const HAFTA = [1, 2, 3, 4, 5, 6, 0];
export const haftaninGunu = (tarih: string): number => new Date(`${tarih}T00:00:00Z`).getUTCDay();

export interface Kalem {
  ham: string;
  urun: string | null;
  ad: string;
  birim: Birim;
  /** Yazılmamışsa null; stoktan düşülmez. */
  miktar: number | null;
  /** Kılçıklı ya da kemikli tartının yenen payı. */
  yenen?: number | undefined;
  adaylar: string[];
  /** Artan yemekse bir porsiyonunun besini. */
  makro?: Makro | undefined;
}
export interface Makro {
  kcal: number;
  protein: number;
  karb: number;
  yag: number;
}
export interface Ogun {
  ad: string;
  makro: Makro | null;
  /** Her satır bir ya da daha çok seçenektir: "tavuk / hindi". */
  satirlar: Kalem[][];
  /** Parantezde yazılan saat: "Öğün 1 (08:30)". */
  saat?: string;
}

const kucuk = (s: string) => s.toLocaleLowerCase('tr');
const satirlaraBol = (metin: string) =>
  metin
    .split('\n')
    .map((s) => s.replace(/^[\s\-•*]+/, '').trim())
    .filter(Boolean);

// Mutfak ölçülerinin yaklaşık gramı.
const OLCU: Record<string, number> = {
  'yemek kaşığı': 10,
  'tatlı kaşığı': 5,
  'çay kaşığı': 2,
  'su bardağı': 200,
  dilim: 30,
  avuç: 30,
};
const OLCU_DESENI = new RegExp(
  `(\\d+(?:[.,]\\d+)?|yarım|bir)\\s*(${Object.keys(OLCU).join('|')})(?=\\s|$)`,
  'giu',
);

function kalemOku(ham: string): Kalem {
  const temiz = ham
    .replace(/\([^)]*\)/g, ' ')
    .replace(OLCU_DESENI, (_, n: string, o: string) => {
      const sayi =
        kucuk(n) === 'yarım' ? 0.5 : kucuk(n) === 'bir' ? 1 : Number(n.replace(',', '.'));
      return `${sayi * (OLCU[kucuk(o)] ?? 1)} g`;
    })
    .trim();
  const s = satirOku(temiz, '2000-01-01');
  return {
    ham,
    urun: s.urun,
    ad: s.ad || ham,
    birim: s.birim,
    miktar: s.miktarVar && s.miktar > 0 ? s.miktar : null,
    adaylar: s.adaylar,
  };
}

const MIKTAR = /^\s*\d+(?:[.,]\d+)?\s*(?:kg|gr?|gram|ml|lt?|adet|tane)?\s+/iu;
function secenekler(parca: string): Kalem[] {
  const l = parca
    .split(/\s*\/\s*|\s+(?:veya|ya da)\s+/iu)
    .map((s) => s.trim())
    .filter(Boolean);
  // "150 g tavuk / hindi": miktar ikinciye de geçer.
  const miktar = MIKTAR.exec(l[0] ?? '')?.[0] ?? '';
  return l.map((s) => kalemOku(/\d/.test(s) ? s : miktar + s));
}

function makroOku(yazi: string): Makro | null {
  const bul = (d: string) => {
    const m = new RegExp(`(\\d+)\\s*(?:g\\s*)?(?:${d})(?![\\p{L}])`, 'iu').exec(yazi);
    return m ? Number(m[1]) : 0;
  };
  const makro = {
    kcal: bul('kcal|kalori'),
    protein: bul('protein|p'),
    karb: bul('karbonhidrat|karb|k'),
    yag: bul('yağ|y'),
  };
  return Object.values(makro).some((n) => n > 0) ? makro : null;
}

interface Bolum {
  ad: string;
  not: string;
  satirlar: string[];
}
const BASLIK = /^([^:()]{2,60}?)\s*(?:\(([^)]*)\))?\s*:\s*(.*)$/u;
const OGUN_ADI =
  /^((?:ara öğün|öğün|kahvaltı|öğle|akşam|gece|atıştırmalık)(?: (?:yemeği|\d+))?)\s*(?:\(([^)]*)\))?$/iu;

/** "Ad: içerik" satırı yeni bölüm açar; sonraki satırlar ona eklenir. */
function bolumler(metin: string, ilkAd: string, ekBaslik?: RegExp): Bolum[] {
  const l: Bolum[] = [];
  for (const satir of satirlaraBol(metin)) {
    const b = BASLIK.exec(satir);
    const e = b ? null : ekBaslik?.exec(satir);
    if (b || e) {
      const ad = (b ?? e)?.[1] ?? '';
      const not = (b ?? e)?.[2] ?? '';
      const ayni = l.filter((x) => x.ad === ad || x.ad.startsWith(`${ad} `)).length;
      const adVar = l.some((x) => x.ad === ad);
      l.push({ ad: adVar ? `${ad} ${ayni + 1}` : ad, not, satirlar: b?.[3] ? [b[3]] : [] });
      continue;
    }
    if (l.length === 0) l.push({ ad: ilkAd, not: '', satirlar: [] });
    l.at(-1)?.satirlar.push(satir);
  }
  return l;
}

const virgul = (s: string) =>
  s
    .split(/,(?!\d)|(?<!\d),|;/)
    .map((x) => x.trim())
    .filter(Boolean);

/** "18:00, idman günü" → "18:00". */
function saatOku(yazi: string): { saat?: string } {
  const m = /(?<!\d)([01]?\d|2[0-3]):([0-5]\d)(?!\d)/.exec(yazi);
  return m ? { saat: `${(m[1] ?? '').padStart(2, '0')}:${m[2] ?? ''}` } : {};
}

export const ogunOku = (metin: string): Ogun[] =>
  bolumler(metin, 'Öğün 1', OGUN_ADI).map((b) => ({
    ad: b.ad,
    makro: makroOku(b.not),
    satirlar: b.satirlar.flatMap(virgul).map(secenekler),
    ...saatOku(b.not),
  }));

function gunBul(yazi: string): number | null {
  const d = duzle(yazi);
  const i = [GUNLER, GUN_KISA].map((l) => l.map(duzle).indexOf(d)).find((x) => x >= 0);
  return i ?? null;
}
/** "Pazartesi-Cuma, pazar" → gün sayıları; anlaşılmazsa null. */
export function gunlerOku(yazi: string): number[] | null {
  const d = duzle(yazi);
  if (d === '' || d === 'her gun') return [...HAFTA];
  if (d === 'hafta ici') return [1, 2, 3, 4, 5];
  if (d === 'hafta sonu') return [6, 0];
  const l: number[] = [];
  for (const p of yazi.split(/,|\s+ve\s+/)) {
    const [a, b] = p.split(/[-–]/).map(gunBul);
    if (a === null || a === undefined || b === null) return null;
    for (let g = a; ; g = (g + 1) % 7) {
      l.push(g);
      if (b === undefined || g === b) break;
    }
  }
  return [...new Set(l)];
}

/** "# Öğün pazartesi-cumartesi" gibi başlıklarla yazılmış bütün programı okur. */
export function programYapistir(
  metin: string,
  eski: Program,
): { program: Program; ozet: string[]; sorun: string | null } {
  const bolum: { tur: 'ogun' | 'yabanci'; gunler: number[]; l: string[] }[] = [];
  const ozet: string[] = [];
  const hata = (sorun: string) => ({ program: eski, ozet: [], sorun });
  for (const satir of metin.split('\n')) {
    const b = /^\s*#+\s*(\S+)\s*:?\s*(.*)$/.exec(satir);
    if (!b) {
      if (bolum.length === 0 && satir.trim()) return hata('İlk satır başlık olmalı: # Öğün');
      bolum.at(-1)?.l.push(satir);
      continue;
    }
    const ad = duzle(b[1] ?? '');
    const tur = /^(ogun|beslenme)/.test(ad)
      ? 'ogun'
      : /^(spor|antrenman|takviye)/.test(ad)
        ? 'yabanci'
        : null;
    const gunler = gunlerOku((b[2] ?? '').replace(/:\s*$/, ''));
    if (tur === null || (gunler === null && tur !== 'yabanci'))
      return hata(`Anlaşılmayan başlık: ${satir.trim()}`);
    bolum.push({ tur, gunler: gunler ?? [], l: [] });
  }
  const program: Program = { ...eski, ogun: { ...eski.ogun } };
  for (const { tur, gunler, l } of bolum) {
    const m = l.join('\n').trim();
    if (!m) continue;
    if (tur === 'yabanci') {
      ozet.push('Spor ve takviye bölümü atlandı; onun yeri Mivida Spor.');
      continue;
    }
    for (const g of gunler) program.ogun = { ...program.ogun, [g]: m };
    ozet.push(`${gunler.map((g) => GUN_KISA[g]).join(', ')}: ${ogunOku(m).length} öğün`);
  }
  return { program, ozet, sorun: null };
}

/** "pazartesi-cuma, pazar": art arda gelen günler aralık olarak yazılır. */
function gunlerYaz(gunler: number[]): string {
  const ad = (i: number) => kucuk(GUNLER[HAFTA[i] ?? 0] ?? '');
  const sira = HAFTA.flatMap((g, i) => (gunler.includes(g) ? [i] : []));
  const parcalar: string[] = [];
  let bas = -1;
  sira.forEach((i, k) => {
    if (bas < 0) bas = i;
    if (sira[k + 1] !== i + 1) {
      parcalar.push(i > bas ? `${ad(bas)}-${ad(i)}` : ad(i));
      bas = -1;
    }
  });
  return parcalar.join(', ');
}

/** Kayıtlı programı, programYapistir'in okuyacağı metne geri çevirir. */
export function programMetni(program: Program): string {
  const bolumler: string[] = [];
  const gruplar = new Map<string, number[]>();
  for (const g of HAFTA) {
    const m = program.ogun?.[g]?.trim();
    if (m) gruplar.set(m, [...(gruplar.get(m) ?? []), g]);
  }
  for (const [m, gunler] of gruplar) bolumler.push(`# Öğün ${gunlerYaz(gunler)}\n${m}`);
  return bolumler.join('\n\n');
}
