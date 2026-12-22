import { describe, expect, it } from 'vitest';
import { acKapa, hatirlaticilar, hatirlaticiTakvimi, saatYaz } from './hatirlatici';
import type { Program } from './program';

const ogun = 'Öğün 1:\n2 yumurta\nÖğün 2:\n150 g tavuk göğsü';
const program: Program = {
  ogun: { '1': ogun, '3': ogun, '5': ogun },
};
const BUGUN = '2026-12-11'; // cuma

describe('hatırlatıcılar', () => {
  it('öğün yalnız yazıldığı günler; saate göre sıralı', () => {
    const l = hatirlaticilar(program);
    expect(l.map((h) => [h.baslik, h.saat, h.gunler.length])).toEqual([
      ['Öğün 1', '08:00', 3],
      ['Öğün 2', '20:00', 3],
    ]);
    expect(l[0]?.aciklama).toBe('2 yumurta');
  });

  it('kullanıcının saatini ve kapattığını tutar', () => {
    let ayar = saatYaz(undefined, 'ogun:Öğün 1', '09:15');
    ayar = acKapa(ayar, 'ogun:Öğün 2', false);
    const l = hatirlaticilar(program, ayar);
    expect(l.find((h) => h.anahtar === 'ogun:Öğün 1')?.saat).toBe('09:15');
    expect(l.find((h) => h.anahtar === 'ogun:Öğün 2')?.acik).toBe(false);
    expect(acKapa(ayar, 'ogun:Öğün 2', true).kapali).toEqual([]);
  });

  it('haftalık tekrarlayan, vaktinde uyaran takvim yazar', () => {
    const ics = hatirlaticiTakvimi(
      hatirlaticilar(program, acKapa({}, 'ogun:Öğün 2', false)),
      BUGUN,
    );
    expect(ics).not.toBeNull();
    const t = ics ?? '';
    expect(t.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    expect(t).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR');
    // Öğün 1 bugün (cuma) var: ilk tarih bugün.
    expect(t).toMatch(/DTSTART:20261211T\d{4}00\r\nDURATION:PT15M\r\nRRULE:FREQ=WEEKLY/);
    expect(t).toContain('TRIGGER:PT0M');
    expect(t).not.toContain('Öğün 2');
    expect(t.split('\r\n').every((s) => new TextEncoder().encode(s).length <= 75)).toBe(true);
  });

  it('hiçbiri açık değilse takvim yok', () => {
    expect(hatirlaticiTakvimi([], BUGUN)).toBeNull();
  });

  it('programda yazılı saati kullanır', () => {
    const l = hatirlaticilar({ ogun: { '1': 'Öğle (12:30): tavuk' } });
    expect(l.map((h) => [h.baslik, h.saat])).toEqual([['Öğle', '12:30']]);
  });
});
