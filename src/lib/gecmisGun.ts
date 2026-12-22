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
  if (fark === -1) return 'Yarın';
  return fark === 0 ? 'Bugün' : fark === 1 ? 'Dün' : (GUNLER[haftaninGunu(tarih)] ?? tarih);
}

/** Bugünden başlayarak yedi gün; plan ekranındaki her hafta günü bunlardan biridir. */
export const gelecekGunler = (bugun: string): string[] =>
  Array.from({ length: 7 }, (_, i) => gunEkle(bugun, i));

/** Haftanın gününün bugün ya da bugünden sonraki ilk tarihi. */
export const siradakiTarih = (bugun: string, gun: number): string =>
  gelecekGunler(bugun).find((t) => haftaninGunu(t) === gun) ?? bugun;

/** Yemek seçilen öğün: bugün "Öğle", ileride "2026-12-24/Öğle". */
export const planDetayi = (tarih: string, ogun: string, bugun: string): string =>
  tarih === bugun ? ogun : `${tarih}/${ogun}`;

export function planCoz(detay: string, bugun: string): { tarih: string; ogun: string } {
  const [, gun = '', ogun = ''] = /^(?:(\d{4}-\d{2}-\d{2})\/)?(.*)$/s.exec(detay) ?? [];
  return { tarih: gelecekGunler(bugun).includes(gun) ? gun : bugun, ogun };
}

/** Tek öğünün adres detayı: bugün "ogun:Öğle", geçmişte "2026-12-21/ogun:Öğle". */
export const isDetayi = (anahtar: string, tarih: string, bugun: string): string =>
  tarih === bugun ? anahtar : `${tarih}/${anahtar}`;

export function isCoz(detay: string, bugun: string): { tarih: string; ogun: string } {
  const [, gun = '', anahtar = ''] = /^(?:(\d{4}-\d{2}-\d{2})\/)?(.*)$/s.exec(detay) ?? [];
  return { tarih: gunCoz(gun, bugun), ogun: anahtar.replace(/^[^:]*:/, '') };
}
