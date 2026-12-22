import { describe, expect, it } from 'vitest';
import { bugununOgunleri } from './bugunListe';
import { ogunOku } from './program';

const sira = (metin: string, saatler?: Record<string, string>) =>
  bugununOgunleri(ogunOku(metin), saatler).map((x) => x.anahtar);

describe('bugununOgunleri', () => {
  it('numaralı öğünler yazıldığı sırada kalır', () => {
    expect(sira('Öğün 1: yumurta\nÖğün 2: tavuk\nÖğün 3: mezgit')).toEqual([
      'ogun:Öğün 1',
      'ogun:Öğün 2',
      'ogun:Öğün 3',
    ]);
  });

  it('adı vakit söyleyen öğün o vakte oturur', () => {
    expect(bugununOgunleri(ogunOku('Kahvaltı: yumurta'))[0]?.sira).toBe(10);
    expect(sira('Akşam: tavuk\nÖğle: pilav')).toEqual(['ogun:Öğle', 'ogun:Akşam']);
  });

  it('boş programda boş liste verir', () => {
    expect(bugununOgunleri([])).toEqual([]);
  });

  it('yazılı ve seçilen saate göre dizer; seçilen önce gelir', () => {
    const metin = 'Öğün 1 (08:30): yumurta\nÖğün 2: tavuk\nÖğün 3 (18:00): balık';
    expect(bugununOgunleri(ogunOku(metin)).map((x) => [x.anahtar, x.saat])).toEqual([
      ['ogun:Öğün 1', '08:30'],
      ['ogun:Öğün 2', undefined],
      ['ogun:Öğün 3', '18:00'],
    ]);
    expect(sira(metin, { 'ogun:Öğün 3': '07:00' })[0]).toBe('ogun:Öğün 3');
  });
});
