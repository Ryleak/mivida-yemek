import { useState } from 'preact/hooks';
import { miktarAdimi } from '../lib/ayristir';
import { ara, miktarYaz, urunler } from '../lib/katalog';
import { sikAlinanlar } from '../lib/stok';
import Cizim from './Cizim';
import MiktarGirdi from './MiktarGirdi';
import type { EkranOzellik } from './ortak';

/** Azalınca alışverişe kendiliğinden giren ürünler ve en az miktarları. */
export default function EnAz({ durum, degistir }: EkranOzellik) {
  const [metin, setMetin] = useState('');
  const enAz = durum.enAz ?? {};
  const yaz = (yeni: Record<string, number>, bilgi?: string) =>
    degistir({ ...durum, enAz: yeni }, bilgi);
  const oneriler = (metin.trim() ? ara(metin, 12) : sikAlinanlar(durum.sayac ?? {}, 14))
    .filter((id) => enAz[id] === undefined)
    .slice(0, 8);
  return (
    <>
      <section class="kutu">
        <p class="soluk">
          Bir ürün, planın ihtiyacı ayrıldıktan sonra bu miktarın altında kalıyorsa alışveriş
          listene kendiliğinden girer.
        </p>
        <label class="alan">
          Ürün ekle
          <input
            type="search"
            value={metin}
            placeholder="süt, yumurta, ekmek"
            autocomplete="off"
            onInput={(e) => setMetin(e.currentTarget.value)}
          />
        </label>
        {oneriler.length > 0 && (
          <div class="cipler">
            {oneriler.map((id) => {
              const u = urunler[id];
              return (
                u && (
                  <button
                    key={id}
                    type="button"
                    class="cip"
                    onClick={() => {
                      if (
                        yaz(
                          { ...enAz, [id]: u.paket },
                          `${u.ad}: en az ${miktarYaz(u.paket, u.birim)}.`,
                        )
                      )
                        setMetin('');
                    }}
                  >
                    + {u.ad}
                  </button>
                )
              );
            })}
          </div>
        )}
        {metin.trim() !== '' && oneriler.length === 0 && (
          <p class="soluk">Listede böyle bir ürün yok ya da zaten eklendi.</p>
        )}
      </section>
      {Object.entries(enAz).map(([id, n]) => {
        const u = urunler[id];
        return (
          u && (
            <section key={id} class="kutu">
              <div class="satir">
                <Cizim urun={id} />
                <span>
                  <b>{u.ad}</b>
                  <small>En az bu kadar olsun</small>
                </span>
                <button
                  type="button"
                  class="kucuk-dugme"
                  aria-label={`${u.ad}: listeden çıkar`}
                  onClick={() =>
                    yaz(
                      Object.fromEntries(Object.entries(enAz).filter(([k]) => k !== id)),
                      `${u.ad} çıkarıldı.`,
                    )
                  }
                >
                  Çıkar
                </button>
              </div>
              <MiktarGirdi
                ad={u.ad}
                miktar={n}
                birim={u.birim}
                adim={miktarAdimi({ urun: id, birim: u.birim })}
                yap={(m) => {
                  if (m > 0) yaz({ ...enAz, [id]: m });
                }}
              />
            </section>
          )
        );
      })}
    </>
  );
}
