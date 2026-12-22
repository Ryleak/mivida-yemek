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
  const yaz = (nerede: Parameters<typeof pisirVeYe>[4], metin: string) => {
    if (!degistir(pisirVeYe(durum, bugun, t, malzemeler, nerede), metin)) return;
    titret();
    kapat(true);
  };
  return (
    <Pencere baslik="Hangi öğünde yedin?" kapat={() => kapat(false)}>
      <p class="soluk">{t.ad}, bir porsiyon. Malzemelerin hepsi stoktan düşer.</p>
      <MakroSatiri makro={tarifMakro(t, durum.besin)} />
      {ogunler.map((o) => (
        <button
          key={o.ad}
          type="button"
          class="dugme"
          onClick={() => yaz(o, `${o.ad}: ${t.ad} yendi, stoktan düşüldü.`)}
        >
          {o.ad}
        </button>
      ))}
      <button
        type="button"
        class={ogunler.length > 0 ? 'dugme ikincil' : 'dugme'}
        onClick={() => yaz('ek', `${t.ad} bugüne yazıldı, stoktan düşüldü.`)}
      >
        Plan dışında yedim
      </button>
      <button
        type="button"
        class="dugme ikincil"
        onClick={() => yaz(null, `${t.ad} pişti, stoktan düşüldü.`)}
      >
        Pişirdim, henüz yemedim
      </button>
    </Pencere>
  );
}
