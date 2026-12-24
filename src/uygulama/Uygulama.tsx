import { useEffect, useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import {
  enAzOzeti,
  hedefOzeti,
  istememOzeti,
  planOzeti,
  saatOzeti,
  suOzeti,
} from '../lib/ayarOzeti';
import { yenebilir } from '../lib/istemem';
import { urunler } from '../lib/katalog';
import { gunBasligi, gunCoz, isCoz, planCoz, planGunu } from '../lib/gecmisGun';
import { siteTarifi, type UygulamaTarifi } from '../lib/oneri';
import { haftaninGunu } from '../lib/program';
import type { Parti } from '../lib/stok';
import { sktTakvimi } from '../lib/takvim';
import type { Tarif } from '../lib/tarif';
import { UYGULAMA } from '../lib/kimlik';
import { etiketler, suzgecCoz } from '../lib/tarifSuz';
import { yol } from '../lib/yol';
import '../stil/mutfak.css';
import '../stil/program.css';
import '../stil/modul.css';
import '../stil/bilgi.css';
import Alisveris, { AlisverisCubugu } from './Alisveris';
import Ayarlar, { YedekAyari } from './Ayarlar';
import { AyarGrubu, AyarSatiri } from './AyarListe';
import Besinler, { BesinSayfasi } from './Besinler';
import Bilgi, { BilgiKonu, bilgiBasligi } from './Bilgi';
import Bugun from './Bugun';
import Bulut, { BulutUyarisi } from './Bulut';
import AyTakvim from './AyTakvim';
import BunuYap from './BunuYap';
import Diyet from './Diyet';
import Ekle from './Ekle';
import EnAz from './EnAz';
import Gelisim from './Gelisim';
import { gunYaz } from './GunSec';
import Hatirlaticilar from './Hatirlaticilar';
import { indir } from './indir';
import Kabuk, { type Sekme } from './Kabuk';
import KurtarmaUyarisi from './KurtarmaUyarisi';
import Mutfak, { MUTFAK_YERLERI, MutfakYeri } from './Mutfak';
import Ogunler, { OgunSayfasi, tarifListesi } from './Ogunler';
import Pisir, { Yemek } from './Pisir';
import { ProgramYapistir } from './ProgramDuzenle';
import SuAyari from './SuAyari';
import TabakKur from './TabakKur';
import Tarifler from './Tarifler';
import UrunPenceresi from './UrunPenceresi';
import { geriDon, useAdres, yerineGec } from './useAdres';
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

/** `ust` olan alt sayfadır. Geri gelinen sayfaya döner; sayfa doğrudan açıldıysa `ust`e. */
const EKRANLAR = {
  /** Detay geçmiş bir günse o gün açılır: "2026-12-21". */
  bugun: { ad: 'Bugün' },
  ogunler: { ad: 'Öğün planı' },
  mutfak: { ad: 'Mutfak' },
  alisveris: { ad: 'Alışveriş' },
  tarifler: { ad: 'Tarifler' },
  /** Bugünün ya da son günlerin tek öğünü; detay: "ogun:Öğle", "2026-12-21/ogun:Öğle". */
  is: { ad: 'Bugün', ust: 'bugun' },
  /** Bir günün tek öğünü; detay: "2026-12-24/Öğle". */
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
  /** Tek ayar; detay: AYARLAR'dan biri. */
  ayar: { ad: 'Ayar', ust: 'ayarlar' },
} as const satisfies Record<string, { ad: string; ust?: string }>;
type Ekran = keyof typeof EKRANLAR;

const AYARLAR: Record<string, string> = {
  su: 'Su',
  plan: 'Haftayı yapıştır',
  'en-az': 'Hep evde olsun',
  saatler: 'Öğün saatleri',
  takvim: 'Son kullanma tarihleri',
  yedek: 'Yedek',
  bulut: 'Buluta otomatik kayıt',
};

/** "#tarif-<kimlik>" tarifler ekranının üstünde pencere açar. */
const TARIF = '#tarif-';

function useSiteTarifleri(): UygulamaTarifi[] | null {
  const [site, setSite] = useState<UygulamaTarifi[] | null>(null);
  useEffect(() => {
    const yukle = async () => {
      const oku = async (dosya: string) => (await fetch(yol(dosya))).json() as unknown;
      let l: (Omit<Tarif, 'adimlar' | 'puf'> & { id: string })[] = [];
      try {
        l = (await oku('tarifler.json')) as typeof l;
      } catch {
        // Liste boş kalır, ekranlar kendi kayıtlarıyla açılır.
      }
      setSite(l.map((t) => siteTarifi(t.id, { ...t, adimlar: [] })));
      try {
        const metin = (await oku('yapilis.json')) as Record<string, Pick<Tarif, 'adimlar' | 'puf'>>;
        setSite(l.map((t) => siteTarifi(t.id, { ...t, ...(metin[t.id] ?? { adimlar: [] }) })));
      } catch {
        // Tarif sayfası yükleniyor yazar; sayfa yenilenince yeniden denenir.
      }
    };
    void yukle();
  }, []);
  return site;
}

export default function Uygulama() {
  const adres = useAdres(EKRANLAR, 'bugun');
  const tarif = adres.pencere.startsWith(TARIF) ? adres.pencere.slice(TARIF.length) : null;
  const ekran: Ekran = tarif === null ? adres.ekran : 'tarifler';
  const { detay } = adres;
  const { durum, bugun, degistir, bildirim } = useDurum();
  const site = useSiteTarifleri();
  const [ekleAcik, setEkleAcik] = useState(false);
  const [secili, setSecili] = useState<string[] | null>(null);
  const [istemem, setIstemem] = useState(false);
  const [takvimAcik, setTakvimAcik] = useState(false);

  // Yenmeyen malzemesi olan tarif hiçbir ekranda önerilmez.
  const oneri = site && yenebilir(site, durum.istemem);
  const ortak = { durum, bugun, degistir };
  const stok = durum.stok ?? [];
  const stokYaz = (yeni: Parti[], metin?: string) => degistir({ ...durum, stok: yeni }, metin);
  const takvim = sktTakvimi(stok, bugun);

  const bilgi: { ad: string; ust?: Ekran } = EKRANLAR[ekran];
  // Tarif penceresi başka ekranın üstünde açıldıysa oradaki detay süzgeç değildir.
  const suz = ekran === 'tarifler' && adres.ekran === 'tarifler' ? detay : '';
  const suzulen = etiketler(suzgecCoz(suz));
  const [tur = '', ...kalan] = detay.split('/');
  const is = isCoz(detay, bugun);
  const secim = planCoz(ekran === 'yemek' ? kalan.join('/') : detay, bugun);
  // Bakılan gün: geçmiş ve bugün Bugün ekranında, bugün ve sonrası planda açılır.
  const tarih =
    ekran === 'is'
      ? is.tarih
      : ekran === 'pisir' || ekran === 'yemek'
        ? secim.tarih
        : ekran === 'ogun' || ekran === 'ogunler'
          ? planGunu(tur, bugun)
          : gunCoz(detay, bugun);
  // Öğün sayfasında açılan öğünün adı.
  const detayAdi = ekran === 'is' ? is.ogun : ekran === 'ogun' ? kalan.join('/') : secim.ogun;
  const gun = haftaninGunu(tarih);
  // Gün gezmek geri tuşunu doldurmasın; bugün hangi ekrandaysa orada kalır.
  const gunAc = (t: string) =>
    yerineGec(
      t > bugun || (t === bugun && ekran === 'ogunler')
        ? adresYap('ogunler', t)
        : t === bugun
          ? '#bugun'
          : adresYap('bugun', t),
    );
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
              : ekran === 'ayar'
                ? AYARLAR[detay]
                : ekran === 'bugun'
                  ? gunBasligi(tarih, bugun)
                  : suzulen.length === 1
                    ? suzulen[0]?.ad
                    : '') || bilgi.ad;
  const geri =
    ekran === 'ogun'
      ? adresYap('ogunler', tarih)
      : ekran === 'is' && tarih !== bugun
        ? adresYap('bugun', tarih)
        : ekran === 'pisir'
          ? tarih === bugun
            ? adresYap('is', `ogun:${detayAdi}`)
            : adresYap('ogun', `${tarih}/${detayAdi}`)
          : ekran === 'yemek'
            ? adresYap('pisir', kalan.join('/'))
            : suzulen.length > 0
              ? '#tarifler'
              : bilgi.ust && `#${bilgi.ust}`;
  const sekme =
    ekran === 'bilgi-konu' || ekran === 'besinler' || ekran === 'besin' || ekran === 'ayar'
      ? 'bugun'
      : bilgi.ust;

  return (
    <>
      <Kabuk
        sekmeler={SEKMELER}
        aktif={sekme ?? ekran}
        baslik={baslik}
        ustYazi={
          ['bugun', 'ogunler', 'is', 'ogun', 'pisir'].includes(ekran) ? gunYaz(tarih) : undefined
        }
        geri={geri}
        bildirim={bildirim}
        geriAl={degistir}
        cubukUstu={ekran === 'alisveris' && <AlisverisCubugu {...ortak} />}
        takvimAc={ekran === 'bugun' || ekran === 'ogunler' ? () => setTakvimAcik(true) : undefined}
      >
        {ekran === 'bugun' && (
          <>
            <KurtarmaUyarisi bugun={bugun} />
            <BulutUyarisi {...ortak} />
            <Bugun {...ortak} site={oneri} tarih={tarih} gunAc={gunAc} />
          </>
        )}
        {ekran === 'ogunler' && (
          <Ogunler {...ortak} site={oneri} tarih={tarih} menuAcik={tur === 'menu'} gunAc={gunAc} />
        )}
        {(ekran === 'is' || ekran === 'ogun') && (
          <OgunSayfasi
            {...ortak}
            bugun={tarih}
            simdi={bugun}
            site={oneri}
            gun={gun}
            ad={detayAdi}
            geri={geri ?? '#bugun'}
          />
        )}
        {ekran === 'pisir' && (
          <Pisir key={detay} {...ortak} bugun={tarih} simdi={bugun} site={oneri} ad={detayAdi} />
        )}
        {ekran === 'yemek' && (
          <Yemek {...ortak} bugun={tarih} simdi={bugun} site={oneri} id={tur} ad={detayAdi} />
        )}
        {ekran === 'mutfak' && <Mutfak {...ortak} sec={setSecili} ekle={() => setEkleAcik(true)} />}
        {ekran === 'yer' && (
          <MutfakYeri {...ortak} yer={detay} sec={setSecili} ekle={() => setEkleAcik(true)} />
        )}
        {ekran === 'oneri' && <BunuYap {...ortak} site={oneri} hepsi={site} />}
        {ekran === 'tarifler' && <Tarifler {...ortak} site={oneri} acik={tarif} suz={suz} />}
        {ekran === 'tabak' && <TabakKur {...ortak} />}
        {ekran === 'alisveris' && <Alisveris {...ortak} site={site} />}
        {ekran === 'diyet' && <Diyet {...ortak} site={oneri} />}
        {ekran === 'gelisim' && <Gelisim {...ortak} />}
        {ekran === 'bilgi' && <Bilgi />}
        {ekran === 'bilgi-konu' && <BilgiKonu id={detay} />}
        {ekran === 'besinler' && <Besinler durum={durum} />}
        {ekran === 'besin' && <BesinSayfasi durum={durum} id={detay} />}
        {ekran === 'ayarlar' && (
          <Ayarlar
            {...ortak}
            silinecekler="Öğün planın, mutfağın, alışveriş listen, tariflerin ve kayıtların"
          >
            <AyarGrubu baslik="Beslenme">
              <AyarSatiri
                href="#diyet"
                ad="Günlük hedef"
                deger={hedefOzeti(durum)}
                ikon="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 11v2"
              />
              <AyarSatiri
                yap={() => setIstemem(true)}
                ad="Yemediklerim"
                deger={istememOzeti(durum)}
                ikon="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.6 5.6l12.8 12.8"
              />
              <AyarSatiri
                href="#ayar/su"
                ad="Su"
                deger={suOzeti(durum)}
                ikon="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"
              />
              <AyarSatiri
                href="#ayar/plan"
                ad="Haftayı tek seferde yapıştır"
                deger={planOzeti(durum)}
                ikon="M9 4h6v3H9zM9 5H6v15h12V5h-3M9 12h6M9 16h4"
              />
            </AyarGrubu>
            <AyarGrubu baslik="Alışveriş">
              <AyarSatiri
                href="#ayar/en-az"
                ad="Hep evde olsun"
                deger={enAzOzeti(durum)}
                ikon="M4 10l8-6 8 6v10H4zM9 20v-6h6v6"
              />
            </AyarGrubu>
            <AyarGrubu baslik="Hatırlatma">
              <AyarSatiri
                href="#ayar/saatler"
                ad="Öğün saatleri"
                deger={saatOzeti(durum)}
                ikon="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2"
              />
              <AyarSatiri
                href="#ayar/takvim"
                ad="Son kullanma tarihleri"
                deger={takvim ? 'Takvimine eklenebilir' : 'Tarihi olan ürün yok'}
                ikon="M5 5h14v15H5zM5 10h14M9 3v4M15 3v4"
              />
            </AyarGrubu>
          </Ayarlar>
        )}
        {ekran === 'ayar' && detay === 'su' && <SuAyari {...ortak} />}
        {ekran === 'ayar' && detay === 'plan' && (
          <ProgramYapistir {...ortak} kapat={() => geriDon('#ayarlar')} />
        )}
        {ekran === 'ayar' && detay === 'en-az' && <EnAz {...ortak} />}
        {ekran === 'ayar' && detay === 'saatler' && <Hatirlaticilar {...ortak} />}
        {ekran === 'ayar' && detay === 'yedek' && <YedekAyari {...ortak} />}
        {ekran === 'ayar' && detay === 'bulut' && <Bulut {...ortak} />}
        {ekran === 'ayar' && detay === 'takvim' && (
          <section class="kutu">
            <p class="soluk">
              {takvim
                ? 'Son kullanma tarihlerini telefonunun takvimine ekle; bir gün önce hatırlatır.'
                : 'Mutfağında tarihi olan ürün yok.'}
            </p>
            <button
              type="button"
              class="dugme"
              disabled={!takvim}
              onClick={() =>
                takvim && indir(takvim, `${UYGULAMA.id}-son-kullanma.ics`, 'text/calendar')
              }
            >
              Takvime ekle
            </button>
          </section>
        )}
      </Kabuk>
      {takvimAcik && (
        <AyTakvim
          durum={durum}
          bugun={bugun}
          secili={tarih}
          sec={gunAc}
          kapat={() => setTakvimAcik(false)}
        />
      )}
      {istemem && <Yemediklerim {...ortak} site={site} kapat={() => setIstemem(false)} />}
      {ekleAcik && <Ekle {...ortak} kapat={() => setEkleAcik(false)} />}
      {secili && (
        <UrunPenceresi
          partiler={stok.filter((p) => secili.includes(p.id))}
          {...ortak}
          yaz={stokYaz}
          kapat={() => setSecili(null)}
        />
      )}
    </>
  );
}
