import { describe, expect, it } from 'vitest';
import { bosDurum } from './depo';
import { makroHesapla, tarifMakro } from './diyet';
import { gunYaz } from './gunluk';
import { ogunBesini, yemegiSec, yemekHazirla } from './ogunYemek';
import { siteTarifi } from './oneri';
import { ogunOku } from './program';
import { tarifSemasi, type Tarif } from './tarif';

const dosyalar = import.meta.glob<Tarif>('../content/tarifler/*.json', {
  eager: true,
  import: 'default',
});
const site = Object.entries(dosyalar).map(([yol, d]) =>
  siteTarifi(yol.replace(/^.*\/|\.json$/g, ''), tarifSemasi.parse(d)),
);
const bul = (id: string) => {
  const t = site.find((x) => x.id === id);
  if (!t) throw new Error(id);
  return t;
};

describe('kılçıklı ve kemikli tartı', () => {
  it('yalnız yenen payı sayılır; fileto tam sayılır', () => {
    expect(makroHesapla([{ urun: 'levrek', miktar: 350, yenen: 0.5 }]).protein).toBe(32);
    expect(makroHesapla([{ urun: 'levrek', miktar: 350 }]).protein).toBe(64);
    expect(tarifMakro(bul('firinda-sade-levrek')).protein).toBe(32);
    expect(tarifMakro(bul('airfryer-sade-levrek')).protein).toBe(32);
  });

  it('alışveriş ve stok tam tartıyı kullanır', () => {
    expect(bul('firinda-sade-levrek').malzemeler[0]?.miktar).toBe(700);
  });

  it('öğüne konunca da yenen payı korunur', () => {
    const [o] = ogunOku('Akşam: 150 g tavuk göğsü');
    if (!o) throw new Error('öğün yok');
    const t = bul('firinda-sade-levrek');
    const d = yemegiSec(gunYaz(bosDurum(), '2027-01-02', {}), '2027-01-02', o, yemekHazirla(o, t));
    expect(ogunBesini(o, d, '2027-01-02').protein).toBe(32);
  });

  it('balığı temizleten ya da kılçığını ayıklatan tarifte pay yazılıdır', () => {
    const eksik = site
      .filter((t) =>
        t.malzemeler.some(
          (m) =>
            m.urun &&
            /^(levrek|cipura|lufer|barbun|kalkan|uskumru|istavrit|sardalya|hamsi|palamut)$/.test(
              m.urun,
            ) &&
            m.yenen === undefined,
        ),
      )
      .filter((t) => !/fileto/i.test(t.adimlar.join(' ')))
      .map((t) => t.id);
    expect(eksik).toEqual([]);
  });

  it('kemikli ette kemik sayılmaz, kemiksiz but tam sayılır', () => {
    const KEMIKLI =
      /^(tavuk-kanat|donuk-tavuk-kanat|butun-tavuk|tavuk-baget|tavuk-kalcali-but|pirzola|(kuzu|dana)-incik|kuzu-(but|kol|gerdan)|dana-kaburga)$/;
    for (const t of site)
      for (const m of t.malzemeler) {
        if (!m.urun) continue;
        if (KEMIKLI.test(m.urun)) expect(m.yenen, t.id).toBeLessThan(1);
        if (/^(tavuk|hindi)-but$/.test(m.urun))
          expect(m.yenen !== undefined, t.id).toBe(
            t.adimlar.join(' ').includes(`{${m.urun}} kemikli`),
          );
      }
  });
});
