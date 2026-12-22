import { makroHesapla } from './diyet';
import type { UygulamaTarifi } from './oneri';

/** Yemeğin proteini en çok nereden geliyor; süzgeçlerde seçilir. */
export const PROTEINLER = {
  tavuk: 'Tavuk ve hindi',
  et: 'Kırmızı et',
  balik: 'Balık ve karides',
  yumurta: 'Yumurta',
  sut: 'Peynir ve yoğurt',
  bakliyat: 'Bakliyat',
} as const;
export type Protein = keyof typeof PROTEINLER;

// Sıra önemlidir: "tavuk-yurek" ete, "bildircin-yumurtasi" kuş etine düşmesin.
const DESENLER: [Protein, RegExp][] = [
  ['yumurta', /^yumurta(-beyazi)?$|^bildircin-yumurtasi$/],
  ['tavuk', /tavuk|hindi/],
  [
    'balik',
    /balig|balik|mezgit|somon|levrek|cipura|hamsi|karides|uskumru|palamut|lufer|sardalya|istavrit|^barbun$|kalkan|kalamar|midye|ahtapot/,
  ],
  [
    'et',
    /kiyma|kusbasi|biftek|bonfile|pirzola|sucuk|pastirma|sosis|salam|dana|kuzu|kofte|kavurma|hamburger/,
  ],
  [
    'sut',
    /^(lor|yogurt|suzme-yogurt|sut|laktozsuz-sut|yagsiz-sut|kefir|ayran|kasar|labne|cokelek|mozzarella|parmesan|hellim|cheddar|ezine|skyr)$|peynir/,
  ],
  ['bakliyat', /mercimek|nohut|kuru-fasulye|fasulye-konserve|barbunya|edamame|bezelye|soyacak/],
];
const grubu = (urun: string): Protein | undefined => DESENLER.find(([, d]) => d.test(urun))?.[0];

/** Bir kişilikte bundan az protein veren yemeğin kaynağı sayılmaz. */
const EN_AZ = 5;
const bulunan = new WeakMap<UygulamaTarifi, Protein | null>();

export function proteinKaynagi(t: UygulamaTarifi): Protein | null {
  const eski = bulunan.get(t);
  if (eski !== undefined) return eski;
  const toplam = new Map<Protein, number>();
  for (const { urun, miktar } of t.malzemeler) {
    const g = urun ? grubu(urun) : undefined;
    if (g)
      toplam.set(
        g,
        (toplam.get(g) ?? 0) + makroHesapla([{ urun, miktar: miktar / t.porsiyon }]).protein,
      );
  }
  const [ilk] = [...toplam].sort((a, b) => b[1] - a[1]);
  const sonuc = ilk && ilk[1] >= EN_AZ ? ilk[0] : null;
  bulunan.set(t, sonuc);
  return sonuc;
}
