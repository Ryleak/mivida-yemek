import { describe, expect, it } from 'vitest';
import { bosDurum, type Durum } from './depo';
import { ayEkle, ayGunleri, ayOzeti, gunDolulugu, haftaGunleri } from './takvimGun';

const BUGUN = '2026-12-22'; // salı
const d: Durum = {
  ...bosDurum(),
  program: { ogun: { '2': 'Öğle: 100 g pirinç\n\nAkşam: 2 yumurta' } },
  gunluk: { [BUGUN]: { yenen: ['Öğle'] }, '2026-12-23': { yenen: ['Kahvaltı'] } },
};

describe('takvim günü', () => {
  it('halka yenen öğün oranıdır; öğün yoksa boştur', () => {
    expect(gunDolulugu(d, BUGUN)).toEqual({ yenen: 1, toplam: 2, oran: 0.5 });
    // Planda olmayan ama yenen öğün de sayılır.
    expect(gunDolulugu(d, '2026-12-23')).toEqual({ yenen: 1, toplam: 1, oran: 1 });
    expect(gunDolulugu(d, '2026-12-24').oran).toBeNull();
  });

  it('hafta pazartesi başlar', () => {
    const l = haftaGunleri(BUGUN);
    expect([l[0], l[6]]).toEqual(['2026-12-21', '2026-12-27']);
  });

  it('ay geçişi ve ayın günleri', () => {
    expect([ayEkle('2026-12', 1), ayEkle('2026-01', -1)]).toEqual(['2027-01', '2025-12']);
    const l = ayGunleri('2026-12'); // 1 Aralık 2026 salı
    expect(l.slice(0, 2)).toEqual([null, '2026-12-01']);
    expect(l.at(-1)).toBe('2026-12-31');
    expect(ayGunleri('2028-02').at(-1)).toBe('2028-02-29');
  });

  it('ay ortalamasına süren gün girmez', () => {
    const ek = (kcal: number) => ({
      ek: [
        {
          id: 'a',
          ad: 'x',
          urun: null,
          birim: 'adet' as const,
          miktar: 1,
          kcal,
          protein: 0,
          karb: 0,
          yag: 0,
        },
      ],
    });
    const x: Durum = {
      ...bosDurum(),
      gunluk: {
        '2026-12-20': ek(1000),
        '2026-12-21': ek(2000),
        [BUGUN]: ek(90),
        '2026-11-30': ek(5),
      },
    };
    expect(ayOzeti(x, '2026-12', BUGUN)).toEqual({ gun: 3, kcal: 1500 });
  });
});
