import { useRef } from 'preact/hooks';
import type { Durum } from '../lib/depo';
import { araya, ilkGun, sonGun } from '../lib/gecmisGun';
import { GUN_KISA, haftaninGunu } from '../lib/program';
import { gunDolulugu, haftaGunleri } from '../lib/takvimGun';
import { gunEkle } from '../lib/tarih';
import { useYatay } from './useYatay';

const CEVRE = 2 * Math.PI * 17;

export const gunYaz = (tarih: string) =>
  new Date(`${tarih}T00:00:00`).toLocaleDateString('tr', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

/** Günün sayısı; çevresindeki halka öğünlerin ne kadarının yendiğini gösterir. */
export function GunHalka({ durum, tarih }: { durum: Durum; tarih: string }) {
  const { oran } = gunDolulugu(durum, tarih);
  return (
    <svg class={`halka ${oran === 1 ? 'tam' : ''}`} viewBox="0 0 40 40" aria-hidden="true">
      {oran !== null && <circle class="halka-iz" cx="20" cy="20" r="17" />}
      {oran !== null && oran > 0 && (
        <circle
          class="halka-dolu"
          cx="20"
          cy="20"
          r="17"
          transform="rotate(-90 20 20)"
          stroke-dasharray={CEVRE}
          stroke-dashoffset={CEVRE * (1 - oran)}
        />
      )}
      <text x="20" y="25">
        {Number(tarih.slice(8))}
      </text>
    </svg>
  );
}

export function gunEtiketi(durum: Durum, tarih: string): string {
  const { yenen, toplam } = gunDolulugu(durum, tarih);
  return `${gunYaz(tarih)}, ${toplam === 0 ? 'öğün yok' : `${toplam} öğünün ${yenen} tanesi yendi`}`;
}

/** Hafta şeridi: yedi gün ekrana sığar, haftalar arasında parmakla kaydırılır. */
export default function GunSec({
  durum,
  bugun,
  secili,
  sec,
  bas,
  son,
}: {
  durum: Durum;
  bugun: string;
  secili: string;
  sec: (tarih: string) => void;
  /** Kaydırarak gidilebilen ilk ve son gün; şeritteki öbür günlere yine dokunulur. */
  bas: string;
  son: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const hafta = haftaGunleri(secili);
  const pzt = hafta[0] ?? secili;
  const { tutamak } = useYatay(ref, pzt, {
    olur: (yon) => (yon < 0 ? pzt > bas : gunEkle(pzt, 7) <= son),
    gec: (yon) => sec(araya(gunEkle(secili, 7 * yon), bas, son)),
  });
  return (
    <div class="hafta" ref={ref} role="group" aria-label="Haftanın günleri" {...tutamak}>
      <div class="sayfalar">
        {[-1, 0, 1].map((n) => (
          <div key={gunEkle(pzt, 7 * n)} class="hafta-sayfa" data-yer={n} inert={n !== 0}>
            {hafta.map((h) => {
              const t = gunEkle(h, 7 * n);
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={t === secili}
                  aria-current={t === bugun ? 'date' : undefined}
                  aria-label={gunEtiketi(durum, t)}
                  disabled={t < ilkGun(bugun) || t > sonGun(bugun)}
                  onClick={() => sec(t)}
                >
                  <span>{GUN_KISA[haftaninGunu(t)]}</span>
                  <GunHalka durum={durum} tarih={t} />
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
