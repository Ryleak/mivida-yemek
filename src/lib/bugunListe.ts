import type { Ogun } from './program';
import { duzle } from './katalog';

export interface OgunIsi {
  /** "ogun:Öğle"; hatırlatıcı saatleri de bu adla tutulur. */
  anahtar: string;
  sira: number;
  /** Yalnız yazılmış ya da seçilmişse. */
  saat?: string;
  ogun: Ogun;
}

/** Öğün adı günün bir vaktini söylüyorsa onun yeri; yoksa null. */
export function ogunAdSirasi(ad: string): number | null {
  const d = duzle(ad);
  if (/kahvalti/.test(d)) return 10;
  if (/ogle/.test(d)) return 40;
  if (/ikindi/.test(d)) return 60;
  if (/aksam/.test(d)) return 85;
  if (/gece|yatmadan/.test(d)) return 95;
  return null;
}

/** "14:00" → günün akışındaki yeri; 08:00 = 10, 20:00 = 90. Gece yarısından sonrası güne eklenir. */
export function saatSirasi(saat: string): number {
  const [sa = 0, dk = 0] = saat.split(':').map(Number);
  const dakika = sa * 60 + dk + (sa < 4 ? 1440 : 0);
  return 10 + (dakika - 480) / 9;
}

/** Saati yazılmamış öğün, saati belli komşularının arasına yerleşir. */
function ogunSiralari(ogunler: Ogun[], saatler: (string | undefined)[]): number[] {
  const n = ogunler.length;
  const duz = (i: number) => (n === 1 ? 50 : 10 + (80 * i) / (n - 1));
  const belli = ogunler.map((o, i) => {
    const s = saatler[i];
    return s ? saatSirasi(s) : ogunAdSirasi(o.ad);
  });
  if (!saatler.some(Boolean)) return belli.map((x, i) => x ?? duz(i));
  return belli.map((x, i) => {
    if (x !== null) return x;
    const a = belli.findLastIndex((y, j) => j < i && y !== null);
    const b = belli.findIndex((y, j) => j > i && y !== null);
    const once = belli[a] ?? null;
    const sonra = belli[b] ?? null;
    if (once !== null && sonra !== null) return once + ((sonra - once) * (i - a)) / (b - a);
    if (once !== null) return Math.max(duz(i), once + 15 * (i - a));
    if (sonra !== null) return Math.min(duz(i), sonra - 15 * (b - i));
    return duz(i);
  });
}

/**
 * Bugünün öğünleri, günün akışına göre sıralı. `saatler` kullanıcının seçtikleri
 * ("ogun:Öğün 1"); programda yazılı saatten önce gelir.
 */
export function bugununOgunleri(ogunler: Ogun[], saatler: Record<string, string> = {}): OgunIsi[] {
  const saat = ogunler.map((o) => saatler[`ogun:${o.ad}`] ?? o.saat);
  const sira = ogunSiralari(ogunler, saat);
  return ogunler
    .map((ogun, i): OgunIsi => {
      const s = saat[i];
      return { anahtar: `ogun:${ogun.ad}`, sira: sira[i] ?? 50, ogun, ...(s && { saat: s }) };
    })
    .sort((a, b) => a.sira - b.sira);
}
