import { describe, expect, it } from 'vitest';
import {
  alinaniYerlestir,
  alisverisListesi,
  elleEkle,
  mutfagaHazirla,
  neredenYaz,
  satirAltYazisi,
  sepetMetni,
} from './alisveris';
import { ayristir } from './ayristir';
import { bosDurum, type Durum } from './depo';
import { haftalikMenu, kendiTarifi, oneriler, siteTarifi } from './oneri';
import { stogaEkle } from './stok';

const BUGUN = '2026-12-10'; // perşembe
let n = 0;
const stok = (m: string) => stogaEkle([], ayristir(m, BUGUN), () => `s${n++}`);
const ogun = Object.fromEntries(
  [0, 1, 2, 3, 4, 5, 6].map((g) => [g, 'Öğle: 100 g tavuk, 1 yumurta']),
);
const al = (d: Partial<Durum>) =>
  Object.fromEntries(
    alisverisListesi({ ...bosDurum(), ...d }, BUGUN).map((s) => [s.anahtar, [s.miktar, s.al]]),
  );

describe('alışveriş listesi', () => {
  it('yedi günlük ihtiyaçtan stoğu düşer', () => {
    expect(al({ program: { ogun }, stok: stok('300 g tavuk 30 gün, 10 yumurta') })).toEqual({
      'tavuk-gogsu': [400, 400],
    });
  });

  it('tarihi yetişmeyen stoğu saymaz', () => {
    expect(al({ program: { ogun }, stok: stok('700 g tavuk 1 gün, 10 yumurta') })).toEqual({
      'tavuk-gogsu': [500, 500],
    });
  });

  it('bugün yeneni yeniden istemez, kuru gıdayı pakete yuvarlar', () => {
    expect(
      al({
        program: { ogun: { 4: 'Öğle: 50 g pirinç, 1 yumurta' } },
        gunluk: { [BUGUN]: { yenen: ['Öğle'] } },
      }),
    ).toEqual({});
    expect(al({ program: { ogun: { 4: 'Öğle: 50 g pirinç' } } })).toEqual({ pirinc: [50, 1000] });
  });

  it('tarif ve elle eklenenle toplanır, mutfağa girince kaybolur', () => {
    let d: Durum = {
      ...bosDurum(),
      sepet: {
        tarifler: {
          a: { ad: 'A', malzemeler: [{ urun: 'domates', ad: 'Domates', birim: 'g', miktar: 200 }] },
        },
      },
    };
    d = elleEkle(d, ayristir('300 g domates, 2 paket pil, peynir', BUGUN));
    const l = alisverisListesi(d, BUGUN);
    expect(l.map((s) => [s.ad, s.miktar, s.reyon])).toEqual([
      ['Domates', 500, 'Manav'],
      ['Pil', 2, 'Diğer'],
    ]);
    expect(sepetMetni(l)).toBe('Manav\n- Domates 500 g\n\nDiğer\n- Pil 2 adet');
    const sonra = {
      ...d,
      stok: stogaEkle([], mutfagaHazirla(l, BUGUN), () => `s${n++}`),
      sepet: { ...d.sepet, elle: [] },
    };
    expect(alisverisListesi(sonra, BUGUN)).toEqual([]);
  });

  it('bir aylık listede dayanıklılar 28, tazeler 7 günlüktür', () => {
    const bulgurlu = Object.fromEntries(
      [0, 1, 2, 3, 4, 5, 6].map((g) => [g, 'Öğle: 100 g tavuk, 50 g bulgur']),
    );
    const program = { ogun: bulgurlu };
    expect(al({ program })).toEqual({ 'tavuk-gogsu': [700, 700], bulgur: [350, 1000] });
    expect(al({ program, sepet: { gun: 3, ay: true } })).toEqual({
      'tavuk-gogsu': [700, 700],
      bulgur: [1400, 2000],
    });
  });

  it('market ve markayı satırda ve paylaşılan listede yazar, boş yazı siler', () => {
    const d = neredenYaz(
      { ...bosDurum(), program: { ogun } },
      'tavuk-gogsu',
      '  Migros · Banvit 1 kg ',
    );
    const l = alisverisListesi(d, BUGUN);
    const [tavuk, yumurta] = [l[0], l[1]];
    expect(tavuk && satirAltYazisi(d, tavuk)).toBe('Migros · Banvit 1 kg');
    expect(yumurta && satirAltYazisi(d, yumurta)).toBe('Planından');
    expect(sepetMetni(l, d.nereden)).toContain('- Tavuk göğsü 700 g (Migros · Banvit 1 kg)');
    expect(neredenYaz(d, 'tavuk-gogsu', ' ').nereden).toEqual({});
  });

  it('alınanı mutfağa koyar, elle eklenen listeden çıkar', () => {
    const d = elleEkle(bosDurum(), ayristir('2 yumurta', '2026-12-10'));
    const s = alinaniYerlestir(d, alisverisListesi(d, '2026-12-10'), '2026-12-10');
    expect(s.stok?.map((p) => p.urun)).toEqual(['yumurta']);
    expect(s.sepet?.elle).toEqual([]);
  });
});

describe('öneri', () => {
  const t = (id: string, urun: string, sure = 10) =>
    siteTarifi(id, {
      ad: id,
      ozet: '-',
      sure,
      porsiyon: 1,
      ogun: 'ana',
      malzemeler: [{ urun, miktar: 100 }],
      adimlar: ['Pişir.'],
    });

  it('önce eldekileri, sonra tarihi yaklaşanı öne alır', () => {
    const l = oneriler(
      [t('a', 'somon'), t('b', 'pirinc', 5), t('c', 'tavuk-gogsu')],
      stok('1 kg pirinç, 1 kg tavuk 2 gün'),
      BUGUN,
    );
    expect(l.map((o) => [o.tarif.id, o.eksik.length, o.acil])).toEqual([
      ['c', 0, ['Tavuk göğsü']],
      ['b', 0, []],
      ['a', 1, []],
    ]);
  });

  it('uzun süren tarif geriye düşer', () => {
    const l = oneriler(
      [t('uzun', 'pirinc', 45), t('hizli', 'somon', 15)],
      stok('1 kg pirinç'),
      BUGUN,
    );
    expect(l.map((o) => o.tarif.id)).toEqual(['hizli', 'uzun']);
  });

  it('menüde aynı ana malzeme en çok iki kez', () => {
    const l = oneriler([...'abcd'].map((x) => t(x, 'pirinc')).concat(t('e', 'somon')), [], BUGUN);
    expect(haftalikMenu(l)).toHaveLength(3);
    expect(haftalikMenu([])).toEqual([]);
  });

  it('kullanıcının tarifini okur', () => {
    const x = kendiTarifi({
      id: 'k',
      ad: 'X',
      sure: 5,
      malzeme: '200 g tavuk, 1 soğan',
      yapilis: '1. Doğra\n\n- Pişir',
    });
    expect(x.malzemeler.map((m) => [m.urun, m.miktar])).toEqual([
      ['tavuk-gogsu', 200],
      ['sogan', 130],
    ]);
    expect(x.adimlar).toEqual(['Doğra', 'Pişir']);
  });
});

describe('hep evde olsun', () => {
  it('plana ayrılandan kalan en azın altındaysa eksiği listeye girer', () => {
    expect(al({ enAz: { yumurta: 6 } })).toMatchObject({ yumurta: [6, expect.any(Number)] });
    expect(al({ enAz: { yumurta: 6 }, stok: stok('6 yumurta') })).toEqual({});
    // Yedi günün yedi yumurtası plana gider, altısı evde kalmalı.
    const l = al({ program: { ogun }, enAz: { yumurta: 6 }, stok: stok('10 yumurta') });
    expect(l.yumurta?.[0]).toBe(3);
  });
});
