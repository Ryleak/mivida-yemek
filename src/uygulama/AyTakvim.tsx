import { useRef, useState } from 'preact/hooks';
import type { Durum } from '../lib/depo';
import { ilkGun, sonGun } from '../lib/gecmisGun';
import { GUN_KISA, HAFTA } from '../lib/program';
import { yenenToplam } from '../lib/takip';
import { ayEkle, ayGunleri, ayi, ayOzeti } from '../lib/takvimGun';
import { gunEtiketi, GunHalka } from './GunSec';
import Pencere from './Pencere';
import { useYatay } from './useYatay';

const ayYaz = (ay: string) =>
  new Date(`${ay}-01T00:00:00`).toLocaleDateString('tr', { month: 'long', year: 'numeric' });

/** Aylık takvim; güne dokununca o gün açılır. */
export default function AyTakvim({
  durum,
  bugun,
  secili,
  sec,
  kapat,
}: {
  durum: Durum;
  bugun: string;
  secili: string;
  sec: (tarih: string) => void;
  kapat: () => void;
}) {
  const [ay, setAy] = useState(ayi(secili));
  const ref = useRef<HTMLDivElement>(null);
  const [bas, son] = [ilkGun(bugun), sonGun(bugun)];
  const olur = (yon: 1 | -1) => (yon < 0 ? ay > ayi(bas) : ay < ayi(son));
  const { tutamak, ilerle } = useYatay(ref, ay, { olur, gec: (yon) => setAy(ayEkle(ay, yon)) });
  const ozet = ayOzeti(durum, ay, bugun);
  const git = (t: string) => {
    sec(t);
    kapat();
  };
  return (
    <Pencere
      baslik="Takvim"
      kapat={kapat}
      alt={
        <button type="button" class="dugme" onClick={() => git(bugun)}>
          Bugüne git
        </button>
      }
    >
      <div class="ay-ust">
        <h3 aria-live="polite">{ayYaz(ay)}</h3>
        {([-1, 1] as const).map((yon) => (
          <button
            key={yon}
            type="button"
            class="yuvar"
            aria-label={yon < 0 ? 'Önceki ay' : 'Sonraki ay'}
            disabled={!olur(yon)}
            onClick={() => ilerle(yon)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={yon < 0 ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
            </svg>
          </button>
        ))}
      </div>
      <div class="ay-adlar" aria-hidden="true">
        {HAFTA.map((g) => (
          <span key={g}>{GUN_KISA[g]}</span>
        ))}
      </div>
      <div class="ay-kap" ref={ref} {...tutamak}>
        <div class="sayfalar">
          {[-1, 0, 1].map((n) => {
            const a = ayEkle(ay, n);
            return (
              <div key={a} class="ay" data-yer={n} inert={n !== 0}>
                {ayGunleri(a).map((t, i) => {
                  if (t === null) return <span key={i} />;
                  const kcal = t <= bugun && durum.gunluk?.[t] ? yenenToplam(durum, t).kcal : 0;
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={t === secili}
                      aria-current={t === bugun ? 'date' : undefined}
                      aria-label={`${gunEtiketi(durum, t)}${kcal > 0 ? `, ${kcal} kcal` : ''}`}
                      disabled={t < bas || t > son}
                      onClick={() => git(t)}
                    >
                      <GunHalka durum={durum} tarih={t} />
                      <small>{kcal > 0 ? kcal.toLocaleString('tr') : ''}</small>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      <p class="soluk ay-ozet">
        {ozet.gun === 0
          ? 'Bu ayda yenen öğün kaydı yok. Halka, günün öğünleri yendikçe dolar.'
          : `${ozet.gun} gün kayıtlı${ozet.kcal === null ? '' : `, günde ortalama ${ozet.kcal.toLocaleString('tr')} kcal`}.`}
      </p>
    </Pencere>
  );
}
