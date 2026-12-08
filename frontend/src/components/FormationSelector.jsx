import { FORMATIONS } from "../data/formations.js";

export default function FormationSelector({ value, onChange }) {
  return (
    <div className="sb-formation">
      <label htmlFor="formation">Formation</label>
      <div className="sb-select-wrap">
        <select id="formation" className="sb-select" value={value} onChange={(event) => onChange(event.target.value)}>
          {FORMATIONS.map((formation) => (
            <option key={formation.id} value={formation.id}>
              {formation.id}
            </option>
          ))}
        </select>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
    </div>
  );
}
