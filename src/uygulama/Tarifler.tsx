import { useState } from 'preact/hooks';
import { tarifMakro } from '../lib/diyet';
import { eksikler } from '../lib/gunluk';
import { miktarYaz } from '../lib/katalog';
import {
  haftalikMenu,
  katla,
  kendiTarifi,
  oneriler,
  tarifAra,
  type KendiTarif,
  type Oneri,
  type UygulamaTarifi,
} from '../lib/oneri';
import { sekleUyar, type Suzgec as Pisirme } from '../lib/ogunYemek';
import { ET_CINSLERI, etCinsi, proteinKaynagi, type Protein } from '../lib/protein';
import { porsiyonTutari, tlYaz } from '../lib/fiyat';
import { favoriTabaklar, tabakCoz } from '../lib/tabak';
import { OGUN_TURLERI, type OgunTuru } from '../lib/tarif';
import { turdeMi, YEMEK_TURLERI, type YemekTuru } from '../lib/yemekTuru';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';
import PisirdimPencere from './PisirdimPencere';
import ProteinSec from './ProteinSec';
import SekilSec from './SekilSec';
import SureSec from './SureSec';
import Tabak from './Tabak';
import { geriDon } from './useAdres';
import Yapilis from './Yapilis';

const SUZGECLER = {
  evde: 'Evde var',
  az: '1-2 eksik',
  favori: 'Favoriler',
};
type Suzgec = keyof typeof SUZGECLER | 'hepsi';
const SAYFA = 20;

export default function Tarifler(
  p: EkranOzellik & {
    site: UygulamaTarifi[] | null;
    acik: string | null;
  },
) {
  const { durum, bugun, degistir, site, acik } = p;
  const [suzgec, setSuzgec] = useState<Suzgec>('hepsi');
  const [sure, setSure] = useState<number | null>(null);
  const [sekil, setSekil] = useState<Pisirme | null>(null);
  const [cins, setCins] = useState<string | null>(null);
  const [kaynak, setKaynak] = useState<Protein | null>(null);
  const [tur, setTur] = useState<YemekTuru | null>(null);
  const [arama, setArama] = useState('');
  const [kac, setKac] = useState(SAYFA);
  const [menu, setMenu] = useState<number | null>(null);
  const [yeni, setYeni] = useState(false);

  const planVar = Object.values(durum.program?.ogun ?? {}).some((x) => x.trim() !== '');

  const acikTabak = acik === null ? null : tabakCoz(acik);
  const hepsi = [
    ...(durum.tarifler ?? []).map(kendiTarifi),
    ...favoriTabaklar(durum.favoriler?.filter((id) => id !== acikTabak?.id)),
    ...(acikTabak ? [acikTabak] : []),
    ...(site ?? []),
  ];
  const favori = new Set(durum.favoriler ?? []);
  const sirali = oneriler(hepsi, durum.stok ?? [], bugun);
  const cinsler = kaynak && ET_CINSLERI[kaynak];
  const gecer = ({ tarif: t, eksik }: Oneri) =>
    (suzgec === 'hepsi' ||
      (suzgec === 'evde' && eksik.length === 0) ||
      (suzgec === 'az' && eksik.length <= 2) ||
      (suzgec === 'favori' && favori.has(t.id))) &&
    (kaynak === null || proteinKaynagi(t) === kaynak) &&
    (tur === null || turdeMi(t, tur)) &&
    (cins === null || etCinsi(t) === cins) &&
    sekleUyar(t, sekil) &&
    tarifAra(t, arama);
  const uyan = sirali.filter(gecer);
  const liste = sure === null ? uyan : uyan.filter((o) => o.tarif.sure <= sure);
  const uzun = uyan.length - liste.length;
  const suzuldu = suzgec !== 'hepsi' || kaynak || tur || sekil || sure;
  const temizle = () => {
    setSuzgec('hepsi');
    setKaynak(null);
    setCins(null);
    setTur(null);
    setSekil(null);
    setSure(null);
    setKac(SAYFA);
  };
  const secili = sirali.find((o) => o.tarif.id === acik);

  const sepeteKoy = (l: { t: UygulamaTarifi; kat: number }[], metin: string) =>
    degistir(
      {
        ...durum,
        sepet: {
          ...durum.sepet,
          tarifler: {
            ...durum.sepet?.tarifler,
            ...Object.fromEntries(
              l.map(({ t, kat }) => [t.id, { ad: t.ad, malzemeler: katla(t.malzemeler, kat) }]),
            ),
          },
        },
      },
      metin,
    );

  return (
    <>
      <div class="ikili">
        <a class="dugme ikincil" href="#oneri">
          Yemek öner
        </a>
        <a class="dugme ikincil" href="#tabak">
          Tabak kur
        </a>
      </div>
      <label class="alan">
        Yemek ya da malzeme ara
        <input
          type="search"
          value={arama}
          placeholder="tavuk, mercimek, omlet"
          onInput={(e) => setArama(e.currentTarget.value)}
        />
      </label>
      <div class="ikili">
        <ProteinSec
          deger={kaynak}
          sec={(k) => {
            setKaynak(k);
            setCins(null);
            setKac(SAYFA);
          }}
        />
        <label class="alan">
          Yemek türü
          <select
            value={tur ?? ''}
            onChange={(e) => {
              setTur((e.currentTarget.value || null) as YemekTuru | null);
              setKac(SAYFA);
            }}
          >
            <option value="">Hepsi</option>
            {Object.entries(YEMEK_TURLERI).map(([k, ad]) => (
              <option key={k} value={k}>
                {ad}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div class="ikili">
        <SekilSec
          deger={sekil}
          sec={(x) => {
            setSekil(x);
            setKac(SAYFA);
          }}
        />
        <SureSec
          deger={sure}
          sec={(dk) => {
            setSure(dk);
            setKac(SAYFA);
          }}
        />
      </div>
      {cinsler && (
        <label class="alan">
          Etin cinsi
          <select
            value={cins ?? ''}
            onChange={(e) => {
              setCins(e.currentTarget.value || null);
              setKac(SAYFA);
            }}
          >
            <option value="">Hepsi</option>
            {Object.entries(cinsler).map(([k, [ad]]) => (
              <option key={k} value={k}>
                {ad}
              </option>
            ))}
          </select>
        </label>
      )}
      <div class="cipler">
        {(Object.keys(SUZGECLER) as (keyof typeof SUZGECLER)[]).map((k) => (
          <button
            key={k}
            type="button"
            class="cip"
            aria-pressed={k === suzgec}
            onClick={() => {
              setSuzgec(k === suzgec ? 'hepsi' : k);
              setKac(SAYFA);
            }}
          >
            {SUZGECLER[k]}
          </button>
        ))}
      </div>
      {site !== null && (
        <div class="sonuc">
          <p class="soluk">{liste.length} tarif</p>
          {suzuldu && (
            <button type="button" class="cip" onClick={temizle}>
              Süzgeçleri temizle
            </button>
          )}
        </div>
      )}
      {site === null && <p class="soluk">Tarifler yükleniyor…</p>}
      {site !== null && liste.length === 0 && (
        <section class="kutu">
          <h2>Uyan tarif yok</h2>
          <p class="soluk">
            {suzgec === 'favori'
              ? 'Beğendiğin tarifi açıp favorilere ekle.'
              : 'Süzgeçlerden birini kaldır ya da mutfağına ürün ekle.'}
          </p>
        </section>
      )}
      <ul class="liste izgara">
        {liste.slice(0, kac).map((o) => (
          <TarifKarti key={o.tarif.id} o={o} besin={durum.besin} />
        ))}
      </ul>
      {liste.length > kac && (
        <button type="button" class="dugme ikincil" onClick={() => setKac(kac + SAYFA)}>
          Daha çok göster ({liste.length - kac})
        </button>
      )}
      {uzun > 0 && liste.length <= kac && (
        <button type="button" class="dugme ikincil" onClick={() => setSure(null)}>
          Daha uzun süren {uzun} tarifi göster
        </button>
      )}
      <div class="ikili">
        {planVar ? (
          <a class="dugme ikincil" href="#ogunler/menu">
            Haftanın yemekleri
          </a>
        ) : (
          <button type="button" class="dugme ikincil" onClick={() => setMenu(0)}>
            Haftalık menü öner
          </button>
        )}
        <button type="button" class="dugme ikincil" onClick={() => setYeni(true)}>
          Kendi tarifini ekle
        </button>
      </div>
      {menu !== null && (
        <Pencere baslik="Haftalık menü" kapat={() => setMenu(null)}>
          <ul class="onizle">
            {haftalikMenu(sirali, menu).map((t) => (
              <li key={t.id}>
                <b>{t.ad}</b> <span class="soluk">{t.sure} dk</span>
              </li>
            ))}
          </ul>
          <div class="ikili">
            <button type="button" class="dugme ikincil" onClick={() => setMenu(menu + 1)}>
              Başka öner
            </button>
            <button
              type="button"
              class="dugme"
              onClick={() => {
                const l = haftalikMenu(sirali, menu);
                if (
                  sepeteKoy(
                    l.map((t) => ({ t, kat: 1 })),
                    `${l.length} yemeğin eksikleri listede.`,
                  )
                ) {
                  setMenu(null);
                  location.hash = '#alisveris';
                }
              }}
            >
              Sepete koy
            </button>
          </div>
        </Pencere>
      )}
      {yeni && <TarifYaz {...p} kapat={() => setYeni(false)} />}
      {secili && (
        <TarifPenceresi
          key={secili.tarif.id}
          t={secili.tarif}
          p={p}
          favori={favori.has(secili.tarif.id)}
          sepeteKoy={sepeteKoy}
        />
      )}
    </>
  );
}

/** Listedeki tek tarif; dokununca tarif penceresi açılır. */
export function TarifKarti({
  o: { tarif: t, eksik, acil },
  besin,
}: {
  o: Oneri;
  besin: EkranOzellik['durum']['besin'];
}) {
  const makro = tarifMakro(t, besin);
  return (
    <li>
      <a class="kutu tarif" href={`#tarif-${t.id}`}>
        <Tabak urunler={t.malzemeler.map((m) => m.urun)} />
        <span>
          <b>{t.ad}</b>
          <small class="soluk">
            {t.sure} dk, {makro.kcal} kcal
          </small>
          <small class="pky">
            <i>P {makro.protein}</i> <i>K {makro.karb}</i> <i>Y {makro.yag}</i>
          </small>
          {eksik.length > 0 ? (
            <small class="uyari">
              Eksik:{' '}
              {eksik
                .slice(0, 4)
                .map((k) => k.ad)
                .join(', ')}
              {eksik.length > 4 && ` ve ${eksik.length - 4} ürün`}
            </small>
          ) : (
            <small class="iyi">Hepsi mutfakta var</small>
          )}
          {acil.length > 0 && <small class="uyari">Tarihi yaklaşan: {acil.join(', ')}</small>}
        </span>
      </a>
    </li>
  );
}

function TarifPenceresi({
  t,
  p,
  favori,
  sepeteKoy,
}: {
  t: UygulamaTarifi;
  p: EkranOzellik;
  favori: boolean;
  sepeteKoy: (l: { t: UygulamaTarifi; kat: number }[], metin: string) => boolean;
}) {
  const { durum, bugun, degistir } = p;
  const [kisi, setKisi] = useState(t.porsiyon);
  const [pisti, setPisti] = useState(false);
  const [duzenle, setDuzenle] = useState(false);
  const kendi = durum.tarifler?.find((x) => x.id === t.id);
  const kat = kisi / t.porsiyon;
  const malzemeler = katla(t.malzemeler, kat);
  const stok = durum.stok ?? [];
  const yok = eksikler(
    stok,
    malzemeler.map((m) => ({ ...m, ham: '', adaylar: [] })),
    bugun,
  );
  const favoriler = durum.favoriler ?? [];
  const lira = porsiyonTutari(durum, malzemeler, kisi);
  const kapat = () => geriDon('#tarifler');

  return (
    <Pencere baslik={t.ad} kapat={kapat}>
      <div class="resim">
        <Tabak urunler={t.malzemeler.map((m) => m.urun)} />
      </div>
      <p class="soluk">
        {t.sure} dk. {t.ozet}
        {lira !== null && ` Porsiyonu yaklaşık ${tlYaz(lira)}.`}
      </p>
      <div class="adim">
        <button type="button" aria-label="Azalt" onClick={() => setKisi(Math.max(1, kisi - 1))}>
          −
        </button>
        <b>{kisi} porsiyon</b>
        <button type="button" aria-label="Artır" onClick={() => setKisi(Math.min(20, kisi + 1))}>
          +
        </button>
      </div>
      <ul class="malzeme">
        {malzemeler.map((m, i) => (
          <li key={i}>
            <span>
              {m.ad}
              {yok.some((y) => y.ad === m.ad) && <small class="kotu"> eksik</small>}
            </span>
            <b>{miktarYaz(m.miktar, m.birim)}</b>
          </li>
        ))}
      </ul>
      <Yapilis t={t} />
      <div class="ikili">
        <button
          type="button"
          class="dugme ikincil"
          aria-pressed={favori}
          onClick={() =>
            degistir({
              ...durum,
              favoriler: favori ? favoriler.filter((x) => x !== t.id) : [...favoriler, t.id],
            })
          }
        >
          {favori ? 'Favoriden çıkar' : 'Favorilere ekle'}
        </button>
        <button type="button" class="dugme ikincil" onClick={() => setPisti(true)}>
          Pişirdim
        </button>
      </div>
      {kendi && (
        <div class="ikili">
          <button type="button" class="dugme ikincil" onClick={() => setDuzenle(true)}>
            Düzenle
          </button>
          <button
            type="button"
            class="dugme ikincil"
            onClick={() => {
              degistir(
                { ...durum, tarifler: (durum.tarifler ?? []).filter((x) => x.id !== t.id) },
                `${t.ad} silindi.`,
              );
              kapat();
            }}
          >
            Tarifi sil
          </button>
        </div>
      )}
      {pisti && (
        <PisirdimPencere
          p={p}
          t={t}
          malzemeler={malzemeler}
          kapat={(kaydedildi) => {
            setPisti(false);
            if (kaydedildi) kapat();
          }}
        />
      )}
      {duzenle && kendi && <TarifYaz {...p} eski={kendi} kapat={() => setDuzenle(false)} />}
      <div class="alt-cubuk">
        <button
          type="button"
          class="dugme"
          onClick={() => {
            if (
              sepeteKoy(
                [{ t, kat }],
                yok.length > 0
                  ? `${yok.length} eksik alışveriş listesinde.`
                  : `${t.ad} pişireceklerine eklendi.`,
              )
            )
              kapat();
          }}
        >
          {yok.length > 0 ? `${yok.length} eksiği sepete koy` : 'Bunu pişireceğim'}
        </button>
      </div>
    </Pencere>
  );
}

/** Yeni tarif yazar; `eski` verilirse onu düzenler. */
function TarifYaz({
  durum,
  degistir,
  eski,
  kapat,
}: EkranOzellik & { eski?: KendiTarif; kapat: () => void }) {
  const [ad, setAd] = useState(eski?.ad ?? '');
  const [sure, setSure] = useState(eski?.sure ?? 30);
  const [porsiyon, setPorsiyon] = useState(eski?.porsiyon ?? 1);
  const [ogun, setOgun] = useState<OgunTuru>(eski?.ogun ?? 'ana');
  const [malzeme, setMalzeme] = useState(eski?.malzeme ?? '');
  const [yapilis, setYapilis] = useState(eski?.yapilis ?? '');
  const t = kendiTarifi({ id: 'yeni', ad, sure, malzeme, yapilis });
  const degisti =
    ad !== (eski?.ad ?? '') ||
    malzeme !== (eski?.malzeme ?? '') ||
    yapilis !== (eski?.yapilis ?? '') ||
    sure !== (eski?.sure ?? 30) ||
    porsiyon !== (eski?.porsiyon ?? 1) ||
    ogun !== (eski?.ogun ?? 'ana');
  const tamam =
    ad.trim() !== '' &&
    sure > 0 &&
    Number.isInteger(porsiyon) &&
    porsiyon > 0 &&
    t.malzemeler.length > 0;
  return (
    <Pencere
      baslik={eski ? 'Tarifi düzenle' : 'Kendi tarifin'}
      kapat={kapat}
      birakma={degisti ? 'Tarif kaydedilmedi. Yine de kapatılsın mı?' : undefined}
    >
      <label class="alan">
        Adı
        <input value={ad} onInput={(e) => setAd(e.currentTarget.value)} />
      </label>
      <div class="ikili">
        <label class="alan">
          Süre (dakika)
          <input
            type="number"
            inputMode="numeric"
            min="1"
            value={sure}
            onInput={(e) => setSure(e.currentTarget.valueAsNumber || 0)}
          />
        </label>
        <label class="alan">
          Kaç porsiyon
          <input
            type="number"
            inputMode="numeric"
            min="1"
            value={porsiyon}
            onInput={(e) => setPorsiyon(e.currentTarget.valueAsNumber || 0)}
          />
        </label>
      </div>
      <label class="alan">
        Türü
        <select value={ogun} onChange={(e) => setOgun(e.currentTarget.value as OgunTuru)}>
          {Object.entries(OGUN_TURLERI).map(([k, tur]) => (
            <option key={k} value={k}>
              {tur}
            </option>
          ))}
        </select>
      </label>
      <label class="alan">
        Malzemeler
        <textarea
          rows={3}
          value={malzeme}
          placeholder="200 g tavuk, 1 soğan, 10 g zeytinyağı"
          onInput={(e) => setMalzeme(e.currentTarget.value)}
        />
      </label>
      <p class="soluk">
        {t.malzemeler.map((m) => `${miktarYaz(m.miktar, m.birim)} ${m.ad}`).join(', ')}
      </p>
      <label class="alan">
        Yapılışı, her satıra bir adım
        <textarea rows={4} value={yapilis} onInput={(e) => setYapilis(e.currentTarget.value)} />
      </label>
      <div class="alt-cubuk">
        <button
          type="button"
          class="dugme"
          disabled={!tamam}
          onClick={() => {
            const kayit: KendiTarif = {
              ...eski,
              id: eski?.id ?? `k-${crypto.randomUUID()}`,
              ad: ad.trim(),
              sure,
              porsiyon,
              ogun,
              malzeme,
              yapilis,
            };
            const l = durum.tarifler ?? [];
            if (
              degistir(
                {
                  ...durum,
                  tarifler: eski ? l.map((x) => (x.id === eski.id ? kayit : x)) : [...l, kayit],
                },
                `${kayit.ad} kaydedildi.`,
              )
            )
              kapat();
          }}
        >
          Kaydet
        </button>
      </div>
    </Pencere>
  );
}
