import type { RefObject } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { lastik, savrulma, yayAdim, type Yay } from '../lib/yay';

/** Bu kadar oynamadan sürükleme sayılmaz; dokunuşlar düğmeye gider. */
const ESIK = 8;
const HIZ_SURESI = 100;

/**
 * Alttan açılan pencerenin hareketi: yayla açılır ve geldiği yere iner. `surukle` açıksa
 * başlığından tutulup indirilir; hareket sürerken de tutulabilir, parmağın hızıyla devam eder.
 */
export function useCekmece(
  ref: RefObject<HTMLDialogElement | null>,
  { surukle, engel }: { surukle: boolean; engel: () => boolean },
) {
  const yay = useRef<Yay>({ x: 0, v: 0 });
  const kare = useRef(0);
  const emniyet = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tutus = useRef<{ y: number; bas: number; aktif: boolean; iz: [number, number][] } | null>(
    null,
  );

  const boy = () => ref.current?.offsetHeight ?? 1;
  const ciz = (x: number) => {
    const d = ref.current;
    if (!d) return;
    d.style.transform = x === 0 ? '' : `translateY(${x}px)`;
    d.style.setProperty('--perde', String(Math.min(1, Math.max(0, 1 - x / boy()))));
  };
  const dur = () => {
    cancelAnimationFrame(kare.current);
    clearTimeout(emniyet.current);
  };
  const git = (hedef: number, bitince?: () => void) => {
    dur();
    const bitir = () => {
      dur();
      yay.current = { x: hedef, v: 0 };
      ciz(hedef);
      bitince?.();
    };
    // Arka plandaki sayfada kare gelmez; pencere yarı yolda kalmasın.
    if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return bitir();
    emniyet.current = setTimeout(bitir, 900);
    let once = performance.now();
    const adim = (simdi: number) => {
      yay.current = yayAdim(yay.current, hedef, Math.min(0.3, (simdi - once) / 1000));
      once = simdi;
      const { x, v } = yay.current;
      // Ekranın altına inince beklemeden kapanır.
      if ((hedef > 0 && x >= hedef - 1) || (Math.abs(x - hedef) < 0.5 && Math.abs(v) < 20))
        return bitir();
      ciz(x);
      kare.current = requestAnimationFrame(adim);
    };
    kare.current = requestAnimationFrame(adim);
  };

  const kapan = () => git(boy(), () => ref.current?.close());

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) {
      d.showModal();
      yay.current = { x: boy(), v: 0 };
      ciz(yay.current.x);
      git(0);
    }
    return dur;
  }, []);

  const birak = (e: PointerEvent) => {
    const t = tutus.current;
    tutus.current = null;
    if (!t) return;
    if (!t.aktif) {
      // Hareket sürerken yalnız dokunulduysa kaldığı yerden sürer.
      if (t.bas !== 0) git(0);
      return;
    }
    const ilk = t.iz.find(([z]) => e.timeStamp - z <= HIZ_SURESI);
    const sure = ilk ? e.timeStamp - ilk[0] : 0;
    const v = ilk && sure > 0 ? ((e.clientY - ilk[1]) / sure) * 1000 : 0;
    yay.current.v = v;
    const insin = e.type !== 'pointercancel' && yay.current.x + savrulma(v) > boy() / 2;
    if (insin && !engel()) kapan();
    else git(0);
  };

  const tutamak = surukle
    ? {
        onPointerDown: (e: PointerEvent) => {
          if (e.button !== 0 || (e.target as Element).closest('input, select, textarea')) return;
          dur();
          tutus.current = { y: e.clientY, bas: yay.current.x, aktif: false, iz: [] };
        },
        onPointerMove: (e: PointerEvent) => {
          const t = tutus.current;
          if (!t) return;
          if (!t.aktif) {
            if (Math.abs(e.clientY - t.y) < ESIK) return;
            t.aktif = true;
            // Eşik kadar sıçramasın; parmak bu noktadan tutmuş sayılır.
            t.y = e.clientY;
            (e.currentTarget as Element).setPointerCapture(e.pointerId);
          }
          t.iz.push([e.timeStamp, e.clientY]);
          const x = t.bas + e.clientY - t.y;
          yay.current = { x: x < 0 ? -lastik(-x, boy()) : x, v: 0 };
          ciz(yay.current.x);
        },
        onPointerUp: birak,
        onPointerCancel: birak,
      }
    : {};

  return { kapan, tutamak };
}
