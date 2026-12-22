import { adresYap } from '../lib/adres';
import { useState } from 'preact/hooks';
import {
  alinaniYerlestir,
  alisverisListesi,
  sepetAnahtari,
  sepetMetni,
  VARSAYILAN_GUN,
  type Sepet,
} from '../lib/alisveris';
import { miktarYaz } from '../lib/katalog';
import { yemektenVazgec } from '../lib/bunuYap';
import Kart from './Kart';
import Cizim from './Cizim';
import HizliEkle from './HizliEkle';
import type { UygulamaTarifi } from '../lib/oneri';
import { tabakCoz } from '../lib/tabak';
import { tarifListesi } from './Ogunler';
import type { EkranOzellik } from './ortak';
import PisirdimPencere from './PisirdimPencere';

export default function Alisveris(p: EkranOzellik & { site: UygulamaTarifi[] | null }) {
  const { durum, bugun, degistir } = p;
  const [kopya, setKopya] = useState(false);
  const [pisen, setPisen] = useState<string | null>(null);
  const sepet = durum.sepet ?? {};
  const liste = alisverisListesi(durum, bugun);
  const alinan = new Set(sepet.alinan ?? []);
  const secili = liste.filter((s) => alinan.has(s.anahtar));
  const yaz = (yeni: Partial<Sepet>, metin?: string) =>
    degistir({ ...durum, sepet: { ...sepet, ...yeni } }, metin);

  const mutfagaKoy = () =>
    degistir(
      alinaniYerlestir(durum, secili, bugun),
      `${secili.length} ürün yerine kondu. Tarihlerini paketten kontrol et.`,
    );
  const paylas = async () => {
    const text = sepetMetni(liste);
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
            aria-pressed={gun === n}
            onClick={() => yaz({ gun: n })}
          >
            {n} günlük
          </button>
        ))}
        {liste.length > 0 && (
          <button type="button" class="cip" onClick={() => void paylas()}>
            {kopya ? 'Kopyalandı' : 'Listeyi paylaş'}
          </button>
        )}
      </div>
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
            Eksikler öğün programından ve seçtiğin tariflerden kendiliğinden çıkar. Dilersen elle de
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
                          <small>{s.neden.join(', ')}</small>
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
        </section>
      )}
      {secili.length > 0 && (
        <button type="button" class="dugme" onClick={mutfagaKoy}>
          Aldığım {secili.length} ürünü yerine koy
        </button>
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
