import type { ComponentChildren } from 'preact';
import { adimYaz, basligiAyir, evdenKullanilan, type Gosterim } from '../lib/adim';
import { miktarYaz, type Birim } from '../lib/katalog';
import { evOlcusu } from '../lib/olcu';
import type { UygulamaTarifi } from '../lib/oneri';

interface Kalem {
  urun: string | null;
  ad: string;
  birim: Birim;
  miktar: number | null;
}
interface Ozellik<K extends Kalem> {
  t: UygulamaTarifi;
  /** Ekranda yazan miktarlar; kişi sayısı değişince tariften farklıdır. */
  ekran: K[];
  /** Ekrandaki kişi sayısı bölü tarifin porsiyonu. */
  kat: number;
}

/** Malzeme listesi: tartı ve altında kaşık, bardak karşılığı. */
export function Malzemeler<K extends Kalem>({
  t,
  ekran,
  kat,
  durumu,
}: Ozellik<K> & { durumu: (m: K) => ComponentChildren }) {
  const evden = t.kendi ? [] : evdenKullanilan(t, kat);
  return (
    <>
      <ul class="malzeme">
        {ekran.map((m, i) => {
          const ev = m.urun && m.miktar !== null ? evOlcusu(m.urun, m.miktar) : null;
          return (
            <li key={i}>
              <span>
                {m.ad}
                {durumu(m)}
              </span>
              {m.miktar !== null && (
                <span class="miktar">
                  <b>{miktarYaz(m.miktar, m.birim)}</b>
                  {ev && <small class="soluk">{ev}</small>}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {evden.length > 0 && <p class="soluk">Ayrıca evden: {evden.join(', ')}.</p>}
    </>
  );
}

const Metin = ({ metin, g }: { metin: string; g: Gosterim }) => (
  <>{adimYaz(metin, g).map((p, i) => (typeof p === 'string' ? p : <b key={i}>{p.olcu}</b>))}</>
);

/** Tarifin adımları ve püf noktaları; miktarlar ekrandaki kişi sayısınadır. */
export default function Yapilis<K extends Kalem>({ t, ekran, kat }: Ozellik<K>) {
  const g: Gosterim = { tarif: t.malzemeler, ekran, kat };
  if (!t.kendi && t.adimlar.length === 0)
    return <p class="soluk">Yapılışı yükleniyor. Uzun sürerse internet bağlantını kontrol et.</p>;
  return (
    <>
      <h2 class="bolum-baslik">Yapılışı</h2>
      <ol class="adimlar yapilis">
        {t.adimlar.map((a, i) => {
          // Kullanıcının kendi tarifi yazdığı gibi kalır.
          const { baslik, metin } = t.kendi ? { baslik: '', metin: a } : basligiAyir(a);
          return (
            <li key={i}>
              {baslik && <h3>{baslik}</h3>}
              <p>
                <Metin metin={metin} g={g} />
              </p>
            </li>
          );
        })}
      </ol>
      {(t.puf?.length ?? 0) > 0 && (
        <>
          <h2 class="bolum-baslik">Püf noktaları</h2>
          <ul class="adimlar">
            {t.puf?.map((a, i) => (
              <li key={i}>
                <Metin metin={a} g={g} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
