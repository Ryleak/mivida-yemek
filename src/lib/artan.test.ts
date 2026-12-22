import { describe, expect, it } from 'vitest';
import { alisverisListesi } from './alisveris';
import { artaniSec, artanlar, pisenPorsiyon } from './artan';
import { ayristir } from './ayristir';
import { bosDurum, disaAktar, iceAktar, type Durum } from './depo';
import { gununOgunleri, gunKaydi, yemeyiGeriAl } from './gunluk';
import { ogunuYe } from './ogunYemek';
import { katla, type UygulamaTarifi } from './oneri';
import { pisirVeYe } from './pisirVeYe';
import { stogaEkle } from './stok';
import { yenenToplam } from './takip';

const BUGUN = '2026-12-22'; // salı
const YARIN = '2026-12-23';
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
const plan = 'Akşam: 150 g tavuk göğsü';
const d: Durum = {
  ...bosDurum(),
  stok: stogaEkle([], ayristir('1 kg somon', BUGUN)),
  program: { ogun: { '2': plan, '3': plan } },
};
const uc = katla(t.malzemeler, 3);
const ogun = (g: number) => {
  const [o] = gununOgunleri(d, g);
  if (!o) throw new Error('öğün yok');
  return o;
};
const dolapta = (x: Durum, tarih = BUGUN) => artanlar(x, tarih)[0]?.miktar ?? 0;

describe('artan yemek', () => {
  it('kaç porsiyon piştiği malzemeden çıkar', () => {
    expect([pisenPorsiyon(t, t.malzemeler), pisenPorsiyon(t, uc)]).toEqual([1, 3]);
  });

  it('kalan dolaba girer, üç gün görünür, yedekte de durur', () => {
    const s = pisirVeYe(d, BUGUN, t, uc, ogun(2), 'x', 2);
    expect([dolapta(s), dolapta(s, '2026-12-25'), dolapta(s, '2026-12-26')]).toEqual([2, 2, 0]);
    expect(dolapta(iceAktar(disaAktar(s)))).toBe(2);
    // Yenen geri alınınca yemek çiğe dönmez; porsiyonu dolaba girer.
    const geri = yemeyiGeriAl(s, BUGUN, 'Akşam');
    expect(dolapta(geri)).toBe(3);
    expect(geri.stok?.find((p) => p.urun === 'somon')?.miktar).toBe(400);
  });

  it('öğüne seçilir: bir porsiyonu düşer, kalorisi sayılır, malzemesi listeye girmez', () => {
    const s = pisirVeYe(d, BUGUN, t, uc, null, 'x', 3);
    const [p] = artanlar(s, YARIN);
    if (!p) throw new Error('artan yok');
    const secili = artaniSec(s, YARIN, 'Akşam', p);
    const nedenler = alisverisListesi(secili, YARIN).map((x) => x.ad);
    expect(nedenler).not.toContain('Somon');
    const yendi = ogunuYe(secili, YARIN, ogun(3)).durum;
    expect(dolapta(yendi, YARIN)).toBe(2);
    expect(yenenToplam(yendi, YARIN).kcal).toBe(p.yemek?.kcal);
    expect(dolapta(yemeyiGeriAl(yendi, YARIN, 'Akşam'), YARIN)).toBe(3);
    expect(gunKaydi(secili, BUGUN)).toEqual(gunKaydi(s, BUGUN));
  });
});
