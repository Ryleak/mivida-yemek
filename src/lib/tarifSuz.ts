import { adresYap } from './adres';
import { SURELER } from './bunuYap';
import { tarifMakro } from './diyet';
import { sekleUyar } from './ogunYemek';
import type { Oneri } from './oneri';
import { ET_CINSLERI, etCinsi, PROTEINLER, proteinKaynagi, type Protein } from './protein';
import { SEKILLER, type Sekil } from './tarif';
import { turdeMi, YEMEK_TURLERI, type YemekTuru } from './yemekTuru';

const SABIT = {
  dolap: { evde: 'Evde var', az: 'En çok 2 eksik' },
  favori: { evet: 'Favoriler' },
  kolay: { evet: 'Doğramadan' },
  tur: YEMEK_TURLERI,
  kaynak: PROTEINLER,
  sekil: SEKILLER,
  sure: Object.fromEntries(SURELER.map((dk) => [String(dk), `${dk} dk`])),
  sira: { sure: 'En kısa', protein: 'En proteinli', kcal: 'En az kalorili' },
} as const satisfies Record<string, Record<string, string>>;

export type SuzgecAnahtari = keyof typeof SABIT | 'cins';
/** Tarif süzgeci; olmayan anahtar "hepsi" demektir. Adrese yazılır, geri hareketi çalışır. */
export type TarifSuzgeci = Partial<Record<SuzgecAnahtari, string>>;

/** Seçilebilecekler: kod → görünen ad. Etin cinsi ve balığın türü seçilen proteine bağlıdır. */
export function secenekler(k: SuzgecAnahtari, s: TarifSuzgeci): Record<string, string> {
  if (k !== 'cins') return SABIT[k];
  return Object.fromEntries(
    Object.entries(ET_CINSLERI[s.kaynak as Protein] ?? {}).map(([id, [ad]]) => [id, ad]),
  );
}

/** Aynı seçeneğe yeniden dokunmak onu kaldırır; protein değişince etin cinsi düşer. */
export function suzgecDegistir(s: TarifSuzgeci, k: SuzgecAnahtari, deger: string): TarifSuzgeci {
  const kalan: TarifSuzgeci = Object.fromEntries(
    Object.entries(s).filter(([x]) => x !== k && !(k === 'kaynak' && x === 'cins')),
  );
  return s[k] === deger ? kalan : { ...kalan, [k]: deger };
}

/** Et, tavuk ya da balık seçilince sıradaki soru: önce hangisi, sonra nasıl pişsin. */
export function siradakiSoru(s: TarifSuzgeci): 'cins' | 'sekil' | null {
  if (Object.keys(secenekler('cins', s)).length === 0) return null;
  if (s.cins === undefined) return 'cins';
  return s.sekil === undefined ? 'sekil' : null;
}

const SIRA: SuzgecAnahtari[] = [
  'dolap',
  'favori',
  'kolay',
  'tur',
  'kaynak',
  'cins',
  'sekil',
  'sure',
  'sira',
];
const secilenler = (s: TarifSuzgeci) =>
  SIRA.flatMap((k) => {
    const deger = s[k];
    return deger === undefined ? [] : [{ k, deger }];
  });

export const etiketler = (s: TarifSuzgeci): { k: SuzgecAnahtari; deger: string; ad: string }[] =>
  secilenler(s).map(({ k, deger }) => ({ k, deger, ad: secenekler(k, s)[deger] ?? deger }));

/** {kaynak: 'tavuk', sure: '15'} → "#tarifler/kaynak:tavuk,sure:15" */
export function suzgecAdresi(s: TarifSuzgeci): string {
  const l = secilenler(s).map(({ k, deger }) => `${k}:${deger}`);
  return l.length > 0 ? adresYap('tarifler', l.join(',')) : '#tarifler';
}

/** Adresteki süzgeç; tanınmayan parça yok sayılır. */
export function suzgecCoz(detay: string): TarifSuzgeci {
  const ham = new Map(detay.split(',').map((x) => x.split(':') as [string, string | undefined]));
  const s: TarifSuzgeci = {};
  for (const k of SIRA) {
    const deger = ham.get(k);
    if (deger !== undefined && Object.hasOwn(secenekler(k, s), deger)) s[k] = deger;
  }
  return s;
}

/** Süzgece uyanlar, seçilen sırayla; sıra seçilmediyse gelen sıra (evde olan önde) korunur. */
export function tarifleriSuz(l: Oneri[], s: TarifSuzgeci, favori: ReadonlySet<string>): Oneri[] {
  const uyan = l.filter(
    ({ tarif: t, eksik }) =>
      (s.dolap === undefined || eksik.length <= (s.dolap === 'evde' ? 0 : 2)) &&
      (s.favori === undefined || favori.has(t.id)) &&
      (s.kolay === undefined || t.kolay === true) &&
      (s.sure === undefined || t.sure <= Number(s.sure)) &&
      (s.kaynak === undefined || proteinKaynagi(t) === s.kaynak) &&
      (s.cins === undefined || etCinsi(t) === s.cins) &&
      (s.tur === undefined || turdeMi(t, s.tur as YemekTuru)) &&
      sekleUyar(t, s.sekil as Sekil | undefined),
  );
  const olc: Record<string, (o: Oneri) => number> = {
    sure: (o) => o.tarif.sure,
    protein: (o) => -tarifMakro(o.tarif).protein,
    kcal: (o) => tarifMakro(o.tarif).kcal,
  };
  const f = s.sira === undefined ? undefined : olc[s.sira];
  if (!f) return uyan;
  return uyan
    .map((o) => ({ o, n: f(o) }))
    .sort((a, b) => a.n - b.n)
    .map(({ o }) => o);
}

/** Tarifler'in girişindeki resimli çeşitler. */
export const CESITLER: { ad: string; urun: string; suzgec: TarifSuzgeci }[] = [
  { ad: 'Kahvaltı', urun: 'yumurta', suzgec: { tur: 'kahvalti' } },
  { ad: 'Çorba', urun: 'tencere', suzgec: { tur: 'corba' } },
  { ad: 'Salata', urun: 'marul', suzgec: { tur: 'salata' } },
  { ad: 'Tavuk', urun: 'tavuk-gogsu', suzgec: { kaynak: 'tavuk' } },
  { ad: 'Kırmızı et', urun: 'biftek', suzgec: { kaynak: 'et' } },
  { ad: 'Balık', urun: 'somon', suzgec: { kaynak: 'balik' } },
  { ad: 'Makarna', urun: 'makarna', suzgec: { tur: 'makarna' } },
  { ad: 'Pilav', urun: 'pirinc', suzgec: { tur: 'tahil' } },
  { ad: 'Bakliyat', urun: 'nohut', suzgec: { kaynak: 'bakliyat' } },
  { ad: 'Dürüm', urun: 'lavas', suzgec: { tur: 'durum' } },
  { ad: 'Tost', urun: 'ekmek', suzgec: { tur: 'sandvic' } },
  { ad: 'Tatlı', urun: 'bitter-cikolata', suzgec: { tur: 'atistirmalik' } },
];
