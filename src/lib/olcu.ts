import olculer from '../veri/olcu.json';
import { miktarYaz, urunler } from './katalog';

/** Bir ürünün ev ölçüsü: silme yemek kaşığı ve su bardağı (200 ml) kaç gram, bir diş ya da dal kaç gram. */
interface Olcu {
  kasik?: number;
  bardak?: number;
  tane?: [ad: string, gram: number];
}
const OLCULER = olculer as unknown as Record<string, Olcu>;

/** Yemek kaşığı 15 ml, tatlı kaşığı 5 ml, çay kaşığı 2,5 ml. */
const TATLI = 3;
const CAY = 6;
/** Çay bardağı su bardağının yarısıdır. */
const SAPMA = 0.12;
const EN_COK_KASIK = 4;
/** Bardakla tutmayan miktarda kaşık buraya kadar sayılır. */
const SON_KASIK = 8.5;
const EN_COK_BARDAK = 5;
const EN_COK_TANE = 30;

const yarimla = (n: number): number => Math.round(n * 2) / 2;
const say = (n: number): string => (n === 0.5 ? 'yarım' : n.toLocaleString('tr'));
const yakin = (n: number): boolean => n >= 0.5 && Math.abs(yarimla(n) - n) <= SAPMA * n;

function kasikla(kasik: number): string | null {
  if (kasik > SON_KASIK) return null;
  if (kasik >= EN_COK_KASIK + 1) return `${Math.round(kasik)} yemek kaşığı`;
  if (kasik >= 0.9) return `${say(yarimla(kasik))} yemek kaşığı`;
  if (kasik * TATLI >= 0.8) return `${say(yarimla(kasik * TATLI))} tatlı kaşığı`;
  const cay = yarimla(kasik * CAY);
  return cay >= 0.5 ? `${say(cay)} çay kaşığı` : 'bir tutam';
}

function bardakla(bardak: number): string | null {
  if (bardak > EN_COK_BARDAK + 0.25) return null;
  if (yakin(bardak)) return `${say(yarimla(bardak))} su bardağı`;
  return yakin(bardak * 2) ? `${say(yarimla(bardak * 2))} çay bardağı` : null;
}

/** Kaşık, bardak, diş gibi karşılığı; anlamlısı yoksa null. */
export function evOlcusu(urun: string, miktar: number): string | null {
  const u = Object.hasOwn(urunler, urun) ? urunler[urun] : undefined;
  if (!u || u.birim === 'adet') return null;
  const o: Olcu = Object.hasOwn(OLCULER, urun) ? (OLCULER[urun] ?? {}) : {};
  if (o.tane) {
    const [ad, gram] = o.tane;
    const n = miktar / gram;
    if (n > EN_COK_TANE) return null;
    return `${n < 0.55 ? 'yarım' : Math.max(1, Math.round(n))} ${ad}`;
  }
  const kasik = o.kasik ? miktar / o.kasik : null;
  if (kasik !== null && kasik <= EN_COK_KASIK) return kasikla(kasik);
  const bardak = o.bardak ? bardakla(miktar / o.bardak) : null;
  if (bardak) return bardak;
  if (kasik !== null) return kasikla(kasik);
  if (!u.tane) return null;
  if (Math.abs(0.25 * u.tane - miktar) <= 0.25 * miktar) return 'çeyrek orta boy';
  const n = yarimla(miktar / u.tane);
  return n >= 0.5 && Math.abs(n * u.tane - miktar) <= 0.25 * miktar ? `${say(n)} orta boy` : null;
}

/** Yapılışta geçen miktar: "2 tatlı kaşığı (9 g)", "300 g", "2". */
export function olcuYaz(urun: string, miktar: number): string {
  const birim = urunler[urun]?.birim ?? 'g';
  if (birim === 'adet')
    return miktar === 0.5 ? 'yarım' : miktar.toLocaleString('tr', { maximumFractionDigits: 1 });
  const ev = evOlcusu(urun, miktar);
  const tarti = miktarYaz(miktar, birim);
  return ev ? `${ev} (${tarti})` : tarti;
}
