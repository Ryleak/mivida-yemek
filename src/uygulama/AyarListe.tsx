import type { ComponentChildren } from 'preact';
import { Ok } from './Kart';

/** Ayarların bir bölümü: başlık ve tek kutuda satırlar. */
export function AyarGrubu({ baslik, children }: { baslik: string; children: ComponentChildren }) {
  return (
    <section class="modul-grup">
      <h2 class="modul-grup-baslik">{baslik}</h2>
      <div class="modul-kartlar">{children}</div>
    </section>
  );
}

/** Ayar satırı: adı, altında güncel değeri; dokununca kendi sayfası ya da penceresi açılır. */
export function AyarSatiri({
  ad,
  deger,
  ikon,
  dikkat = false,
  href,
  yap,
}: {
  ad: string;
  deger?: string | undefined;
  /** 24x24 çizgi yolu. */
  ikon: string;
  dikkat?: boolean;
} & ({ href: string; yap?: never } | { yap: () => void; href?: never })) {
  const ic = (
    <>
      <span class="modul-ikon">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={ikon} />
        </svg>
      </span>
      <span>
        <b>{ad}</b>
        {deger && <small class={dikkat ? 'kotu' : ''}>{deger}</small>}
      </span>
      {(href || !dikkat) && <Ok />}
    </>
  );
  return href ? (
    <a class="modul-satir" href={href}>
      {ic}
    </a>
  ) : (
    <button type="button" class={`modul-satir ${dikkat ? 'kotu' : ''}`} onClick={yap}>
      {ic}
    </button>
  );
}
