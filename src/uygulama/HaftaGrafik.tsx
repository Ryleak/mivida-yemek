import { useState } from 'preact/hooks';
import { gunBasligi } from '../lib/gecmisGun';
import { GUN_KISA, haftaninGunu, type Makro } from '../lib/program';
import type { BesinGunu } from '../lib/takip';

const OLCU = { kcal: ['Kalori', 'kcal'], protein: ['Protein', 'g'] } as const;
type Olcu = keyof typeof OLCU;
const YUKSEK = 84;

/** Haftanın günlük kalorisi ya da proteini; çizgi hedeftir. Güne dokununca değeri yazar. */
export default function HaftaGrafik({
  gunler,
  hedef,
  bugun,
}: {
  gunler: BesinGunu[];
  hedef: Makro | null;
  bugun: string;
}) {
  const [olcu, setOlcu] = useState<Olcu>('kcal');
  const [secili, setSecili] = useState<string | null>(null);
  const [ad, birim] = OLCU[olcu];
  const h = hedef?.[olcu] ?? 0;
  const enCok = Math.max(...gunler.map((g) => g[olcu]), h, 1);
  const g =
    gunler.find((x) => x.tarih === secili) ?? gunler.findLast((x) => x[olcu] > 0) ?? gunler[0];
  const y = (n: number) => 6 + YUKSEK * (1 - n / enCok);
  return (
    <figure class="hafta-grafik">
      <div class="secenek" role="group" aria-label="Ne gösterilsin">
        {(Object.keys(OLCU) as Olcu[]).map((k) => (
          <button key={k} type="button" aria-pressed={k === olcu} onClick={() => setOlcu(k)}>
            {OLCU[k][0]}
          </button>
        ))}
      </div>
      {g && (
        <figcaption aria-live="polite">
          <b>
            {g[olcu].toLocaleString('tr')} {birim}
          </b>
          <span class="soluk">
            {gunBasligi(g.tarih, bugun)}
            {h > 0 && `, hedef ${h.toLocaleString('tr')}`}
          </span>
        </figcaption>
      )}
      <div class="grafik-gunler">
        {gunler.map((x) => (
          <button
            key={x.tarih}
            type="button"
            aria-pressed={x === g}
            aria-label={`${gunBasligi(x.tarih, bugun)}: ${ad} ${x[olcu]} ${birim}`}
            onClick={() => setSecili(x.tarih)}
          >
            <svg viewBox="0 0 40 92" preserveAspectRatio="none" aria-hidden="true">
              <rect x="6" width="28" y={y(x[olcu])} height={90 - y(x[olcu])} />
              {h > 0 && <path d={`M0 ${y(h)}H40`} />}
            </svg>
            {GUN_KISA[haftaninGunu(x.tarih)]}
          </button>
        ))}
      </div>
    </figure>
  );
}
