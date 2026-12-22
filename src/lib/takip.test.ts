import { describe, expect, it } from 'vitest';
import { bosDurum, type Durum } from './depo';
import { haftaOzeti } from './gelisim';
import { disaridaYe, gunKaydi, gunYaz, yemeyiGeriAl } from './gunluk';
import {
  disaridaElle,
  disaridaTahmini,
  haftaBesini,
  icilenSu,
  plandanCikanlar,
  suEkle,
  suHedefi,
  suYaz,
  VARSAYILAN_SU,
  yenenToplam,
} from './takip';

const BUGUN = '2026-12-12'; // cumartesi, haftanın 6. günü

describe('su', () => {
  it('hedef: elle yazılan, yoksa son kilodan, o da yoksa 2,5 L', () => {
    expect(suHedefi(bosDurum())).toBe(VARSAYILAN_SU);
    const kilolu: Durum = { ...bosDurum(), olcumler: { '2026-12-01': { kilo: 80 } } };
    expect(suHedefi(kilolu)).toBe(2750);
    expect(suHedefi({ ...kilolu, su: { hedef: 3000 } })).toBe(3000);
  });

  it('bardak ekler, geri alınca sıfırın altına inmez', () => {
    let d = suEkle(bosDurum(), BUGUN, 250);
    d = suEkle(d, BUGUN, 250);
    expect(icilenSu(d, BUGUN)).toBe(500);
    expect(icilenSu(suEkle(d, BUGUN, -1000), BUGUN)).toBe(0);
    expect(icilenSu(d, '2026-12-11')).toBe(0);
  });

  it('litreyi okunur yazar', () => {
    expect(suYaz(750)).toBe('750 ml');
    expect(suYaz(1250)).toBe('1,25 L');
    expect(suYaz(2000)).toBe('2 L');
  });

  it('haftalık ortalama yalnız su yazılan günlerden', () => {
    const d: Durum = {
      ...bosDurum(),
      gunluk: { '2026-12-07': { su: 2000 }, '2026-12-08': { su: 3000 }, '2026-12-09': {} },
    };
    expect(haftaOzeti(d, '2026-12-07').su).toBe(2500);
    expect(haftaOzeti(bosDurum(), '2026-12-07').su).toBe(0);
  });
});

describe('yenen toplam', () => {
  it('plan sonradan değişince geçmiş gün değişmez; plandan çıkan öğün geri alınabilir', () => {
    const makro = { kcal: 400, protein: 30, karb: 20, yag: 10 };
    const plan = (metin: string): Durum => ({ ...bosDurum(), program: { ogun: { '6': metin } } });
    const kayit = { yenen: ['Kahvaltı'], yenenMakro: { Kahvaltı: makro } };
    const ayniAd = gunYaz(plan('Kahvaltı (900 kcal):\n3 yumurta'), BUGUN, kayit);
    expect(yenenToplam(ayniAd, BUGUN)).toEqual({ ...makro, yaklasik: false });
    expect(plandanCikanlar(ayniAd, BUGUN)).toEqual([]);
    const adDegisti = gunYaz(plan('Sabah (900 kcal):\n3 yumurta'), BUGUN, kayit);
    expect(yenenToplam(adDegisti, BUGUN).kcal).toBe(400);
    expect(plandanCikanlar(adDegisti, BUGUN)).toEqual(['Kahvaltı']);
    const geri = yemeyiGeriAl(adDegisti, BUGUN, 'Kahvaltı');
    expect(yenenToplam(geri, BUGUN).kcal).toBe(0);
    expect(gunKaydi(geri, BUGUN).yenenMakro).toEqual({});
  });

  it('haftalık ortalama boş günü ve süren bugünü saymaz', () => {
    const ye = (kcal: number) => ({
      yenen: ['A'],
      yenenMakro: { A: { kcal, protein: kcal / 10, karb: 0, yag: 0 } },
    });
    const d: Durum = {
      ...bosDurum(),
      gunluk: { '2026-12-07': ye(2000), '2026-12-09': ye(1000), [BUGUN]: ye(300) },
    };
    const h = haftaBesini(d, '2026-12-07', BUGUN);
    expect([h.kcal, h.protein]).toEqual([1500, 150]);
    expect(h.gunler.map((g) => g.kcal)).toEqual([2000, 0, 1000, 0, 0, 300, 0]);
    expect(haftaBesini(bosDurum(), '2026-12-07', BUGUN).kcal).toBeNull();
  });

  it('yalnız yenen öğünleri toplar', () => {
    const d: Durum = {
      ...bosDurum(),
      program: {
        ogun: {
          '6': 'Kahvaltı (400 kcal, 30 g protein):\n3 yumurta\nÖğle (600 kcal, 50 g protein):\n200 g tavuk göğsü',
        },
      },
      gunluk: { [BUGUN]: { yenen: ['Kahvaltı'] } },
    };
    expect(yenenToplam(d, BUGUN)).toMatchObject({ kcal: 400, protein: 30 });
    expect(yenenToplam(bosDurum(), BUGUN).kcal).toBe(0);
  });
});

describe('dışarıda yenen', () => {
  const program = {
    ogun: { '6': 'Öğle (600 kcal, 50 g protein):\n200 g tavuk göğsü' },
  };
  const temel = (): Durum => ({ ...bosDurum(), program });

  it('tahmin programdakinden oranlanır ve toplamı yaklaşık yapar', () => {
    const m = disaridaTahmini({ kcal: 600, protein: 50, karb: 40, yag: 20 }, 'agir');
    expect(m).toMatchObject({ kcal: 840, protein: 70, tahmin: true });
    const d = disaridaYe(temel(), BUGUN, 'Öğle', m);
    expect(yenenToplam(d, BUGUN)).toMatchObject({ kcal: 840, protein: 70, yaklasik: true });
  });

  it('elle yazılan aynen sayılır, yaklaşık değildir', () => {
    const d = disaridaYe(temel(), BUGUN, 'Öğle', disaridaElle(950, 42));
    expect(yenenToplam(d, BUGUN)).toMatchObject({ kcal: 950, protein: 42, yaklasik: false });
  });

  it('değer yazılmamışsa programdaki sayılır, yaklaşıktır; geri alınca silinir', () => {
    const d = disaridaYe(temel(), BUGUN, 'Öğle');
    expect(yenenToplam(d, BUGUN)).toMatchObject({ kcal: 600, yaklasik: true });
    const e = disaridaYe(temel(), BUGUN, 'Öğle', disaridaElle(950, 42));
    const geri = yemeyiGeriAl(e, BUGUN, 'Öğle');
    expect(gunKaydi(geri, BUGUN).disaridaMakro).toEqual({});
    expect(yenenToplam(geri, BUGUN)).toMatchObject({ kcal: 0, yaklasik: false });
  });
});
