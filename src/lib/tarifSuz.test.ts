import { describe, expect, it } from 'vitest';
import { adresCoz } from './adres';
import { tarifMakro } from './diyet';
import { urunler } from './katalog';
import { oneriler, siteTarifi } from './oneri';
import { PROTEINLER } from './protein';
import type { Tarif } from './tarif';
import {
  CESITLER,
  etiketler,
  siradakiSoru,
  suzgecAdresi,
  suzgecCoz,
  suzgecDegistir,
  tarifleriSuz,
  type TarifSuzgeci,
} from './tarifSuz';

const dosyalar = import.meta.glob<Tarif>('../content/tarifler/*.json', {
  eager: true,
  import: 'default',
});
const hepsi = oneriler(
  Object.entries(dosyalar).map(([yol, t]) => siteTarifi(yol.replace(/^.*\/|\.json$/g, ''), t)),
  [],
  '2026-12-24',
);
const suz = (s: TarifSuzgeci, favori: string[] = []) => tarifleriSuz(hepsi, s, new Set(favori));

describe('tarif süzgeci', () => {
  it('balıkta önce türü, sonra nasıl pişeceği sorulur', () => {
    expect(siradakiSoru({ kaynak: 'balik' })).toBe('cins');
    expect(siradakiSoru({ kaynak: 'balik', cins: 'levrek' })).toBe('sekil');
    expect(siradakiSoru({ kaynak: 'balik', cins: 'levrek', sekil: 'firin' })).toBeNull();
    expect(siradakiSoru({ kaynak: 'yumurta' })).toBeNull();
    const l = suz({ kaynak: 'balik', cins: 'levrek', sekil: 'firin' });
    expect(l.length).toBeGreaterThanOrEqual(7);
    expect(l.every((o) => o.tarif.malzemeler.some((m) => m.urun === 'levrek'))).toBe(true);
  });

  it('adrese yazılıp geri okunur', () => {
    const s = { kaynak: 'tavuk', cins: 'but', sekil: 'airfryer', sure: '30', sira: 'protein' };
    expect(suzgecCoz(adresCoz(suzgecAdresi(s)).detay)).toEqual(s);
    expect(suzgecAdresi({})).toBe('#tarifler');
  });

  it('bozuk adresi yok sayar', () => {
    expect(suzgecCoz('kaynak:tas,sure:15,x,cins:but,__proto__:a')).toEqual({ sure: '15' });
  });

  it('yeniden dokununca kalkar, protein değişince cins düşer', () => {
    expect(suzgecDegistir({ sure: '15' }, 'sure', '15')).toEqual({});
    expect(suzgecDegistir({ kaynak: 'tavuk', cins: 'but' }, 'kaynak', 'et')).toEqual({
      kaynak: 'et',
    });
  });

  it('görünen adları verir', () => {
    expect(etiketler({ kaynak: 'et', cins: 'kuzu' }).map((e) => e.ad)).toEqual([
      'Kırmızı et',
      'Kuzu',
    ]);
  });

  it('süreye ve favoriye göre süzer', () => {
    expect(suz({ sure: '15' }).every((o) => o.tarif.sure <= 15)).toBe(true);
    const id = hepsi[3]?.tarif.id ?? '';
    expect(suz({ favori: 'evet' }, [id]).map((o) => o.tarif.id)).toEqual([id]);
  });

  it('her protein kaynağında doğramadan yapılan çok tarif var', () => {
    for (const kaynak of Object.keys(PROTEINLER)) {
      const l = suz({ kolay: 'evet', kaynak });
      expect(l.every((o) => o.tarif.kolay)).toBe(true);
      expect(l.length, kaynak).toBeGreaterThanOrEqual(8);
    }
  });

  it('proteine göre sıralar', () => {
    const l = suz({ sira: 'protein' }).map((o) => tarifMakro(o.tarif).protein);
    expect(l).toEqual([...l].sort((a, b) => b - a));
  });

  it.each(CESITLER)('$ad çeşidinde yeterince tarif var', ({ urun, suzgec }) => {
    expect(urunler[urun]).toBeDefined();
    expect(suz(suzgec).length).toBeGreaterThanOrEqual(10);
  });
});
