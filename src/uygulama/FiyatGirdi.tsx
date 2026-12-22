import { useState } from 'preact/hooks';
import { tlOku } from '../lib/fiyat';

/** İsteğe bağlı tutar; bilinen son fiyat soluk görünür. */
export default function FiyatGirdi({
  ad,
  deger,
  tahmin,
  yap,
}: {
  ad: string;
  deger: number | undefined;
  tahmin: number | null;
  yap: (tl: number | null) => void;
}) {
  const [yazi, setYazi] = useState(deger === undefined ? '' : String(deger).replace('.', ','));
  return (
    <label class="fiyat">
      <input
        type="text"
        inputMode="decimal"
        autocomplete="off"
        enterkeyhint="done"
        aria-label={`${ad}, lira`}
        placeholder={tahmin === null ? 'Tutar' : String(tahmin).replace('.', ',')}
        value={yazi}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
        }}
        onInput={(e) => {
          setYazi(e.currentTarget.value);
          yap(tlOku(e.currentTarget.value));
        }}
      />
      ₺
    </label>
  );
}
