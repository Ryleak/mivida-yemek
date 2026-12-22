import { useEffect, useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import { yenebilir } from '../lib/istemem';
import { urunler } from '../lib/katalog';
import { siteTarifi, type UygulamaTarifi } from '../lib/oneri';
import { GUNLER, haftaninGunu } from '../lib/program';
import type { Parti } from '../lib/stok';
import { sktTakvimi } from '../lib/takvim';
import type { Tarif } from '../lib/tarif';
import { UYGULAMA } from '../lib/kimlik';
import { yol } from '../lib/yol';
import '../stil/mutfak.css';
import '../stil/program.css';
import '../stil/modul.css';
import '../stil/bilgi.css';
import Alisveris from './Alisveris';
import Ayarlar from './Ayarlar';
import Besinler, { BesinSayfasi } from './Besinler';
import Bilgi, { BilgiKonu, bilgiBasligi } from './Bilgi';
import Bugun from './Bugun';
import { BulutUyarisi } from './Bulut';
import BunuYap from './BunuYap';
import Diyet from './Diyet';
import Ekle from './Ekle';
import Gelisim from './Gelisim';
import Hatirlaticilar from './Hatirlaticilar';
import { indir } from './indir';
import Kabuk, { type Sekme } from './Kabuk';
import KurtarmaUyarisi from './KurtarmaUyarisi';
import Mutfak, { MUTFAK_YERLERI, MutfakYeri } from './Mutfak';
import Ogunler, { OgunSayfasi, tarifListesi } from './Ogunler';
import Pisir, { Yemek } from './Pisir';
import ProgramAyari from './ProgramAyari';
import SuAyari from './SuAyari';
import TabakKur from './TabakKur';
import Tarifler from './Tarifler';
import UrunPenceresi from './UrunPenceresi';
import { useAdres } from './useAdres';
import { useDurum } from './useDurum';
import Yemediklerim from './Yemediklerim';

const SEKMELER: readonly Sekme[] = [
  {
    id: 'bugun',
    ad: 'Bugün',
    ikon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
  },
  { id: 'ogunler', ad: 'Plan', ikon: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7c-3 0-3-11 0-11z' },
  {
    id: 'mutfak',
    ad: 'Mutfak',
    ikon: 'M8.5 2h7A2.5 2.5 0 0 1 18 4.5v15a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 6 19.5v-15A2.5 2.5 0 0 1 8.5 2zM6 9.5h12M9 5.5V7M9 13v3',
  },
  {
    id: 'alisveris',
    ad: 'Alışveriş',
    ikon: 'M6 6h15l-1.5 9h-12zM6 6L4 3H2M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  },
  {
    id: 'tarifler',
    ad: 'Tarifler',
    ikon: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z',
  },
];

/** `ust` olan alt sayfadır; geri bağlantısı oraya döner. */
const EKRANLAR = {
  bugun: { ad: 'Bugün' },
  ogunler: { ad: 'Öğün planı' },
  mutfak: { ad: 'Mutfak' },
  alisveris: { ad: 'Alışveriş' },
  tarifler: { ad: 'Tarifler' },
  /** Bugünün tek öğünü; detay: "ogun:Öğle". */
  is: { ad: 'Bugün', ust: 'bugun' },
  /** Bir günün tek öğünü; detay: "5/Öğle". */
  ogun: { ad: 'Öğün', ust: 'ogunler' },
  /** Öğüne yemek seçimi; detay: "Öğle". */
  pisir: { ad: 'Yemek seç', ust: 'bugun' },
  /** Öğüne seçilecek tek yemek; detay: "tarif-kimliği/Öğle". */
  yemek: { ad: 'Yemek', ust: 'bugun' },
  /** Ana malzeme, tabak ve sos seçerek tarif kurma. */
  tabak: { ad: 'Tabak kur', ust: 'tarifler' },
  yer: { ad: 'Mutfak', ust: 'mutfak' },
  oneri: { ad: 'Ne yesem?', ust: 'mutfak' },
  diyet: { ad: 'Diyet', ust: 'ogunler' },
  gelisim: { ad: 'Haftam', ust: 'bugun' },
  bilgi: { ad: 'Beslenme rehberi', ust: 'bugun' },
  /** Bilgi konusu; detay: konu kimliği. */
  'bilgi-konu': { ad: 'Bilgi', ust: 'bilgi' },
  besinler: { ad: 'Besin rehberi', ust: 'bilgi' },
  /** Tek besin; detay: katalog kimliği. */
  besin: { ad: 'Besin', ust: 'besinler' },
  ayarlar: { ad: 'Ayarlar', ust: 'bugun' },
} as const satisfies Record<string, { ad: string; ust?: string }>;
type Ekran = keyof typeof EKRANLAR;

const gunAdi = (tarih: string) =>
  new Date(`${tarih}T00:00:00`).toLocaleDateString('tr', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

const acikTarif = () =>
  location.hash.startsWith('#tarif-') ? location.hash.slice('#tarif-'.length) : null;

/** "#tarif-<kimlik>" tarifler ekranının üstünde pencere açar; kapanınca gelinen yere dönülür. */
function useTarif() {
  const [acik, setAcik] = useState(acikTarif);
  const [geri, setGeri] = useState('#tarifler');
  useEffect(() => {
    const degisti = (e: HashChangeEvent) => {
      const once = new URL(e.oldURL).hash;
      if (acikTarif() !== null && !once.startsWith('#tarif-')) setGeri(once || '#tarifler');
      setAcik(acikTarif());
    };
    window.addEventListener('hashchange', degisti);
    return () => window.removeEventListener('hashchange', degisti);
  }, []);
  return { acik, geri };
}

function useSiteTarifleri(): UygulamaTarifi[] | null {
  const [site, setSite] = useState<UygulamaTarifi[] | null>(null);
  useEffect(() => {
    const yukle = async () => {
      try {
        const l = (await (await fetch(yol('tarifler.json'))).json()) as (Tarif & { id: string })[];
        setSite(l.map((t) => siteTarifi(t.id, t)));
      } catch {
        setSite([]);
      }
    };
    void yukle();
  }, []);
  return site;
}

export default function Uygulama() {
  const adres = useAdres(EKRANLAR, 'bugun');
  const tarif = useTarif();
  const ekran: Ekran = tarif.acik === null ? adres.ekran : 'tarifler';
  const { detay } = adres;
  const { durum, bugun, degistir, bildirim } = useDurum();
  const site = useSiteTarifleri();
  const [ekleAcik, setEkleAcik] = useState(false);
  const [secili, setSecili] = useState<string[] | null>(null);
  const [istemem, setIstemem] = useState(false);

  // Yenmeyen malzemesi olan tarif hiçbir ekranda önerilmez.
  const oneri = site && yenebilir(site, durum.istemem);
  const ortak = { durum, bugun, degistir };
  const stok = durum.stok ?? [];
  const stokYaz = (yeni: Parti[], metin?: string) => degistir({ ...durum, stok: yeni }, metin);
  const takvim = sktTakvimi(stok, bugun);

  const bilgi: { ad: string; ust?: Ekran } = EKRANLAR[ekran];
  const [tur = '', ...kalan] = detay.split(ekran === 'is' ? ':' : '/');
  // Öğün sayfasında açılan öğünün adı.
  const detayAdi = kalan.join(ekran === 'is' ? ':' : '/');
  const gun = ekran === 'is' ? haftaninGunu(bugun) : Number(tur);
  const baslik =
    (ekran === 'is' || ekran === 'ogun'
      ? detayAdi
      : ekran === 'yer'
        ? MUTFAK_YERLERI[detay]
        : ekran === 'yemek'
          ? tarifListesi(durum, site ?? []).find((t) => t.id === tur)?.ad
          : ekran === 'bilgi-konu'
            ? bilgiBasligi(detay)
            : ekran === 'besin'
              ? urunler[detay]?.ad
              : '') || bilgi.ad;
  const geri =
    ekran === 'ogun'
      ? { href: adresYap('ogunler', tur), ad: 'Öğün planı' }
      : ekran === 'pisir'
        ? { href: adresYap('is', `ogun:${detay}`), ad: detay }
        : ekran === 'yemek'
          ? { href: adresYap('pisir', detayAdi), ad: 'Yemek seç' }
          : bilgi.ust && { href: `#${bilgi.ust}`, ad: EKRANLAR[bilgi.ust].ad };
  const sekme =
    ekran === 'bilgi-konu' || ekran === 'besinler' || ekran === 'besin' ? 'bugun' : bilgi.ust;

  return (
    <>
      <Kabuk
        sekmeler={SEKMELER}
        aktif={sekme ?? ekran}
        baslik={baslik}
        ustYazi={
          ekran === 'bugun' || ekran === 'is'
            ? gunAdi(bugun)
            : ekran === 'ogun'
              ? GUNLER[gun]
              : undefined
        }
        geri={geri}
        bildirim={bildirim}
        geriAl={degistir}
      >
        {ekran === 'bugun' && (
          <>
            <KurtarmaUyarisi bugun={bugun} />
            <BulutUyarisi {...ortak} />
            <Bugun {...ortak} site={oneri} />
          </>
        )}
        {ekran === 'ogunler' && <Ogunler {...ortak} site={oneri} detay={detay} />}
        {(ekran === 'is' || ekran === 'ogun') && (
          <OgunSayfasi
            {...ortak}
            site={oneri}
            gun={gun}
            ad={detayAdi}
            geri={geri?.href ?? '#bugun'}
          />
        )}
        {ekran === 'pisir' && <Pisir key={detay} {...ortak} site={oneri} ad={detay} />}
        {ekran === 'yemek' && <Yemek {...ortak} site={oneri} id={tur} ad={detayAdi} />}
        {ekran === 'mutfak' && <Mutfak {...ortak} ekle={() => setEkleAcik(true)} />}
        {ekran === 'yer' && (
          <MutfakYeri {...ortak} yer={detay} sec={setSecili} ekle={() => setEkleAcik(true)} />
        )}
        {ekran === 'oneri' && <BunuYap {...ortak} site={oneri} hepsi={site} />}
        {ekran === 'tarifler' && (
          <Tarifler {...ortak} site={oneri} acik={tarif.acik} geri={tarif.geri} />
        )}
        {ekran === 'tabak' && <TabakKur {...ortak} />}
        {ekran === 'alisveris' && <Alisveris {...ortak} />}
        {ekran === 'diyet' && <Diyet {...ortak} site={oneri} />}
        {ekran === 'gelisim' && <Gelisim {...ortak} />}
        {ekran === 'bilgi' && <Bilgi />}
        {ekran === 'bilgi-konu' && <BilgiKonu id={detay} />}
        {ekran === 'besinler' && <Besinler durum={durum} />}
        {ekran === 'besin' && <BesinSayfasi durum={durum} id={detay} />}
        {ekran === 'ayarlar' && (
          <Ayarlar
            {...ortak}
            ust={<ProgramAyari {...ortak} aciklama="Haftanın öğünlerini tek seferde yapıştır." />}
            silinecekler="Öğün planın, mutfağın, alışveriş listen, tariflerin ve kayıtların"
          >
            <section class="kutu">
              <h2>Yemediklerim</h2>
              <p class="soluk">
                Gluten, süt ya da sevmediğin yiyecekler yemek önerilerinde çıkmasın.
              </p>
              <button type="button" class="dugme ikincil" onClick={() => setIstemem(true)}>
                Seç
              </button>
              {istemem && <Yemediklerim {...ortak} site={site} kapat={() => setIstemem(false)} />}
            </section>
            <SuAyari {...ortak} />
            <section class="kutu">
              <h2>Son kullanma takvimi</h2>
              <p class="soluk">
                {takvim
                  ? 'Son kullanma tarihlerini telefonunun takvimine ekle; bir gün önce hatırlatır.'
                  : 'Mutfağında tarihi olan ürün yok.'}
              </p>
              <button
                type="button"
                class="dugme ikincil"
                disabled={!takvim}
                onClick={() =>
                  takvim && indir(takvim, `${UYGULAMA.id}-son-kullanma.ics`, 'text/calendar')
                }
              >
                Takvime ekle
              </button>
            </section>
            <Hatirlaticilar {...ortak} />
          </Ayarlar>
        )}
      </Kabuk>
      {ekleAcik && <Ekle {...ortak} kapat={() => setEkleAcik(false)} />}
      {secili && (
        <UrunPenceresi
          partiler={stok.filter((p) => secili.includes(p.id))}
          stok={stok}
          bugun={bugun}
          yaz={stokYaz}
          kapat={() => setSecili(null)}
        />
      )}
    </>
  );
}
