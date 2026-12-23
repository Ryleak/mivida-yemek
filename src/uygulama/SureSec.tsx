import { SURELER } from '../lib/bunuYap';

/** En uzun pişirme süresi süzgeci. */
export default function SureSec({
  deger,
  sec,
}: {
  deger: number | null;
  sec: (dk: number | null) => void;
}) {
  return (
    <label class="alan">
      En çok süre
      <select
        value={deger ?? ''}
        onChange={(e) => sec(e.currentTarget.value ? Number(e.currentTarget.value) : null)}
      >
        <option value="">Hepsi</option>
        {SURELER.map((dk) => (
          <option key={dk} value={dk}>
            {dk} dk
          </option>
        ))}
      </select>
    </label>
  );
}
