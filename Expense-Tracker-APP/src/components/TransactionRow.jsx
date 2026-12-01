// TransactionRow.jsx
// One entry in a list. `t` is a transaction exactly as the server sends it.

import Icon from './Icon.jsx';
import { categoryIcon, formatDate, formatMoney } from '../lib.js';

export default function TransactionRow({ t, currency, dateFormat, detailed, onEdit, onDelete, onReceipt }) {
  const income = t.type === 'income';
  const category = t.category || { name: 'Other' };
  const repeat = t.recurring && t.recurring.frequency;
  const tags = (t.tags || []).map(tag => `#${tag}`).join(' ');
  const subtitle = [t.description || 'No description', tags].filter(Boolean).join(' · ');

  return (
    <div className="tx">
      <span className="tx-ico">{categoryIcon(category.name)}</span>
      <div className="tx-main">
        <b>
          {category.name}
          {detailed && <i className={'chip ' + (income ? 'chip-ok' : 'chip-bad')}>{income ? 'Income' : 'Expense'}</i>}
          {repeat && <i className="chip">Repeats {repeat}</i>}
          {t.generatedFrom && <i className="chip">Auto</i>}
        </b>
        <small>{subtitle}</small>
        {detailed && (
          <small>
            {t.paymentMethod}
            {repeat && t.recurring.nextRunDate ? ` · next on ${formatDate(dateFormat, t.recurring.nextRunDate)}` : ''}
          </small>
        )}
      </div>
      <div className="tx-amt">
        <b className={income ? 'pos' : 'neg'}>{income ? '+' : '-'} {formatMoney(currency, t.amount)}</b>
        <small>{formatDate(dateFormat, t.date)}</small>
      </div>
      {onReceipt && t.receipt && t.receipt.fileName && (
        <button className="icon-btn" title="View receipt" aria-label="View receipt" onClick={() => onReceipt(t)}>
          <Icon name="clip" size={17} />
        </button>
      )}
      {onEdit && (
        <button className="icon-btn" title="Edit" aria-label="Edit" onClick={() => onEdit(t)}>
          <Icon name="edit" size={17} />
        </button>
      )}
      <button className="del-btn" title="Delete" aria-label="Delete" onClick={() => onDelete(t)}>
        <Icon name="trash" size={17} />
      </button>
    </div>
  );
}
