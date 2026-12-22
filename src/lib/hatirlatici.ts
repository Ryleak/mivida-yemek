import { z } from 'zod';
import { bugununOgunleri } from './bugunListe';
import { ogunOku, type Program } from './program';
import { gunEkle } from './tarih';
import { kacir, katla } from './takvim';
import { UYGULAMA } from './kimlik';

const saatSemasi = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export const hatirlaticiSemasi = z.looseObject({
  /** İş anahtarı ("ogun:Öğün 1") → "08:30". */
  saat: z.record(z.string(), saatSemasi).optional(),
  /** Takvime eklenmeyecek işler. */
  kapali: z.array(z.string()).optional(),
});
export type HatirlaticiAyari = z.infer<typeof hatirlaticiSemasi>;

export interface Hatirlatici {
  anahtar: string;
  baslik: string;
  aciklama: string;
  saat: string;
  /** Haftanın günleri, 0 pazar. */
  gunler: number[];
  acik: boolean;
  /** Günün akışındaki yeri; aynı saattekileri sıralar. */
  sira: number;
}

const saatYazisi = (dk: number) => {
  const d = Math.min(1425, Math.max(0, Math.round(dk / 15) * 15));
  return `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`;
};

/** Öğünler 08:00 ile 20:00 arasına yayılır (sıra 10-90). */
const ogunSaati = (sira: number): string => saatYazisi(480 + (sira - 10) * 9);

/** Haftanın programından hatırlatıcılar; aynı iş her gün aynıysa tek kayıt olur. */
export function hatirlaticilar(
  program: Program | undefined,
  ayar: HatirlaticiAyari = {},
): Hatirlatici[] {
  const harita = new Map<string, Hatirlatici>();
  for (let g = 0; g < 7; g++) {
    for (const is of bugununOgunleri(ogunOku(program?.ogun?.[g] ?? ''), ayar.saat)) {
      const eski = harita.get(is.anahtar);
      if (eski) {
        eski.gunler.push(g);
        // Gün gün farklı öğünlerde ilk günün yazısı kalır; saat ve ad aynıdır.
        continue;
      }
      harita.set(is.anahtar, {
        anahtar: is.anahtar,
        baslik: is.ogun.ad,
        aciklama: is.ogun.satirlar.map((s) => s.map((k) => k.ham).join(' / ')).join(', '),
        saat: is.saat ?? ogunSaati(is.sira),
        gunler: [g],
        acik: !(ayar.kapali ?? []).includes(is.anahtar),
        sira: is.sira,
      });
    }
  }
  return [...harita.values()].sort((a, b) => a.saat.localeCompare(b.saat) || a.sira - b.sira);
}

const GUN_KODU = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const duz = (t: string) => t.replaceAll('-', '');

/**
 * Seçilen saatlerde haftalık tekrarlayan, tam vaktinde uyaran takvim.
 * Saat bölgesiz yazılır; telefon kendi saatine göre çalar.
 */
export function hatirlaticiTakvimi(liste: Hatirlatici[], bugun: string): string | null {
  const l = liste.filter((h) => h.acik && h.gunler.length > 0);
  if (l.length === 0) return null;
  const bugunGun = new Date(`${bugun}T00:00:00Z`).getUTCDay();
  const satirlar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${UYGULAMA.id}//TR`,
    ...l.flatMap((h) => {
      const ilk = Math.min(...h.gunler.map((g) => (g - bugunGun + 7) % 7));
      const saat = h.saat.replace(':', '');
      const kural =
        h.gunler.length === 7
          ? 'FREQ=DAILY'
          : `FREQ=WEEKLY;BYDAY=${[...h.gunler]
              .sort()
              .map((g) => GUN_KODU[g])
              .join(',')}`;
      return [
        'BEGIN:VEVENT',
        `UID:${encodeURIComponent(h.anahtar)}-hatirlatici@${UYGULAMA.id}`,
        `DTSTAMP:${duz(bugun)}T000000Z`,
        `DTSTART:${duz(gunEkle(bugun, ilk))}T${saat}00`,
        'DURATION:PT15M',
        `RRULE:${kural}`,
        `SUMMARY:${kacir(h.baslik)}`,
        ...(h.aciklama ? [`DESCRIPTION:${kacir(h.aciklama)}`] : []),
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${kacir(h.baslik)}`,
        'TRIGGER:PT0M',
        'END:VALARM',
        'END:VEVENT',
      ];
    }),
    'END:VCALENDAR',
  ];
  return satirlar.map(katla).join('\r\n') + '\r\n';
}

export function saatYaz(
  ayar: HatirlaticiAyari | undefined,
  anahtar: string,
  saat: string,
): HatirlaticiAyari {
  return { ...ayar, saat: { ...ayar?.saat, [anahtar]: saat } };
}

export function acKapa(
  ayar: HatirlaticiAyari | undefined,
  anahtar: string,
  acik: boolean,
): HatirlaticiAyari {
  const kapali = (ayar?.kapali ?? []).filter((k) => k !== anahtar);
  return { ...ayar, kapali: acik ? kapali : [...kapali, anahtar] };
}
