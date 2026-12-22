import { artanKoy } from './artan';
import { pisir } from './bunuYap';
import type { Durum } from './depo';
import { tarifMakro } from './diyet';
import { gunKaydi, gunYaz } from './gunluk';
import { yemegiSec, yemekHazirla } from './ogunYemek';
import type { UygulamaTarifi } from './oneri';
import type { Ogun } from './program';
import { stokFarki, type Ihtiyac } from './stok';

/**
 * Pişen yemeğin bütün malzemesi stoktan düşer; bir porsiyonu yenen öğüne ya da plan dışına
 * yazılır, `artan` porsiyon buzdolabına girer. `nerede` null ise yalnız pişti. Artan yoksa işaret
 * kalkınca malzeme geri konur; varsa yemek pişmiştir, yenen porsiyon dolaba döner.
 */
export function pisirVeYe(
  d: Durum,
  tarih: string,
  t: UygulamaTarifi,
  malzemeler: Ihtiyac[],
  nerede: Ogun | 'ek' | null,
  id: string = crypto.randomUUID(),
  artan = 0,
): Durum {
  const makro = tarifMakro(t, d.besin);
  const malzemesiz = pisir(d, t.id, malzemeler, tarih);
  const pisti = artanKoy(malzemesiz, tarih, t, makro, artan);
  if (nerede === null) return pisti;
  const kap = artan > 0 ? pisti.stok?.at(-1) : undefined;
  const dusulen = kap ? [{ ...kap, miktar: 1 }] : stokFarki(d.stok ?? [], pisti.stok ?? []);
  if (nerede === 'ek')
    return gunYaz(pisti, tarih, {
      ek: [
        ...(gunKaydi(pisti, tarih).ek ?? []),
        { id, ad: t.ad, urun: null, birim: 'adet', miktar: 1, ...makro, dusulen },
      ],
    });
  const secildi = yemegiSec(pisti, tarih, nerede, yemekHazirla(nerede, t));
  const k = gunKaydi(secildi, tarih);
  return gunYaz(secildi, tarih, {
    yenen: [...(k.yenen ?? []), nerede.ad],
    yenenMakro: { ...k.yenenMakro, [nerede.ad]: { ...makro } },
    dusulen: { ...k.dusulen, [nerede.ad]: dusulen },
  });
}
