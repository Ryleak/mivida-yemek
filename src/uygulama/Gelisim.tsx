import { useState } from 'preact/hooks';
import {
  haftaBasi,
  haftaOzeti,
  OLCULER,
  olcumSil,
  olcumYaz,
  olcuSerisi,
  type Nokta,
  type Olcu,
  type Olcum,
} from '../lib/gelisim';
import { haftaHarcamasi, tlYaz } from '../lib/fiyat';
import { GUN_KISA, HAFTA } from '../lib/program';
import type { EkranOzellik } from './ortak';
import { gunlukMakroHedefi, haftaBesini, suYaz } from '../lib/takip';
import Cizgi, { sayiYaz, tarihYaz } from './Cizgi';
import HaftaGrafik from './HaftaGrafik';
import Pencere from './Pencere';

const OLCU = Object.entries(OLCULER) as [Olcu, readonly [string, string]][];

const yuzdeFark = (seri: Nokta[]): { yazi: string; yon: 'yukari' | 'asagi' | 'sabit' } | null => {
  if (seri.length < 2) return null;
  const son = seri.at(-1)?.deger ?? 0;
  const onc = seri.at(-2)?.deger ?? 0;
  if (onc <= 0) return null;
  const y = ((son - onc) / onc) * 100;
  if (Math.abs(y) < 0.05) return { yazi: '%0,0', yon: 'sabit' };
  return {
    yazi: `%${Math.abs(y).toLocaleString('tr', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`,
    yon: y > 0 ? 'yukari' : 'asagi',
  };
};

export default function Gelisim(p: EkranOzellik) {
  const { durum, bugun, degistir } = p;
  const [kaydir, setKaydir] = useState(0);
  const [olcu, setOlcu] = useState<Olcu>('kilo');
  const [ekle, setEkle] = useState(false);
  const bas = haftaBasi(bugun, kaydir);
  const hafta = haftaOzeti(durum, bas);
  const onceki = haftaOzeti(durum, haftaBasi(bugun, kaydir - 1));
  const besin = haftaBesini(durum, bas, bugun);
  const bos = besin.kcal === null && hafta.ogun === 0 && hafta.su === 0;
  const market = haftaHarcamasi(durum, bas);
  const dolu = OLCU.map(([k, [ad, birim]]) => ({
    k,
    ad,
    birim,
    seri: olcuSerisi(durum, k),
  })).filter((x) => x.seri.length > 0);
  const acik = dolu.find((x) => x.k === olcu) ?? dolu[0];
  const kayitlar = Object.entries(durum.olcumler ?? {}).sort((a, b) => b[0].localeCompare(a[0]));

  return (
    <>
      <section class="kutu">
        <div class="hafta-bas">
          <button type="button" aria-label="Önceki hafta" onClick={() => setKaydir(kaydir - 1)}>
            ‹
          </button>
          <h2>
            {kaydir === 0
              ? 'Bu hafta'
              : kaydir === -1
                ? 'Geçen hafta'
                : `${tarihYaz(bas)} – ${tarihYaz(hafta.gunler[6]?.tarih ?? bas)}`}
          </h2>
          <button
            type="button"
            aria-label="Sonraki hafta"
            disabled={kaydir === 0}
            onClick={() => setKaydir(kaydir + 1)}
          >
            ›
          </button>
        </div>
        <ul class="hafta-gun">
          {hafta.gunler.map((g, i) => (
            <li key={g.tarih} class={g.ogun > 0 ? 'dolu' : ''}>
              <small>{GUN_KISA[HAFTA[i] ?? 0]}</small>
              <b>{g.ogun > 0 ? g.ogun : '·'}</b>
            </li>
          ))}
        </ul>
        {besin.gunler.some((g) => g.kcal > 0) && (
          <HaftaGrafik
            key={bas}
            gunler={besin.gunler}
            hedef={gunlukMakroHedefi(durum)}
            bugun={bugun}
          />
        )}
        {bos ? (
          <p class="soluk">Bu haftanın kaydı yok. Yediğin öğünü işaretledikçe burası dolar.</p>
        ) : (
          <dl class="makrolar">
            <div>
              <dt>Kalori, günlük ort.</dt>
              <dd>{besin.kcal?.toLocaleString('tr') ?? '-'}</dd>
            </div>
            <div>
              <dt>Protein, günlük ort.</dt>
              <dd>{besin.protein === null ? '-' : `${besin.protein} g`}</dd>
            </div>
            <div>
              <dt>Yenen öğün</dt>
              <dd>{hafta.ogun}</dd>
            </div>
            <div>
              <dt>Su, günlük ort.</dt>
              <dd>{hafta.su > 0 ? suYaz(hafta.su) : '-'}</dd>
            </div>
          </dl>
        )}
        {besin.kcal !== null && (
          <p class="soluk">Ortalama yalnız kaydettiğin günlerden; bugün sayılmaz.</p>
        )}
        {(hafta.ogun > 0 || onceki.ogun > 0) && (
          <p class="soluk">Bir önceki hafta: {onceki.ogun} öğün.</p>
        )}
      </section>

      <section class="kutu">
        <h2 class="bolum-baslik">Market</h2>
        {market.liste.length === 0 ? (
          <p class="soluk">
            Bu haftanın market harcaması yok. Alışverişte aldığının fiyatını ya da fişin toplamını
            yazınca burada görünür.
          </p>
        ) : (
          <>
            <p class="hedef">
              <b>{tlYaz(market.tl)}</b>
            </p>
            <ul class="liste">
              {market.liste.map((h) => (
                <li key={h.id} class="olcum">
                  <span>
                    <b>{tarihYaz(h.tarih)}</b>
                    <small class="soluk">
                      {tlYaz(h.tl)}, {h.kac} ürün
                    </small>
                  </span>
                  <button
                    type="button"
                    class="kucuk-dugme"
                    aria-label={`${tarihYaz(h.tarih)} harcamasını sil`}
                    onClick={() =>
                      degistir(
                        { ...durum, harcama: (durum.harcama ?? []).filter((x) => x.id !== h.id) },
                        'Harcama silindi.',
                      )
                    }
                  >
                    Sil
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section class="kutu">
        <h2 class="bolum-baslik">Kilo ve bel</h2>
        {!acik && <p class="soluk">Kilonu ve belini yaz; değişimi burada gör.</p>}
        {acik && (
          <>
            <Cizgi key={acik.k} seri={acik.seri} birim={acik.birim} ad={acik.ad} />
            <ul class="olcu-kartlar">
              {dolu.map((x) => {
                const son = x.seri.at(-1)?.deger ?? 0;
                const yf = yuzdeFark(x.seri);
                return (
                  <li key={x.k}>
                    <button
                      type="button"
                      class="olcu-kart"
                      aria-pressed={x.k === acik.k}
                      onClick={() => setOlcu(x.k)}
                    >
                      <span class="olcu-kart-sol">
                        <span class="olcu-kart-ad">{x.ad}</span>
                        <span class="olcu-deger">
                          <b>{sayiYaz(son)}</b>
                          <small>{x.birim}</small>
                        </span>
                      </span>
                      {yf && (
                        <span class="olcu-fark">
                          {yf.yazi}
                          <span class="olcu-ok" aria-hidden="true">
                            {yf.yon === 'yukari' ? '▲' : yf.yon === 'asagi' ? '▼' : '~'}
                          </span>
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
        <button type="button" class="dugme" onClick={() => setEkle(true)}>
          Yeni ölçüm
        </button>
        {kayitlar.length > 0 && (
          <details>
            <summary>Bütün ölçümler</summary>
            <ul class="liste">
              {kayitlar.map(([tarih, o]) => (
                <li key={tarih} class="olcum">
                  <span>
                    <b>{tarihYaz(tarih)}</b>
                    <small class="soluk">
                      {OLCU.flatMap(([k, [ad, birim]]) => {
                        const v = o[k];
                        return v === undefined ? [] : [`${ad} ${sayiYaz(v)} ${birim}`];
                      }).join(', ')}
                    </small>
                  </span>
                  <button
                    type="button"
                    class="kucuk-dugme"
                    onClick={() => degistir(olcumSil(durum, tarih), 'Ölçüm silindi.')}
                  >
                    Sil
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>
      {ekle && <OlcumEkle {...p} kapat={() => setEkle(false)} />}
    </>
  );
}

function OlcumEkle({ durum, bugun, degistir, kapat }: EkranOzellik & { kapat: () => void }) {
  const [tarih, setTarih] = useState(bugun);
  const [yazi, setYazi] = useState<Partial<Record<Olcu, string>>>({});
  const girilen = OLCU.flatMap(([k]) => {
    const s = yazi[k]?.trim();
    return s ? [[k, Number(s.replace(',', '.'))] as const] : [];
  });
  const gecerli = girilen.every(([, n]) => n > 0 && n <= 400);
  const tamam = girilen.length > 0 && gecerli && tarih !== '' && tarih <= bugun;
  return (
    <Pencere
      baslik="Ölçüm ekle"
      kapat={kapat}
      alt={
        <button
          type="button"
          class="dugme"
          disabled={!tamam}
          onClick={() => {
            const o = Object.fromEntries(girilen) as Olcum;
            if (degistir(olcumYaz(durum, tarih, o), 'Ölçüm kaydedildi.')) kapat();
          }}
        >
          Kaydet
        </button>
      }
    >
      <p class="soluk">Ölçtüklerini yaz, kalanı boş bırak.</p>
      <div class="ikili">
        {OLCU.map(([k, [ad, birim]]) => (
          <label key={k} class="alan">
            {ad} ({birim})
            <input
              type="text"
              inputMode="decimal"
              autocomplete="off"
              placeholder={sonDeger(durum, k)}
              value={yazi[k] ?? ''}
              onInput={(e) => {
                const v = e.currentTarget.value;
                setYazi((y) => ({ ...y, [k]: v }));
              }}
            />
          </label>
        ))}
      </div>
      <label class="alan">
        Tarih
        <input
          type="date"
          max={bugun}
          value={tarih}
          onInput={(e) => setTarih(e.currentTarget.value)}
        />
      </label>
      {!gecerli && <p class="kotu">Sayıları kontrol et; 0’dan büyük, en çok 400 olmalı.</p>}
    </Pencere>
  );
}

const sonDeger = (d: EkranOzellik['durum'], k: Olcu) => {
  const n = olcuSerisi(d, k).at(-1);
  return n ? `son: ${sayiYaz(n.deger)}` : '';
};
