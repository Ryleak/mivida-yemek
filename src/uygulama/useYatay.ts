import type { RefObject } from 'preact';
import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { lastik, savrulma, yayAdim, type Yay } from '../lib/yay';

const ESIK = 10;
const HIZ_SURESI = 100;

/**
 * Yan yana duran sayfalar (hafta, ay) parmakla çekilir: parmağı birebir izler, hızıyla devam eder,
 * yolda yeniden tutulabilir. `anahtar` değişince yeni sayfa geldiği yönden yerine oturur.
 */
export function useYatay(
  ref: RefObject<HTMLElement | null>,
  anahtar: string,
  { olur, gec }: { olur: (yon: 1 | -1) => boolean; gec: (yon: 1 | -1) => void },
) {
  const yay = useRef<Yay>({ x: 0, v: 0 });
  const kare = useRef(0);
  const bekleyen = useRef(0);
  const surukledi = useRef(false);
  const tutus = useRef<{
    x: number;
    y: number;
    bas: number;
    on: boolean;
    iz: [number, number][];
  } | null>(null);
  const en = () => ref.current?.clientWidth || 1;
  const ciz = () => {
    const serit = ref.current?.firstElementChild as HTMLElement | null | undefined;
    if (serit) serit.style.transform = yay.current.x === 0 ? '' : `translateX(${yay.current.x}px)`;
  };
  const dur = () => cancelAnimationFrame(kare.current);
  const otur = () => {
    dur();
    const bitir = () => {
      yay.current = { x: 0, v: 0 };
      ciz();
    };
    // Arka plandaki sayfada kare gelmez; şerit yarı yolda kalmasın.
    if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return bitir();
    let once = performance.now();
    const adim = (simdi: number) => {
      yay.current = yayAdim(yay.current, 0, Math.min(0.1, (simdi - once) / 1000), 1, 0.35);
      once = simdi;
      if (Math.abs(yay.current.x) < 0.5 && Math.abs(yay.current.v) < 20) return bitir();
      ciz();
      kare.current = requestAnimationFrame(adim);
    };
    kare.current = requestAnimationFrame(adim);
  };

  useLayoutEffect(() => {
    if (bekleyen.current === 0) return;
    // İçerik bir sayfa kaydı; ekranda görünen yer değişmesin.
    yay.current.x += bekleyen.current * en();
    bekleyen.current = 0;
    ciz();
    otur();
  }, [anahtar]);
  useEffect(() => dur, []);

  const ilerle = (yon: 1 | -1) => {
    if (!olur(yon)) return otur();
    bekleyen.current = yon;
    gec(yon);
  };

  const birak = (e: PointerEvent) => {
    const t = tutus.current;
    tutus.current = null;
    if (!t) return;
    if (!t.on) {
      if (yay.current.x !== 0) otur();
      return;
    }
    const ilk = t.iz.find(([z]) => e.timeStamp - z <= HIZ_SURESI);
    const sure = ilk ? e.timeStamp - ilk[0] : 0;
    const v = ilk && sure > 0 ? ((e.clientX - ilk[1]) / sure) * 1000 : 0;
    yay.current.v = v;
    const varis = yay.current.x + savrulma(v);
    if (e.type === 'pointercancel' || Math.abs(varis) < en() / 2) otur();
    else ilerle(varis < 0 ? 1 : -1);
  };

  return {
    ilerle,
    tutamak: {
      onPointerDown: (e: PointerEvent) => {
        surukledi.current = false;
        if (e.button !== 0) return;
        dur();
        tutus.current = { x: e.clientX, y: e.clientY, bas: yay.current.x, on: false, iz: [] };
      },
      onPointerMove: (e: PointerEvent) => {
        const t = tutus.current;
        if (!t) return;
        if (!t.on) {
          const dx = Math.abs(e.clientX - t.x);
          if (dx < ESIK || dx < Math.abs(e.clientY - t.y)) return;
          t.on = true;
          surukledi.current = true;
          t.x = e.clientX;
          (e.currentTarget as Element).setPointerCapture(e.pointerId);
        }
        t.iz.push([e.timeStamp, e.clientX]);
        const x = t.bas + e.clientX - t.x;
        yay.current = {
          x: x === 0 || olur(x < 0 ? 1 : -1) ? x : Math.sign(x) * lastik(Math.abs(x), en()),
          v: 0,
        };
        ciz();
      },
      onPointerUp: birak,
      onPointerCancel: birak,
      // Sürükleme bitince parmağın altındaki güne dokunulmuş sayılmaz.
      onClickCapture: (e: Event) => {
        if (!surukledi.current) return;
        surukledi.current = false;
        e.stopPropagation();
        e.preventDefault();
      },
    },
  };
}
