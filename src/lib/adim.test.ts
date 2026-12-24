import { describe, expect, it } from 'vitest';
import { adimYaz, basligiAyir, duzMetin, evdenKullanilan, miktarHatalari } from './adim';

const malzemeler = [
  { urun: 'tavuk-gogsu', miktar: 400 },
  { urun: 'zeytinyagi', miktar: 15 },
];
const adimlar = [
  'Tavuğu hazırla: {tavuk-gogsu} tavuk göğsünü doğra.',
  'Kızart: {zeytinyagi:10} zeytinyağını ısıt, {tuz:3} tuz at.',
  'Bitir: {zeytinyagi:5} zeytinyağını ve {tuz:1} tuz ile {su:100} suyu ekle.',
];

describe('adım metni', () => {
  it('başlığı ayırır, başlıksız adımı bozmaz', () => {
    expect(basligiAyir('Tavayı kızdır: 2 dakika ısıt.')).toEqual({
      baslik: 'Tavayı kızdır',
      metin: '2 dakika ısıt.',
    });
    expect(basligiAyir('Pişir. Sonra: ye.').baslik).toBe('');
  });

  it('miktarı kaşıkla yazar, kişi sayısıyla çarpar', () => {
    const yaz = (kat: number, ekran = malzemeler) =>
      duzMetin(adimYaz(adimlar[1] ?? '', { tarif: malzemeler, ekran, kat }));
    expect(yaz(1)).toContain('2 tatlı kaşığı (10 g) zeytinyağını ısıt, 1 çay kaşığı (3 g) tuz');
    const iki = malzemeler.map((m) => ({ ...m, miktar: m.miktar * 2 }));
    expect(yaz(2, iki)).toContain('1,5 yemek kaşığı (20 g) zeytinyağını');
    expect(yaz(2, iki)).toContain('1 tatlı kaşığı (6 g) tuz');
  });

  it('programdaki miktar tariften farklıysa adımda da o yazar', () => {
    const ekran = [{ urun: 'tavuk-gogsu', miktar: 150 }];
    expect(duzMetin(adimYaz(adimlar[0] ?? '', { tarif: malzemeler, ekran, kat: 0.5 }))).toContain(
      '150 g tavuk',
    );
  });

  it('cümle başındaki ölçü büyük harfle başlar', () => {
    const g = { tarif: malzemeler, ekran: malzemeler, kat: 1 };
    expect(duzMetin(adimYaz('{tuz:0.5} tuz at. {tuz:0.5} tuz, {tuz:0.5} tuz.', g))).toBe(
      'Bir tutam (0,5 g) tuz at. Bir tutam (0,5 g) tuz, bir tutam (0,5 g) tuz.',
    );
  });

  it('tanınmayan işareti olduğu gibi bırakır', () => {
    const g = { tarif: malzemeler, ekran: malzemeler, kat: 1 };
    expect(duzMetin(adimYaz('{toString:3} ve {olmayan} ve {x', g))).toBe(
      '{toString:3} ve {olmayan} ve {x',
    );
  });

  it('listede yazmayan tuz ve suyu toplar', () => {
    expect(evdenKullanilan({ adimlar, malzemeler })).toEqual([
      '1,5 çay kaşığı (4 g) tuz',
      '100 ml su',
    ]);
  });

  it('eksik, fazla ve listede olmayan miktarı bulur', () => {
    expect(miktarHatalari({ adimlar, malzemeler })).toEqual([]);
    const hata = (l: string[]) => miktarHatalari({ adimlar: l, malzemeler }).join(' ');
    expect(hata(adimlar.slice(0, 2))).toContain('Miktar tutmuyor: zeytinyagi');
    expect(hata(adimlar.slice(1))).toContain('Adımlarda geçmiyor: tavuk-gogsu');
    expect(hata([...adimlar, '{sogan:5} soğan'])).toContain('Listede yok: sogan');
    expect(hata([...adimlar, '{tuz} tuz'])).toContain('Miktarı yazılmamış: tuz');
    expect(hata([...adimlar, '{tavuk-gogsu:5 tavuk'])).toContain('Bozuk işaret');
    expect(hata([...adimlar, '{tavuk-gogsu} tavuk'])).toContain('Miktar tutmuyor: tavuk-gogsu');
  });
});
