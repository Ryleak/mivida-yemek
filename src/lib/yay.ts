/** Yayın o anki yeri (px) ve hızı (px/sn). */
export interface Yay {
  x: number;
  v: number;
}

/**
 * Yayı `dt` saniye ilerletir. Süresi sabit değildir: nerede ve hangi hızda olursa olsun
 * hedefe oradan gider, yolda tutulup bırakılabilir. `sonum` 1 iken hedefi aşmadan durur;
 * `tepki` küçüldükçe hızlanır.
 */
export function yayAdim({ x, v }: Yay, hedef: number, dt: number, sonum = 1, tepki = 0.3): Yay {
  const w = (2 * Math.PI) / tepki;
  // Kare atlansa da hesap dağılmasın diye küçük adımlara bölünür.
  const adim = Math.max(1, Math.ceil(dt / 0.004));
  const h = dt / adim;
  for (let i = 0; i < adim; i++) {
    v += (-2 * sonum * w * v - w * w * (x - hedef)) * h;
    x += v * h;
  }
  return { x, v };
}

/** Parmak bırakılınca hareketin kendiliğinden gideceği yol (kaydırma yavaşlaması gibi). */
export const savrulma = (v: number, yavaslama = 0.998): number =>
  ((v / 1000) * yavaslama) / (1 - yavaslama);

/** Sınırın dışına çekildikçe direnç artar. */
export const lastik = (asim: number, boyut: number, k = 0.55): number =>
  (asim * boyut * k) / (boyut + k * Math.abs(asim));
