import { describe, expect, it } from 'vitest';
import type { SepetSatiri } from './alisveris';
import { bosDurum, type Durum } from './depo';
import { bilinenTutar, haftaHarcamasi, harcamaYaz, porsiyonTutari, tlOku, tutar } from './fiyat';

const BUGUN = '2026-12-22';
const satir = (anahtar: string, al: number): SepetSatiri => ({
  anahtar,
  urun: anahtar,
  ad: anahtar,
  birim: 'g',
  miktar: al,
  al,
  reyon: 'x',
  neden: [],
  elle: false,
});
const pirinc = satir('pirinc', 1000);

describe('fiyat', () => {
  it('Türkçe ve noktalı yazılan tutarı okur', () => {
    expect([tlOku('1.249,90'), tlOku('45,5 ₺'), tlOku('45.5')]).toEqual([1249.9, 45.5, 45.5]);
    for (const x of ['', 'on', '-3', '0']) expect(tlOku(x)).toBeNull();
  });

  it('yazılan fiyat saklanır, sonraki listede miktara göre hesaplanır', () => {
    const d: Durum = { ...bosDurum(), sepet: { fiyat: { pirinc: 80 } } };
    const s = harcamaYaz(d, [pirinc, satir('tuz', 750)], BUGUN, 'h1');
    expect(bilinenTutar(s, satir('pirinc', 2000))).toBe(160);
    expect(s.harcama).toEqual([{ id: 'h1', tarih: BUGUN, tl: 80, kac: 2 }]);
    expect(s.sepet?.fiyat).toEqual({});
    expect(tutar(s, [pirinc, satir('tuz', 750)])).toEqual({ tl: 80, bilinen: 1 });
  });

  it('fiş toplamı satırların yerine geçer; hiçbir şey yazılmazsa harcama olmaz', () => {
    const d: Durum = { ...bosDurum(), sepet: { fiyat: { pirinc: 80 }, fis: 300 } };
    expect(harcamaYaz(d, [pirinc], BUGUN).harcama?.[0]?.tl).toBe(300);
    expect(harcamaYaz(bosDurum(), [pirinc], BUGUN).harcama).toBeUndefined();
  });

  it('hafta toplamı yalnız o yedi günü sayar', () => {
    const h = (id: string, tarih: string) => ({ id, tarih, tl: 100, kac: 1 });
    const d: Durum = {
      ...bosDurum(),
      harcama: [
        h('a', '2026-12-20'),
        h('b', '2026-12-21'),
        h('c', '2026-12-27'),
        h('d', '2026-12-28'),
      ],
    };
    expect(haftaHarcamasi(d, '2026-12-21')).toMatchObject({ tl: 200 });
  });

  it('porsiyon tutarı bütün malzemenin fiyatı bilinirse çıkar', () => {
    const d: Durum = { ...bosDurum(), fiyat: { pirinc: { birim: 0.08, tarih: BUGUN } } };
    const p = { urun: 'pirinc', ad: 'Pirinç', birim: 'g' as const, miktar: 200 };
    expect(porsiyonTutari(d, [p], 2)).toBe(8);
    expect(porsiyonTutari(d, [p, { ...p, urun: 'somon', ad: 'Somon' }], 2)).toBeNull();
  });
});
