import { useMemo, useState } from 'preact/hooks';
import { tarifMakro } from '../lib/diyet';
import { eksikler } from '../lib/gunluk';
import { miktarYaz } from '../lib/katalog';
import {
  haftalikMenu,
  katla,
  kendiTarifi,
  oneriler,
  type KendiTarif,
  type Oneri,
  type UygulamaTarifi,
} from '../lib/oneri';
import { porsiyonTutari, tlYaz } from '../lib/fiyat';
import { favoriTabaklar, tabakCoz } from '../lib/tabak';
import { OGUN_TURLERI, type OgunTuru } from '../lib/tarif';
import { tarifAra } from '../lib/tarifBul';
import {
  CESITLER,
  suzgecAdresi,
  suzgecCoz,
  tarifleriSuz,
  type SuzgecAnahtari,
  type TarifSuzgeci,
} from '../lib/tarifSuz';
import AraSuz from './AraSuz';
import { tarifBilgisi } from './BunuYap';
import Cizim from './Cizim';
import Kart from './Kart';
import { MakroSatiri, tarifListesi } from './Ogunler';
import OguneKoy from './OguneKoy';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';
import PisirdimPencere from './PisirdimPencere';
import Tabak from './Tabak';
import { geriDon, yerineGec } from './useAdres';
import Yapilis, { Malzemeler } from './Yapilis';

const SAYFA = 20;
/** Girişte "evdekilerle" bölümünde görünen yemek. */
const GIRIS = 4;
const HIZLI: [SuzgecAnahtari, string][] = [
  ['kolay', 'evet'],
  ['dolap', 'evde'],
  ['sure', '15'],
  ['favori', 'evet'],
];
const GRUPLAR: SuzgecAnahtari[] = [
  'kolay',
  'tur',
  'kaynak',
  'cins',
  'sekil',
  'sure',
  'dolap',
  'sira',
];

/** Başka ekrana gidip dönünce arama ve gösterilen sayı yerinde kalsın. */
let kalinan = { suz: '', arama: '', kac: SAYFA };

export default function Tarifler(
  p: EkranOzellik & {
    site: UygulamaTarifi[] | null;
    acik: string | null;
    /** Adresteki süzgeç; boşsa giriş görünür. */
    suz: string;
  },
) {
  const { durum, bugun, degistir, site, acik } = p;
  if (kalinan.suz !== p.suz) kalinan = { ...kalinan, suz: p.suz, kac: SAYFA };
  const [, ciz] = useState(kalinan);
  const { arama, kac } = kalinan;
  const yaz = (yeni: Partial<typeof kalinan>) => {
    kalinan = { ...kalinan, ...yeni };
    ciz(kalinan);
  };
  const [menu, setMenu] = useState<number | null>(null);
  const [yeni, setYeni] = useState(false);

  const s = suzgecCoz(p.suz);
  const suzuldu = Object.keys(s).length > 0;
  const giris = !suzuldu && arama.trim() === '';
  // İlk seçim yeni sayfadır, geri hareketi girişe döner; sonrakiler aynı sayfada kalır.
  const suz = (l: TarifSuzgeci) => {
    if (suzuldu) yerineGec(suzgecAdresi(l));
    else location.hash = suzgecAdresi(l);
  };
  const temizle = () => {
    yaz({ arama: '', kac: SAYFA });
    if (suzuldu) yerineGec('#tarifler');
  };

  const planVar = Object.values(durum.program?.ogun ?? {}).some((x) => x.trim() !== '');
  const favori = new Set(durum.favoriler ?? []);
  const sirali = useMemo(() => {
    const acikTabak = acik === null ? null : tabakCoz(acik);
    return oneriler(
      [
        ...(durum.tarifler ?? []).map(kendiTarifi),
        ...favoriTabaklar(durum.favoriler?.filter((id) => id !== acikTabak?.id)),
        ...(acikTabak ? [acikTabak] : []),
        ...(site ?? []),
      ],
      durum.stok ?? [],
      bugun,
    );
  }, [durum, site, bugun, acik]);
  const liste = useMemo(() => {
    const uyan = tarifleriSuz(sirali, s, favori);
    if (arama.trim() === '') return uyan;
    const puan = tarifAra(
      uyan.map((o) => o.tarif),
      arama,
    );
    const l = uyan.filter((o) => puan.has(o.tarif));
    return s.sira ? l : l.sort((a, b) => (puan.get(b.tarif) ?? 0) - (puan.get(a.tarif) ?? 0));
  }, [sirali, p.suz, arama]);
  const evde = sirali.filter((o) => o.eksik.length === 0);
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
      <AraSuz
        arama={arama}
        ara={(x) => yaz({ arama: x, kac: SAYFA })}
        suzgec={s}
        suz={suz}
        hizli={HIZLI}
        gruplar={GRUPLAR}
        sayi={liste.length}
      />
      {giris ? (
        <>
          <nav class="kartlar cesitler" aria-label="Yemek çeşitleri">
            {CESITLER.map((c) => (
              <a key={c.ad} href={suzgecAdresi(c.suzgec)}>
                <Cizim urun={c.urun} />
                <b>{c.ad}</b>
              </a>
            ))}
          </nav>
          {site === null && <p class="soluk">Tarifler yükleniyor…</p>}
          {sirali.length > 0 && (
            <>
              <div class="sonuc">
                <h2>{evde.length > 0 ? 'Evdekilerle yapılır' : 'Kolay ve hızlı'}</h2>
                <a
                  class="cip"
                  href={suzgecAdresi(evde.length > 0 ? { dolap: 'evde' } : { sure: '15' })}
                >
                  Hepsini gör
                </a>
              </div>
              <ul class="liste izgara">
                {(evde.length > 0 ? evde : sirali).slice(0, GIRIS).map((o) => (
                  <TarifKarti key={o.tarif.id} o={o} besin={durum.besin} />
                ))}
              </ul>
            </>
          )}
          <nav class="grup" aria-label="Karar veremediysen">
            <Kart href="#oneri" ad="Ne yesem?" ozet="Karar veremediysen sana tek yemek önerir" />
            <Kart href="#tabak" ad="Tabak kur" ozet="Etini, yanını ve sosunu sen seç" />
            {planVar && (
              <Kart
                href="#ogunler/menu"
                ad="Haftanın yemekleri"
                ozet="Yedi günün yemeğini bir kerede seç"
              />
            )}
          </nav>
          <div class={planVar ? '' : 'ikili'}>
            {!planVar && (
              <button type="button" class="dugme ikincil" onClick={() => setMenu(0)}>
                Haftalık menü öner
              </button>
            )}
            <button type="button" class="dugme ikincil" onClick={() => setYeni(true)}>
              Kendi tarifini ekle
            </button>
          </div>
        </>
      ) : (
        <>
          {site === null ? (
            <p class="soluk">Tarifler yükleniyor…</p>
          ) : (
            <div class="sonuc">
              <p class="soluk" role="status">
                {liste.length} tarif
              </p>
              <button type="button" class="cip" onClick={temizle}>
                Temizle
              </button>
            </div>
          )}
          {site !== null && liste.length === 0 && (
            <section class="kutu">
              <h2>Uyan tarif yok</h2>
              <p class="soluk">
                {s.favori
                  ? 'Beğendiğin tarifi açıp favorilere ekle; burada toplanır.'
                  : suzuldu
                    ? 'Yukarıdaki seçimlerden birine dokunup kaldır.'
                    : 'Daha kısa yaz ya da bir malzeme adı dene: tavuk, mercimek, yumurta.'}
              </p>
            </section>
          )}
          <ul class="liste izgara">
            {liste.slice(0, kac).map((o) => (
              <TarifKarti key={o.tarif.id} o={o} besin={durum.besin} />
            ))}
          </ul>
          {liste.length > kac && (
            <button type="button" class="dugme ikincil" onClick={() => yaz({ kac: kac + SAYFA })}>
              Daha çok göster ({liste.length - kac})
            </button>
          )}
        </>
      )}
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
              {eksik.length > 2
                ? `${eksik.length} malzeme eksik`
                : `Eksik: ${eksik.map((k) => k.ad).join(', ')}`}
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
  p: EkranOzellik & { site: UygulamaTarifi[] | null };
  favori: boolean;
  sepeteKoy: (l: { t: UygulamaTarifi; kat: number }[], metin: string) => boolean;
}) {
  const { durum, bugun, degistir } = p;
  const [kisi, setKisi] = useState(t.porsiyon);
  const [pisti, setPisti] = useState(false);
  const [duzenle, setDuzenle] = useState(false);
  const [ogune, setOgune] = useState(false);
  const planVar = Object.values(durum.program?.ogun ?? {}).some((x) => x.trim() !== '');
  // Favori olmayan tabak listelerde yoktur; öğünde adı bulunamaz.
  const konur = planVar && (favori || tabakCoz(t.id) === null);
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
        {t.ozet} {tarifBilgisi(t)}.{lira !== null && ` Porsiyonu yaklaşık ${tlYaz(lira)}.`}
      </p>
      <MakroSatiri makro={tarifMakro(t, durum.besin)} />
      {t.malzemeler.some((m) => m.yenen !== undefined) && (
        <p class="soluk">Kemik ve kılçık düşüldü; yalnız yenen et sayıldı, değer yaklaşıktır.</p>
      )}
      <div class="ikili">
        {konur && (
          <button type="button" class="dugme ikincil" onClick={() => setOgune(true)}>
            Öğüne koy
          </button>
        )}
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
          {favori ? 'Favoriden çıkar' : 'Favoriye ekle'}
        </button>
        {!konur && (
          <button type="button" class="dugme ikincil" onClick={() => setPisti(true)}>
            Pişirdim
          </button>
        )}
      </div>
      <div class="adim">
        <button type="button" aria-label="Azalt" onClick={() => setKisi(Math.max(1, kisi - 1))}>
          −
        </button>
        <b>{kisi} porsiyon</b>
        <button type="button" aria-label="Artır" onClick={() => setKisi(Math.min(20, kisi + 1))}>
          +
        </button>
      </div>
      <Malzemeler
        t={t}
        ekran={malzemeler}
        kat={kat}
        durumu={(m) => yok.some((y) => y.ad === m.ad) && <small class="kotu"> eksik</small>}
      />
      <Yapilis t={t} ekran={malzemeler} kat={kat} />
      {konur && (
        <button type="button" class="dugme ikincil" onClick={() => setPisti(true)}>
          Pişirdim
        </button>
      )}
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
      {ogune && (
        <OguneKoy
          p={p}
          t={t}
          tarifler={tarifListesi(durum, p.site)}
          kapat={(kaydedildi) => {
            setOgune(false);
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
