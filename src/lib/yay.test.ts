import { describe, expect, it } from 'vitest';
import { lastik, savrulma, yayAdim, type Yay } from './yay';

const oynat = (y: Yay, hedef: number, sn: number, dt = 1 / 60) => {
  const yol: number[] = [];
  for (let t = 0; t < sn; t += dt) yol.push((y = yayAdim(y, hedef, dt)).x);
  return yol;
};

describe('yay', () => {
  it('durgun başlayınca hedefe aşmadan varır', () => {
    const yol = oynat({ x: 600, v: 0 }, 0, 0.6);
    expect(Math.abs(yol.at(-1) ?? 99)).toBeLessThan(1);
    expect(Math.min(...yol)).toBeGreaterThan(-0.5);
  });

  it('kare atlansa da dağılmaz', () => {
    const y = yayAdim({ x: 600, v: 3000 }, 0, 0.5);
    expect(Math.abs(y.x)).toBeLessThan(20);
  });

  it('hızlı savuruş uzağa, yavaş bırakış yakına gider', () => {
    expect(savrulma(1000)).toBeCloseTo(499);
    expect(savrulma(50)).toBeLessThan(30);
  });

  it('sınır dışında direnç artar, boyu geçmez', () => {
    expect(lastik(50, 500)).toBeLessThan(50);
    expect(lastik(100, 500) - lastik(50, 500)).toBeLessThan(lastik(50, 500));
    expect(lastik(1e9, 500)).toBeLessThan(501);
  });
});
