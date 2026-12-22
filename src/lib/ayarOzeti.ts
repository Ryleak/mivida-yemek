import type { Durum } from './depo';
import { hatirlaticilar } from './hatirlatici';
import { GRUPLAR } from './istemem';
import { urunler } from './katalog';
import { bardak, gunlukMakroHedefi, suHedefi, suYaz } from './takip';
import { gunFarki } from './tarih';

/** Ayarlar listesinde her satırın altında yazan güncel değer. */
export function hedefOzeti(d: Durum): string {
  const h = gunlukMakroHedefi(d);
  return h ? `${h.kcal.toLocaleString('tr')} kcal, ${h.protein} g protein` : 'Girilmedi';
}

export function istememOzeti(d: Durum): string {
  const gruplar = (d.istemem?.gruplar ?? []).flatMap((g) =>
    Object.hasOwn(GRUPLAR, g) ? [GRUPLAR[g]?.ad ?? g] : [],
  );
  const n = d.istemem?.urunler?.length ?? 0;
  const l = [...gruplar, ...(n > 0 ? [`${n} yiyecek`] : [])];
  return l.length > 0 ? l.join(', ') : 'Seçilmedi';
}

export function enAzOzeti(d: Durum): string {
  const l = Object.keys(d.enAz ?? {}).flatMap((id) => urunler[id]?.ad ?? []);
  if (l.length === 0) return 'Seçilmedi';
  return l.length > 3 ? `${l.slice(0, 3).join(', ')} ve ${l.length - 3} ürün` : l.join(', ');
}

export const suOzeti = (d: Durum): string => `Günde ${suYaz(suHedefi(d))}, bardak ${bardak(d)} ml`;

export function saatOzeti(d: Durum): string {
  const l = hatirlaticilar(d.program, d.hatirlatici);
  if (l.length === 0) return 'Önce öğünlerini yaz';
  const acik = l.filter((h) => h.acik).map((h) => h.saat);
  return acik.length > 0 ? acik.join(', ') : 'Hepsi kapalı';
}

export function planOzeti(d: Durum): string {
  const n = Object.values(d.program?.ogun ?? {}).filter((x) => x.trim() !== '').length;
  return n === 0 ? 'Yazılmadı' : n === 7 ? 'Haftanın her günü yazılı' : `${n} gün yazılı`;
}

export function yedekOzeti(son: string | null, bugun: string): string {
  if (son === null) return 'Hiç alınmadı';
  const n = gunFarki(son, bugun);
  if (Number.isNaN(n)) return 'Hiç alınmadı';
  return n <= 0 ? 'Bugün alındı' : n === 1 ? 'Dün alındı' : `${n} gün önce alındı`;
}
