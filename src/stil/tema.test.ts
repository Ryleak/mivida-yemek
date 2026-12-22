import { describe, expect, it } from 'vitest';
import css from './tema.css?raw';

const blok = (secici: string) => {
  const bas = css.indexOf(secici);
  const metin = css.slice(bas, css.indexOf('\n}', bas));
  return Object.fromEntries(
    [...metin.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/g)].map((m) => [m[1] ?? '', m[2] ?? '']),
  );
};
const parlaklik = (hex: string) => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const x = parseInt(hex.slice(i, i + 2), 16) / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const kontrast = (a: string, b: string) => {
  const [x = 0, y = 0] = [parlaklik(a), parlaklik(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

// Yazı rengi ve üstüne basıldığı zeminler; WCAG AA 4,5 ister.
const CIFTLER = [
  ['yazi', ['bg', 'yuz', 'yuz2']],
  ['soluk', ['bg', 'yuz', 'yuz2']],
  ['ana-yazi', ['bg', 'yuz', 'yuz2']],
  ['kotu', ['bg', 'yuz']],
  ['ana-ust', ['ana']],
  ['sahne-yazi', ['sahne']],
  ['sahne-soluk', ['sahne']],
  ['hardal', ['sahne']],
] as const;

describe.each([
  ['açık', ':root {'],
  ['koyu', "[data-tema='koyu'] {"],
])('%s tema', (_, secici) => {
  const renk = blok(secici);
  it.each(CIFTLER.flatMap(([y, l]) => l.map((z) => [y, z] as const)))(
    '%s, %s üstünde okunur',
    (y, z) => {
      expect(kontrast(renk[y] ?? '', renk[z] ?? '')).toBeGreaterThanOrEqual(4.5);
    },
  );
});
