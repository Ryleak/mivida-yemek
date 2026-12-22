import type { Durum } from './depo';
import { gunKaydi, gunYaz } from './gunluk';
import { yemegiBirak } from './ogunYemek';
import type { UygulamaTarifi } from './oneri';
import type { Makro } from './program';
import type { Ihtiyac, Parti } from './stok';
import { gunEkle } from './tarih';

/** Pişmiş yemeğin buzdolabında durabileceği gün. */
export const ARTAN_GUN = 3;

/** Pişen malzemeye göre kaç porsiyon çıktı; en az bir. */
export function pisenPorsiyon(t: UygulamaTarifi, malzemeler: Ihtiyac[]): number {
  const [bir, pisen] = [t.malzemeler[0]?.miktar, malzemeler[0]?.miktar];
  return bir && pisen ? Math.max(1, Math.round((pisen / bir) * t.porsiyon)) : t.porsiyon;
}

/** Artan porsiyonları buzdolabına koyar. */
export function artanKoy(
  d: Durum,
  tarih: string,
  t: Pick<UygulamaTarifi, 'id' | 'ad'>,
  makro: Makro,
  porsiyon: number,
  id: string = crypto.randomUUID(),
): Durum {
  if (porsiyon <= 0) return d;
  const { kcal, protein, karb, yag } = makro;
  const parti: Parti = {
    id,
    urun: null,
    ad: t.ad,
    birim: 'adet',
    miktar: porsiyon,
    ilk: porsiyon,
    yer: 'buzdolabi',
    skt: gunEkle(tarih, ARTAN_GUN),
    sktTahmini: true,
    yemek: { tarif: t.id, kcal, protein, karb, yag },
  };
  return { ...d, stok: [...(d.stok ?? []), parti] };
}

/** O gün yenebilecek artan yemekler; tarihi yakın olan önce, aynı yemek bir kez. */
export function artanlar(d: Durum, tarih: string): Parti[] {
  const l = new Map<string, Parti>();
  for (const p of [...(d.stok ?? [])].sort((a, b) =>
    (a.skt ?? '9999').localeCompare(b.skt ?? '9999'),
  )) {
    if (!p.yemek || (p.skt !== null && p.skt < tarih)) continue;
    const once = l.get(p.ad);
    l.set(p.ad, once ? { ...once, miktar: once.miktar + p.miktar } : p);
  }
  return [...l.values()];
}

/** Öğünde plandakinin yerine artan yemekten bir porsiyon yenecek. */
export function artaniSec(d: Durum, tarih: string, ogun: string, p: Parti): Durum {
  if (!p.yemek) return d;
  const temiz = yemegiBirak(d, tarih, ogun);
  const { kcal, protein, karb, yag } = p.yemek;
  return gunYaz(temiz, tarih, {
    yerine: {
      ...gunKaydi(temiz, tarih).yerine,
      [ogun]: [
        { urun: null, ad: p.ad, birim: 'adet', miktar: 1, makro: { kcal, protein, karb, yag } },
      ],
    },
  });
}
