import { describe, expect, it } from 'vitest';
import { siteTarifi } from './oneri';
import type { Tarif } from './tarif';
import { tarifAra } from './tarifBul';

const dosyalar = import.meta.glob<Tarif>('../content/tarifler/*.json', {
  eager: true,
  import: 'default',
});
const site = Object.entries(dosyalar).map(([yol, t]) =>
  siteTarifi(yol.replace(/^.*\/|\.json$/g, ''), t),
);
const adlar = (arama: string) =>
  [...tarifAra(site, arama)].sort((a, b) => b[1] - a[1]).map(([t]) => t.ad.toLocaleLowerCase('tr'));

describe('tarif arama', () => {
  it('boş arama hepsini verir', () => {
    expect(tarifAra(site, '  ').size).toBe(site.length);
  });

  it('malzemeyle ve büyük harfle arar', () => {
    expect(adlar('PİRİNÇ').length).toBeGreaterThan(10);
  });

  it('adında geçen, yalnız malzemesinde geçenden önce gelir', () => {
    expect(adlar('menemen')[0]).toContain('menemen');
    expect(
      adlar('mercimek')
        .slice(0, 5)
        .every((a) => a.includes('mercimek')),
    ).toBe(true);
  });

  it('çeşidiyle ve piştiği yerle arar', () => {
    expect(adlar('çorba').length).toBeGreaterThan(5);
    expect(adlar('fırın tavuk').length).toBeGreaterThan(5);
  });

  it('yazım hatasını ve eki anlar', () => {
    for (const [yanlis, dogru] of [
      ['mercmek', 'mercimek'],
      ['tavku', 'tavuk'],
      ['makrana', 'makarna'],
      ['brokolili', 'brokoli'],
    ] as const)
      expect(adlar(yanlis)[0]).toContain(dogru);
  });

  it('ilgisiz yazıya sonuç uydurmaz', () => {
    expect(adlar('qwxzvb')).toEqual([]);
  });
});
