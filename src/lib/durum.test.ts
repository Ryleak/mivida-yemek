import { expect, it } from 'vitest';
import { bosDurum } from './depo';
import { bosMu, durumSemasi, type Durum } from './durum';
import { ornekDurum } from './ornek';

const KAYITLAR: Record<string, unknown> = {
  stok: [{ urun: 'yumurta' }],
  program: { ogun: { 1: 'Kahvaltı: 2 yumurta' } },
  gunluk: { '2026-12-15': { su: 250 } },
  sepet: { alinan: ['yumurta'] },
  nereden: { yumurta: 'Migros' },
  favoriler: ['menemen'],
  diyet: { yalniz: ['yumurta'] },
  besin: { yumurta: { kcal: 150 } },
  olcumler: { '2026-12-15': { kilo: 80 } },
  yemek: { plan: ['menemen'] },
  istemem: { urunler: ['somon'] },
  favoriUrunler: ['yumurta'],
  tarifler: [{ ad: 'Omlet' }],
  enAz: { yumurta: 6 },
  fiyat: { yumurta: { tl: 90 } },
  harcama: [{ id: 'a', tarih: '2026-12-15', tl: 90, kac: 1 }],
};
/** Tek başına kayıt sayılmayanlar; yeni alan eklenince ikisinden birine yazılır. */
const AYARLAR = ['surum', 'ornek', 'sayac', 'hatirlatici', 'su'];

it('her kayıt alanı tek başına boş saydırmaz', () => {
  expect(Object.keys(durumSemasi.shape).sort()).toEqual(
    [...Object.keys(KAYITLAR), ...AYARLAR].sort(),
  );
  for (const [alan, deger] of Object.entries(KAYITLAR))
    expect(bosMu({ ...bosDurum(), [alan]: deger } as Durum), alan).toBe(false);
});

it('ayar, içi boş alan ve örnek veri kayıt sayılmaz', () => {
  expect(bosMu(bosDurum())).toBe(true);
  expect(
    bosMu({
      ...bosDurum(),
      sepet: { gun: 3 },
      su: { bardak: 250 },
      program: { ogun: { 1: '' } },
      stok: [],
    } as Durum),
  ).toBe(true);
  expect(bosMu(ornekDurum('2026-12-15'))).toBe(true);
});
