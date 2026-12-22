import { describe, expect, it } from 'vitest';
import { bosDurum, type Durum } from './depo';
import { haftaBasi, haftaOzeti, olcumSil, olcumYaz, olcuSerisi } from './gelisim';

const bos = (): Durum => bosDurum();

describe('gelişim', () => {
  it('hafta pazartesi başlar', () => {
    expect(haftaBasi('2026-12-11')).toBe('2026-12-07');
    expect(haftaBasi('2026-12-13')).toBe('2026-12-07');
    expect(haftaBasi('2026-12-14')).toBe('2026-12-14');
    expect(haftaBasi('2026-12-11', -1)).toBe('2026-11-30');
  });

  it('haftada yeneni sayar, başka haftayı katmaz', () => {
    const d: Durum = {
      ...bos(),
      gunluk: {
        '2026-12-06': { yenen: ['Öğün 1'] },
        '2026-12-07': { yenen: ['Öğün 1', 'Öğün 2'] },
        '2026-12-13': { yenen: ['Öğün 1'] },
      },
    };
    expect(haftaOzeti(d, '2026-12-07').ogun).toBe(3);
  });

  it('ölçüleri tarih sırasına koyar, aynı günü birleştirir, siler', () => {
    let d = olcumYaz(bos(), '2026-12-11', { kilo: 70 });
    d = olcumYaz(d, '2026-12-01', { kilo: 72, bel: 85 });
    d = olcumYaz(d, '2026-12-11', { bel: 83 });
    expect(olcuSerisi(d, 'kilo').map((n) => n.deger)).toEqual([72, 70]);
    expect(olcuSerisi(d, 'bel').map((n) => n.deger)).toEqual([85, 83]);
    expect(olcuSerisi(olcumSil(d, '2026-12-01'), 'bel')).toHaveLength(1);
  });

  it('en yeni kilo diyet hedefine işlenir, eski tarihli işlenmez', () => {
    const profil = {
      cinsiyet: 'kadin' as const,
      yas: 30,
      boy: 165,
      kilo: 70,
      yagOrani: null,
      hareket: 'az' as never,
      hedef: 'koru' as never,
      ogun: 3,
    };
    let d = olcumYaz({ ...bos(), diyet: { profil } }, '2026-12-11', { kilo: 68 });
    expect(d.diyet?.profil?.kilo).toBe(68);
    d = olcumYaz(d, '2026-11-01', { kilo: 75 });
    expect(d.diyet?.profil?.kilo).toBe(68);
  });
});
