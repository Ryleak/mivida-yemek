import { useState } from 'preact/hooks';
import { gunBasligi, sonGun } from '../lib/gecmisGun';
import { gunKaydi, gununOgunleri, seciliKalemler } from '../lib/gunluk';
import { yemegiSec, yemekHazirla } from '../lib/ogunYemek';
import type { UygulamaTarifi } from '../lib/oneri';
import { haftaninGunu } from '../lib/program';
import GunSec from './GunSec';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';

/** Tarifi bir günün öğününe koyar: gün seçilir, öğüne dokununca iş biter. */
export default function OguneKoy({
  p: { durum, bugun, degistir },
  t,
  tarifler,
  kapat,
}: {
  p: EkranOzellik;
  t: UygulamaTarifi;
  /** Öğünde şimdi seçili olan yemeğin adı için. */
  tarifler: UygulamaTarifi[];
  /** Kaydedince de çağrılır. */
  kapat: (kaydedildi: boolean) => void;
}) {
  const [tarih, setTarih] = useState(bugun);
  const kayit = gunKaydi(durum, tarih);
  const ogunler = gununOgunleri(durum, haftaninGunu(tarih));
  return (
    <Pencere baslik="Hangi öğüne?" kapat={() => kapat(false)}>
      <GunSec
        durum={durum}
        bugun={bugun}
        secili={tarih}
        sec={setTarih}
        bas={bugun}
        son={sonGun(bugun)}
      />
      {ogunler.length === 0 && (
        <p class="soluk">Bu güne öğün yazılmamış. Önce Plan ekranında öğünlerini yaz.</p>
      )}
      {ogunler.map((o) => {
        const yendi = kayit.yenen?.includes(o.ad) ?? false;
        const simdiki =
          tarifler.find((x) => x.id === kayit.yemek?.[o.ad])?.ad ??
          seciliKalemler(o, kayit)
            .map((k) => k.ad)
            .join(', ');
        return (
          <button
            key={o.ad}
            type="button"
            class="kart"
            disabled={yendi}
            onClick={() => {
              if (
                degistir(
                  yemegiSec(durum, tarih, o, yemekHazirla(o, t)),
                  `${gunBasligi(tarih, bugun)}, ${o.ad}: ${t.ad}.`,
                )
              )
                kapat(true);
            }}
          >
            <span>
              <b>{o.ad}</b>
              <small>{yendi ? 'Yendi' : `Şimdi: ${simdiki}`}</small>
            </span>
          </button>
        );
      })}
      <p class="soluk">O öğündeki yemeğin yerine geçer; eksiği alışveriş listene düşer.</p>
    </Pencere>
  );
}
