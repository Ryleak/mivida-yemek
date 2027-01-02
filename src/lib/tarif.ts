import { z } from 'zod';
import { miktarYaz as yaz, urunler } from './katalog';

export const OGUN_TURLERI = {
  kahvalti: 'Kahvaltı',
  corba: 'Çorba',
  ana: 'Ana yemek',
  salata: 'Salata ve meze',
  atistirmalik: 'Tatlı ve atıştırmalık',
} as const;
export type OgunTuru = keyof typeof OGUN_TURLERI;

export const ALETLER = {
  airfryer: 'Airfryer',
  firin: 'Fırın',
  tava: 'Tek tava',
  ocaksiz: 'Ocaksız',
} as const;
export type Alet = keyof typeof ALETLER;
export const aletSemasi = z.enum(Object.keys(ALETLER) as [Alet, ...Alet[]]);

export const SEKILLER = {
  airfryer: ALETLER.airfryer,
  firin: ALETLER.firin,
  tava: 'Tava',
  tencere: 'Tencere',
  ocaksiz: ALETLER.ocaksiz,
} as const;
export type Sekil = keyof typeof SEKILLER;

/**
 * Kılçığıyla ya da kemiğiyle tartılanın yenen payı; yaklaşıktır.
 * Balık: FAO T0219E verim tablosu ve yetiştirme balığı ölçümlerinden yuvarlandı; lüfer, barbun,
 * sardalya ve kalkan benzer balıktan tahmindir.
 * Et: USDA çiğ et kemik oranları (ReFED raporu); but, kalçalı but, kol ve incik yakın parçadan.
 */
export const YENEN_PAY: Record<string, number> = {
  levrek: 0.5,
  cipura: 0.5,
  lufer: 0.55,
  barbun: 0.5,
  kalkan: 0.45,
  uskumru: 0.6,
  istavrit: 0.55,
  sardalya: 0.6,
  hamsi: 0.65,
  palamut: 0.65,
  'tavuk-kanat': 0.62,
  'donuk-tavuk-kanat': 0.62,
  'butun-tavuk': 0.68,
  'tavuk-baget': 0.66,
  'tavuk-but': 0.75,
  'tavuk-kalcali-but': 0.7,
  'hindi-but': 0.83,
  pirzola: 0.73,
  'kuzu-incik': 0.71,
  'kuzu-but': 0.83,
  'kuzu-kol': 0.8,
  'kuzu-gerdan': 0.68,
  'dana-incik': 0.71,
  'dana-kaburga': 0.71,
};

export const tarifSemasi = z.strictObject({
  ad: z.string().min(1),
  ozet: z.string().min(1),
  sure: z.number().int().positive(),
  porsiyon: z.number().int().positive(),
  ogun: z.enum(Object.keys(OGUN_TURLERI) as [OgunTuru, ...OgunTuru[]]),
  /** Yalnız bununla pişiyorsa; "Bunu yap" önerisine girer. */
  alet: aletSemasi.optional(),
  /** Tabak ve bıçak dışında yıkanacak kap. */
  bulasik: z.number().int().min(0).max(2).optional(),
  /** Kesip doğramadan, en çok üç ana malzemeyle yapılır → docs/tarif-yazimi.md §1 */
  kolay: z.literal(true).optional(),
  malzemeler: z
    .array(
      z
        .strictObject({
          // Katalogda olmayan ürün alışverişe çıkarılamaz; derleme durur.
          urun: z.string().refine((k) => Object.hasOwn(urunler, k), 'Ürün katalogda yok'),
          miktar: z.number().positive(),
          /** Kılçığıyla ya da kemiğiyle tartılan; besini yenen payından hesaplanır. */
          butun: z.literal(true).optional(),
        })
        .refine((m) => !m.butun || Object.hasOwn(YENEN_PAY, m.urun), 'Yenen payı bilinmiyor'),
    )
    .min(1),
  /** Birden çok kapla pişenin asıl piştiği yer; süzgeçte buna bakılır. */
  sekil: z.enum(Object.keys(SEKILLER) as [Sekil, ...Sekil[]]).optional(),
  /** "Başlık: anlatım". Miktar `{urun:gram}` ile yazılır → docs/tarif-yazimi.md */
  adimlar: z.array(z.string().min(1)).min(1),
  /** Sık yapılan hata, nedeni, saklama. */
  puf: z.array(z.string().min(1)).optional(),
});

export type Tarif = z.infer<typeof tarifSemasi>;

export const miktarYaz = (urun: string, miktar: number): string =>
  yaz(miktar, urunler[urun]?.birim ?? 'g');
