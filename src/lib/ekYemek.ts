import { olcuMu, satirOku, secimUygula } from './ayristir';
import type { Durum } from './depo';
import { makroHesapla, yenir } from './diyet';
import { gunKaydi, gunYaz, type Ek } from './gunluk';
import { ara, urunler, type Birim } from './katalog';
import { gunEkle } from './tarih';
import { stogaGeriKoy, stokFarki, stoktanDus, yeterMi } from './stok';

/** Yenen tek ürün; miktarı kullanıcı değiştirir. */
export interface EkSecim {
  urun: string;
  ad: string;
  birim: Birim;
  miktar: number;
}

const KURUYEMIS = 'Kuruyemiş ve atıştırmalık';

/**
 * Miktar yazılmazsa paket değil, bir porsiyon varsayılır. Tanesi büyük olanın (karpuz, somun
 * ekmek) dilimi, yoğun olanın (yağ, peynir, kuru gıda) kaşığı ya da dilimi alınır.
 */
export function porsiyon(id: string): number {
  const u = urunler[id];
  if (!u) return 1;
  // Bütün ananas ya da pizza bir kişilik değildir.
  if (u.birim === 'adet') return makroHesapla([{ urun: id, miktar: 1 }]).kcal > 300 ? 0.5 : 1;
  const { kcal } = makroHesapla([{ urun: id, miktar: 100 }]);
  if (u.tane && u.tane <= 250) return u.tane;
  if (u.tane) return kcal > 200 ? 60 : 200;
  if (u.reyon === KURUYEMIS) return 30;
  if (kcal >= 600 || (kcal >= 250 && u.reyon === 'Sos ve baharat')) return 10;
  if (kcal >= 250) return 30;
  return u.birim === 'ml' ? 200 : Math.min(100, u.paket);
}

// Tek tek yenen (elma, muz) tanesiyle, kalanı onar gram artar.
const adimGram = (id: string): number => {
  const tane = urunler[id]?.tane;
  return tane && tane <= 250 ? tane : 10;
};

/** Artı ve eksiye her dokunuşta değişen miktar. */
export const ekAdimi = ({ urun, birim }: EkSecim): number =>
  birim === 'adet' ? porsiyon(urun) : birim === 'ml' && porsiyon(urun) >= 200 ? 50 : adimGram(urun);

export const ekSec = (id: string, miktar = porsiyon(id)): EkSecim => ({
  urun: id,
  ad: urunler[id]?.ad ?? id,
  birim: urunler[id]?.birim ?? 'g',
  miktar,
});

/** "2 muz", "1 süt": ölçü yazılmamışsa sayı paket değil porsiyondur. */
function porsiyonSayisi(metin: string): number | null {
  const [, n, sonraki = ''] = /^\s*(\d+(?:[.,]\d+)?)\s+(\S+)/.exec(metin) ?? [];
  const sayi = Number(n?.replace(',', '.'));
  return n && sayi > 0 && sayi < 20 && !olcuMu(sonraki) ? sayi : null;
}

/** "30 g badem", "2 muz" ya da "yoğ": yenebilen eşleşmeler, yazıldıysa miktarıyla. */
export function ekAra(metin: string, bugun: string, enCok = 8): EkSecim[] {
  if (metin.trim() === '') return [];
  const s = satirOku(metin.trim(), bugun);
  const kac = porsiyonSayisi(metin);
  return [...new Set([...(s.urun ? [s.urun] : []), ...ara(s.ad, 30), ...s.adaylar])]
    .filter(yenir)
    .slice(0, enCok)
    .map((id) => {
      if (kac !== null) return ekSec(id, kac * porsiyon(id));
      const okunan = s.urun === id ? s : secimUygula(s, id, bugun);
      // Birimi tutmayan miktar (100 g yumurta gibi) tahmin edilmez; porsiyondan başlanır.
      return okunan.miktarVar && okunan.sorun === null ? ekSec(id, okunan.miktar) : ekSec(id);
    });
}

export const mutfaktaVar = (d: Durum, s: EkSecim, tarih: string): boolean =>
  yeterMi(d.stok ?? [], { ...s, miktar: Number.MIN_VALUE }, tarih);

export const ekMakro = (d: Durum, s: EkSecim) => makroHesapla([s], d.besin);

const yaz = (d: Durum, tarih: string, ek: Ek): Durum =>
  gunYaz(d, tarih, { ek: [...(gunKaydi(d, tarih).ek ?? []), ek] });

/** Katalogdan yeneni o güne yazar; istenirse mutfaktan düşer. */
export function ekYe(
  d: Durum,
  tarih: string,
  s: EkSecim,
  mutfaktan: boolean,
  id: string = crypto.randomUUID(),
): Durum {
  const once = d.stok ?? [];
  const stok = mutfaktan ? stoktanDus(once, [s], tarih).stok : once;
  return yaz({ ...d, stok }, tarih, {
    ...s,
    ...ekMakro(d, s),
    id,
    dusulen: stokFarki(once, stok),
  });
}

/** Katalogda olmayan; kalorisi elle yazılır. */
export const ekElle = (
  d: Durum,
  tarih: string,
  e: { ad: string; kcal: number; protein: number },
  id: string = crypto.randomUUID(),
): Durum =>
  yaz(d, tarih, {
    id,
    ad: e.ad.trim() || 'Atıştırmalık',
    urun: null,
    birim: 'adet',
    miktar: 1,
    kcal: Math.round(e.kcal),
    protein: Math.round(e.protein),
    karb: 0,
    yag: 0,
  });

/** Siler; mutfaktan düşülmüşse geri koyar. */
export function ekSil(d: Durum, tarih: string, id: string): Durum {
  const ek = gunKaydi(d, tarih).ek ?? [];
  const silinen = ek.find((e) => e.id === id);
  if (!silinen) return d;
  const stok = stogaGeriKoy(d.stok ?? [], silinen.dusulen ?? []);
  return gunYaz({ ...d, stok }, tarih, { ek: ek.filter((e) => e.id !== id) });
}

/** Son yazılanlar, yeniden eskiye; aynı şey bir kez. */
export function sonEkler(d: Durum, enCok = 6): Ek[] {
  const l = new Map<string, Ek>();
  const gunler = Object.entries(d.gunluk ?? {}).sort((a, b) => b[0].localeCompare(a[0]));
  for (const [, g] of gunler)
    for (const e of [...(g.ek ?? [])].reverse()) {
      const k = e.urun ?? e.ad;
      if (!l.has(k)) l.set(k, e);
    }
  return [...l.values()].slice(0, enCok);
}

const ekKimligi = (e: Ek) => e.urun ?? e.ad;

/** Son iki haftada en sık yazılanlar; o gün zaten yazılmış olan çıkmaz. */
export function sikEkler(d: Durum, tarih: string, enCok = 4): Ek[] {
  const bas = gunEkle(tarih, -14);
  const bugunku = new Set((gunKaydi(d, tarih).ek ?? []).map(ekKimligi));
  const l = new Map<string, { e: Ek; n: number }>();
  const gunler = Object.entries(d.gunluk ?? {})
    .filter(([t]) => t >= bas && t < tarih)
    .sort((a, b) => b[0].localeCompare(a[0]));
  for (const [, g] of gunler)
    for (const e of g.ek ?? []) {
      const k = ekKimligi(e);
      if (bugunku.has(k)) continue;
      const v = l.get(k);
      // En son yazılan miktar kalır.
      if (v) v.n++;
      else l.set(k, { e, n: 1 });
    }
  return [...l.values()]
    .sort((a, b) => b.n - a.n)
    .slice(0, enCok)
    .map((x) => x.e);
}

/** Dün plan dışı yenenlerden bugün henüz yazılmamış olanlar. */
export function dunkuEkler(d: Durum, tarih: string): Ek[] {
  const bugunku = new Set((gunKaydi(d, tarih).ek ?? []).map(ekKimligi));
  return (gunKaydi(d, gunEkle(tarih, -1)).ek ?? []).filter((e) => !bugunku.has(ekKimligi(e)));
}

/** Aynısını bir daha yazar; evde varsa stoktan düşer. */
export function ekTekrarla(d: Durum, tarih: string, l: Ek[]): Durum {
  return l.reduce((s, e) => {
    if (e.urun && Object.hasOwn(urunler, e.urun)) {
      const secim = ekSec(e.urun, e.miktar);
      return ekYe(s, tarih, secim, mutfaktaVar(s, secim, tarih));
    }
    return yaz(s, tarih, { ...e, dusulen: undefined, id: crypto.randomUUID() });
  }, d);
}
