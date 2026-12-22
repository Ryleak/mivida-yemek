import { useMemo, useRef, useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import { HIZLI_DK } from '../lib/bunuYap';
import { tarifMakro } from '../lib/diyet';
import { eksikler, gunKaydi, gununOgunleri } from '../lib/gunluk';
import { miktarYaz } from '../lib/katalog';
import {
  pisirilecekler,
  pisirmeSekli,
  yemegiBirak,
  yemegiSec,
  yemekHazirla,
  type Pisirilecek,
  type Suzgec,
} from '../lib/ogunYemek';
import { planDetayi } from '../lib/gecmisGun';
import { haftaninGunu } from '../lib/program';
import type { Protein } from '../lib/protein';
import type { UygulamaTarifi } from '../lib/oneri';
import { ALETLER } from '../lib/tarif';
import AletSimge from './AletSimge';
import { tarifBilgisi } from './BunuYap';
import Kart from './Kart';
import { MakroSatiri, tarifListesi } from './Ogunler';
import type { EkranOzellik } from './ortak';
import ProteinSec from './ProteinSec';
import Tabak from './Tabak';
import { don } from './useAdres';
import Yapilis from './Yapilis';

const KAYDIRMA = 60;
const SAYFA = 10;
const SUZGEC: [Suzgec | null, string][] = [
  [null, 'Hepsi'],
  ['airfryer', 'Airfryer'],
  ['firin', 'Fırın'],
  ['tava', 'Tek tava'],
  ['ocaksiz', 'Ocaksız'],
];

/** Yemek sayfasından dönünce kalınan yer. */
const BASTAN = {
  arama: '',
  suzgec: null as Suzgec | null,
  hizli: false,
  kaynak: null as Protein | null,
  id: null as string | null,
};
let kalinan = { ogun: '', ...BASTAN };

/** `bugun` yemeğin seçildiği gündür; ileri bir gün olabilir. `simdi` gerçek bugün. */
type Ozellik = EkranOzellik & { site: UygulamaTarifi[] | null; ad: string; simdi: string };
const ogunAdresi = ({ bugun, simdi, ad }: Ozellik) =>
  bugun === simdi ? adresYap('is', `ogun:${ad}`) : adresYap('ogun', `${haftaninGunu(bugun)}/${ad}`);
const detayi = ({ bugun, simdi, ad }: Ozellik) => planDetayi(bugun, ad, simdi);
const ogunBul = ({ durum, bugun, ad }: Ozellik) =>
  gununOgunleri(durum, haftaninGunu(bugun)).find((x) => x.ad === ad);

function sec(p: Ozellik, o: NonNullable<ReturnType<typeof ogunBul>>, x: Pisirilecek) {
  if (p.degistir(yemegiSec(p.durum, p.bugun, o, x), `${o.ad}: ${x.tarif.ad}.`)) don(ogunAdresi(p));
}

/** Öğün için yemek önerir; süzgeç ve arama seçenekleri daraltır. */
export default function Pisir(p: Ozellik) {
  const { durum, bugun, site } = p;
  const secili = gunKaydi(durum, bugun).yemek?.[p.ad];
  const buOgun = detayi(p);
  if (kalinan.ogun !== buOgun) kalinan = { ogun: buOgun, ...BASTAN, id: secili ?? null };
  const [k, setK] = useState(kalinan);
  const [kac, setKac] = useState(SAYFA);
  const yaz = (yeni: Partial<typeof kalinan>) => {
    kalinan = { ...k, ...yeni };
    setK(kalinan);
  };
  const bas = useRef<number | null>(null);
  const ust = useRef<HTMLElement>(null);

  const o = ogunBul(p);
  const { liste, disi } = useMemo(() => {
    if (!o || !site) return { liste: [], disi: false };
    const bul = (serbest: boolean) =>
      pisirilecekler(
        o,
        tarifListesi(durum, site),
        durum.stok ?? [],
        bugun,
        k.arama,
        k.suzgec || k.hizli || k.kaynak ? undefined : secili,
        k.suzgec,
        { kaynak: k.kaynak, hizli: k.hizli, serbest },
      );
    const uyan = bul(false);
    return uyan.length > 0 ? { liste: uyan, disi: false } : { liste: bul(true), disi: true };
  }, [durum, site, bugun, k.arama, k.suzgec, k.hizli, k.kaynak, p.ad]);
  if (!o) return <Kart href="#bugun" ad="Bu öğün programda yok" ozet="Bugüne dön" />;
  if (site === null) return <p class="soluk">Tarifler yükleniyor…</p>;

  const araniyor = k.arama.trim() !== '';
  const yer = Math.max(
    0,
    liste.findIndex((x) => x.tarif.id === k.id),
  );
  const acik = araniyor ? undefined : liste[yer];
  const git = (adim: number) => {
    yaz({ id: liste[(yer + adim + liste.length) % liste.length]?.tarif.id ?? null });
    ust.current?.scrollIntoView({ block: 'nearest' });
  };
  const oburleri = liste.filter((x) => x !== acik);
  const sekil = acik && pisirmeSekli(acik.tarif);
  const yok = acik ? eksikler(durum.stok ?? [], acik.malzemeler, bugun) : [];

  return (
    <>
      <label class="alan">
        Yemek ya da malzeme ara
        <input
          type="search"
          value={k.arama}
          placeholder="tavuk, omlet, makarna"
          onInput={(e) => {
            setKac(SAYFA);
            yaz({ arama: e.currentTarget.value, id: null });
          }}
        />
      </label>
      <div class="suzgec" role="group" aria-label="Nasıl pişsin?">
        {SUZGEC.map(([s, ad]) => (
          <button
            key={ad}
            type="button"
            aria-pressed={k.suzgec === s}
            onClick={() => {
              setKac(SAYFA);
              yaz({ suzgec: s, id: null });
            }}
          >
            <AletSimge ad={s ?? 'hepsi'} />
            {ad}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={k.hizli}
          onClick={() => {
            setKac(SAYFA);
            yaz({ hizli: !k.hizli, id: null });
          }}
        >
          <AletSimge ad="hizli" />
          {HIZLI_DK} dakika
        </button>
      </div>
      <ProteinSec
        deger={k.kaynak}
        sec={(kaynak) => {
          setKac(SAYFA);
          yaz({ kaynak, id: null });
        }}
      />
      {(k.kaynak || disi) && liste.length > 0 && !araniyor && (
        <p class="soluk">
          {disi && 'Plandaki malzemelerle böyle bir yemek yok; bunlar öğüne yakışanlar. '}
          Planda olmayan bir yemek seçersen o öğünün yerine geçer.
        </p>
      )}
      {liste.length === 0 && (
        <section class="kutu">
          <h2>Uyan yemek yok</h2>
          <p class="soluk">
            {k.suzgec || k.hizli || k.kaynak
              ? 'Seçtiklerine uyan tarif yok. Süzgeçlerden birini kaldır.'
              : 'Öğündeki malzemelerden yapılan tarif yok. Programın dışında bir şey istersen yukarıdan ara.'}
          </p>
        </section>
      )}
      {acik && (
        <section
          ref={ust}
          class={`ogun-sahne bunu-yap secki ${sekil ?? ''}`}
          onTouchStart={(e) => {
            bas.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const fark = (e.changedTouches[0]?.clientX ?? 0) - (bas.current ?? 0);
            // Ekranın kenarından başlayan hareket telefonun geri hareketidir.
            if (bas.current !== null && bas.current > 30 && Math.abs(fark) > KAYDIRMA)
              git(fark < 0 ? 1 : -1);
            bas.current = null;
          }}
        >
          <div key={acik.tarif.id} class="gelen">
            <Tabak urunler={acik.malzemeler.map((m) => m.urun)} />
            <h2 aria-live="polite">{acik.tarif.ad}</h2>
            <p class="bilgiler">
              {sekil && (
                <span>
                  <AletSimge ad={sekil} /> {ALETLER[sekil]}
                </span>
              )}
              <span>{acik.tarif.sure} dk</span>
              {acik.tarif.bulasik !== undefined && (
                <span>
                  {acik.tarif.bulasik === 0 ? 'Bulaşık yok' : `${acik.tarif.bulasik} kap`}
                </span>
              )}
            </p>
          </div>
          <MakroSatiri makro={acik.makro(durum.besin)} />
          <p>
            {yok.length === 0 ? (
              <b>Malzemenin hepsi evde var.</b>
            ) : (
              <>
                <b>Evde yok: </b>
                {yok
                  .slice(0, 4)
                  .map((m) => m.ad)
                  .join(', ')}
                {yok.length > 4 && ` ve ${yok.length - 4} malzeme daha`}
              </>
            )}
          </p>
          <button type="button" class="dugme" onClick={() => sec(p, o, acik)}>
            Bunu yapacağım
          </button>
          <div class="ikili">
            <a class="dugme sade" href={adresYap('yemek', `${acik.tarif.id}/${detayi(p)}`)}>
              Nasıl yapılır?
            </a>
            <button
              type="button"
              class="dugme sade"
              disabled={liste.length < 2}
              onClick={() => git(1)}
            >
              Başka öner
            </button>
          </div>
          <p class="kacinci">
            {yer > 0 ? (
              <button type="button" onClick={() => git(-1)}>
                ‹ Önceki
              </button>
            ) : (
              <span />
            )}
            {yer + 1} / {liste.length}
            <span />
          </p>
        </section>
      )}
      {oburleri.length > 0 && (
        <>
          <h2>{araniyor ? `${liste.length} yemek bulundu` : 'Bunlar da olur'}</h2>
          <ul class="yemek-karolari">
            {oburleri.slice(0, kac).map(({ tarif: t }) => {
              const s = pisirmeSekli(t);
              return (
                <li key={t.id}>
                  <a class="kart" href={adresYap('yemek', `${t.id}/${detayi(p)}`)}>
                    <Tabak urunler={t.malzemeler.map((m) => m.urun)} />
                    <b>{t.ad}</b>
                    <small>
                      {s && <AletSimge ad={s} />}
                      {t.sure} dk, {tarifMakro(t, durum.besin).protein} g protein
                    </small>
                  </a>
                </li>
              );
            })}
          </ul>
          {oburleri.length > kac && (
            <button type="button" class="dugme ikincil" onClick={() => setKac(kac + SAYFA)}>
              Daha çok göster ({oburleri.length - kac})
            </button>
          )}
        </>
      )}
    </>
  );
}

/** Tek yemeğin malzemeleri ve yapılışı. */
export function Yemek(p: Ozellik & { id: string }) {
  const { durum, bugun, degistir, site } = p;
  const o = ogunBul(p);
  if (site === null) return <p class="soluk">Tarif yükleniyor…</p>;
  const t = tarifListesi(durum, site).find((x) => x.id === p.id);
  if (!o || !t) return <Kart href="#bugun" ad="Bu yemek bulunamadı" ozet="Bugüne dön" />;
  const x = yemekHazirla(o, t);
  const yok = eksikler(durum.stok ?? [], x.malzemeler, bugun);
  const secili = gunKaydi(durum, bugun).yemek?.[o.ad] === t.id;
  return (
    <section class="kutu pisirme">
      <div class="ogun-bas">
        <Tabak urunler={x.malzemeler.map((m) => m.urun)} />
        <div>
          <p>{t.ozet}</p>
          <p class="soluk">{tarifBilgisi(t)}</p>
        </div>
      </div>
      <MakroSatiri makro={x.makro(durum.besin)} />
      {secili ? (
        <>
          <p class="iyi">Bu öğünde bunu yapıyorsun.</p>
          <div class="ikili">
            <a class="dugme ikincil" href={adresYap('pisir', detayi(p))}>
              Değiştir
            </a>
            <button
              type="button"
              class="dugme ikincil"
              onClick={() => {
                if (degistir(yemegiBirak(durum, bugun, o.ad), `${o.ad}: programdaki haline döndü.`))
                  don(ogunAdresi(p));
              }}
            >
              Vazgeç
            </button>
          </div>
        </>
      ) : (
        <button type="button" class="dugme" onClick={() => sec(p, o, x)}>
          Bunu yapacağım
        </button>
      )}
      {!x.uyuyor && !secili && (
        <p class="soluk">
          Seçersen o gün programındaki öğünün yerine geçer; eksiği alışverişe girer.
        </p>
      )}
      <h2>Malzemeler, 1 kişilik</h2>
      <ul class="malzeme">
        {x.malzemeler.map((m, i) => (
          <li key={i}>
            <span>
              {m.ad}
              {yok.includes(m) ? (
                <small class="kotu"> Evde yok</small>
              ) : (
                <small class="iyi"> Var</small>
              )}
            </span>
            {m.miktar !== null && <b>{miktarYaz(m.miktar, m.birim)}</b>}
          </li>
        ))}
      </ul>
      <Yapilis t={t} />
    </section>
  );
}
