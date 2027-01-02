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
  ['tavuk', /tavuk|hindi(?!stan)/],
  [
    'balik',
    /balig|balik|mezgit|somon|levrek|cipura|hamsi|karides|uskumru|palamut|lufer|sardalya|istavrit|^barbun$|kalkan|kalamar|midye|ahtapot/,
  ],
  [
    'et',
    /kiyma|kusbasi|biftek|bonfile|pirzola|sucuk|pastirma|sosis|salam|dana|kuzu|kofte|kavurma|hamburger$|iskembe|^paca$|uykuluk|kokorec|koc-yumurtasi/,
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
  for (const { urun, miktar, yenen } of t.malzemeler) {
    const g = urun ? grubu(urun) : undefined;
    if (g)
      toplam.set(
        g,
        (toplam.get(g) ?? 0) + makroHesapla([{ urun, miktar: miktar / t.porsiyon, yenen }]).protein,
      );
  }
  const [ilk] = [...toplam].sort((a, b) => b[1] - a[1]);
  const sonuc = ilk && ilk[1] >= EN_AZ ? ilk[0] : null;
  bulunan.set(t, sonuc);
  return sonuc;
}

/** Etin cinsi, balığın türü; Tarifler'de et, tavuk ya da balık seçilince çıkar. İlk uyan alınır. */
export const ET_CINSLERI: Partial<Record<Protein, Record<string, [string, RegExp]>>> = {
  et: {
    sakatat: [
      'Sakatat',
      /ciger|bobrek|yurek|iskembe|paca|dil$|beyin|uykuluk|kokorec|koc-yumurtasi/,
    ],
    kiyma: ['Kıyma ve köfte', /kiyma|kofte|hamburger$/],
    kuzu: ['Kuzu', /kuzu|pirzola/],
    biftek: ['Biftek ve bonfile', /biftek|bonfile|antrikot|kontrfile/],
    kusbasi: ['Kuşbaşı ve parça et', /kusbasi|nuar|incik|kaburga|dana-gogus/],
    islenmis: ['Sucuk, pastırma, kavurma', /sucuk|pastirma|sosis|salam|jambon|kavurma/],
  },
  tavuk: {
    sakatat: ['Ciğer, taşlık, yürek', /cigeri|taslik|yurek/],
    kiyma: ['Kıyma', /kiyma/],
    hindi: ['Hindi', /hindi(?!stan)/],
    kanat: ['Kanat', /kanat/],
    but: ['But, baget, pirzola', /but$|baget|pirzola/],
    butun: ['Bütün tavuk', /butun-tavuk/],
    hazir: ['Nugget ve şinitzel', /nugget|sinitzel/],
    gogus: ['Göğüs', /gogsu|kusbasi|tavuk-sis/],
  },
  balik: {
    levrek: ['Levrek', /levrek/],
    cipura: ['Çipura', /cipura/],
    somon: ['Somon', /somon/],
    mezgit: ['Mezgit', /mezgit/],
    hamsi: ['Hamsi', /hamsi/],
    palamut: ['Palamut', /palamut/],
    lufer: ['Lüfer', /lufer/],
    istavrit: ['İstavrit', /istavrit/],
    sardalya: ['Sardalya', /sardalya/],
    uskumru: ['Uskumru', /uskumru/],
    alabalik: ['Alabalık', /alabalik/],
    barbun: ['Barbun', /^barbun$/],
    yassi: ['Dil balığı ve kalkan', /dil-baligi|kalkan/],
    donuk: ['Donuk fileto', /donuk-balik/],
    ton: ['Ton balığı', /ton-baligi/],
    kabuklu: ['Karides ve kalamar', /karides|kalamar|midye|ahtapot/],
  },
};

/** Yemekte en çok bulunan etin cinsi. */
export function etCinsi(t: UygulamaTarifi): string | null {
  const kaynak = proteinKaynagi(t);
  const cinsler = kaynak && ET_CINSLERI[kaynak];
  if (!cinsler) return null;
  const [ana] = t.malzemeler
    .filter((m) => m.urun !== null && grubu(m.urun) === kaynak)
    .sort((a, b) => b.miktar - a.miktar);
  return Object.entries(cinsler).find(([, [, d]]) => ana?.urun && d.test(ana.urun))?.[0] ?? null;
}
