import { z } from 'zod';
import { sepetAnahtari, type SepetSatiri } from './alisveris';
import { TEMEL } from './bunuYap';
import type { Durum } from './depo';
import type { Ihtiyac } from './stok';
import { gunFarki } from './tarih';

/** Ürün → son alınışında bir birimin (g, ml, adet) fiyatı. */
export const fiyatSemasi = z.record(
  z.string(),
  z.looseObject({ birim: z.number().positive(), tarih: z.string() }),
);
export const harcamaSemasi = z.array(
  z.looseObject({
    id: z.string().min(1),
    tarih: z.string(),
    tl: z.number().positive(),
    /** Kaç ürün alındı. */
    kac: z.number().int().min(0),
  }),
);

export const tlYaz = (n: number): string =>
  `${n.toLocaleString('tr', { maximumFractionDigits: n < 100 ? 2 : 0 })} ₺`;

/** "1.249,90" ve "1249.9" okunur; boş ya da anlaşılmayan yazı null. */
export function tlOku(yazi: string): number | null {
  const s = yazi.replace(/[₺\s]/g, '');
  const n = Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s);
  return s !== '' && Number.isFinite(n) && n > 0 && n < 1_000_000 ? n : null;
}

const kurus = (n: number) => Math.round(n * 100) / 100;

/** Satırın son alınan fiyata göre tutarı. */
export const bilinenTutar = (d: Durum, s: SepetSatiri): number | null => {
  const f = d.fiyat?.[s.anahtar];
  return f ? kurus(f.birim * s.al) : null;
};

/** Bu alışverişte yazılan, yoksa bilinen tutar. */
export const satirTutari = (d: Durum, s: SepetSatiri): number | null =>
  d.sepet?.fiyat?.[s.anahtar] ?? bilinenTutar(d, s);

/** Satırların toplamı ve kaçının fiyatı bilindiği. */
export function tutar(d: Durum, l: SepetSatiri[]): { tl: number; bilinen: number } {
  const t = l.flatMap((s) => satirTutari(d, s) ?? []);
  return { tl: kurus(t.reduce((a, b) => a + b, 0)), bilinen: t.length };
}

/**
 * Alınanların fiyatını ve toplamı kaydeder. Fiş toplamı yazıldıysa o sayılır. Hiçbir şey
 * yazılmadıysa harcama tutulmaz.
 */
export function harcamaYaz(
  d: Durum,
  alinan: SepetSatiri[],
  bugun: string,
  id: string = crypto.randomUUID(),
): Durum {
  const yazilan = d.sepet?.fiyat ?? {};
  const fiyatli = alinan.filter((s) => yazilan[s.anahtar] !== undefined);
  const fis = d.sepet?.fis;
  const sepet = { ...d.sepet, fiyat: {}, fis: undefined };
  if (fiyatli.length === 0 && fis === undefined) return { ...d, sepet };
  return {
    ...d,
    sepet,
    fiyat: {
      ...d.fiyat,
      ...Object.fromEntries(
        fiyatli.map((s) => [s.anahtar, { birim: (yazilan[s.anahtar] ?? 0) / s.al, tarih: bugun }]),
      ),
    },
    harcama: [
      ...(d.harcama ?? []),
      { id, tarih: bugun, tl: fis ?? tutar(d, alinan).tl, kac: alinan.length },
    ],
  };
}

/** `bas`tan başlayan yedi günün alışverişleri. */
export function haftaHarcamasi(d: Durum, bas: string) {
  const liste = (d.harcama ?? []).filter((h) => {
    const n = gunFarki(bas, h.tarih);
    return n >= 0 && n < 7;
  });
  return { liste, tl: kurus(liste.reduce((t, h) => t + h.tl, 0)) };
}

/** Bir porsiyonun tutarı; tuz, yağ gibi temel ürünler dışında fiyatı bilinmeyen varsa null. */
export function porsiyonTutari(d: Durum, malzemeler: Ihtiyac[], porsiyon: number): number | null {
  let tl = 0;
  for (const m of malzemeler) {
    const f = d.fiyat?.[sepetAnahtari(m)];
    if (f) tl += f.birim * m.miktar;
    else if (!m.urun || !TEMEL.has(m.urun)) return null;
  }
  return tl > 0 && porsiyon > 0 ? kurus(tl / porsiyon) : null;
}
