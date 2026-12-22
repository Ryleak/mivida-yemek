import { useState } from 'preact/hooks';
import {
  disaridaYe,
  eksikler,
  gununOgunleri,
  gunKaydi,
  gunYaz,
  secimAnahtari,
  seciliKalemler,
  yemeyiGeriAl,
} from '../lib/gunluk';
import { adresYap } from '../lib/adres';
import { gelecekGunler, planDetayi, siradakiTarih } from '../lib/gecmisGun';
import { miktarYaz } from '../lib/katalog';
import { kendiTarifi, type UygulamaTarifi } from '../lib/oneri';
import { ogunBesini } from '../lib/ogunYemek';
import { haftaninGunu, type Makro, type Ogun } from '../lib/program';
import { stokFarki, stoktanDus } from '../lib/stok';
import Cizim from './Cizim';
import { favoriTabaklar } from '../lib/tabak';
import type { EkranOzellik } from './ortak';
import GunSec from './GunSec';
import HaftaMenu from './HaftaMenu';
import Kart from './Kart';
import ProgramDuzenle from './ProgramDuzenle';
import { DISARIDA_ORAN, disaridaElle, disaridaTahmini, type DisaridaBoy } from '../lib/takip';
import Pencere from './Pencere';
import { titret } from './titret';
import Tabak from './Tabak';
import { geriDon, yerineGec } from './useAdres';

/** Öğünü yenmiş işaretler, malzemesini stoktan düşer. */
export function yedim({ durum, bugun, degistir }: EkranOzellik, o: Ogun) {
  const kayit = gunKaydi(durum, bugun);
  const yenen = seciliKalemler(o, kayit).flatMap((k) =>
    k.miktar === null ? [] : [{ ...k, miktar: k.miktar }],
  );
  const { stok, eksik } = stoktanDus(durum.stok ?? [], yenen, bugun);
  titret();
  degistir(
    gunYaz({ ...durum, stok }, bugun, {
      yenen: [...(kayit.yenen ?? []), o.ad],
      yenenMakro: { ...kayit.yenenMakro, [o.ad]: { ...ogunBesini(o, durum, bugun) } },
      dusulen: { ...kayit.dusulen, [o.ad]: stokFarki(durum.stok ?? [], stok) },
    }),
    eksik.length > 0
      ? `${o.ad} yendi. Mutfakta yetmeyen: ${eksik.map((k) => k.ad).join(', ')}.`
      : `${o.ad} yendi, stoktan düşüldü.`,
  );
}

const MAKRO_ADI: [keyof Makro, string, string][] = [
  ['protein', 'protein', '#2f9aa8'],
  ['karb', 'karb', '#f2b632'],
  ['yag', 'yağ', '#e2503d'],
];

export function MakroSatiri({ makro }: { makro: Makro }) {
  return (
    <p class="makro">
      <b>{makro.kcal} kcal</b>
      {MAKRO_ADI.map(([k, ad, renk]) => (
        <span key={k}>
          <svg viewBox="0 0 10 10" aria-hidden="true">
            <circle cx="5" cy="5" r="5" fill={renk} />
          </svg>
          {makro[k]} g {ad}
        </span>
      ))}
    </p>
  );
}

export function isaretiKaldir({ durum, bugun, degistir }: EkranOzellik, o: Pick<Ogun, 'ad'>) {
  const disarida = gunKaydi(durum, bugun).disarida?.includes(o.ad) ?? false;
  degistir(
    yemeyiGeriAl(durum, bugun, o.ad),
    disarida ? 'İşaret kalktı.' : 'İşaret kalktı, malzemeler mutfağa geri kondu.',
  );
}

/**
 * "Dışarıda yedim": programdakine göre hafif, benzer ya da ağır diye tek dokunuşla tahmin;
 * kalorisi biliniyorsa elle yazılır. Mutfaktan düşmez.
 */
export function DisaridaPencere({
  p,
  o,
  kapat,
}: {
  p: EkranOzellik;
  o: Ogun;
  /** Kaydedince de çağrılır. */
  kapat: (kaydedildi: boolean) => void;
}) {
  const { durum, bugun, degistir } = p;
  const program = ogunBesini(o, durum, bugun);
  const [kcal, setKcal] = useState('');
  const [protein, setProtein] = useState('');
  const sayi = (s: string) => Number(s.replace(',', '.'));
  const kcalSayi = sayi(kcal);
  const proteinSayi = protein.trim() === '' ? 0 : sayi(protein);
  const elleTamam =
    kcalSayi > 0 &&
    kcalSayi <= 5000 &&
    Number.isFinite(proteinSayi) &&
    proteinSayi >= 0 &&
    proteinSayi <= 400;
  const kaydet = (makro?: Parameters<typeof disaridaYe>[3]) => {
    const tamam = degistir(
      disaridaYe(durum, bugun, o.ad, makro),
      `${o.ad}: dışarıda yendi, mutfaktan düşmedi.`,
    );
    if (tamam) kapat(true);
  };
  return (
    <Pencere
      baslik={`${o.ad}: dışarıda yedim`}
      kapat={() => kapat(false)}
      alt={
        <button
          type="button"
          class="dugme"
          disabled={!elleTamam}
          onClick={() => kaydet(disaridaElle(kcalSayi, proteinSayi))}
        >
          Yazdığımı kaydet
        </button>
      }
    >
      {program.kcal > 0 ? (
        <>
          <p class="soluk">
            Programdaki öğüne göre nasıldı? Kalori buna göre tahmin edilir; mutfaktan düşmez.
          </p>
          <div class="boylar">
            {(Object.keys(DISARIDA_ORAN) as DisaridaBoy[]).map((b) => {
              const m = disaridaTahmini(program, b);
              return (
                <button key={b} type="button" class="dugme ikincil" onClick={() => kaydet(m)}>
                  {DISARIDA_ORAN[b][0]}
                  <small>~{m.kcal} kcal</small>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <button type="button" class="dugme ikincil" onClick={() => kaydet()}>
          Kalorisini bilmiyorum, yalnız işaretle
        </button>
      )}
      <h3>Kalorisini biliyorsan</h3>
      <div class="ikili">
        <label class="alan">
          Kalori
          <input
            type="text"
            inputMode="numeric"
            autocomplete="off"
            value={kcal}
            onInput={(e) => setKcal(e.currentTarget.value)}
          />
        </label>
        <label class="alan">
          Protein, g
          <input
            type="text"
            inputMode="numeric"
            autocomplete="off"
            placeholder="bilmiyorsan boş"
            value={protein}
            onInput={(e) => setProtein(e.currentTarget.value)}
          />
        </label>
      </div>
    </Pencere>
  );
}

/** Bir öğünün malzemeleri, seçenekleri, yemek seçimi ve "Yedim"; kendi sayfasında açılır. */
export function OgunIcerik({
  p,
  o,
  simdi,
  tarifler,
  bitince,
}: {
  p: EkranOzellik;
  o: Ogun;
  /** Gerçek bugün. `p.bugun` geçmişse artık yemek seçilmez, ilerideyse yendi denmez. */
  simdi: string;
  tarifler: UygulamaTarifi[];
  /** İşaretledikten sonra listeye döner. */
  bitince: () => void;
}) {
  const { durum, bugun, degistir } = p;
  const [disariPencere, setDisariPencere] = useState(false);
  const gecmis = bugun < simdi;
  const ileride = bugun > simdi;
  const kayit = gunKaydi(durum, bugun);
  const yendi = kayit.yenen?.includes(o.ad) ?? false;
  const disarida = kayit.disarida?.includes(o.ad) ?? false;
  const kalemler = seciliKalemler(o, kayit);
  const yok = eksikler(durum.stok ?? [], kalemler, bugun);
  const makro = ogunBesini(o, durum, bugun);
  const yerine = kayit.yerine?.[o.ad] !== undefined;
  const yemekId = kayit.yemek?.[o.ad];
  const yemek = yemekId ? tarifler.find((t) => t.id === yemekId) : undefined;
  return (
    <>
      <div class="ogun-bas">
        <Tabak urunler={kalemler.map((k) => k.urun)} />
        {makro.kcal > 0 && <MakroSatiri makro={makro} />}
      </div>
      {!ileride && !yendi && (
        <>
          <div class="ikili">
            <button
              type="button"
              class="dugme"
              onClick={() => {
                yedim(p, o);
                bitince();
              }}
            >
              Yedim
            </button>
            <button type="button" class="dugme ikincil" onClick={() => setDisariPencere(true)}>
              Dışarıda yedim
            </button>
          </div>
          <p class="soluk">Dışarıda yersen mutfaktan düşmez.</p>
        </>
      )}
      {!gecmis && !yendi && (
        <Kart
          href={
            yemek
              ? adresYap('yemek', `${yemek.id}/${planDetayi(bugun, o.ad, simdi)}`)
              : adresYap('pisir', planDetayi(bugun, o.ad, simdi))
          }
          ad={yemek ? yemek.ad : 'Yemek seç'}
          ozet={
            yemek
              ? 'Seçtiğin yemek: yapılışına bak ya da değiştir'
              : 'Airfryer, fırın, pratik: yüzlerce yemek'
          }
        />
      )}
      {disariPencere && (
        <DisaridaPencere
          p={p}
          o={o}
          kapat={(kaydedildi) => {
            setDisariPencere(false);
            if (kaydedildi && !yendi) bitince();
          }}
        />
      )}
      {yendi && (
        <div class="ikili">
          <button type="button" class="dugme ikincil" onClick={() => isaretiKaldir(p, o)}>
            İşareti kaldır
          </button>
          {disarida ? (
            <p class="soluk">Dışarıda yendi, mutfaktan düşmedi.</p>
          ) : (
            <button type="button" class="dugme ikincil" onClick={() => setDisariPencere(true)}>
              Dışarıda yemiştim
            </button>
          )}
        </div>
      )}
      {kalemler.map((k, i) => {
        const s = yerine ? [] : (o.satirlar[i] ?? []);
        return (
          <div key={i} class="kalem">
            <div class="satir">
              <Cizim urun={k.urun} />
              <span>
                <b>{k.ad}</b>
                {!yendi && yok.includes(k) && <small class="kotu">Mutfakta yetmiyor</small>}
              </span>
              {k.miktar !== null && <b>{miktarYaz(k.miktar, k.birim)}</b>}
            </div>
            {s.length > 1 && !yendi && (
              <div class="cipler">
                {s.map((x, j) => (
                  <button
                    key={j}
                    type="button"
                    class="cip"
                    aria-pressed={x === k}
                    onClick={() =>
                      degistir(
                        gunYaz(durum, bugun, {
                          secim: { ...kayit.secim, [secimAnahtari(o.ad, i)]: j },
                        }),
                      )
                    }
                  >
                    {x.ad}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

export const tarifListesi = (durum: EkranOzellik['durum'], site: UygulamaTarifi[] | null) => [
  ...(durum.tarifler ?? []).map(kendiTarifi),
  ...favoriTabaklar(durum.favoriler),
  ...(site ?? []),
];

/** Bir günün tek öğünü; `bugun` bakılan gün, `simdi` gerçek bugün. */
export function OgunSayfasi(
  p: EkranOzellik & {
    site: UygulamaTarifi[] | null;
    gun: number;
    ad: string;
    geri: string;
    simdi: string;
  },
) {
  const o = gununOgunleri(p.durum, p.gun).find((x) => x.ad === p.ad);
  if (!o) return <Kart href={p.geri} ad="Bu öğün programda yok" ozet="Listeye dön" />;
  return (
    <section class="kutu ogun">
      <OgunIcerik
        p={p}
        o={o}
        simdi={p.simdi}
        tarifler={tarifListesi(p.durum, p.site)}
        bitince={() => geriDon(p.geri)}
      />
    </section>
  );
}

export default function Ogunler(
  p: EkranOzellik & { site: UygulamaTarifi[] | null; detay: string },
) {
  const { durum, bugun } = p;
  const bugunku = haftaninGunu(bugun);
  const [gun, setGun] = useState(() => (/^[0-6]$/.test(p.detay) ? Number(p.detay) : bugunku));
  const gunSec = (g: number) => {
    setGun(g);
    // Öğünden geri dönünce aynı gün açılsın.
    yerineGec(adresYap('ogunler', String(g)));
  };
  const [duzenle, setDuzenle] = useState(false);
  const [menu, setMenu] = useState(p.detay === 'menu');
  const tarih = siradakiTarih(bugun, gun);
  const kayit = gunKaydi(durum, tarih);
  const tarifler = tarifListesi(durum, p.site);
  const planVar = Object.values(durum.program?.ogun ?? {}).some((x) => x.trim() !== '');
  const ogunler = gununOgunleri(durum, gun);

  return (
    <>
      <GunSec
        secili={gun}
        bugunku={bugunku}
        sira={gelecekGunler(bugun).map(haftaninGunu)}
        sec={gunSec}
        etiket={(g) => {
          const n = gununOgunleri(durum, g).length;
          return n > 0 ? `${n} öğün` : 'Boş';
        }}
      />
      {planVar && (
        <button type="button" class="dugme" onClick={() => setMenu(true)}>
          Haftanın yemeklerini seç
        </button>
      )}
      {menu && planVar && <HaftaMenu {...p} kapat={() => setMenu(false)} />}
      {ogunler.length === 0 && (
        <section class="kutu">
          <h2>Bu güne öğün yazılmamış</h2>
          <p class="soluk">Yaz ya da yapıştır; aynı planı diğer günlere de kopyalayabilirsin.</p>
        </section>
      )}
      {ogunler.map((o) => {
        const kalemler = seciliKalemler(o, kayit);
        const { kcal } = ogunBesini(o, durum, tarih);
        const yendi = kayit.yenen?.includes(o.ad);
        return (
          <Kart
            key={`${gun}-${o.ad}`}
            href={adresYap('ogun', `${gun}/${o.ad}`)}
            ikon={<Tabak urunler={kalemler.map((k) => k.urun)} />}
            ad={o.ad}
            ozet={[
              yendi && (kayit.disarida?.includes(o.ad) ? 'Dışarıda yendi' : 'Yendi'),
              kcal > 0 && `${kcal} kcal`,
              tarifler.find((t) => t.id === kayit.yemek?.[o.ad])?.ad ??
                kalemler.map((k) => k.ad).join(', '),
            ]
              .filter(Boolean)
              .join(' · ')}
          />
        );
      })}
      {duzenle ? (
        <ProgramDuzenle {...p} gun={gun} kapat={() => setDuzenle(false)} />
      ) : (
        <button
          type="button"
          class={`dugme ${ogunler.length > 0 ? 'ikincil' : ''}`}
          onClick={() => setDuzenle(true)}
        >
          {ogunler.length > 0 ? 'Bu günü düzenle ya da kopyala' : 'Öğünleri yaz'}
        </button>
      )}
      <Kart
        href="#diyet"
        ad="Diyet ve hedef"
        ozet="Kalori hedefin, yemediklerin, tabak önerileri"
      />
    </>
  );
}
