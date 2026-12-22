import { z } from 'zod';
import type { Durum } from './depo';
import { gunEkle } from './tarih';

export const OLCULER = {
  kilo: ['Kilo', 'kg'],
  bel: ['Bel', 'cm'],
} as const;
export type Olcu = keyof typeof OLCULER;

/** Tarih → ölçü → değer. */
export const olcumlerSemasi = z.record(z.string(), z.record(z.string(), z.number().positive()));
export type Olcum = Partial<Record<Olcu, number>>;

export interface Nokta {
  tarih: string;
  deger: number;
}

const sirala = (l: Nokta[]) => l.sort((a, b) => a.tarih.localeCompare(b.tarih));

export const olcuSerisi = (d: Durum, olcu: Olcu): Nokta[] =>
  sirala(
    Object.entries(d.olcumler ?? {}).flatMap(([tarih, o]) => {
      const deger = o[olcu];
      return deger === undefined ? [] : [{ tarih, deger }];
    }),
  );

/** Haftanın pazartesisi; `kaydir` -1 ise geçen hafta. */
export function haftaBasi(bugun: string, kaydir = 0): string {
  const g = new Date(`${bugun}T00:00:00Z`).getUTCDay();
  return gunEkle(bugun, -((g + 6) % 7) + kaydir * 7);
}

export function haftaOzeti(d: Durum, bas: string) {
  const gunler = Array.from({ length: 7 }, (_, i) => {
    const tarih = gunEkle(bas, i);
    const g = d.gunluk?.[tarih];
    return {
      tarih,
      ogun: g?.yenen?.length ?? 0,
      su: g?.su ?? 0,
    };
  });
  const suGunleri = gunler.filter((g) => g.su > 0);
  return {
    gunler,
    ogun: gunler.reduce((t, g) => t + g.ogun, 0),
    /** Su yazılan günlerin ortalaması, ml; hiç yoksa 0. */
    su:
      suGunleri.length === 0
        ? 0
        : Math.round(suGunleri.reduce((t, g) => t + g.su, 0) / suGunleri.length),
  };
}

/** Aynı günün ölçüleri birleşir; en yeni kilo diyet hedefine de işlenir. */
export function olcumYaz(d: Durum, tarih: string, o: Olcum): Durum {
  const olcumler = { ...d.olcumler, [tarih]: { ...d.olcumler?.[tarih], ...o } };
  const yeni: Durum = { ...d, olcumler };
  const { profil } = d.diyet ?? {};
  const sonKilo = olcuSerisi(yeni, 'kilo').at(-1);
  if (!profil || !o.kilo || sonKilo?.tarih !== tarih || o.kilo < 30 || o.kilo > 300) return yeni;
  return { ...yeni, diyet: { ...d.diyet, profil: { ...profil, kilo: o.kilo } } };
}

export function olcumSil(d: Durum, tarih: string): Durum {
  const olcumler = Object.fromEntries(
    Object.entries(d.olcumler ?? {}).filter(([t]) => t !== tarih),
  );
  return { ...d, olcumler };
}
