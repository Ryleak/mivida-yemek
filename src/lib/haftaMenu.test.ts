import { describe, expect, it } from 'vitest';
import { alisverisListesi } from './alisveris';
import { bosDurum, type Durum } from './depo';
import { gunKaydi, gunYaz } from './gunluk';
import { haftaMenusu, haftaninOgunleri, menuyuYaz } from './haftaMenu';
import type { UygulamaTarifi } from './oneri';

const BUGUN = '2026-12-22';
const tarif = (id: string, urun: string, sure = 20): UygulamaTarifi => ({
  id,
  ad: id,
  ozet: '',
  sure,
  porsiyon: 1,
  ogun: 'ana',
  kendi: false,
  adimlar: ['pisir'],
  malzemeler: [{ urun, ad: urun, birim: 'g', miktar: 200 }],
});
const tarifler = [1, 2, 3, 4].flatMap((n) => [
  tarif(`tavuk${n}`, 'tavuk-gogsu', 10 * n),
  tarif(`somon${n}`, 'somon', 10 * n),
]);
const plan = (metin: string): Durum => ({
  ...bosDurum(),
  program: { ogun: Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((g) => [g, metin])) },
});
const serbest = plan('Akşam: sevdiğin bir şey');
const idler = (l: ReturnType<typeof haftaMenusu>) => l.map((x) => x.yemek?.tarif.id);

describe('hafta menüsü', () => {
  it('yedi güne ayrı yemek koyar, protein kaynağı değişir', () => {
    expect(haftaninOgunleri(serbest, BUGUN)).toEqual(['Akşam']);
    const l = haftaMenusu(serbest, BUGUN, 'Akşam', tarifler);
    expect(l.map((x) => x.tarih)[0]).toBe(BUGUN);
    expect(new Set(idler(l)).size).toBe(7);
    const tur = idler(l).map((x) => x?.slice(0, 5));
    expect(tur.slice(1, 7).every((x, i) => x !== tur[i])).toBe(true);
  });

  it('programdaki malzemeyle yemek bitince aynısını tekrarlamaz, başka yemeğe geçer', () => {
    const d = plan('Akşam: 200 g tavuk göğsü');
    const l = haftaMenusu(d, BUGUN, 'Akşam', tarifler);
    expect(new Set(idler(l)).size).toBe(7);
    expect(
      idler(l)
        .slice(0, 4)
        .every((x) => x?.startsWith('tavuk')),
    ).toBe(true);
  });

  it('seçilmiş güne ve yenmiş öğüne dokunmaz', () => {
    let d = gunYaz(serbest, BUGUN, { yenen: ['Akşam'] });
    d = gunYaz(d, '2026-12-23', { yemek: { Akşam: 'tavuk4' } });
    const l = haftaMenusu(d, BUGUN, 'Akşam', tarifler);
    expect(l).toHaveLength(6);
    expect(l[0]).toMatchObject({ tarih: '2026-12-23', secili: true });
    expect(idler(l).filter((x) => x === 'tavuk4')).toHaveLength(1);
    expect(gunKaydi(menuyuYaz(d, l), '2026-12-23')).toEqual({ yemek: { Akşam: 'tavuk4' } });
  });

  it('protein ve süre seçimine uyar, yazılınca alışverişe düşer', () => {
    const l = haftaMenusu(serbest, BUGUN, 'Akşam', tarifler, { kaynak: 'balik' });
    expect(idler(l).every((x) => x?.startsWith('somon'))).toBe(true);
    const hizli = haftaMenusu(serbest, BUGUN, 'Akşam', tarifler, { hizli: true });
    expect(new Set(idler(hizli))).toEqual(new Set(['tavuk1', 'somon1']));
    const alinacak = alisverisListesi(menuyuYaz(serbest, l), BUGUN);
    expect(alinacak.find((s) => s.urun === 'somon')?.miktar).toBe(1400);
  });
});
