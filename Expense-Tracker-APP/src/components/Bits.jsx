// Bits.jsx
// Small shared pieces: progress bar, loading text, error box, and an empty message.

import { percentColor } from '../lib.js';

export function BudgetBar({ percent, tall }) {
  return (
    <div className={'bar' + (tall ? ' tall' : '')} role="progressbar" aria-valuenow={Math.round(percent)} aria-valuemin="0" aria-valuemax="100">
      <i style={{ width: `${Math.min(100, Math.max(0, percent))}%`, background: percentColor(percent) }} />
    </div>
  );
}

export function Loading({ text = 'Loading...' }) {
  return <p className="muted">{text}</p>;
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="card">
      <h3 className="card-title">Something went wrong</h3>
      <p className="muted">{message}</p>
      {onRetry && <button className="btn" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function Empty({ children }) {
  return <p className="muted empty">{children}</p>;
}
