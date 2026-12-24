import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';
import { useCekmece } from './useCekmece';

/** Alttan açılan pencere; aşağı çekince, dışına dokununca, Esc ile ya da Kapat ile kapanır. */
export default function Pencere({
  baslik,
  kapat,
  birakma,
  tam = false,
  geri,
  ust,
  alt,
  children,
}: {
  baslik: string;
  kapat: () => void;
  /** Kaydedilmemiş iş varsa kapatmadan önce sorulacak soru. */
  birakma?: string | undefined;
  /** Ekranı kaplar; içerik değişince boyu oynamaz. */
  tam?: boolean;
  /** Önceki adıma döner. */
  geri?: (() => void) | undefined;
  /** Başlıkla birlikte üstte kalır. */
  ust?: ComponentChildren;
  /** Altta kalır; işlev verilirse pencereyi geldiği yere indirip kapatan `kapan`ı alır. */
  alt?: ComponentChildren | ((kapan: () => void) => ComponentChildren);
  children: ComponentChildren;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // Tarayıcının onay kutusu telefonda sessizce engellenebiliyor; soru pencerenin içinde sorulur.
  const [soru, setSoru] = useState(false);
  const { kapan, tutamak } = useCekmece(ref, {
    surukle: !tam,
    engel: () => {
      if (birakma === undefined) return false;
      setSoru(true);
      return true;
    },
  });
  const dene = () => (birakma === undefined ? kapan() : setSoru(true));
  return (
    <dialog
      ref={ref}
      class={tam ? 'pencere tam' : 'pencere'}
      aria-label={baslik}
      onClose={kapat}
      onCancel={(e) => {
        // İçerideki dosya seçicinin vazgeçmesi de buraya kabarcıklanır.
        if (e.target !== ref.current) return;
        e.preventDefault();
        dene();
      }}
      onClick={(e) => {
        if (e.target === ref.current) dene();
      }}
    >
      <div class="pencere-ust" {...tutamak}>
        {!tam && <div class="tutamac" aria-hidden="true" />}
        {soru ? (
          <div role="alert">
            <p>{birakma}</p>
            <div class="ikili">
              <button type="button" class="dugme ikincil" onClick={() => setSoru(false)}>
                Devam et
              </button>
              <button type="button" class="dugme" onClick={kapan}>
                Kaydetmeden çık
              </button>
            </div>
          </div>
        ) : (
          <div class="pencere-bas">
            <button type="button" class="pencere-kapat" aria-label="Kapat" onClick={dene}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            <h2>{baslik}</h2>
            {geri ? (
              <button type="button" class="kucuk-dugme" onClick={geri}>
                Geri
              </button>
            ) : (
              <span class="pencere-bos" aria-hidden="true" />
            )}
          </div>
        )}
        {ust}
      </div>
      <div class="pencere-ic">
        {children}
        {alt && <div class="alt-cubuk">{typeof alt === 'function' ? alt(kapan) : alt}</div>}
      </div>
    </dialog>
  );
}
