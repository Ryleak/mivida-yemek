import { useState } from 'preact/hooks';
import { ARTAN_GUN, pisenPorsiyon } from '../lib/artan';
import { gunKaydi, gununOgunleri } from '../lib/gunluk';
import type { UygulamaTarifi } from '../lib/oneri';
import { pisirVeYe } from '../lib/pisirVeYe';
import { haftaninGunu } from '../lib/program';
import type { Ihtiyac } from '../lib/stok';
import { tarifMakro } from '../lib/diyet';
import { MakroSatiri } from './Ogunler';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';
import { titret } from './titret';

/** "Pişirdim": hangi öğünde yendiğini sorar; kalorisi o güne yazılır. */
export default function PisirdimPencere({
  p: { durum, bugun, degistir },
  t,
  malzemeler,
  kapat,
}: {
  p: EkranOzellik;
  t: UygulamaTarifi;
  /** Pişen miktarın tamamı; stoktan bu düşer. */
  malzemeler: Ihtiyac[];
  /** Kaydedince de çağrılır. */
  kapat: (kaydedildi: boolean) => void;
}) {
  const yenen = gunKaydi(durum, bugun).yenen ?? [];
  const ogunler = gununOgunleri(durum, haftaninGunu(bugun)).filter((o) => !yenen.includes(o.ad));
  const pisen = pisenPorsiyon(t, malzemeler);
  const [kalan, setKalan] = useState(pisen - 1);
  const yaz = (nerede: Parameters<typeof pisirVeYe>[4], metin: string, artan = kalan) => {
    const son = artan > 0 ? `${metin} ${artan} porsiyon buzdolabında.` : metin;
    if (!degistir(pisirVeYe(durum, bugun, t, malzemeler, nerede, undefined, artan), son)) return;
    titret();
    kapat(true);
  };
  return (
    <Pencere baslik="Hangi öğünde yedin?" kapat={() => kapat(false)}>
      <p class="soluk">{t.ad}, bir porsiyon. Malzemelerin hepsi mutfaktan düşer.</p>
      <MakroSatiri makro={tarifMakro(t, durum.besin)} />
      <div class="artan">
        <h3 id="artan-baslik">Kaç porsiyon kaldı?</h3>
        <div class="adim" role="group" aria-labelledby="artan-baslik">
          <button
            type="button"
            aria-label="Kalanı azalt"
            disabled={kalan === 0}
            onClick={() => setKalan(kalan - 1)}
          >
            −
          </button>
          <b aria-live="polite">{kalan === 0 ? 'Kalmadı' : `${kalan} porsiyon`}</b>
          <button
            type="button"
            aria-label="Kalanı artır"
            disabled={kalan >= 20}
            onClick={() => setKalan(kalan + 1)}
          >
            +
          </button>
        </div>
        <p class="soluk">Kalan buzdolabına girer, {ARTAN_GUN} gün içinde öğünlerinde çıkar.</p>
      </div>
      {ogunler.map((o) => (
        <button
          key={o.ad}
          type="button"
          class="dugme"
          onClick={() => yaz(o, `${o.ad}: ${t.ad} yendi.`)}
        >
          {o.ad}
        </button>
      ))}
      <button
        type="button"
        class={ogunler.length > 0 ? 'dugme ikincil' : 'dugme'}
        onClick={() => yaz('ek', `${t.ad} bugüne yazıldı.`)}
      >
        Plan dışında yedim
      </button>
      <button
        type="button"
        class="dugme ikincil"
        onClick={() => yaz(null, `${t.ad} pişti.`, Math.max(pisen, kalan))}
      >
        Pişirdim, henüz yemedim
      </button>
    </Pencere>
  );
}
