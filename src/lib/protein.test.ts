import { describe, expect, it } from 'vitest';
import type { UygulamaTarifi } from './oneri';
import { siteTarifi } from './oneri';
import { ET_CINSLERI, etCinsi, proteinKaynagi, PROTEINLER } from './protein';
import type { Tarif } from './tarif';

const dosyalar = import.meta.glob<Tarif>('../content/tarifler/*.json', {
  eager: true,
  import: 'default',
});
const site = Object.entries(dosyalar).map(([yol, t]) =>
  siteTarifi(yol.split('/').at(-1)?.replace('.json', '') ?? '', t),
);
const bul = (id: string): UygulamaTarifi => {
  const t = site.find((x) => x.id === id);
  if (!t) throw new Error(`${id} yok`);
  return t;
};

describe('protein kaynağı', () => {
  it('en çok protein veren malzemenin grubudur', () => {
    expect(proteinKaynagi(bul('airfryer-tavuk-patates'))).toBe('tavuk');
    expect(proteinKaynagi(bul('airfryer-somon'))).toBe('balik');
    expect(proteinKaynagi(bul('ev-koftesi'))).toBe('et');
    expect(proteinKaynagi(bul('cilbir'))).not.toBeNull();
    expect(proteinKaynagi(bul('ezogelin-corbasi'))).toBe('bakliyat');
    // Etli bakliyatta karar gramla verilir; ikisinden biri olmalı.
    expect(['et', 'bakliyat']).toContain(proteinKaynagi(bul('etli-nohut')));
  });

  it('proteini az olanın kaynağı yoktur', () => {
    expect(proteinKaynagi(bul('airfryer-patates'))).toBeNull();
  });

  it('her kaynakta tarif vardır', () => {
    const var_ = new Set(site.map(proteinKaynagi));
    for (const k of Object.keys(PROTEINLER)) expect(var_).toContain(k);
  });

  it('her et cinsinin tarifi vardır, cinssiz et yemeği kalmaz', () => {
    for (const [kaynak, cinsler] of Object.entries(ET_CINSLERI)) {
      const l = site.filter((t) => proteinKaynagi(t) === kaynak);
      expect(l.filter((t) => etCinsi(t) === null).map((t) => t.id)).toEqual([]);
      const var_ = new Set(l.map(etCinsi));
      for (const c of Object.keys(cinsler)) expect(var_).toContain(c);
    }
  });

  it.each([
    ['iskembe-corbasi', 'et', 'sakatat'],
    ['tavada-kuzu-pirzola', 'et', 'kuzu'],
    ['airfryer-tavuk-pirzola', 'tavuk', 'but'],
    ['hindi-burger', 'tavuk', 'kiyma'],
    ['firinda-levrek', 'balik', 'levrek'],
    ['firinda-zeytinli-dil-baligi', 'balik', 'yassi'],
  ])('%s: %s, %s', (id, kaynak, cins) => {
    expect(proteinKaynagi(bul(id))).toBe(kaynak);
    expect(etCinsi(bul(id))).toBe(cins);
  });

  it('on beş dakikada et ve tavuk seçeneği boldur', () => {
    for (const k of ['et', 'tavuk'])
      expect(
        site.filter((t) => proteinKaynagi(t) === k && t.sure <= 15).length,
      ).toBeGreaterThanOrEqual(25);
  });
});
