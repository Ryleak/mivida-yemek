import { useState } from 'preact/hooks';
import type { Suzgec } from '../lib/ogunYemek';
import {
  etiketler,
  secenekler,
  siradakiSoru,
  suzgecDegistir,
  type SuzgecAnahtari,
  type TarifSuzgeci,
} from '../lib/tarifSuz';
import AletSimge from './AletSimge';
import Pencere from './Pencere';

const BASLIK: Record<SuzgecAnahtari, string> = {
  dolap: 'Mutfağında',
  favori: 'Beğendiklerin',
  kolay: 'Az malzemeli',
  tur: 'Yemek türü',
  kaynak: 'Protein',
  cins: 'Etin cinsi',
  sekil: 'Nasıl pişsin?',
  sure: 'En çok süre',
  sira: 'Önce hangisi gelsin?',
};

const baslik = (k: SuzgecAnahtari, s: TarifSuzgeci) =>
  k === 'cins' && s.kaynak === 'balik' ? 'Hangi balık?' : BASLIK[k];

/**
 * Arama kutusu, tek dokunuşluk seçimler ve gerisini açan "Süz" düğmesi. Süzgeçler ekrana
 * dizilmez; yemekler ilk ekranda görünür.
 */
export default function AraSuz({
  arama,
  ara,
  suzgec,
  suz,
  hizli,
  gruplar,
  sayi,
}: {
  arama: string;
  ara: (arama: string) => void;
  suzgec: TarifSuzgeci;
  suz: (s: TarifSuzgeci) => void;
  /** Her zaman görünen seçimler. */
  hizli: [SuzgecAnahtari, string][];
  /** Pencerede sorulanlar, sırayla. */
  gruplar: SuzgecAnahtari[];
  /** Seçime uyan yemek sayısı. */
  sayi: number;
}) {
  const [acik, setAcik] = useState(false);
  const secili = etiketler(suzgec);
  const soru = siradakiSoru(suzgec);
  const oburleri = secili.filter((e) => !hizli.some(([k, d]) => k === e.k && d === e.deger));
  const cip = (k: SuzgecAnahtari, deger: string, ad: string) => (
    <button
      key={`${k}:${deger}`}
      type="button"
      class="cip"
      aria-pressed={suzgec[k] === deger}
      onClick={() => suz(suzgecDegistir(suzgec, k, deger))}
    >
      {k === 'sekil' && <AletSimge ad={deger as Suzgec} />}
      {ad}
    </button>
  );
  return (
    <>
      <div class="ara-suz">
        <label class="alan">
          <span class="gizli">Yemek ya da malzeme ara</span>
          <input
            type="search"
            value={arama}
            placeholder="Yemek, malzeme"
            autocomplete="off"
            enterkeyhint="search"
            onInput={(e) => ara(e.currentTarget.value)}
            onKeyDown={(e) => {
              // Klavye kapansın, sonuçlar görünsün.
              if (e.key === 'Enter') e.currentTarget.blur();
            }}
          />
        </label>
        <button
          type="button"
          class="suz-dugme"
          aria-label={secili.length > 0 ? `Süz, ${secili.length} seçim var` : 'Süz'}
          onClick={() => setAcik(true)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
          Süz
          {secili.length > 0 && <b>{secili.length}</b>}
        </button>
      </div>
      <div class="cipler hizli-sec" role="group" aria-label="Hızlı seçim">
        {hizli.map(([k, d]) => cip(k, d, secenekler(k, suzgec)[d] ?? d))}
      </div>
      {oburleri.length > 0 && (
        <div class="cipler" role="group" aria-label="Öbür seçimlerin">
          {oburleri.map(({ k, deger, ad }) => (
            <button
              key={`${k}:${deger}`}
              type="button"
              class="cip"
              aria-pressed="true"
              aria-label={`${ad}: kaldır`}
              onClick={() => suz(suzgecDegistir(suzgec, k, deger))}
            >
              {ad}
              <svg class="carpi" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          ))}
        </div>
      )}
      {soru && gruplar.includes(soru) && (
        <div class="suz-grup" role="group" aria-label={baslik(soru, suzgec)}>
          <h3>{baslik(soru, suzgec)}</h3>
          <div class="cipler">
            {Object.entries(secenekler(soru, suzgec)).map(([deger, ad]) => cip(soru, deger, ad))}
          </div>
        </div>
      )}
      {acik && (
        <Pencere
          baslik="Yemekleri süz"
          kapat={() => setAcik(false)}
          tam
          alt={(kapan) => (
            <div class="ikili">
              <button
                type="button"
                class="dugme ikincil"
                disabled={secili.length === 0}
                onClick={() => suz({})}
              >
                Temizle
              </button>
              <button type="button" class="dugme" onClick={kapan}>
                {sayi > 0 ? `Göster (${sayi})` : 'Uyan yemek yok'}
              </button>
            </div>
          )}
        >
          {gruplar.map((k) => {
            const l = Object.entries(secenekler(k, suzgec));
            return (
              l.length > 0 && (
                <div key={k} class="suz-grup" role="group" aria-label={baslik(k, suzgec)}>
                  <h3>{baslik(k, suzgec)}</h3>
                  <div class="cipler">{l.map(([deger, ad]) => cip(k, deger, ad))}</div>
                </div>
              )
            );
          })}
        </Pencere>
      )}
    </>
  );
}
