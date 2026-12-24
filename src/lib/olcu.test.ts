import { describe, expect, it } from 'vitest';
import olculer from '../veri/olcu.json';
import { urunler } from './katalog';
import { evOlcusu, olcuYaz } from './olcu';

describe('ev ölçüsü', () => {
  it.each([
    ['zeytinyagi', 14, '1 yemek kaşığı (14 g)'],
    ['zeytinyagi', 5, '1 tatlı kaşığı (5 g)'],
    ['zeytinyagi', 20, '1,5 yemek kaşığı (20 g)'],
    ['zeytinyagi', 60, '4,5 yemek kaşığı (60 g)'],
    ['un', 50, '6 yemek kaşığı (50 g)'],
    ['zeytinyagi', 200, '200 g'],
    ['tuz', 3, '1 çay kaşığı (3 g)'],
    ['tuz', 0.5, 'bir tutam (0,5 g)'],
    ['sarimsak', 10, '2 diş (10 g)'],
    ['sut', 200, '1 su bardağı (200 ml)'],
    ['su', 1000, '5 su bardağı (1 l)'],
    ['pirinc', 80, 'yarım su bardağı (80 g)'],
    ['sogan', 130, '1 orta boy (130 g)'],
    ['sogan', 80, 'yarım orta boy (80 g)'],
    ['sogan', 30, 'çeyrek orta boy (30 g)'],
    ['tavuk-gogsu', 400, '400 g'],
    ['yumurta', 2, '2'],
    ['lavas', 0.5, 'yarım'],
  ])('%s %d: %s', (urun, miktar, yazi) => {
    expect(olcuYaz(urun, miktar)).toBe(yazi);
  });

  it('tanınmayan üründe ve anlamsız miktarda karşılık yazmaz', () => {
    expect(evOlcusu('toString', 5)).toBeNull();
    expect(evOlcusu('feslegen', 50)).toBeNull();
    expect(evOlcusu('marul', 30)).toBeNull();
  });

  it('ölçüsü yazılan her ürün katalogdadır', () => {
    expect(Object.keys(olculer).filter((k) => !Object.hasOwn(urunler, k))).toEqual([]);
  });
});
