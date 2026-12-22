import { useState } from 'preact/hooks';
import { miktarYaz, urunler } from '../lib/katalog';
import {
  GUNLER,
  GUN_KISA,
  HAFTA,
  ogunOku,
  programMetni,
  programYapistir,
  type Kalem,
} from '../lib/program';
import type { EkranOzellik } from './ortak';
import SayfaIci from './SayfaIci';

const ORNEK =
  'Kahvaltı: 2 yumurta, 50 g lor, 1 dilim ekmek\nÖğle:\n150 g tavuk / hindi\n50 g pirinç\nyeşillik';
/**
 * iPhone "Kişiyi Otomatik Doldur" önermesin: Safari autocomplete="off"u yok sayar,
 * adında "search" geçen alanı doldurmaz. Program metninde otomatik düzeltme de istenmez.
 */
const YAZI_ALANI = {
  name: 'search-program',
  autocomplete: 'off' as const,
  // Preact "off" yazısını özelliğe true diye geçirir; öznitelik doğrudan yazılır.
  ref: (t: HTMLTextAreaElement | null) => t?.setAttribute('autocorrect', 'off'),
  autocapitalize: 'sentences' as const,
  spellcheck: false,
};
const BIRAK = 'Değişiklik kaydedilmedi. Yine de kapatılsın mı?';

/** Kalemin adını metinde katalog adıyla değiştirir. */
function adDegistir(metin: string, k: Kalem, yeni: string): string {
  const bas = metin.indexOf(k.ham);
  const ic = k.ham.toLocaleLowerCase('tr').indexOf(k.ad.toLocaleLowerCase('tr'));
  if (bas < 0 || ic < 0) return metin;
  return metin.slice(0, bas + ic) + yeni + metin.slice(bas + ic + k.ad.length);
}

export default function ProgramDuzenle({
  gun,
  durum,
  degistir,
  kapat,
}: EkranOzellik & { gun: number; kapat: () => void }) {
  const p = durum.program ?? {};
  const ilk = p.ogun?.[gun] ?? '';
  const [metin, setMetin] = useState(ilk);
  const [gunler, setGunler] = useState<number[]>([gun]);

  const degisti = metin !== ilk || gunler.length > 1;
  const kaydet = () => {
    const ogun = { ...p.ogun };
    for (const g of gunler) ogun[g] = metin.trim();
    if (degistir({ ...durum, program: { ...p, ogun } }, 'Program kaydedildi.')) kapat();
  };

  return (
    <SayfaIci
      baslik={`${GUNLER[gun] ?? ''} programı`}
      kapat={kapat}
      birakma={degisti ? BIRAK : undefined}
    >
      <label class="alan">
        Öğün adından sonra iki nokta koy. Seçenekleri / ile ayır.
        <textarea
          rows={8}
          value={metin}
          placeholder={ORNEK}
          {...YAZI_ALANI}
          onInput={(e) => setMetin(e.currentTarget.value)}
        />
      </label>
      <OgunOnizleme metin={metin} yaz={setMetin} />
      <div>
        <p class="soluk">Bu günlere de aynısını yaz:</p>
        <div class="gunler">
          {HAFTA.map((g) => (
            <button
              key={g}
              type="button"
              disabled={g === gun}
              aria-pressed={gunler.includes(g)}
              onClick={() =>
                setGunler(gunler.includes(g) ? gunler.filter((x) => x !== g) : [...gunler, g])
              }
            >
              {GUN_KISA[g]}
            </button>
          ))}
        </div>
      </div>
      <button type="button" class="dugme" onClick={kaydet}>
        {gunler.length > 1 ? `${gunler.length} güne kaydet` : 'Kaydet'}
      </button>
    </SayfaIci>
  );
}

function OgunOnizleme({ metin, yaz }: { metin: string; yaz: (m: string) => void }) {
  return (
    <ul class="onizle">
      {ogunOku(metin).map((o) => (
        <li key={o.ad}>
          <b>{o.ad}</b>
          {o.satirlar.map((s, i) => (
            <p key={i}>
              {s
                .map((k) => `${k.miktar === null ? '' : `${miktarYaz(k.miktar, k.birim)} `}${k.ad}`)
                .join(' ya da ')}
            </p>
          ))}
          {o.satirlar.flat().map(
            (k, i) =>
              k.adaylar.length > 0 && (
                <div key={i} class="cipler">
                  <span class="soluk">{k.ad} hangisi?</span>
                  {k.adaylar.map((id) => (
                    <button
                      key={id}
                      type="button"
                      class="cip"
                      onClick={() => yaz(adDegistir(metin, k, urunler[id]?.ad ?? k.ad))}
                    >
                      {urunler[id]?.ad}
                    </button>
                  ))}
                </div>
              ),
          )}
        </li>
      ))}
    </ul>
  );
}

/** Bütün haftayı tek seferde yapıştırma. */
export function ProgramYapistir({ durum, degistir, kapat }: EkranOzellik & { kapat: () => void }) {
  const [ilk] = useState(() => programMetni(durum.program ?? {}));
  const [metin, setMetin] = useState(ilk);
  const s = programYapistir(metin, durum.program ?? {});
  return (
    <SayfaIci baslik="Programı yapıştır" kapat={kapat} birakma={metin !== ilk ? BIRAK : undefined}>
      <label class="alan">
        Bölümleri # ile başlat. Yalnız yazdığın günler değişir.
        <textarea
          rows={12}
          value={metin}
          placeholder={
            '# Öğün pazartesi-cumartesi\nKahvaltı: 2 yumurta, 50 g lor\n\n# Öğün pazar\nKahvaltı: menemen'
          }
          {...YAZI_ALANI}
          onInput={(e) => setMetin(e.currentTarget.value)}
        />
      </label>
      {s.sorun && <p class="kotu">{s.sorun}</p>}
      <ul class="onizle">
        {s.ozet.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ul>
      <button
        type="button"
        class="dugme"
        disabled={s.ozet.length === 0}
        onClick={() => {
          if (degistir({ ...durum, program: s.program }, 'Program kaydedildi.')) kapat();
        }}
      >
        Kaydet
      </button>
    </SayfaIci>
  );
}
