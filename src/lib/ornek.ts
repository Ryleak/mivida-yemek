import { ayristir } from './ayristir';
import { bosDurum, type Durum } from './depo';
import { stogaEkle } from './stok';

const MUTFAK =
  '600 g tavuk 2 gün, 10 yumurta, 1 kg yoğurt, 1 kg pirinç, 500 g makarna, 1 kg domates, 500 g salatalık, 1 kg soğan, 1 litre zeytinyağı, 250 g tereyağı, 500 g kırmızı mercimek, tava, tencere';
const OGUN = `Kahvaltı: 2 yumurta, 100 g domates, 60 g beyaz peynir
Öğle: 150 g tavuk, 60 g pirinç, 200 g yoğurt
Akşam: 100 g makarna, 150 g domates, 10 g zeytinyağı`;
/** Uygulamayı boşken denemek isteyen için genel bir örnek. */
export const ornekDurum = (bugun: string): Durum => ({
  ...bosDurum(),
  ornek: true,
  stok: stogaEkle([], ayristir(MUTFAK, bugun)),
  program: {
    ogun: Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((g) => [g, OGUN])),
  },
});

export const bosMu = (d: Durum): boolean =>
  (d.stok ?? []).length === 0 && !Object.values(d.program?.ogun ?? {}).some(Boolean);

/** Örnek temizlenince her şey silinir; kendi kaydı olana örnek hiç önerilmez. */
export const ornekOnerilir = (d: Durum): boolean =>
  bosMu(d) &&
  [d.gunluk, d.olcumler, d.tarifler, d.favoriler, d.diyet].every(
    (x) => Object.keys(x ?? {}).length === 0,
  ) &&
  Object.values(d.sepet ?? {}).every((x) => Object.keys(Object(x)).length === 0);
