import { miktarYaz, urunler } from './katalog';
import { olcuYaz } from './olcu';

/** Adımda geçen miktar: "{zeytinyagi:5}" beş gram, "{zeytinyagi}" listedekinin tamamı. */
const MIKTAR = /\{([a-z0-9-]+)(?::(\d+(?:\.\d+)?))?\}/g;
/** Listede yazmadan kullanılabilen, her mutfakta bulunan malzemeler. */
export const EVDE_OLAN = ['tuz', 'karabiber', 'su'] as const;
const evdeOlan = (urun: string): boolean => (EVDE_OLAN as readonly string[]).includes(urun);

interface Malzeme {
  urun: string | null;
  miktar: number | null;
}
interface Kullanim {
  urun: string;
  /** Yazılmamışsa listedeki miktarın tamamı. */
  miktar: number | null;
}
/** Metnin parçası: düz yazı ya da kalın basılacak miktar. */
export type Parca = string | { olcu: string };

const kullanimlar = (metin: string): Kullanim[] =>
  [...metin.matchAll(MIKTAR)].map((m) => ({
    urun: m[1] ?? '',
    miktar: m[2] === undefined ? null : Number(m[2]),
  }));

/** Adımın başlığı ve metni; başlık yazılmamışsa boştur. */
export function basligiAyir(adim: string): { baslik: string; metin: string } {
  const m = /^([^:.{}]{2,40}): (.+)$/s.exec(adim);
  return m ? { baslik: m[1] ?? '', metin: m[2] ?? '' } : { baslik: '', metin: adim };
}

export interface Gosterim {
  /** Tarifin kendi malzemeleri. */
  tarif: readonly Malzeme[];
  /** Ekranda yazan malzemeler: kişi sayısına göre değişmiş olabilir. */
  ekran: readonly Malzeme[];
  /** Ekrandaki kişi sayısı bölü tarifin porsiyonu. */
  kat: number;
}

const buyukBasla = (s: string): string => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);

const miktari = (l: readonly Malzeme[], urun: string): number | undefined =>
  l.find((m) => m.urun === urun)?.miktar ?? undefined;

/** Miktarları ekrandaki kişi sayısına göre yazar; tanınmayan işaret olduğu gibi kalır. */
export function adimYaz(metin: string, { tarif, ekran, kat }: Gosterim): Parca[] {
  const l: Parca[] = [];
  let son = 0;
  for (const m of metin.matchAll(MIKTAR)) {
    const urun = m[1] ?? '';
    const tamami = miktari(tarif, urun);
    const miktar = m[2] === undefined ? tamami : Number(m[2]);
    if (!Object.hasOwn(urunler, urun) || miktar === undefined) continue;
    const ekrandaki = miktari(ekran, urun);
    const oran = tamami && ekrandaki ? ekrandaki / tamami : kat;
    const olcu = olcuYaz(urun, miktar * oran);
    const cumleBasi = /(^|[.!?]\s+)$/.test(metin.slice(0, m.index));
    l.push(metin.slice(son, m.index), { olcu: cumleBasi ? buyukBasla(olcu) : olcu });
    son = m.index + m[0].length;
  }
  l.push(metin.slice(son));
  return l.filter((p) => p !== '');
}

export const duzMetin = (p: Parca[]): string =>
  p.map((x) => (typeof x === 'string' ? x : x.olcu)).join('');

/** Listede yazmayan tuz, karabiber ve su: "1 çay kaşığı (3 g) tuz". */
export function evdenKullanilan(
  { adimlar, malzemeler }: { adimlar: readonly string[]; malzemeler: readonly Malzeme[] },
  kat = 1,
): string[] {
  const toplam = new Map<string, number>();
  for (const { urun, miktar } of adimlar.flatMap(kullanimlar))
    if (evdeOlan(urun) && miktar && miktari(malzemeler, urun) === undefined)
      toplam.set(urun, (toplam.get(urun) ?? 0) + miktar);
  return EVDE_OLAN.flatMap((urun) => {
    const n = toplam.get(urun);
    const u = urunler[urun];
    if (!n || !u) return [];
    const yazi = urun === 'su' ? miktarYaz(n * kat, u.birim) : olcuYaz(urun, n * kat);
    return [`${yazi} ${u.ad.toLocaleLowerCase('tr')}`];
  });
}

/** Adımlardaki miktarlar listeyle tutmuyorsa nedenleri; her malzeme bir yerde, tam miktarıyla geçer. */
export function miktarHatalari({
  adimlar,
  malzemeler,
}: {
  adimlar: readonly string[];
  malzemeler: readonly Malzeme[];
}): string[] {
  const hata: string[] = [];
  const l = adimlar.flatMap(kullanimlar);
  for (const metin of adimlar)
    if (/[{}]/.test(metin.replace(MIKTAR, ''))) hata.push(`Bozuk işaret: ${metin.slice(0, 60)}`);
  for (const { urun, miktar } of l) {
    if (!Object.hasOwn(urunler, urun)) hata.push(`Katalogda yok: ${urun}`);
    else if (miktari(malzemeler, urun) !== undefined) continue;
    else if (!evdeOlan(urun)) hata.push(`Listede yok: ${urun}`);
    else if (miktar === null) hata.push(`Miktarı yazılmamış: ${urun}`);
  }
  for (const { urun, miktar } of malzemeler) {
    if (!urun || miktar === null) continue;
    const kullanilan = l.filter((k) => k.urun === urun);
    const tam = kullanilan.filter((k) => k.miktar === null).length;
    const toplam = kullanilan.reduce((n, k) => n + (k.miktar ?? miktar), 0);
    if (kullanilan.length === 0) hata.push(`Adımlarda geçmiyor: ${urun}`);
    else if (tam > 1 || (tam === 1 && kullanilan.length > 1) || Math.abs(toplam - miktar) > 0.05)
      hata.push(`Miktar tutmuyor: ${urun} listede ${miktar}, adımlarda ${toplam}`);
  }
  return hata;
}
