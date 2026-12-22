import { useState } from 'preact/hooks';
import { yenebilir } from '../lib/istemem';
import { oneriler } from '../lib/oneri';
import { ALETLER, type Alet } from '../lib/tarif';
import { ANALAR, SOSLAR, tabakKur, TABAKLAR, type TabakSecimi } from '../lib/tabak';
import { gunFarki } from '../lib/tarih';
import type { EkranOzellik } from './ortak';
import { TarifKarti } from './Tarifler';

const GRUPLAR = [...new Set(ANALAR.map((a) => a.grup))];
const TURLER = [...new Set(TABAKLAR.map((t) => t.tur))];
const TEKRAR_GUN = 7;

// Tarif açılıp kapanınca seçim yerinde kalsın; sayfa yenilenince başa döner.
let hatirla: Omit<TabakSecimi, 'tabak'> & { tur: string } = {
  ana: 'tavuk-gogsu',
  sos: '',
  alet: 'tava',
  tur: '',
};

/** Ana malzeme + tabak + sos: seçilenlerden tek porsiyonluk tarif. */
export default function TabakKur({ durum, bugun }: EkranOzellik) {
  const [secim, setSecim] = useState(hatirla);
  const yaz = (yeni: Partial<typeof hatirla>) => {
    hatirla = { ...secim, ...yeni };
    setSecim(hatirla);
  };
  const ana = ANALAR.find((a) => a.id === secim.ana) ?? ANALAR[0];
  if (!ana) return null;
  const alet = ana.yontemler.some((y) => y.alet === secim.alet)
    ? secim.alet
    : (ana.yontemler[0]?.alet ?? 'ocaksiz');

  const tarifler = TABAKLAR.filter((t) => secim.tur === '' || t.tur === secim.tur).flatMap(
    (t) => tabakKur({ ana: ana.id, tabak: t.id, sos: secim.sos, alet }) ?? [],
  );
  const liste = oneriler(yenebilir(tarifler, durum.istemem), durum.stok ?? [], bugun);
  const son = durum.yemek?.son ?? {};
  const yeni = liste.filter(({ tarif: { id } }) => {
    const gun = son[id];
    return gun === undefined || gunFarki(gun, bugun) >= TEKRAR_GUN;
  });
  const sec = () => {
    const l = yeni.length > 0 ? yeni : liste;
    const t = l[Math.floor(Math.random() * l.length)]?.tarif;
    if (t) location.hash = `#tarif-${t.id}`;
  };

  return (
    <>
      <div class="ikili">
        <label class="alan">
          Ana malzeme
          <select value={ana.id} onChange={(e) => yaz({ ana: e.currentTarget.value })}>
            {GRUPLAR.map((g) => (
              <optgroup key={g} label={g}>
                {ANALAR.filter((a) => a.grup === g).map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.ad}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label class="alan">
          Sos
          <select value={secim.sos} onChange={(e) => yaz({ sos: e.currentTarget.value })}>
            <option value="">Sossuz</option>
            {SOSLAR.map((s) => (
              <option key={s.id} value={s.id}>
                {s.ad}
              </option>
            ))}
          </select>
        </label>
      </div>
      {ana.yontemler.length > 1 && (
        <div class="cipler" role="group" aria-label="Pişirme">
          {ana.yontemler.map((y) => (
            <button
              key={y.alet}
              type="button"
              class="cip"
              aria-pressed={y.alet === alet}
              onClick={() => yaz({ alet: y.alet })}
            >
              {ALETLER[y.alet satisfies Alet]}
            </button>
          ))}
        </div>
      )}
      <label class="alan">
        Tabak türü
        <select value={secim.tur} onChange={(e) => yaz({ tur: e.currentTarget.value })}>
          <option value="">Hepsi</option>
          {TURLER.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <button type="button" class="dugme" disabled={liste.length === 0} onClick={sec}>
        Benim yerime seç
      </button>
      {liste.length === 0 && (
        <p class="soluk">
          Yemediklerin yüzünden uyan tabak kalmadı. Ana malzemeyi ya da sosu değiştir.
        </p>
      )}
      <ul class="liste izgara">
        {liste.map((o) => (
          <TarifKarti key={o.tarif.id} o={o} besin={durum.besin} />
        ))}
      </ul>
      <p class="soluk">
        Beğendiğin tabağı favorilere ekle; öğün planında da seçebilirsin. Süreler tahmindir.
      </p>
    </>
  );
}
