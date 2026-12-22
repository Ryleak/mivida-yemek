import { describe, expect, it } from 'vitest';
import { bosDurum, disaAktar, iceAktar, type Durum } from './depo';
import { makroHesapla, yenir } from './diyet';
import { urunler } from './katalog';
import {
  ekAra,
  ekElle,
  ekSec,
  ekSil,
  ekYe,
  mutfaktaVar,
  porsiyon,
  sikEkler,
  dunkuEkler,
  ekTekrarla,
  sonEkler,
} from './ekYemek';
import { gunKaydi } from './gunluk';
import type { Parti } from './stok';
import { yenenToplam } from './takip';

const BUGUN = '2026-12-22';
const badem = (miktar: number, skt: string | null = null): Parti => ({
  id: 'p1',
  urun: 'badem',
  ad: 'Badem',
  birim: 'g',
  miktar,
  ilk: 250,
  yer: 'kiler',
  skt,
  sktTahmini: false,
});
const stoklu = (p: Parti): Durum => ({ ...bosDurum(), stok: [p] });

describe('ek yemek: arama', () => {
  it('miktarsız yazılınca paket değil porsiyon gelir', () => {
    expect(ekAra('muz', BUGUN)[0]).toMatchObject({ urun: 'muz', miktar: 120 });
    expect(ekAra('badem', BUGUN)[0]).toMatchObject({ urun: 'badem', miktar: 30 });
    expect(ekAra('süt', BUGUN)[0]).toMatchObject({ urun: 'sut', miktar: 200 });
    expect(porsiyon('yumurta')).toBe(1);
  });

  it('yazılan miktarı alır; ölçüsüz sayı porsiyon sayısıdır', () => {
    expect(ekAra('45 g badem', BUGUN)[0]).toMatchObject({ urun: 'badem', miktar: 45 });
    expect(ekAra('2 muz', BUGUN)[0]).toMatchObject({ urun: 'muz', miktar: 240 });
    expect(ekAra('1 süt', BUGUN)[0]).toMatchObject({ urun: 'sut', miktar: 200 });
    expect(ekAra('3 yumurta', BUGUN)[0]).toMatchObject({ urun: 'yumurta', miktar: 3 });
  });

  it('yarım yazı da bulur; yenmeyen ürün ve boş yazı sonuç vermez', () => {
    expect(ekAra('yoğ', BUGUN).map((s) => s.urun)).toContain('yogurt');
    expect(ekAra('tava', BUGUN).map((s) => s.urun)).not.toContain('tava');
    expect(ekAra('  ', BUGUN)).toEqual([]);
  });
});

describe('ek yemek: porsiyon', () => {
  it('katalogdaki hiçbir ürün bir oturuşta yenmeyecek kadar gelmez', () => {
    const cok = Object.keys(urunler)
      .filter((id) => yenir(id) && !['avokado', 'donuk-pizza', 'hindistan-cevizi'].includes(id))
      .filter((id) => {
        const miktar = porsiyon(id);
        return !(miktar > 0) || makroHesapla([{ urun: id, miktar }]).kcal > 300;
      });
    expect(cok).toEqual([]);
  });

  it('ekmek dilim, yağ kaşık, karpuz dilim', () => {
    expect(['ekmek', 'zeytinyagi', 'karpuz', 'kasar'].map(porsiyon)).toEqual([60, 10, 200, 30]);
  });
});

describe('ek yemek: kayıt', () => {
  it('toplama girer, mutfaktan düşer; silinince ikisi de geri gelir', () => {
    const d = ekYe(stoklu(badem(100)), BUGUN, ekSec('badem', 30), true, 'e1');
    expect(d.stok?.[0]?.miktar).toBe(70);
    expect(yenenToplam(d, BUGUN).kcal).toBeGreaterThan(150);
    const geri = ekSil(d, BUGUN, 'e1');
    expect(geri.stok?.[0]?.miktar).toBe(100);
    expect(yenenToplam(geri, BUGUN).kcal).toBe(0);
  });

  it('mutfaktan düşme kapalıysa stok değişmez; mutfakta az varsa olan kadar düşer', () => {
    expect(ekYe(stoklu(badem(100)), BUGUN, ekSec('badem', 30), false).stok).toHaveLength(1);
    const d = ekYe(stoklu(badem(20)), BUGUN, ekSec('badem', 30), true, 'e1');
    expect(d.stok).toEqual([]);
    expect(ekSil(d, BUGUN, 'e1').stok?.[0]?.miktar).toBe(20);
  });

  it('tarihi geçmiş ürün mutfakta var sayılmaz', () => {
    expect(mutfaktaVar(stoklu(badem(100)), ekSec('badem'), BUGUN)).toBe(true);
    expect(mutfaktaVar(stoklu(badem(100, '2026-12-20')), ekSec('badem'), BUGUN)).toBe(false);
  });

  it('elle yazılan kalori sayılır, başka güne karışmaz', () => {
    const d = ekElle(bosDurum(), '2026-12-21', { ad: ' Baklava ', kcal: 320, protein: 5 });
    expect(gunKaydi(d, '2026-12-21').ek?.[0]?.ad).toBe('Baklava');
    expect(yenenToplam(d, '2026-12-21')).toMatchObject({ kcal: 320, protein: 5 });
    expect(yenenToplam(d, BUGUN).kcal).toBe(0);
  });

  it('son yazılanlar yeniden eskiye, tekrarsız', () => {
    let d = ekElle(bosDurum(), '2026-12-20', { ad: 'Baklava', kcal: 300, protein: 4 });
    d = ekYe(d, '2026-12-21', ekSec('muz', 120), false);
    d = ekYe(d, BUGUN, ekSec('badem', 30), false);
    d = ekYe(d, BUGUN, ekSec('muz', 240), false);
    expect(sonEkler(d).map((e) => [e.ad, e.miktar])).toEqual([
      ['Muz', 240],
      ['Badem', 30],
      ['Baklava', 1],
    ]);
  });

  it('yedekten aynen döner', () => {
    const d = ekYe(stoklu(badem(100)), BUGUN, ekSec('badem', 30), true, 'e1');
    expect(iceAktar(disaAktar(d))).toEqual(d);
  });
});

describe('ek yemek: tekrar', () => {
  const DUN = '2026-12-21';
  const once = ['2026-12-19', '2026-12-20', DUN].reduce(
    (d, g) => ekYe(d, g, ekSec('badem', 30), false),
    ekElle(stoklu(badem(100)), DUN, { ad: 'Poğaça', kcal: 300, protein: 6 }),
  );

  it('dünküler ve sık yenenler; bugün yazılan yeniden önerilmez', () => {
    expect(sikEkler(once, BUGUN)[0]?.urun).toBe('badem');
    expect(dunkuEkler(once, BUGUN).map((e) => e.ad)).toEqual(['Poğaça', 'Badem']);
    const s = ekTekrarla(once, BUGUN, dunkuEkler(once, BUGUN));
    expect(dunkuEkler(s, BUGUN)).toEqual([]);
    expect(sikEkler(s, BUGUN)).toEqual([]);
    expect(yenenToplam(s, BUGUN)).toEqual(yenenToplam(once, DUN));
    // Evde olan düşer, dünün kaydı değişmez.
    expect(s.stok?.[0]?.miktar).toBe(70);
    expect(gunKaydi(s, DUN)).toEqual(gunKaydi(once, DUN));
  });
});
