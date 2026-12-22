import type { Durum } from './depo';
import { gelecekGunler } from './gecmisGun';
import { gunKaydi, gununOgunleri } from './gunluk';
import {
  pisirilecekler,
  yemegiSec,
  yemekHazirla,
  type Pisirilecek,
  type Secenek,
} from './ogunYemek';
import type { UygulamaTarifi } from './oneri';
import { haftaninGunu, type Ogun } from './program';
import { proteinKaynagi } from './protein';

export interface MenuGunu {
  tarih: string;
  ogun: Ogun;
  /** Uyan yemek yoksa null. */
  yemek: Pisirilecek | null;
  /** Kullanıcı bu günü önceden seçmiş; öneri dokunmaz. */
  secili: boolean;
}

/** Önümüzdeki yedi günün planında geçen öğün adları. */
export const haftaninOgunleri = (d: Durum, bugun: string): string[] => [
  ...new Set(
    gelecekGunler(bugun).flatMap((t) => gununOgunleri(d, haftaninGunu(t)).map((o) => o.ad)),
  ),
];

/**
 * Yedi günün aynı öğününe birer yemek: aynı yemek tekrarlanmaz, olabiliyorsa protein kaynağı
 * art arda aynı gelmez. `kaydir` yeni öneri verir.
 */
export function haftaMenusu(
  d: Durum,
  bugun: string,
  ogunAdi: string,
  tarifler: UygulamaTarifi[],
  secenek: Secenek = {},
  kaydir = 0,
): MenuGunu[] {
  const kullanilan = new Set(
    gelecekGunler(bugun).flatMap((t) => Object.values(gunKaydi(d, t).yemek ?? {})),
  );
  let once: string | null = null;
  return gelecekGunler(bugun).flatMap((tarih): MenuGunu[] => {
    const ogun = gununOgunleri(d, haftaninGunu(tarih)).find((o) => o.ad === ogunAdi);
    const kayit = gunKaydi(d, tarih);
    if (!ogun || kayit.yenen?.includes(ogunAdi)) return [];
    const eski = tarifler.find((t) => t.id === kayit.yemek?.[ogunAdi]);
    if (eski) {
      once = proteinKaynagi(eski);
      return [{ tarih, ogun, yemek: yemekHazirla(ogun, eski), secili: true }];
    }
    const bul = (s: Secenek) =>
      pisirilecekler(ogun, tarifler, d.stok ?? [], tarih, '', undefined, null, s);
    const yeniler = (l: Pisirilecek[]) => l.filter((x) => !kullanilan.has(x.tarif.id));
    // Programdaki malzemelerle yeni yemek kalmadıysa öğüne yakışan başka yemekler önerilir.
    let aday = yeniler(bul(secenek));
    if (aday.length === 0) {
      const genis = bul({ ...secenek, serbest: true });
      aday = yeniler(genis);
      if (aday.length === 0) aday = genis;
    }
    const bas = aday.length > 0 ? (kaydir * 7) % aday.length : 0;
    const sirali = [...aday.slice(bas), ...aday.slice(0, bas)];
    const yemek = sirali.find((x) => proteinKaynagi(x.tarif) !== once) ?? sirali[0] ?? null;
    if (yemek) {
      kullanilan.add(yemek.tarif.id);
      once = proteinKaynagi(yemek.tarif);
    }
    return [{ tarih, ogun, yemek, secili: false }];
  });
}

/** Önerilenleri günlerine yazar; eksikleri alışverişe kendiliğinden düşer. */
export const menuyuYaz = (d: Durum, menu: MenuGunu[]): Durum =>
  menu.reduce(
    (s, { tarih, ogun, yemek, secili }) =>
      yemek && !secili ? yemegiSec(s, tarih, ogun, yemek) : s,
    d,
  );
