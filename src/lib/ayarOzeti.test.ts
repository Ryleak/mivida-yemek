import { describe, expect, it } from 'vitest';
import { hedefOzeti, istememOzeti, planOzeti, saatOzeti, suOzeti, yedekOzeti } from './ayarOzeti';
import { bosDurum, type Durum } from './depo';

describe('ayar özetleri', () => {
  it('hiçbir şey girilmemişken de anlamlıdır', () => {
    const d = bosDurum();
    expect([hedefOzeti(d), istememOzeti(d), planOzeti(d)]).toEqual([
      'Girilmedi',
      'Seçilmedi',
      'Yazılmadı',
    ]);
    expect(suOzeti(d)).toBe('Günde 2,5 L, bardak 250 ml');
    expect(saatOzeti(d)).toBe('Önce öğünlerini yaz');
  });

  it('girilen değeri gösterir', () => {
    const d: Durum = {
      ...bosDurum(),
      diyet: { elle: { kcal: 2100, protein: 140, karb: 200, yag: 70, ogun: 3 } },
      istemem: { gruplar: ['gluten', 'artik-olmayan'], urunler: ['mantar', 'pirasa'] },
      program: { ogun: { '1': 'Kahvaltı: 2 yumurta\nAkşam: 100 g makarna', '2': '' } },
      hatirlatici: { saat: { 'ogun:Kahvaltı': '07:30' }, kapali: ['ogun:Akşam'] },
    };
    expect(hedefOzeti(d)).toBe('2.100 kcal, 140 g protein');
    expect(istememOzeti(d)).toBe('Gluten, 2 yiyecek');
    expect(planOzeti(d)).toBe('1 gün yazılı');
    expect(saatOzeti(d)).toBe('07:30');
  });

  it('yedeğin yaşı', () => {
    const b = '2026-12-22';
    expect([null, 'bozuk', b, '2026-12-21', '2026-12-10'].map((s) => yedekOzeti(s, b))).toEqual([
      'Hiç alınmadı',
      'Hiç alınmadı',
      'Bugün alındı',
      'Dün alındı',
      '12 gün önce alındı',
    ]);
  });
});
