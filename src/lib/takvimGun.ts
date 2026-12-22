import type { Durum } from './depo';
import { haftaBasi } from './gelisim';
import { gunKaydi, gununOgunleri } from './gunluk';
import { haftaninGunu } from './program';
import { yenenToplam } from './takip';
import { gunEkle, tarihYap } from './tarih';

export interface GunDolulugu {
  /** Yenen öğün. */
  yenen: number;
  /** Planda olan ile yenen öğünlerin toplamı. */
  toplam: number;
  /** 0-1 arası; o gün hiçbir şey yoksa null. */
  oran: number | null;
}

/** Takvimdeki halka: günün öğünlerinin ne kadarı yendi. */
export function gunDolulugu(d: Durum, tarih: string): GunDolulugu {
  const yenenler = new Set(gunKaydi(d, tarih).yenen ?? []);
  const hepsi = new Set([...gununOgunleri(d, haftaninGunu(tarih)).map((o) => o.ad), ...yenenler]);
  return {
    yenen: yenenler.size,
    toplam: hepsi.size,
    oran: hepsi.size === 0 ? null : yenenler.size / hepsi.size,
  };
}

export const haftaGunleri = (tarih: string): string[] =>
  Array.from({ length: 7 }, (_, i) => gunEkle(haftaBasi(tarih), i));

export const ayi = (tarih: string): string => tarih.slice(0, 7);

/** "2026-12" → "2027-01". */
export function ayEkle(ay: string, n: number): string {
  const [y = 0, a = 1] = ay.split('-').map(Number);
  const sira = y * 12 + a - 1 + n;
  return `${Math.floor(sira / 12)}-${String((sira % 12) + 1).padStart(2, '0')}`;
}

/** Ayın günleri; pazartesiden başlasın diye önü boşlukla dolar. */
export function ayGunleri(ay: string): (string | null)[] {
  const [y = 0, a = 1] = ay.split('-').map(Number);
  const bos = (haftaninGunu(`${ay}-01`) + 6) % 7;
  const gunler = Array.from({ length: 31 }, (_, i) => tarihYap(y, a, i + 1)).filter(
    (t) => t !== null,
  );
  return [...Array.from({ length: bos }, () => null), ...gunler];
}

/** Ayın kayıtlı günleri ve onların günlük ortalama kalorisi; süren bugün ortalamaya girmez. */
export function ayOzeti(d: Durum, ay: string, bugun: string) {
  const kcal = Object.keys(d.gunluk ?? {})
    .filter((t) => ayi(t) === ay && t <= bugun)
    .flatMap((t) => {
      const n = yenenToplam(d, t).kcal;
      return n > 0 ? [{ t, n }] : [];
    });
  const biten = kcal.filter((x) => x.t < bugun);
  return {
    gun: kcal.length,
    kcal: biten.length === 0 ? null : Math.round(biten.reduce((s, x) => s + x.n, 0) / biten.length),
  };
}
