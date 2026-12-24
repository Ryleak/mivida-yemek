import type { Suzgec } from '../lib/ogunYemek';
import { SEKILLER } from '../lib/tarif';

/** Pişirme şekli süzgeci. */
export default function SekilSec({
  deger,
  sec,
}: {
  deger: Suzgec | null;
  sec: (s: Suzgec | null) => void;
}) {
  return (
    <label class="alan">
      Pişirme
      <select
        value={deger ?? ''}
        onChange={(e) => sec((e.currentTarget.value || null) as Suzgec | null)}
      >
        <option value="">Hepsi</option>
        {Object.entries(SEKILLER).map(([k, ad]) => (
          <option key={k} value={k}>
            {ad}
          </option>
        ))}
      </select>
    </label>
  );
}
