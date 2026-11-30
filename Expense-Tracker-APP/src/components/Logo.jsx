import './Logo.css';

export default function Logo() {
  return (
    <div className="brand">
      <svg width="56" height="52" viewBox="0 0 56 52" aria-hidden="true">
        <rect x="2" y="8" width="52" height="42" rx="11" fill="#5b4be8" />
        <rect x="2" y="2" width="38" height="14" rx="7" fill="#7a6cf5" />
        <rect x="34" y="26" width="20" height="13" rx="6" fill="#8b80f7" />
        <circle cx="44" cy="32" r="2.5" fill="#fff" />
      </svg>
      <b>Expense</b>
      <b className="blue">Tracker</b>
    </div>
  );
}
