import { bosDurum } from '../lib/depo';
import type { EkranOzellik } from './ortak';

/** Örnekle gezilirken: temizleyip kendi verisine geçme ya da örneği sahiplenme. */
export default function OrnekUyarisi({
  durum,
  degistir,
  temizlenince,
}: EkranOzellik & { temizlenince?: () => void }) {
  if (!durum.ornek) return null;
  return (
    <section class="ornek-serit" aria-label="Örnek veri">
      <b>Örnek veri</b>
      <button
        type="button"
        class="kucuk-dugme"
        onClick={() => {
          temizlenince?.();
          degistir(bosDurum(), 'Örnek veri temizlendi.');
        }}
      >
        Temizle
      </button>
      <button
        type="button"
        class="kucuk-dugme"
        onClick={() => degistir({ ...durum, ornek: undefined }, 'Veriler artık senin.')}
      >
        Benim olsun
      </button>
    </section>
  );
}
