import { useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import { bugununOgunleri } from '../lib/bugunListe';
import { dunkuEkler, ekSil, ekTekrarla, sikEkler } from '../lib/ekYemek';
import { ilkGun, isDetayi } from '../lib/gecmisGun';
import { gunKaydi, gununOgunleri, seciliKalemler } from '../lib/gunluk';
import { miktarYaz } from '../lib/katalog';
import { ogunBesini } from '../lib/ogunYemek';
import type { UygulamaTarifi } from '../lib/oneri';
import { bosMu, ornekDurum, ornekOnerilir } from '../lib/ornek';
import { haftaninGunu, type Ogun } from '../lib/program';
import {
  bardak,
  gunlukMakroHedefi,
  icilenSu,
  plandanCikanlar,
  suEkle,
  suHedefi,
  suYaz,
  yenenBesini,
  yenenToplam,
} from '../lib/takip';
import Cizim from './Cizim';
import EkPencere from './EkPencere';
import GunSec from './GunSec';
import Karsilama from './Karsilama';
import Kart, { Ok } from './Kart';
import { DisaridaPencere, isaretiKaldir, tabaktakiler, tarifListesi, yedim } from './Ogunler';
import OrnekUyarisi from './OrnekUyarisi';
import type { EkranOzellik } from './ortak';
import Tabak from './Tabak';
import { titret } from './titret';
import YedekKarti from './YedekKarti';

function Tik({ bitti }: { bitti: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" />
      {bitti && <path d="M7 12.5l3.2 3.2L17 9" />}
    </svg>
  );
}

/** Hedefin ne kadarı doldu. */
function Cubuk({ deger, hedef }: { deger: number; hedef: number }) {
  return (
    <svg class="cubuk" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true">
      <rect width="100" height="6" rx="3" />
      <rect width={Math.min(100, (100 * deger) / hedef)} height="6" rx="3" />
    </svg>
  );
}

/** Bugünün ya da geçmiş günlerden birinin öğünleri, yenen kalori ve su. */
export default function Bugun({
  tarih,
  site,
  gunAc,
  ...asil
}: EkranOzellik & {
  site: UygulamaTarifi[] | null;
  tarih: string;
  gunAc: (tarih: string) => void;
}) {
  const { durum, bugun, degistir } = asil;
  // İşaretler bakılan güne yazılır.
  const p = { ...asil, bugun: tarih };
  const [disari, setDisari] = useState<Ogun | null>(null);
  const [ek, setEk] = useState(false);
  const kayit = gunKaydi(durum, tarih);
  const ogunler = gununOgunleri(durum, haftaninGunu(tarih));
  const isler = bugununOgunleri(ogunler, durum.hatirlatici?.saat);
  const tarifler = tarifListesi(durum, site);
  const yendiMi = (o: Ogun) => kayit.yenen?.includes(o.ad) ?? false;
  const yenen = yenenToplam(durum, tarih);
  const hedef = gunlukMakroHedefi(durum);
  const su = icilenSu(durum, tarih);
  const suHedef = suHedefi(durum);
  const dunku = dunkuEkler(durum, tarih);
  const sik = sikEkler(durum, tarih).filter((e) => !dunku.includes(e));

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

  const suYap = (ml: number) => {
    titret();
    degistir(suEkle(durum, tarih, ml));
  };

  return (
    <>
      <OrnekUyarisi {...asil} />
      <GunSec
        durum={durum}
        bugun={bugun}
        secili={tarih}
        sec={gunAc}
        bas={ilkGun(bugun)}
        son={bugun}
      />
      <section class="ozet" aria-label="Yenen ve su">
        <div class="ozet-ana">
          <p>
            <b>{yenen.kcal.toLocaleString('tr')}</b>
            <span>
              {hedef ? `/ ${hedef.kcal.toLocaleString('tr')} kcal` : 'kcal'}
              {yenen.yaklasik && ', yaklaşık'}
            </span>
          </p>
          {hedef ? (
            <strong>
              {yenen.kcal <= hedef.kcal
                ? `${(hedef.kcal - yenen.kcal).toLocaleString('tr')} kaldı`
                : `${(yenen.kcal - hedef.kcal).toLocaleString('tr')} fazla`}
            </strong>
          ) : (
            <a href="#diyet">Hedef koy</a>
          )}
        </div>
        {hedef && <Cubuk deger={yenen.kcal} hedef={hedef.kcal} />}
        <div class="ozet-alt">
          <div>
            <p>
              <span>Protein</span>
              <b>
                {yenen.protein} <small>{hedef ? `/ ${hedef.protein} g` : 'g'}</small>
              </b>
            </p>
            {hedef && <Cubuk deger={yenen.protein} hedef={hedef.protein} />}
          </div>
          <div>
            <p aria-live="polite">
              <span>Su</span>
              <b>
                {suYaz(su)} <small>/ {suYaz(suHedef)}</small>
              </b>
            </p>
            <Cubuk deger={su} hedef={suHedef} />
          </div>
          <button
            type="button"
            class="yuvar"
            aria-label={`${bardak(durum)} ml su çıkar`}
            disabled={su === 0}
            onClick={() => suYap(-bardak(durum))}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 12h12" />
            </svg>
          </button>
          <button
            type="button"
            class="yuvar dolu"
            aria-label={`${bardak(durum)} ml su ekle`}
            onClick={() => suYap(bardak(durum))}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 12h12M12 6v12" />
            </svg>
          </button>
        </div>
      </section>
      {isler.length === 0 && (
        <section class="kutu">
          <h2>Bu güne öğün yazılmamış</h2>
          <p class="soluk">Planını yaz; eksikler alışveriş listene kendiliğinden düşsün.</p>
          <a class="dugme" href={adresYap('ogunler', tarih < bugun ? bugun : tarih)}>
            Öğünleri yaz
          </a>
        </section>
      )}
      <ol class="isler">
        {isler.map(({ anahtar, ogun: o, saat }) => {
          const bitti = yendiMi(o);
          const { kcal } = bitti ? yenenBesini(durum, tarih, o.ad) : ogunBesini(o, durum, tarih);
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
                <a class="is-ac" href={adresYap('is', isDetayi(anahtar, tarih, bugun))}>
                  <Tabak urunler={tabaktakiler(seciliKalemler(o, kayit), tarifler)} />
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
                  </button>
                )}
              </div>
            </li>
          );
        })}
        {plandanCikanlar(durum, tarih).map((ad) => (
          <li key={`eski:${ad}`} class="is ek">
            <div class="is-satir">
              <Cizim urun={null} />
              <span>
                <b>{ad}</b>
                <small>
                  Planda artık yok · {Math.round(yenenBesini(durum, tarih, ad).kcal)} kcal
                </small>
              </span>
              <button
                type="button"
                class="kucuk-dugme"
                aria-label={`${ad}: işareti kaldır`}
                onClick={() => isaretiKaldir(p, { ad })}
              >
                Sil
              </button>
            </div>
          </li>
        ))}
        {(kayit.ek ?? []).map((e) => (
          <li key={e.id} class="is ek">
            <div class="is-satir">
              <Cizim urun={e.urun} />
              <span>
                <b>{e.ad}</b>
                <small>
                  {e.urun && `${miktarYaz(e.miktar, e.birim)} · `}
                  {Math.round(e.kcal)} kcal
                </small>
              </span>
              <button
                type="button"
                class="kucuk-dugme"
                aria-label={`${e.ad}: sil`}
                onClick={() => degistir(ekSil(durum, tarih, e.id), `${e.ad} silindi.`)}
              >
                Sil
              </button>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" class="dugme ikincil" onClick={() => setEk(true)}>
        + Başka bir şey yedim
      </button>
      {(dunku.length > 0 || sik.length > 0) && (
        <div class="cipler" role="group" aria-label="Tek dokunuşla ekle">
          {dunku.length > 1 && (
            <button
              type="button"
              class="cip"
              onClick={() =>
                degistir(
                  ekTekrarla(durum, tarih, dunku),
                  `${dunku.map((e) => e.ad).join(', ')} eklendi.`,
                )
              }
            >
              + Dünküler ({dunku.length})
            </button>
          )}
          {[...dunku, ...sik].slice(0, 4).map((e) => (
            <button
              key={e.id}
              type="button"
              class="cip"
              aria-label={`${e.ad} ekle`}
              onClick={() => degistir(ekTekrarla(durum, tarih, [e]), `${e.ad} eklendi.`)}
            >
              + {e.ad}
            </button>
          ))}
        </div>
      )}
      <nav class="grup" aria-label="Diğer">
        <Kart href="#oneri" ad="Ne yesem?" ozet="Evdekilere göre tek yemek önerir" />
        <Kart href="#gelisim" ad="Haftam" ozet="Yenen öğün, su ve kilon" />
        <Kart href="#diyet" ad="Diyet ve hedef" ozet="Kalori hedefin ve tabak önerileri" />
        <Kart href="#bilgi" ad="Beslenme rehberi" ozet="Besinler, kalori ve ne zaman yenir" />
      </nav>
      {!durum.ornek && <YedekKarti gunler={Object.keys(durum.gunluk ?? {})} bugun={bugun} />}
      {disari && <DisaridaPencere p={p} o={disari} kapat={() => setDisari(null)} />}
      {ek && <EkPencere {...p} kapat={() => setEk(false)} />}
    </>
  );
}
