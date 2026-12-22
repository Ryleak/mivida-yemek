import { GUNLER, haftaninGunu } from './program';
import { gunEkle, gunFarki, tarihYap } from './tarih';

/** Bugünden geriye açılıp işaretlenebilen gün sayısı. */
export const GERI_GUN = 365;
/** Yemeği önceden seçilebilen en uzak gün: dört hafta. */
export const ILERI_GUN = 27;

/** Takvimde açılabilen ilk ve son gün. */
export const ilkGun = (bugun: string): string => gunEkle(bugun, -GERI_GUN);
export const sonGun = (bugun: string): string => gunEkle(bugun, ILERI_GUN);

/** `en` `bas` ile `son` arasında tutar. */
export const araya = (t: string, bas: string, son: string): string =>
  t < bas ? bas : t > son ? son : t;

/** Adresten gelen yazı gerçek bir tarih mi ve aralıkta mı. */
function aralikta(yazi: string, bas: string, son: string): boolean {
  const [, y, a, g] = /^(\d{4})-(\d{2})-(\d{2})$/.exec(yazi) ?? [];
  return (
    y !== undefined && tarihYap(+y, Number(a), Number(g)) !== null && yazi >= bas && yazi <= son
  );
}

/** Bugün ekranının günü; aralık dışı, gelecek ya da bozuk tarih bugün sayılır. */
export const gunCoz = (yazi: string, bugun: string): string =>
  aralikta(yazi, ilkGun(bugun), bugun) ? yazi : bugun;

/** Plan ekranının günü: "2026-12-24"; eski bağlantıdaki "4" sıradaki perşembedir. */
export const planGunu = (yazi: string, bugun: string): string =>
  /^[0-6]$/.test(yazi)
    ? siradakiTarih(bugun, Number(yazi))
    : aralikta(yazi, bugun, sonGun(bugun))
      ? yazi
      : bugun;

export function gunBasligi(tarih: string, bugun: string): string {
  const fark = gunFarki(tarih, bugun);
  if (fark === -1) return 'Yarın';
  return fark === 0 ? 'Bugün' : fark === 1 ? 'Dün' : (GUNLER[haftaninGunu(tarih)] ?? tarih);
}

/** Bugünden başlayarak yedi gün; haftanın yemekleri bunlara yazılır. */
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
  return { tarih: planGunu(gun, bugun), ogun };
}

/** Tek öğünün adres detayı: bugün "ogun:Öğle", geçmişte "2026-12-21/ogun:Öğle". */
export const isDetayi = (anahtar: string, tarih: string, bugun: string): string =>
  tarih === bugun ? anahtar : `${tarih}/${anahtar}`;

export function isCoz(detay: string, bugun: string): { tarih: string; ogun: string } {
  const [, gun = '', anahtar = ''] = /^(?:(\d{4}-\d{2}-\d{2})\/)?(.*)$/s.exec(detay) ?? [];
  return { tarih: gunCoz(gun, bugun), ogun: anahtar.replace(/^[^:]*:/, '') };
}
