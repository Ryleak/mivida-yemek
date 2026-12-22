import { describe, expect, it } from 'vitest';
import { gunBasligi, gunCoz, isCoz, isDetayi, sonGunler } from './gecmisGun';
import { haftaninGunu } from './program';

const BUGUN = '2026-12-22'; // salı

describe('geçmiş gün', () => {
  it('son yedi gün bugünle biter, her biri ayrı bir hafta günüdür', () => {
    const l = sonGunler(BUGUN);
    expect(l[0]).toBe('2026-12-16');
    expect(l.at(-1)).toBe(BUGUN);
    expect(new Set(l.map(haftaninGunu)).size).toBe(7);
  });

  it('aralık dışı, gelecek ve bozuk tarih bugün sayılır', () => {
    expect(gunCoz('2026-12-21', BUGUN)).toBe('2026-12-21');
    for (const x of ['2026-12-15', '2026-12-23', 'dün', '']) expect(gunCoz(x, BUGUN)).toBe(BUGUN);
  });

  it('günün adı', () => {
    expect(gunBasligi(BUGUN, BUGUN)).toBe('Bugün');
    expect(gunBasligi('2026-12-21', BUGUN)).toBe('Dün');
    expect(gunBasligi('2026-12-20', BUGUN)).toBe('Pazar');
  });

  it('öğün adresi yazılıp aynen okunur; adında / ve : olan öğün de', () => {
    for (const ad of ['Öğle', 'Ara öğün 1/2', 'Öğün: 2'])
      for (const tarih of [BUGUN, '2026-12-20'])
        expect(isCoz(isDetayi(`ogun:${ad}`, tarih, BUGUN), BUGUN)).toEqual({ tarih, ogun: ad });
  });
});
