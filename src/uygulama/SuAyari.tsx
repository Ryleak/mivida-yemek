import { bardak, suHedefi, suYaz } from '../lib/takip';
import type { EkranOzellik } from './ortak';

const BARDAKLAR = [200, 250, 330, 500];
const SU_HEDEFLERI = Array.from({ length: 15 }, (_, i) => 1500 + i * 250);

/** Bugün ekranındaki su kutusunun bardak boyu ve günlük hedefi. */
export default function SuAyari({ durum, degistir }: EkranOzellik) {
  const kendiliginden = suHedefi({ ...durum, su: { ...durum.su, hedef: undefined } });
  const yaz = (su: { bardak?: number; hedef?: number | undefined }) =>
    degistir({ ...durum, su: { ...durum.su, ...su } }, 'Su ayarı kaydedildi.');
  return (
    <section class="kutu">
      <h2>Su</h2>
      <p class="soluk">
        Bugün ekranındaki su kutusuna her dokunuş bir bardak ekler. Hedef, kilon girilmişse ona göre
        (kilo başına 35 ml) hesaplanır; genel bir başlangıç değeridir, istersen değiştir.
      </p>
      <label class="alan">
        Bir bardak
        <select
          value={bardak(durum)}
          onChange={(e) => yaz({ bardak: Number(e.currentTarget.value) })}
        >
          {BARDAKLAR.map((n) => (
            <option key={n} value={n}>
              {n} ml
            </option>
          ))}
        </select>
      </label>
      <label class="alan">
        Günlük hedef
        <select
          value={durum.su?.hedef ?? 0}
          onChange={(e) => {
            const n = Number(e.currentTarget.value);
            yaz({ hedef: n > 0 ? n : undefined });
          }}
        >
          <option value={0}>Kendiliğinden ({suYaz(kendiliginden)})</option>
          {SU_HEDEFLERI.map((n) => (
            <option key={n} value={n}>
              {suYaz(n)}
            </option>
          ))}
        </select>
      </label>
    </section>
  );
}
