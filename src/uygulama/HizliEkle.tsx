import { useState } from 'preact/hooks';
import { alisverisListesi, elleEkle } from '../lib/alisveris';
import { ayristir, secimUygula, type Satir } from '../lib/ayristir';
import { ara, duzle, urunler } from '../lib/katalog';
import { sikAlinanlar } from '../lib/stok';
import type { EkranOzellik } from './ortak';

const ONERI = 8;

/** Alışveriş listesine yazarak ya da tek dokunuşla ekler. */
export default function HizliEkle({ durum, bugun, degistir }: EkranOzellik) {
  const [metin, setMetin] = useState('');
  const [sorunlu, setSorunlu] = useState<Satir[]>([]);
  const aranan = duzle(metin);
  const listede = new Set(alisverisListesi(durum, bugun).map((s) => s.urun ?? duzle(s.ad)));

  const ekle = (l: Satir[]) => {
    const hazir = l.filter((s) => s.sorun === null);
    const ad = hazir.map((s) => s.ad).join(', ');
    if (hazir.length === 0 || degistir(elleEkle(durum, hazir), `${ad} listeye eklendi.`)) {
      setMetin('');
      setSorunlu(l.filter((s) => s.sorun !== null));
    }
  };
  const gonder = () => {
    if (aranan !== '') ekle(ayristir(metin, bugun));
  };

  const oneriler = (
    aranan
      ? ara(metin, ONERI)
      : [...new Set([...(durum.favoriUrunler ?? []), ...sikAlinanlar(durum.sayac ?? {})])]
  )
    .filter((id) => !listede.has(id))
    .map((id) => {
      const ad = urunler[id]?.ad ?? id;
      return { k: id, ad, yap: () => ekle(ayristir(ad, bugun)) };
    })
    .slice(0, ONERI);

  return (
    <section class="kutu">
      <form
        class="hizli"
        onSubmit={(e) => {
          e.preventDefault();
          gonder();
        }}
      >
        <label class="alan ara">
          <input
            type="text"
            aria-label="Listeye ekle"
            placeholder="Ne alacaksın?"
            autocomplete="off"
            enterkeyhint="done"
            value={metin}
            onInput={(e) => setMetin(e.currentTarget.value)}
          />
        </label>
        <button type="submit" class="kucuk-dugme" disabled={aranan === ''}>
          Ekle
        </button>
      </form>
      {sorunlu.map((s) => {
        const coz = (id: string | null) => {
          setSorunlu(sorunlu.filter((x) => x !== s));
          ekle([secimUygula(s, id, bugun)]);
        };
        return (
          <div key={s.ham}>
            <p class="kotu">
              {s.ham}: {s.sorun}
            </p>
            {s.adaylar.length > 0 && (
              <div class="cipler">
                {s.adaylar.map((id) => (
                  <button key={id} type="button" class="cip" onClick={() => coz(id)}>
                    {urunler[id]?.ad}
                  </button>
                ))}
                <button type="button" class="cip" onClick={() => coz(null)}>
                  Yeni: {s.ad}
                </button>
              </div>
            )}
          </div>
        );
      })}
      {oneriler.length > 0 && (
        <div class="cipler">
          {oneriler.map((o) => (
            <button key={o.k} type="button" class="cip" onClick={o.yap}>
              + {o.ad}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
