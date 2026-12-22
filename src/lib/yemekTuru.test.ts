import { describe, expect, it } from 'vitest';
import type { UygulamaTarifi } from './oneri';
import { proteinKaynagi } from './protein';
import type { Tarif } from './tarif';
import { turdeMi, YEMEK_TURLERI, yemekTuru, type YemekTuru } from './yemekTuru';

const dosyalar = import.meta.glob<Tarif>('../content/tarifler/*.json', {
  eager: true,
  import: 'default',
});
const hepsi = Object.entries(dosyalar).map(([yol, t]) => ({
  id: yol.split('/').pop()?.replace('.json', '') ?? '',
  ...t,
})) as unknown as UygulamaTarifi[];
const bul = (id: string) => {
  const t = hepsi.find((x) => x.id === id);
  if (!t) throw new Error(id);
  return t;
};

describe('yemek türü', () => {
  it.each<[string, YemekTuru]>([
    ['ton-balikli-ezme-sandvic', 'sandvic'],
    ['nohut-ezmeli-durum', 'durum'],
    ['edamame-ve-misir-kasesi', 'kase'],
    ['tavuklu-kitir-lavasli-kase', 'kase'],
    ['mercimekli-cevizli-salata', 'salata'],
    ['mercimek-corbasi', 'corba'],
    ['tavuklu-semizotlu-soguk-makarna', 'makarna'],
    ['tavuklu-havuclu-kisir', 'tahil'],
    ['tavuklu-misirli-sicak-yulaf', 'tahil'],
    ['yulaf-kaplamali-sarimsakli-tavuk', 'sicak'],
    ['karidesli-kabak-spagetti', 'sebze'],
    ['tavada-biftek', 'sicak'],
    ['yulaf-lapasi', 'kahvalti'],
    ['sutlac', 'atistirmalik'],
  ])('%s: %s', (id, tur) => {
    expect(yemekTuru(bul(id))).toBe(tur);
  });

  it('kahvaltılık tost iki türde de çıkar', () => {
    expect(turdeMi(bul('kasarli-tost'), 'sandvic')).toBe(true);
    expect(turdeMi(bul('kasarli-tost'), 'kahvalti')).toBe(true);
    expect(turdeMi(bul('sade-omlet'), 'sandvic')).toBe(false);
  });

  it('her türde 15 dakikalık yemek var', () => {
    const kisa = new Set(hepsi.filter((t) => t.sure <= 15).map(yemekTuru));
    for (const k of Object.keys(YEMEK_TURLERI)) expect(kisa).toContain(k);
  });
});

describe('protein kaynağı pratik tariflerde doğru', () => {
  it.each([
    ['hindili-pancar-ve-roka-kasesi', 'tavuk'],
    ['antrikotlu-pancar-ve-roka-kasesi', 'et'],
    ['ton-balikli-citir-lavas-pizza', 'balik'],
    ['yumurtali-karnabahar-puresi', 'yumurta'],
    ['fasulyeli-bezelye-ezmeli-tost', 'bakliyat'],
  ])('%s: %s', (id, kaynak) => {
    expect(proteinKaynagi(bul(id))).toBe(kaynak);
  });
});
