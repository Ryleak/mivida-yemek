import { PROTEINLER, type Protein } from '../lib/protein';

/** Protein kaynağı süzgeci. */
export default function ProteinSec({
  deger,
  sec,
}: {
  deger: Protein | null;
  sec: (p: Protein | null) => void;
}) {
  return (
    <label class="alan">
      Protein
      <select
        value={deger ?? ''}
        onChange={(e) => sec((e.currentTarget.value || null) as Protein | null)}
      >
        <option value="">Hepsi</option>
        {Object.entries(PROTEINLER).map(([k, ad]) => (
          <option key={k} value={k}>
            {ad}
          </option>
        ))}
      </select>
    </label>
  );
}
