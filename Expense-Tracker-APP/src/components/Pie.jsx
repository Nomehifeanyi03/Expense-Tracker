// Pie.jsx
// A pie chart with its legend. items: [{ label, value, color }]

import { formatMoney } from '../lib.js';
import './Pie.css';

export default function Pie({ items, currency, showAmounts }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  if (!total) return <p className="muted empty">No spending to show for this period.</p>;

  let used = 0;
  const stops = items
    .map(item => {
      const start = used;
      used += (item.value / total) * 100;
      return `${item.color} ${start}% ${used}%`;
    })
    .join(', ');

  return (
    <div className="pie-wrap">
      <div className="pie" style={{ background: `conic-gradient(${stops})` }} role="img" aria-label="Spending by category" />
      <div className="legend">
        {items.map(item => (
          <div key={item.label}>
            <span className="dot" style={{ background: item.color }} />
            {item.label}
            <b>
              {showAmounts ? `${formatMoney(currency, item.value)} · ` : ''}
              {Math.round((item.value / total) * 100)}%
            </b>
          </div>
        ))}
      </div>
    </div>
  );
}
