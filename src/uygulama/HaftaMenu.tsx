import { useMemo, useState } from 'preact/hooks';
import { gunBasligi } from '../lib/gecmisGun';
import { haftaMenusu, haftaninOgunleri, menuyuYaz } from '../lib/haftaMenu';
import type { Suzgec } from '../lib/ogunYemek';
import type { UygulamaTarifi } from '../lib/oneri';
import { PROTEINLER, proteinKaynagi, type Protein } from '../lib/protein';
import { tarifListesi } from './Ogunler';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';
import ProteinSec from './ProteinSec';
import SekilSec from './SekilSec';
import SureSec from './SureSec';
import Tabak from './Tabak';

/** Seçilen öğün için yedi güne yemek önerir; onaylanınca günlerine yazar. */
export default function HaftaMenu({
  durum,
  bugun,
  degistir,
  site,
  kapat,
}: EkranOzellik & { site: UygulamaTarifi[] | null; kapat: () => void }) {
  const ogunler = haftaninOgunleri(durum, bugun);
  const [ad, setAd] = useState(() => ogunler.find((o) => /akşam/i.test(o)) ?? ogunler.at(-1) ?? '');
  const [kaynak, setKaynak] = useState<Protein | null>(null);
  const [sure, setSure] = useState<number | null>(null);
  const [sekil, setSekil] = useState<Suzgec | null>(null);
  const [kaydir, setKaydir] = useState(0);
  const menu = useMemo(
    () =>
      site
        ? haftaMenusu(durum, bugun, ad, tarifListesi(durum, site), { kaynak, sure, sekil }, kaydir)
        : [],
    [durum, bugun, site, ad, kaynak, sure, sekil, kaydir],
  );
  const yeni = menu.filter((g) => g.yemek && !g.secili).length;
  return (
    <Pencere
      baslik="Haftanın yemekleri"
      kapat={kapat}
      tam
      alt={
        <div class="ikili">
          <button
            type="button"
            class="dugme ikincil"
            disabled={yeni === 0}
            onClick={() => setKaydir(kaydir + 1)}
          >
            Başka öner
          </button>
          <button
            type="button"
            class="dugme"
            disabled={yeni === 0}
            onClick={() => {
              if (
                degistir(
                  menuyuYaz(durum, menu),
                  `${yeni} güne yemek kondu, eksikler alışveriş listesinde.`,
                )
              )
                kapat();
            }}
          >
            Plana koy
          </button>
        </div>
      }
    >
      <div class="ikili">
        <label class="alan">
          Öğün
          <select value={ad} onChange={(e) => setAd(e.currentTarget.value)}>
            {ogunler.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </label>
        <ProteinSec deger={kaynak} sec={setKaynak} />
      </div>
      <div class="ikili">
        <SekilSec deger={sekil} sec={setSekil} />
        <SureSec deger={sure} sec={setSure} />
      </div>
      {site === null && <p class="soluk">Tarifler yükleniyor…</p>}
      <ul class="liste">
        {menu.map(({ tarih, yemek, secili }) => {
          const k = yemek && proteinKaynagi(yemek.tarif);
          return (
            <li key={tarih} class="satir">
              <Tabak urunler={yemek?.malzemeler.map((m) => m.urun) ?? []} />
              <span>
                <small class="soluk">{gunBasligi(tarih, bugun)}</small>
                <b>{yemek?.tarif.ad ?? 'Uyan yemek yok'}</b>
                {yemek && (
                  <small class="soluk">
                    {[
                      secili && 'Sen seçtin',
                      `${yemek.tarif.sure} dk`,
                      `${yemek.makro(durum.besin).kcal} kcal`,
                      k && PROTEINLER[k],
                      !secili && !yemek.eslesti && 'Plandakinin yerine',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </small>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <p class="soluk">Kendi seçtiğin günlere dokunulmaz. Tek günü değiştirmek için öğününü aç.</p>
    </Pencere>
  );
}
