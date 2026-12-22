import { useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import { bugununOgunleri } from '../lib/bugunListe';
import { ekSil } from '../lib/ekYemek';
import { isDetayi, sonGunler } from '../lib/gecmisGun';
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
import { DisaridaPencere, isaretiKaldir, tarifListesi, yedim } from './Ogunler';
import OrnekUyarisi from './OrnekUyarisi';
import type { EkranOzellik } from './ortak';
import Tabak from './Tabak';
import { titret } from './titret';
import { yerineGec } from './useAdres';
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

/** Bugünün ya da son günlerden birinin öğünleri, yenen kalori ve su. */
export default function Bugun({
  tarih,
  site,
  ...asil
}: EkranOzellik & { site: UygulamaTarifi[] | null; tarih: string }) {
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
  const gunler = sonGunler(bugun);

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
        secili={haftaninGunu(tarih)}
        bugunku={haftaninGunu(bugun)}
        sira={gunler.map(haftaninGunu)}
        sec={(g) => {
          const t = gunler.find((x) => haftaninGunu(x) === g) ?? bugun;
          // Gün gezmek geri tuşunu doldurmasın.
          yerineGec(t === bugun ? '#bugun' : adresYap('bugun', t));
        }}
        etiket={(g) => {
          const t = gunler.find((x) => haftaninGunu(x) === g) ?? bugun;
          const l = gununOgunleri(durum, g);
          const yenenler = gunKaydi(durum, t).yenen ?? [];
          const n = l.filter((o) => yenenler.includes(o.ad)).length;
          return l.length === 0 ? 'Boş' : n === l.length ? 'Tamam' : `${n} / ${l.length}`;
        }}
      />
      <section class="takip" aria-label="Yenen">
        <dl class="takip-kutu">
          <dt>Kalori{yenen.yaklasik && <span title="Dışarıda yenen tahminle sayıldı"> ~</span>}</dt>
          <dd>
            {yenen.kcal}
            {hedef && <small>/ {hedef.kcal}</small>}
          </dd>
          {hedef && <Cubuk deger={yenen.kcal} hedef={hedef.kcal} />}
        </dl>
        <dl class="takip-kutu">
          <dt>Protein, g</dt>
          <dd>
            {yenen.protein}
            {hedef && <small>/ {hedef.protein}</small>}
          </dd>
          {hedef && <Cubuk deger={yenen.protein} hedef={hedef.protein} />}
        </dl>
      </section>
      <section class="takip-kutu su-satir" aria-label="Su">
        <div>
          <p aria-live="polite">
            <span>Su</span>
            <b>
              {suYaz(su)}
              <small>/ {suYaz(suHedef)}</small>
            </b>
          </p>
          <Cubuk deger={su} hedef={suHedef} />
        </div>
        <button
          type="button"
          class="su-eksi"
          aria-label={`${bardak(durum)} ml çıkar`}
          disabled={su === 0}
          onClick={() => suYap(-bardak(durum))}
        >
          −
        </button>
        <button
          type="button"
          class="su-arti"
          aria-label={`${bardak(durum)} ml ekle`}
          onClick={() => suYap(bardak(durum))}
        >
          +
        </button>
      </section>
      {isler.length === 0 && (
        <section class="kutu">
          <h2>Bu güne öğün yazılmamış</h2>
          <p class="soluk">Planını yaz; eksikler alışveriş listene kendiliğinden düşsün.</p>
          <a class="dugme" href={adresYap('ogunler', String(haftaninGunu(tarih)))}>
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
      <Kart href="#gelisim" ad="Haftam" ozet="Yenen öğün, su ve kilon" />
      <Kart href="#diyet" ad="Diyet ve hedef" ozet="Kalori hedefin ve tabak önerileri" />
      <Kart href="#bilgi" ad="Beslenme rehberi" ozet="Besinler, kalori ve ne zaman yenir" />
      {!durum.ornek && <YedekKarti gunler={Object.keys(durum.gunluk ?? {})} bugun={bugun} />}
      {disari && <DisaridaPencere p={p} o={disari} kapat={() => setDisari(null)} />}
      {ek && <EkPencere {...p} kapat={() => setEk(false)} />}
    </>
  );
}
