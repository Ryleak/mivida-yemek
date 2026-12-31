import { adresYap } from '../lib/adres';
import { useState } from 'preact/hooks';
import {
  alinaniYerlestir,
  alisverisListesi,
  NEREDEN_BOYU,
  neredenYaz,
  satirAltYazisi,
  sepetAnahtari,
  sepetMetni,
  VARSAYILAN_GUN,
  type Sepet,
  type SepetSatiri,
} from '../lib/alisveris';
import { bilinenTutar, harcamaYaz, tutar, tlYaz } from '../lib/fiyat';
import { miktarYaz } from '../lib/katalog';
import { yemektenVazgec } from '../lib/bunuYap';
import Kart from './Kart';
import Cizim from './Cizim';
import FiyatGirdi from './FiyatGirdi';
import HizliEkle from './HizliEkle';
import type { UygulamaTarifi } from '../lib/oneri';
import { tabakCoz } from '../lib/tabak';
import { tarifListesi } from './Ogunler';
import type { EkranOzellik } from './ortak';
import PisirdimPencere from './PisirdimPencere';

const alinanlar = (l: SepetSatiri[], durum: EkranOzellik['durum']) => {
  const alinan = new Set(durum.sepet?.alinan ?? []);
  return l.filter((s) => alinan.has(s.anahtar));
};

/** İşaretlenen ürün varken alt çubukta durur; uzun listenin sonuna inmek gerekmez. */
export function AlisverisCubugu({ durum, bugun, degistir }: EkranOzellik) {
  const secili = alinanlar(alisverisListesi(durum, bugun), durum);
  if (secili.length === 0) return null;
  return (
    <button
      type="button"
      class="dugme"
      onClick={() =>
        degistir(
          alinaniYerlestir(harcamaYaz(durum, secili, bugun), secili, bugun),
          `${secili.length} ürün yerine kondu. Tarihlerini paketten kontrol et.`,
        )
      }
    >
      Aldığım {secili.length} ürünü mutfağa koy
    </button>
  );
}

export default function Alisveris(p: EkranOzellik & { site: UygulamaTarifi[] | null }) {
  const { durum, bugun, degistir } = p;
  const [kopya, setKopya] = useState(false);
  const [pisen, setPisen] = useState<string | null>(null);
  const sepet = durum.sepet ?? {};
  const liste = alisverisListesi(durum, bugun);
  const alinan = new Set(sepet.alinan ?? []);
  const secili = alinanlar(liste, durum);
  const yaz = (yeni: Partial<Sepet>, metin?: string) =>
    degistir({ ...durum, sepet: { ...sepet, ...yeni } }, metin);

  const paylas = async () => {
    const text = sepetMetni(liste, durum.nereden);
    try {
      if ('share' in navigator) await navigator.share({ title: 'Alışveriş listesi', text });
      else {
        await (navigator as Navigator).clipboard.writeText(text);
        setKopya(true);
      }
    } catch {
      // Paylaşım penceresi kapatıldı.
    }
  };

  const fiyatYaz = (anahtar: string, tl: number | null) => {
    const kalan = Object.entries(sepet.fiyat ?? {}).filter(([k]) => k !== anahtar);
    yaz({ fiyat: Object.fromEntries(tl === null ? kalan : [...kalan, [anahtar, tl]]) });
  };
  const toplam = tutar(durum, liste);
  const alinanTutar = tutar(durum, secili);
  const gun = sepet.gun ?? VARSAYILAN_GUN;
  const reyonlar = [...new Set(liste.map((s) => s.reyon))];
  const tarifler = Object.entries(sepet.tarifler ?? {});

  const pisenSepet = pisen === null ? undefined : sepet.tarifler?.[pisen];
  // Silinmiş tarif sepette kalmış olabilir; o zaman sepetteki malzemesi bir porsiyon sayılır.
  const pisenTarif: UygulamaTarifi | null =
    pisen === null || !pisenSepet
      ? null
      : (tarifListesi(durum, p.site).find((t) => t.id === pisen) ??
        tabakCoz(pisen) ?? {
          id: pisen,
          ad: pisenSepet.ad,
          ozet: '',
          sure: 1,
          porsiyon: 1,
          ogun: 'ana',
          kendi: false,
          malzemeler: pisenSepet.malzemeler,
          adimlar: [],
        });

  return (
    <>
      <HizliEkle {...p} />
      <div class="cipler">
        {[3, 7].map((n) => (
          <button
            key={n}
            type="button"
            class="cip"
            aria-pressed={!sepet.ay && gun === n}
            onClick={() => yaz({ gun: n, ay: false })}
          >
            {n} günlük
          </button>
        ))}
        <button
          type="button"
          class="cip"
          aria-pressed={sepet.ay === true}
          onClick={() => yaz({ ay: true })}
        >
          1 aylık
        </button>
        {liste.length > 0 && (
          <button type="button" class="cip" onClick={() => void paylas()}>
            {kopya ? 'Kopyalandı' : 'Listeyi paylaş'}
          </button>
        )}
      </div>
      {sepet.ay && (
        <p class="soluk">Bozulmayanlar 1 aylık, tazeler 7 günlük. Tazeleri her hafta yeniden al.</p>
      )}
      {tarifler.length > 0 && (
        <section class="kutu">
          <h2>Pişireceklerin</h2>
          <ul class="liste">
            {tarifler.map(([id, t]) => {
              return (
                <li key={id} class="pisir">
                  <b>{t.ad}</b>
                  <button type="button" class="kucuk-dugme" onClick={() => setPisen(id)}>
                    Pişirdim
                  </button>
                  <button
                    type="button"
                    class="kucuk-dugme"
                    onClick={() => degistir(yemektenVazgec(durum, id), `${t.ad} çıkarıldı.`)}
                  >
                    Çıkar
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {liste.length === 0 ? (
        <section class="kutu">
          <h2>Alacak bir şey yok</h2>
          <p class="soluk">
            Eksikler öğün planından ve seçtiğin tariflerden kendiliğinden çıkar. Dilersen elle de
            ekle.
          </p>
        </section>
      ) : (
        <section class="fis">
          {reyonlar.map((r) => (
            <div key={r}>
              <h2>{r}</h2>
              <ul>
                {liste
                  .filter((s) => s.reyon === r)
                  .map((s) => (
                    <li key={s.anahtar} class="fis-satir">
                      <label class="satir">
                        <input
                          type="checkbox"
                          checked={alinan.has(s.anahtar)}
                          onChange={() =>
                            yaz({
                              alinan: alinan.has(s.anahtar)
                                ? [...alinan].filter((a) => a !== s.anahtar)
                                : [...secili.map((x) => x.anahtar), s.anahtar],
                            })
                          }
                        />
                        <Cizim urun={s.urun} />
                        <span>
                          <b>{s.ad}</b>
                          <small>{satirAltYazisi(durum, s)}</small>
                        </span>
                        <span class="al">
                          <b>{miktarYaz(s.al, s.birim)}</b>
                          {s.al > s.miktar && <small>{miktarYaz(s.miktar, s.birim)} gerek</small>}
                        </span>
                      </label>
                      {s.elle && (
                        <button
                          type="button"
                          class="kucuk-dugme"
                          onClick={() =>
                            yaz(
                              {
                                elle: (sepet.elle ?? []).filter(
                                  (k) => sepetAnahtari(k) !== s.anahtar,
                                ),
                              },
                              `${s.ad} listeden çıktı.`,
                            )
                          }
                        >
                          Sil
                        </button>
                      )}
                    </li>
                  ))}
              </ul>
            </div>
          ))}
          {toplam.bilinen > 0 && (
            <p class="fis-toplam">
              <span>
                {toplam.bilinen < liste.length ? 'Fiyatı bilinenler' : 'Yaklaşık toplam'}
                {toplam.bilinen < liste.length && (
                  <small>
                    {liste.length} üründen {toplam.bilinen} tanesi
                  </small>
                )}
              </span>
              <b>{tlYaz(toplam.tl)}</b>
            </p>
          )}
        </section>
      )}
      {secili.length > 0 && (
        <section class="kutu">
          <div class="fis-tutar">
            <span>
              <b>Fişin toplamı</b>
              <small>İstersen yaz; haftalık market harcaman çıkar.</small>
            </span>
            <FiyatGirdi
              ad="Fişin toplamı"
              deger={sepet.fis}
              tahmin={alinanTutar.bilinen > 0 ? alinanTutar.tl : null}
              yap={(tl) => yaz({ fis: tl ?? undefined })}
            />
          </div>
          {/* Satırın içinde açılsaydı liste her işarette kayar, sıradakine yanlış dokunulurdu. */}
          <details>
            <summary>Fiyat, market ve markayı yaz</summary>
            {secili.map((s) => (
              <div key={s.anahtar} class="fis-tutar">
                <span>
                  <b>{s.ad}</b>
                  <small>{miktarYaz(s.al, s.birim)}</small>
                </span>
                <FiyatGirdi
                  ad={`${s.ad} fiyatı`}
                  deger={sepet.fiyat?.[s.anahtar]}
                  tahmin={bilinenTutar(durum, s)}
                  yap={(tl) => fiyatYaz(s.anahtar, tl)}
                />
                <input
                  type="text"
                  class="nereden"
                  autocomplete="off"
                  enterkeyhint="done"
                  maxLength={NEREDEN_BOYU}
                  aria-label={`${s.ad}, market ve marka`}
                  placeholder="Market ve marka"
                  value={durum.nereden?.[s.anahtar] ?? ''}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur();
                  }}
                  onChange={(e) => degistir(neredenYaz(durum, s.anahtar, e.currentTarget.value))}
                />
              </div>
            ))}
          </details>
        </section>
      )}
      {pisenTarif && pisenSepet && (
        <PisirdimPencere
          p={p}
          t={pisenTarif}
          malzemeler={pisenSepet.malzemeler}
          kapat={() => setPisen(null)}
        />
      )}
      <Kart
        href={adresYap('bilgi-konu', 'market')}
        ad="Markette neye bak"
        ozet="Et, balık, konserve ve lavaş alırken on kontrol"
      />
    </>
  );
}
