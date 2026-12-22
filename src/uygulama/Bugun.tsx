import { useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import { bugununOgunleri } from '../lib/bugunListe';
import { gunKaydi, gununOgunleri, seciliKalemler } from '../lib/gunluk';
import { ogunBesini } from '../lib/ogunYemek';
import type { UygulamaTarifi } from '../lib/oneri';
import { bosMu, ornekDurum, ornekOnerilir } from '../lib/ornek';
import { haftaninGunu, type Ogun } from '../lib/program';
import {
  bardak,
  gunlukMakroHedefi,
  icilenSu,
  suEkle,
  suHedefi,
  suYaz,
  yenenToplam,
} from '../lib/takip';
import Karsilama from './Karsilama';
import Kart, { Ok } from './Kart';
import { DisaridaPencere, isaretiKaldir, tarifListesi, yedim } from './Ogunler';
import OrnekUyarisi from './OrnekUyarisi';
import type { EkranOzellik } from './ortak';
import Tabak from './Tabak';
import YedekKarti from './YedekKarti';

function Tik({ bitti }: { bitti: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" />
      {bitti && <path d="M7 12.5l3.2 3.2L17 9" />}
    </svg>
  );
}

/** Bugünün öğünleri, yenen kalori ve su. */
export default function Bugun(p: EkranOzellik & { site: UygulamaTarifi[] | null }) {
  const { durum, bugun, degistir } = p;
  const [disari, setDisari] = useState<Ogun | null>(null);
  const kayit = gunKaydi(durum, bugun);
  const ogunler = gununOgunleri(durum, haftaninGunu(bugun));
  const isler = bugununOgunleri(ogunler, durum.hatirlatici?.saat);
  const tarifler = tarifListesi(durum, p.site);
  const yendiMi = (o: Ogun) => kayit.yenen?.includes(o.ad) ?? false;
  const biten = isler.filter((x) => yendiMi(x.ogun)).length;
  const yenen = yenenToplam(durum, bugun);
  const hedef = gunlukMakroHedefi(durum);
  const su = icilenSu(durum, bugun);
  const suHedef = suHedefi(durum);

  if (bosMu(durum))
    return (
      <>
        <Karsilama
          tanitim="Ne yiyeceğin, evde ne olduğu ve ne alacağın tek yerde."
          ornek={
            ornekOnerilir(durum)
              ? () => degistir({ ...durum, ...ornekDurum(bugun) }, 'Örnek veri yüklendi.')
              : undefined
          }
        />
        <Kart href="#ogunler" ad="Öğünlerini yaz" ozet="Eksikler alışveriş listene düşer" />
        <Kart href="#mutfak" ad="Mutfağındakileri ekle" ozet="Evdekilerle yemek önerilir" />
      </>
    );

  return (
    <>
      <OrnekUyarisi {...p} />
      {isler.length === 0 && (
        <section class="kutu">
          <h2>Bugüne öğün yazılmamış</h2>
          <p class="soluk">Planını yaz; eksikler alışveriş listene kendiliğinden düşsün.</p>
          <a class="dugme" href="#ogunler">
            Öğünleri yaz
          </a>
        </section>
      )}
      {isler.length > 0 && (
        <section class="ilerleme" aria-label="Bugünün ilerlemesi">
          <p>
            <b>
              {biten} / {isler.length}
            </b>{' '}
            tamam
          </p>
          <svg class="cubuk" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true">
            <rect width="100" height="6" rx="3" />
            <rect width={(100 * biten) / isler.length} height="6" rx="3" />
          </svg>
        </section>
      )}
      <section class="takip" aria-label="Bugün yenen ve içilen">
        {ogunler.length > 0 && (
          <dl class="takip-kutu">
            <dt>
              Kalori{yenen.yaklasik && <span title="Dışarıda yenen tahminle sayıldı"> ~</span>}
            </dt>
            <dd>
              {yenen.kcal}
              {hedef && <small>/ {hedef.kcal}</small>}
            </dd>
          </dl>
        )}
        {ogunler.length > 0 && (
          <dl class="takip-kutu">
            <dt>Protein, g</dt>
            <dd>
              {yenen.protein}
              {hedef && <small>/ {hedef.protein}</small>}
            </dd>
          </dl>
        )}
        <button
          type="button"
          class={`takip-kutu su ${su >= suHedef ? 'tamam' : ''}`}
          aria-label={`Su: ${suYaz(su)} / ${suYaz(suHedef)}. Bir bardak ekle.`}
          onClick={() => {
            const yeni = suEkle(durum, bugun, bardak(durum));
            degistir(yeni, `Su: ${suYaz(icilenSu(yeni, bugun))}`);
          }}
        >
          <span>Su +</span>
          <b>
            {suYaz(su)}
            <small>/ {suYaz(suHedef)}</small>
          </b>
        </button>
      </section>
      <ol class="isler">
        {isler.map(({ anahtar, ogun: o, saat }) => {
          const bitti = yendiMi(o);
          const { kcal } = ogunBesini(o, durum, bugun);
          const yemek = tarifler.find((t) => t.id === kayit.yemek?.[o.ad]);
          const alt = [
            saat,
            ...(kayit.disarida?.includes(o.ad)
              ? ['Dışarıda yendi']
              : [kcal > 0 && `${kcal} kcal`, yemek?.ad]),
          ]
            .filter(Boolean)
            .join(' · ');
          return (
            <li key={anahtar} class={`is ${bitti ? 'bitti' : ''} ogun`}>
              <div class="is-satir">
                <button
                  type="button"
                  class="tik"
                  aria-pressed={bitti}
                  aria-label={`${o.ad}: ${bitti ? 'işareti kaldır' : 'yedim'}`}
                  onClick={() => (bitti ? isaretiKaldir(p, o) : yedim(p, o))}
                >
                  <Tik bitti={bitti} />
                </button>
                <a class="is-ac" href={adresYap('is', anahtar)}>
                  <Tabak urunler={seciliKalemler(o, kayit).map((k) => k.urun)} />
                  <span>
                    <b>{o.ad}</b>
                    {alt && <small>{alt}</small>}
                  </span>
                  <Ok />
                </a>
                {!bitti && (
                  <button
                    type="button"
                    class="disarida"
                    aria-label={`${o.ad}: dışarıda yedim`}
                    onClick={() => setDisari(o)}
                  >
                    Dışarıda
                    <br />
                    yedim
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <Kart href="#gelisim" ad="Haftam" ozet="Yenen öğün, su ve kilon" />
      <Kart href="#diyet" ad="Diyet ve hedef" ozet="Kalori hedefin ve tabak önerileri" />
      <Kart href="#bilgi" ad="Beslenme rehberi" ozet="Besinler, kalori ve ne zaman yenir" />
      {!durum.ornek && <YedekKarti gunler={Object.keys(durum.gunluk ?? {})} bugun={bugun} />}
      {disari && <DisaridaPencere p={p} o={disari} kapat={() => setDisari(null)} />}
    </>
  );
}
