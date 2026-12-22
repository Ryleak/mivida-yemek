import type { ComponentChildren } from 'preact';
import { useEffect } from 'preact/hooks';
import type { Durum } from '../lib/depo';
import { UYGULAMA } from '../lib/kimlik';
import { yol } from '../lib/yol';
import { geriDon } from './useAdres';
import type { Bildirim } from './useDurum';

export interface Sekme {
  id: string;
  ad: string;
  ikon: string;
}

/** Başlık, içerik, bildirim ve alt çubuk; bütün ekranlar bunun içindedir. */
export default function Kabuk({
  sekmeler,
  aktif,
  baslik,
  ustYazi,
  geri,
  bildirim,
  geriAl,
  cubukUstu,
  takvimAc,
  children,
}: {
  sekmeler: readonly Sekme[];
  /** Alt çubukta seçili görünen sekme. */
  aktif: string;
  baslik: string;
  ustYazi?: string | undefined;
  /** Yalnız alt sayfada; adres doğrudan açıldıysa dönülecek yer. */
  geri?: string | undefined;
  bildirim: Bildirim | null;
  geriAl: (d: Durum) => void;
  /** Alt çubuğun hemen üstünde, akışta yer kaplar. */
  cubukUstu?: ComponentChildren;
  /** Verilirse başlıkta takvim düğmesi çıkar. */
  takvimAc?: (() => void) | undefined;
  children: ComponentChildren;
}) {
  useEffect(() => {
    document.title = `${baslik} | ${UYGULAMA.ad}`;
  }, [baslik]);
  const onceki = bildirim?.onceki;
  return (
    <div class="sayfa">
      <header class="ust">
        <div class={`ust-satir ${geri ? 'alt-sayfa' : ''}`}>
          {geri ? (
            <a
              class="geri"
              href={geri}
              aria-label="Geri"
              onClick={(e) => {
                e.preventDefault();
                geriDon(geri);
              }}
            >
              <svg class="ok" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </a>
          ) : (
            <img class="ust-logo" src={yol('ikon.svg')} alt="" width="34" height="34" />
          )}
          <h1>{baslik}</h1>
          {!geri && (
            <>
              {takvimAc && (
                <button type="button" class="yuvar" aria-label="Takvimi aç" onClick={takvimAc}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6.5 5h11A2.5 2.5 0 0 1 20 7.5v10a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-10A2.5 2.5 0 0 1 6.5 5zM4 10h16M8.5 3v4M15.5 3v4" />
                  </svg>
                </button>
              )}
              <a class="yuvar" href="#ayarlar" aria-label="Ayarlar">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM8 14.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
                </svg>
              </a>
            </>
          )}
        </div>
        {ustYazi && <p class="soluk">{ustYazi}</p>}
      </header>
      <main class="icerik">{children}</main>
      <div class="alt">
        <div class="bildirim" role="status">
          {bildirim && (
            <p>
              {bildirim.metin}
              {onceki && (
                <button type="button" onClick={() => geriAl(onceki)}>
                  Geri al
                </button>
              )}
            </p>
          )}
        </div>
        {cubukUstu}
        <nav class="menu" aria-label="Ana menü">
          {sekmeler.map((s) => (
            <a key={s.id} href={`#${s.id}`} aria-current={s.id === aktif ? 'page' : undefined}>
              <span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={s.ikon} />
                </svg>
              </span>
              {s.ad}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
