import { z } from 'zod';
import { neredenSemasi, sepetSemasi } from './alisveris';
import { yemekSemasi } from './bunuYap';
import { diyetSemasi, ozelBesinSemasi } from './diyet';
import { fiyatSemasi, harcamaSemasi } from './fiyat';
import { olcumlerSemasi } from './gelisim';
import { gunKaydiSemasi } from './gunluk';
import { hatirlaticiSemasi } from './hatirlatici';
import { istememSemasi } from './istemem';
import { kendiTarifSemasi } from './oneri';
import { programSemasi } from './program';
import { partiSemasi } from './stok';
import { suAyariSemasi } from './takip';

export const SURUM = 1;

// looseObject: eski sürüm, tanımadığı alanı silmez.
export const durumSemasi = z.looseObject({
  surum: z.literal(SURUM),
  stok: z.array(partiSemasi).optional(),
  /** Örnek veriyle geziliyor; temizlenince ya da sahiplenilince kalkar. */
  ornek: z.boolean().optional(),
  /** Ürün kaç kez eklendi; sık alınanları sıralar. */
  sayac: z.record(z.string(), z.number()).optional(),
  program: programSemasi.optional(),
  /** Tarih → o gün yapılanlar. */
  gunluk: z.record(z.string(), gunKaydiSemasi).optional(),
  sepet: sepetSemasi.optional(),
  favoriler: z.array(z.string()).optional(),
  diyet: diyetSemasi.optional(),
  /** Paketten yazılan besin değerleri. */
  besin: ozelBesinSemasi.optional(),
  /** Tarih → vücut ölçüleri. */
  olcumler: olcumlerSemasi.optional(),
  yemek: yemekSemasi.optional(),
  /** Yenmeyenler; önerilere girmez. */
  istemem: istememSemasi.optional(),
  favoriUrunler: z.array(z.string()).optional(),
  /** Kullanıcının kendi tarifleri. */
  tarifler: z.array(kendiTarifSemasi).optional(),
  /** Takvim hatırlatıcılarının saatleri. */
  hatirlatici: hatirlaticiSemasi.optional(),
  /** Bardak boyu ve günlük su hedefi. */
  su: suAyariSemasi.optional(),
  /** Hep evde olsun: ürün → en az miktar. */
  enAz: z.record(z.string(), z.number().positive()).optional(),
  fiyat: fiyatSemasi.optional(),
  harcama: harcamaSemasi.optional(),
  nereden: neredenSemasi.optional(),
});
export type Durum = z.infer<typeof durumSemasi>;

/** İçinde yazılı bir şey var; boş metin, boş liste ve içi hep boş nesne sayılmaz. */
const doluMu = (x: unknown): boolean =>
  typeof x === 'object' && x !== null ? Object.values(x).some(doluMu) : Boolean(x);

/**
 * Kullanıcının girdiği hiçbir kayıt yok; ayar ve örnek veri kayıt sayılmaz.
 * `ornek.ts` içindeki bosMu yalnız kurulum yapılmış mı diye bakar; bu ondan sıkıdır.
 */
export const bosMu = (d: Durum): boolean =>
  d.ornek === true ||
  ![
    d.stok,
    d.program,
    d.gunluk,
    d.sepet?.elle,
    d.sepet?.tarifler,
    d.sepet?.alinan,
    d.favoriler,
    d.diyet,
    d.besin,
    d.olcumler,
    d.yemek?.plan,
    d.yemek?.son,
    d.istemem,
    d.favoriUrunler,
    d.tarifler,
    d.enAz,
    d.fiyat,
    d.harcama,
    d.nereden,
  ].some(doluMu);

/** Eski ortak Mivida kaydında olup öteki uygulamalara kalan alanlar. */
export const YABANCI = {
  durum: [
    'takviyeStok',
    'takviyeKutu',
    'takviyeBirim',
    'takviyeAlim',
    'rutinler',
    'moduller',
    'tahliller',
    'doktorSorulari',
  ],
  program: ['spor', 'takviye'],
  gunluk: ['setler', 'kg', 'setKg', 'tekrar', 'antrenman', 'takviye'],
} as const;

/** Eski kayıtta başka yerde duran alanlar; bu uygulamada yok. */
export const eskiden: (eski: Record<string, unknown>) => Partial<Durum> = () => ({});
