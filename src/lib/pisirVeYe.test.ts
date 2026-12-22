import { describe, expect, it } from 'vitest';
import { ayristir } from './ayristir';
import { bosDurum, type Durum } from './depo';
import { ekSil } from './ekYemek';
import { gunKaydi, gununOgunleri, yemeyiGeriAl } from './gunluk';
import { katla, type UygulamaTarifi } from './oneri';
import { pisirVeYe } from './pisirVeYe';
import { stogaEkle } from './stok';
import { yenenToplam } from './takip';

const BUGUN = '2026-12-22'; // salı
const t: UygulamaTarifi = {
  id: 'firin-somon',
  ad: 'Somon',
  ozet: '',
  sure: 20,
  porsiyon: 1,
  ogun: 'ana',
  kendi: false,
  adimlar: ['pisir'],
  malzemeler: [{ urun: 'somon', ad: 'Somon', birim: 'g', miktar: 200 }],
};
const d: Durum = {
  ...bosDurum(),
  stok: stogaEkle([], ayristir('1 kg somon', BUGUN)),
  program: { ogun: { '2': 'Akşam (900 kcal): 150 g tavuk göğsü' } },
};
const kalan = (x: Durum) => x.stok?.find((p) => p.urun === 'somon')?.miktar;
const iki = katla(t.malzemeler, 2);

describe('pişir ve ye', () => {
  it('öğüne yazar: stoktan hepsi düşer, bir porsiyon sayılır, geri alınır', () => {
    const [aksam] = gununOgunleri(d, 2);
    if (!aksam) throw new Error('öğün yok');
    const s = pisirVeYe(d, BUGUN, t, iki, aksam);
    expect(kalan(s)).toBe(600);
    const bir = yenenToplam(s, BUGUN);
    expect(bir.kcal).toBeGreaterThan(250);
    expect(bir.kcal).toBeLessThan(600);
    expect(gunKaydi(s, BUGUN)).toMatchObject({ yenen: ['Akşam'], yemek: { Akşam: t.id } });
    const geri = yemeyiGeriAl(s, BUGUN, 'Akşam');
    expect(kalan(geri)).toBe(1000);
    expect(yenenToplam(geri, BUGUN).kcal).toBe(0);
  });

  it('plan dışına yazar, silinince geri konur; yalnız pişirince kalori sayılmaz', () => {
    const s = pisirVeYe(d, BUGUN, t, t.malzemeler, 'ek', 'x');
    expect(yenenToplam(s, BUGUN).protein).toBeGreaterThan(30);
    expect(kalan(ekSil(s, BUGUN, 'x'))).toBe(1000);
    const yalniz = pisirVeYe(d, BUGUN, t, t.malzemeler, null);
    expect(kalan(yalniz)).toBe(800);
    expect(yenenToplam(yalniz, BUGUN).kcal).toBe(0);
  });
});
