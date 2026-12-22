import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { bosDurum, disaAktar, iceAktar } from '../lib/depo';
import { yedekOzeti } from '../lib/ayarOzeti';
import { gistAyariOku } from '../lib/gist';
import { UYGULAMA } from '../lib/kimlik';
import type { BulutHali } from '../lib/otoBulut';
import { safariSekmesi, sonYedek, yedekAlindi, yedekSorulsun } from '../lib/yedekHatirlat';
import { AyarGrubu, AyarSatiri } from './AyarListe';
import type { EkranOzellik } from './ortak';
import { indir } from './indir';
import { useOnay } from './Onay';
import { ayarKaydet, bulut } from './otoKayit';

type Tema = 'cihaz' | 'acik' | 'koyu';
const TEMALAR = Object.entries({ cihaz: 'Cihaz', acik: 'Açık', koyu: 'Koyu' }) as [Tema, string][];
const TEMA_ANAHTARI = `${UYGULAMA.id}:tema`;

function kayitliTema(): Tema {
  const t = localStorage.getItem(TEMA_ANAHTARI);
  return t === 'acik' || t === 'koyu' ? t : 'cihaz';
}

/** Cihazın teması sonradan değişirse public/tema.js izler. */
function temaUygula(t: Tema) {
  const koyu = t === 'cihaz' ? matchMedia('(prefers-color-scheme: dark)').matches : t === 'koyu';
  document.documentElement.dataset['tema'] = koyu ? 'koyu' : 'acik';
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', getComputedStyle(document.body).getPropertyValue('--bg').trim());
  if (t === 'cihaz') localStorage.removeItem(TEMA_ANAHTARI);
  else localStorage.setItem(TEMA_ANAHTARI, t);
}

/** Telefonda paylaşım penceresi ("Dosyalara Kaydet"), bilgisayarda indirme. */
async function yedekVer(icerik: string, ad: string) {
  const dosya = new File([icerik], ad, { type: 'application/json' });
  if (
    matchMedia('(pointer: coarse)').matches &&
    'canShare' in navigator &&
    navigator.canShare({ files: [dosya] })
  ) {
    try {
      await navigator.share({ files: [dosya] });
      return true;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return false;
    }
  }
  indir(icerik, ad, 'application/json');
  return true;
}

const BULUT_YAZISI: Record<BulutHali['tur'], string> = {
  kapali: 'Kapalı',
  bekliyor: 'Kaydediliyor…',
  kaydediyor: 'Kaydediliyor…',
  tamam: 'Açık',
  hata: 'Kaydedilemedi',
  cakisma: 'Seçim bekliyor',
};

/** Görünüm, yedek, bulut ve silme; uygulamaya özel bölümler üstte durur. */
export default function Ayarlar({
  silinecekler,
  silince,
  children,
  ...p
}: EkranOzellik & {
  /** Silme sorusunda sayılanlar: "Programın, kayıtların". */
  silinecekler: string;
  /** Bütün veriler silinirken durum dışındaki kayıtları da temizler. */
  silince?: () => void;
  /** Uygulamaya özel ayar grupları. */
  children?: ComponentChildren;
}) {
  const { durum, bugun, degistir } = p;
  const [sor, onay] = useOnay();
  const [tema, setTema] = useState(kayitliTema);
  const [hal, setHal] = useState(bulut.hal);
  useEffect(() => bulut.abone(setHal) as () => void, []);

  async function hepsiniSil() {
    const bagli = gistAyariOku(localStorage) !== null;
    const tamam = await sor(
      'Bütün veriler silinsin mi?',
      `${silinecekler} bu cihazdan silinir. Saklamak istersen önce yedek al.${
        bagli ? ' Buluttaki kayıt kalır, bağlantısı kesilir.' : ''
      }`,
      'Sil',
    );
    if (!tamam) return;
    // Boş veri buluttaki kaydın üzerine yazılmasın; süren kayıt bitmeden bağlantı kesilmez.
    if (bagli) {
      await bulut.simdiGonder();
      ayarKaydet(null);
      bulut.sifirla();
    }
    silince?.();
    if (degistir(bosDurum(), 'Bütün veriler silindi.')) location.hash = '';
  }

  return (
    <>
      {onay}
      {children}
      <AyarGrubu baslik="Görünüm">
        <div class="secenek" role="group" aria-label="Tema">
          {TEMALAR.map(([t, ad]) => (
            <button
              key={t}
              type="button"
              aria-pressed={t === tema}
              onClick={() => {
                temaUygula(t);
                setTema(t);
              }}
            >
              {ad}
            </button>
          ))}
        </div>
      </AyarGrubu>
      <AyarGrubu baslik="Verilerim">
        <AyarSatiri
          href="#ayar/yedek"
          ad="Yedek"
          deger={yedekOzeti(sonYedek(), bugun)}
          dikkat={yedekSorulsun(Object.keys(durum.gunluk ?? {}), sonYedek(), bugun)}
          ikon="M12 3v12M7 10l5 5 5-5M4 20h16"
        />
        <AyarSatiri
          href="#ayar/bulut"
          ad="Buluta otomatik kayıt"
          deger={BULUT_YAZISI[hal.tur]}
          dikkat={hal.tur === 'hata' || hal.tur === 'cakisma'}
          ikon="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.5a4.3 4.3 0 0 1-.5 8.5z"
        />
        <AyarSatiri
          yap={() => void hepsiniSil()}
          ad="Bütün verileri sil"
          dikkat
          ikon="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"
        />
      </AyarGrubu>
    </>
  );
}

/** Yedek alma ve geri yükleme; kendi sayfasında açılır. */
export function YedekAyari({ durum, bugun, degistir }: EkranOzellik) {
  const [sor, onay] = useOnay();
  const [mesaj, setMesaj] = useState<{ metin: string; hata: boolean } | null>(null);

  async function yedektenAl(girdi: HTMLInputElement) {
    const dosya = girdi.files?.[0];
    if (!dosya) return;
    try {
      const yeni = iceAktar(await dosya.text());
      if (
        await sor(
          'Yedekten yüklensin mi?',
          'Bu cihazdaki veriler yedektekiyle değiştirilecek.',
          'Yükle',
        )
      ) {
        if (degistir(yeni)) setMesaj({ metin: 'Yedek geri yüklendi.', hata: false });
      }
    } catch (e) {
      setMesaj({ metin: e instanceof Error ? e.message : 'Dosya okunamadı.', hata: true });
    }
    girdi.value = '';
  }

  return (
    <>
      {onay}
      <section class="kutu">
        <h2>{yedekOzeti(sonYedek(), bugun)}</h2>
        <p class="soluk">
          Verilerin yalnız bu cihazda durur. Yedeği dosya olarak sakla. Eski Mivida’dan aldığın
          yedeği de yükleyebilirsin; yalnız bu uygulamanın kısmı alınır.
        </p>
        <div class="ikili">
          <button
            type="button"
            class="dugme"
            onClick={() =>
              void yedekVer(disaAktar(durum), `${UYGULAMA.id}-yedek-${bugun}.json`).then((t) => {
                if (!t) return;
                yedekAlindi(bugun);
                setMesaj({ metin: 'Yedek hazırlandı.', hata: false });
              })
            }
          >
            Yedek al
          </button>
          <label class="dugme ikincil">
            Yedekten yükle
            <input
              class="gizli"
              type="file"
              accept="application/json"
              onChange={(e) => void yedektenAl(e.currentTarget)}
            />
          </label>
        </div>
        {safariSekmesi() && (
          <p class="soluk">
            iPhone’da Safari, uzun süre girmezsen verini silebilir. Önlemek için yedek al, Safari’de
            Paylaş’a dokunup “Ana Ekrana Ekle”yi seç. Ana ekrandaki uygulama boş açılır; orada
            “Yedekten yükle” ile verini geri getir.
          </p>
        )}
        {mesaj && (
          <p role="status" class={mesaj.hata ? 'kotu' : ''}>
            {mesaj.metin}
          </p>
        )}
      </section>
    </>
  );
}
