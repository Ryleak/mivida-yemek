import { GUNLER, haftaninGunu } from './program';
import { gunEkle, gunFarki } from './tarih';

/** Bugün ekranından geriye dönük işaretlenebilen gün sayısı, bugün dahil. */
export const GERI_GUN = 7;

/** Son yedi gün, eskiden yeniye; her biri haftanın ayrı bir günüdür. */
export const sonGunler = (bugun: string): string[] =>
  Array.from({ length: GERI_GUN }, (_, i) => gunEkle(bugun, i - GERI_GUN + 1));

/** Adresten gelen tarih son yedi günde değilse (eski bağlantı, gelecek, bozuk yazı) bugün sayılır. */
export const gunCoz = (yazi: string, bugun: string): string =>
  sonGunler(bugun).includes(yazi) ? yazi : bugun;

export function gunBasligi(tarih: string, bugun: string): string {
  const fark = gunFarki(tarih, bugun);
  return fark === 0 ? 'Bugün' : fark === 1 ? 'Dün' : (GUNLER[haftaninGunu(tarih)] ?? tarih);
}

/** Tek öğünün adres detayı: bugün "ogun:Öğle", geçmişte "2026-12-21/ogun:Öğle". */
export const isDetayi = (anahtar: string, tarih: string, bugun: string): string =>
  tarih === bugun ? anahtar : `${tarih}/${anahtar}`;

export function isCoz(detay: string, bugun: string): { tarih: string; ogun: string } {
  const [, gun = '', anahtar = ''] = /^(?:(\d{4}-\d{2}-\d{2})\/)?(.*)$/s.exec(detay) ?? [];
  return { tarih: gunCoz(gun, bugun), ogun: anahtar.replace(/^[^:]*:/, '') };
}
