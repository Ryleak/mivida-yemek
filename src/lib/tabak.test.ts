import { describe, expect, it } from 'vitest';
import { basligiAyir, miktarHatalari } from './adim';
import { tarifMakro } from './diyet';
import { urunler } from './katalog';
import {
  ANALAR,
  favoriTabaklar,
  SOSLAR,
  tabakCoz,
  tabakKimligi,
  tabakKur,
  TABAKLAR,
} from './tabak';

const hepsi = ANALAR.flatMap((a) =>
  a.yontemler.flatMap((y) =>
    TABAKLAR.flatMap((t) =>
      ['', ...SOSLAR.map((s) => s.id)].map((sos) => ({
        ana: a.id,
        tabak: t.id,
        sos,
        alet: y.alet,
      })),
    ),
  ),
);

describe('tabak kur', () => {
  it('bütün malzemeler katalogda', () => {
    const l = [...ANALAR, ...TABAKLAR, ...SOSLAR].flatMap((x) => x.malzemeler);
    expect(l.filter((m) => !Object.hasOwn(urunler, m.urun) || m.miktar <= 0)).toEqual([]);
  });

  it('her birleşim eksiksiz bir tarif verir ve kimliğinden geri açılır', () => {
    const bozuk = hepsi.filter((s) => {
      const t = tabakKur(s);
      if (!t || t.adimlar.length < 5 || t.adimlar.some((a) => !a)) return true;
      if (t.adimlar.some((a) => basligiAyir(a).baslik === '') || miktarHatalari(t).length > 0)
        return true;
      const m = tarifMakro(t);
      return m.kcal < 100 || m.kcal > 1200 || m.protein < 12 || tabakCoz(t.id)?.ad !== t.ad;
    });
    expect(bozuk.map(tabakKimligi)).toEqual([]);
  });

  it('ortak malzemenin miktarını toplar, ana malzemeyi başa koyar', () => {
    const t = tabakKur({
      ana: 'tavuk-gogsu',
      tabak: 'havuclu-kabak-seritleri',
      sos: 'dereotlu',
      alet: 'tava',
    });
    expect(t?.ad).toBe('Tavuklu havuçlu kabak şeritleri');
    expect(t?.malzemeler[0]?.urun).toBe('tavuk-gogsu');
    expect(t?.malzemeler.find((m) => m.urun === 'zeytinyagi')?.miktar).toBe(12);
    const yag = (t?.adimlar.join(' ') ?? '').match(/\{zeytinyagi:\d+\}/g);
    expect(yag).toEqual(['{zeytinyagi:5}', '{zeytinyagi:3}', '{zeytinyagi:4}']);
    expect(t?.sure).toBe(25);
  });

  it('tanımadığı kimlikte null döner', () => {
    expect(tabakCoz('mercimek-corbasi')).toBeNull();
    expect(tabakCoz('tabak-yok.yok.yok.tava')).toBeNull();
    expect(tabakCoz('tabak-ton-baligi.kabak-sandal..firin')).toBeNull();
    expect(favoriTabaklar(['acuka', 'tabak-tavuk-gogsu.kabak-sandal..tava'])).toHaveLength(1);
  });
});
