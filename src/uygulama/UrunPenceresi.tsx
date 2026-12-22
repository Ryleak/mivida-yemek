import { useEffect } from 'preact/hooks';
import { miktarYaz, urunler, YERLER, yerSemasi } from '../lib/katalog';
import { miktarAdimi } from '../lib/ayristir';
import { partiDegistir, yerDegistir, type Parti } from '../lib/stok';
import Cizim from './Cizim';
import MiktarGirdi from './MiktarGirdi';
import Pencere from './Pencere';
import type { EkranOzellik } from './ortak';
import SktEtiket from './SktEtiket';

export default function UrunPenceresi({
  partiler,
  durum,
  bugun,
  degistir,
  yaz,
  kapat,
}: EkranOzellik & {
  partiler: Parti[];
  yaz: (yeni: Parti[], metin?: string) => boolean;
  kapat: () => void;
}) {
  const ilk = partiler[0];
  useEffect(() => {
    if (!ilk) kapat();
  }, [ilk, kapat]);
  if (!ilk) return null;
  const stok = durum.stok ?? [];
  const id = ilk.urun;
  const urun = id ? urunler[id] : undefined;
  const enAz = id ? durum.enAz?.[id] : undefined;
  const enAzYaz = (n: number | undefined, metin?: string) => {
    if (!id) return;
    const kalan = Object.entries(durum.enAz ?? {}).filter(([k]) => k !== id);
    degistir(
      { ...durum, enAz: Object.fromEntries(n === undefined ? kalan : [...kalan, [id, n]]) },
      metin,
    );
  };

  const degis = (p: Parti, yeni: Partial<Parti>) => {
    const bitti = yeni.miktar !== undefined && yeni.miktar <= 0;
    yaz(partiDegistir(stok, p.id, yeni), bitti ? `${p.ad} bitti.` : undefined);
  };

  return (
    <Pencere baslik={ilk.ad} kapat={kapat}>
      <div class="resim">
        <Cizim urun={ilk.urun} oran={ilk.miktar / ilk.ilk} />
      </div>
      {partiler.map((p) => {
        return (
          <section key={p.id} class="parti">
            <MiktarGirdi
              ad={p.ad}
              miktar={p.miktar}
              birim={p.yemek ? 'porsiyon' : p.birim}
              adim={miktarAdimi(p)}
              yap={(miktar) => degis(p, { miktar })}
            />
            <div class="ikili">
              <label class="alan">
                Son kullanma
                <input
                  type="date"
                  value={p.skt ?? ''}
                  onChange={(e) =>
                    degis(p, { skt: e.currentTarget.value || null, sktTahmini: false })
                  }
                />
              </label>
              <label class="alan">
                Yeri
                <select
                  value={p.yer}
                  onChange={(e) =>
                    degis(p, yerDegistir(p, yerSemasi.parse(e.currentTarget.value), bugun))
                  }
                >
                  {Object.entries(YERLER).map(([k, ad]) => (
                    <option key={k} value={k}>
                      {ad}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div class="parti-alt">
              <SktEtiket parti={p} bugun={bugun} />
              <button type="button" class="kucuk-dugme" onClick={() => degis(p, { miktar: 0 })}>
                Bitti
              </button>
            </div>
          </section>
        );
      })}
      {id && urun && (
        <section class="parti">
          <h3>Hep evde olsun</h3>
          {enAz === undefined ? (
            <>
              <p class="soluk">Azalınca alışveriş listene kendiliğinden girer.</p>
              <button
                type="button"
                class="dugme ikincil"
                onClick={() =>
                  enAzYaz(urun.paket, `${urun.ad}: en az ${miktarYaz(urun.paket, urun.birim)}.`)
                }
              >
                En az {miktarYaz(urun.paket, urun.birim)} olsun
              </button>
            </>
          ) : (
            <>
              <p class="soluk">En az bu kadar olsun:</p>
              <MiktarGirdi
                ad={`${urun.ad} en az`}
                miktar={enAz}
                birim={urun.birim}
                adim={miktarAdimi({ urun: id, birim: urun.birim })}
                yap={(n) => {
                  if (n > 0) enAzYaz(n);
                }}
              />
              <button
                type="button"
                class="kucuk-dugme"
                onClick={() => enAzYaz(undefined, `${urun.ad} artık takip edilmiyor.`)}
              >
                Takibi bırak
              </button>
            </>
          )}
        </section>
      )}
    </Pencere>
  );
}
