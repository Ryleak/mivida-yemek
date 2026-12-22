import { useState } from 'preact/hooks';
import {
  ekAdimi,
  ekAra,
  ekElle,
  ekMakro,
  ekSec,
  ekYe,
  mutfaktaVar,
  sonEkler,
  type EkSecim,
} from '../lib/ekYemek';
import { miktarYaz } from '../lib/katalog';
import { sikAlinanlar } from '../lib/stok';
import { yenir } from '../lib/diyet';
import Cizim from './Cizim';
import MiktarGirdi from './MiktarGirdi';
import { MakroSatiri } from './Ogunler';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';
import { titret } from './titret';

/** Plan dışında yeneni yazar: katalogdan seçilir ya da kalorisi elle girilir. */
export default function EkPencere({
  durum,
  bugun,
  degistir,
  kapat,
}: EkranOzellik & { kapat: () => void }) {
  const [metin, setMetin] = useState('');
  const [secim, setSecim] = useState<EkSecim | null>(null);
  const [mutfaktan, setMutfaktan] = useState(true);
  const [kcal, setKcal] = useState('');
  const [protein, setProtein] = useState('');
  const sonlar = sonEkler(durum);
  const bulunan = ekAra(metin, bugun);
  const oneriler =
    metin.trim() !== ''
      ? bulunan
      : sikAlinanlar(durum.sayac ?? {}, 20)
          .filter((id) => yenir(id) && !sonlar.some((e) => e.urun === id))
          .slice(0, 6)
          .map((id) => ekSec(id));

  const sayi = (s: string) => (s.trim() === '' ? 0 : Number(s.replace(',', '.')));
  const elleTamam =
    sayi(kcal) > 0 && sayi(kcal) <= 5000 && sayi(protein) >= 0 && sayi(protein) <= 400;
  const varMi = secim !== null && mutfaktaVar(durum, secim, bugun);

  const kaydet = () => {
    const [yeni, ad] = secim
      ? [ekYe(durum, bugun, secim, varMi && mutfaktan), secim.ad]
      : [
          ekElle(durum, bugun, { ad: metin, kcal: sayi(kcal), protein: sayi(protein) }),
          metin.trim() || 'Atıştırmalık',
        ];
    if (!degistir(yeni, `${ad} yazıldı${varMi && mutfaktan ? ', stoktan düşüldü' : ''}.`)) return;
    titret();
    kapat();
  };

  return (
    <Pencere
      baslik={secim ? secim.ad : 'Başka ne yedin?'}
      kapat={kapat}
      tam
      geri={secim ? () => setSecim(null) : undefined}
      ust={
        !secim && (
          <label class="alan ara">
            <input
              type="search"
              aria-label="Ne yedin?"
              placeholder="2 muz, 30 g badem, ayran"
              autocomplete="off"
              enterkeyhint="search"
              value={metin}
              onInput={(e) => setMetin(e.currentTarget.value)}
            />
          </label>
        )
      }
      alt={
        <button
          type="button"
          class="dugme"
          disabled={secim ? !(secim.miktar > 0) : !elleTamam}
          onClick={kaydet}
        >
          {secim ? 'Yedim' : 'Yazdığımı kaydet'}
        </button>
      }
    >
      {secim ? (
        <>
          <div class="resim">
            <Cizim urun={secim.urun} />
          </div>
          <MiktarGirdi
            ad={secim.ad}
            miktar={secim.miktar}
            birim={secim.birim}
            adim={ekAdimi(secim)}
            yap={(miktar) => setSecim({ ...secim, miktar })}
          />
          <MakroSatiri makro={ekMakro(durum, secim)} />
          {varMi && (
            <label class="secim-satir">
              <input
                type="checkbox"
                checked={mutfaktan}
                onChange={(e) => setMutfaktan(e.currentTarget.checked)}
              />
              <span>
                <b>Mutfaktan düş</b>
                <small>Dışarıda yediysen işareti kaldır</small>
              </span>
            </label>
          )}
        </>
      ) : (
        <>
          {metin.trim() === '' && sonlar.length > 0 && (
            <EkListe
              baslik="Son yazdıkların"
              liste={sonlar.map((e) => ({
                k: e.id,
                urun: e.urun,
                ad: e.ad,
                alt: `${e.urun ? `${miktarYaz(e.miktar, e.birim)} · ` : ''}${Math.round(e.kcal)} kcal`,
                sec: () => {
                  if (e.urun) return setSecim(ekSec(e.urun, e.miktar));
                  setMetin(e.ad);
                  setKcal(String(e.kcal));
                  setProtein(String(e.protein));
                },
              }))}
            />
          )}
          {oneriler.length > 0 && (
            <EkListe
              baslik={metin.trim() === '' ? 'Sık aldıkların' : 'Bulunanlar'}
              liste={oneriler.map((s) => ({
                k: s.urun,
                urun: s.urun,
                ad: s.ad,
                alt: `${miktarYaz(s.miktar, s.birim)} · ${ekMakro(durum, s).kcal} kcal`,
                sec: () => setSecim(s),
              }))}
            />
          )}
          <div class="ek-elle">
            <h3>{metin.trim() !== '' ? `“${metin.trim()}” listede yoksa` : 'Listede yoksa'}</h3>
            <p class="soluk">Paketteki ya da tahmini kalorisini yaz.</p>
            <div class="ikili">
              <label class="alan">
                Kalori
                <input
                  type="text"
                  inputMode="numeric"
                  autocomplete="off"
                  value={kcal}
                  onInput={(e) => setKcal(e.currentTarget.value)}
                />
              </label>
              <label class="alan">
                Protein, g
                <input
                  type="text"
                  inputMode="numeric"
                  autocomplete="off"
                  placeholder="bilmiyorsan boş"
                  value={protein}
                  onInput={(e) => setProtein(e.currentTarget.value)}
                />
              </label>
            </div>
          </div>
        </>
      )}
    </Pencere>
  );
}

function EkListe({
  baslik,
  liste,
}: {
  baslik: string;
  liste: { k: string; urun: string | null; ad: string; alt: string; sec: () => void }[];
}) {
  return (
    <section class="ek-liste">
      <h3>{baslik}</h3>
      <ul class="liste">
        {liste.map((x) => (
          <li key={x.k}>
            <button type="button" class="satir" onClick={x.sec}>
              <Cizim urun={x.urun} />
              <span>
                <b>{x.ad}</b>
                <small>{x.alt}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
