// Budgets.jsx
// The overall monthly budget and one budget per category, with spent, remaining and progress.
// If rollover is on, unused money from earlier months is added (the server calculates it).

import { useState } from 'react';
import api from '../api/axios.js';
import { useApp } from '../context/AppContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import Icon from '../components/Icon.jsx';
import { BudgetBar, ErrorBox, Loading } from '../components/Bits.jsx';
import { categoryIcon, errorMessage, formatMoney, monthLabel, percentColor } from '../lib.js';
import './Budgets.css';

function BudgetCard({ title, icon, item, currency, rollover, onSave, onRemove }) {
  const [value, setValue] = useState(item ? String(item.baseAmount) : '');

  async function save(event) {
    event.preventDefault();
    await onSave(parseFloat(value));
  }

  return (
    <div className="card budget-card">
      <div className="budget-head">
        <span className="em">{icon}</span>
        <b>{title}</b>
        {item && <b style={{ color: percentColor(item.percent) }}>{item.percent}%</b>}
        {!item && <small className="muted">No budget</small>}
      </div>

      {item && (
        <>
          <BudgetBar percent={item.percent} />
          <div className="budget-nums">
            <small>Spent <b>{formatMoney(currency, item.spent)}</b></small>
            <small>Remaining <b className={item.remaining < 0 ? 'neg' : ''}>{formatMoney(currency, item.remaining)}</b></small>
          </div>
          {rollover && item.carryOver > 0 && (
            <small className="muted">Includes {formatMoney(currency, item.carryOver)} carried over</small>
          )}
        </>
      )}

      <form className="budget-form" onSubmit={save}>
        <div className="ig">
          <input type="number" min="0.01" step="0.01" value={value} onChange={e => setValue(e.target.value)} placeholder="Monthly budget" aria-label={`Monthly budget for ${title}`} />
        </div>
        <button className="btn btn-sm">{item ? 'Update' : 'Set budget'}</button>
        {item && <button type="button" className="btn btn-ghost btn-sm" onClick={onRemove}>Remove</button>}
      </form>
    </div>
  );
}

export default function Budgets() {
  const { me, month, notify, confirm, updateSettings } = useApp();
  const currency = me.defaultCurrency;

  const { data, error, reload } = useFetch(async () => {
    const [budgets, categories] = await Promise.all([
      api.get('/budgets', { params: { month } }),
      api.get('/categories'),
    ]);
    return { budgets: budgets.data, categories: categories.data };
  }, [month, me.rolloverEnabled]);

  async function save(category, amount) {
    if (!(amount > 0)) return notify('Enter a budget greater than 0');
    try {
      await api.put('/budgets', category ? { category, amount } : { amount });
      notify('Budget saved');
      reload();
    } catch (problem) {
      notify(errorMessage(problem));
    }
  }

  async function remove(item, name) {
    const ok = await confirm({
      title: 'Remove this budget?',
      message: `The ${name} budget will be removed. Your transactions are not affected.`,
      confirmText: 'Remove budget',
      danger: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/budgets/${item._id}`);
      notify('Budget removed');
      reload();
    } catch (problem) {
      notify(errorMessage(problem));
    }
  }

  async function toggleRollover(event) {
    const problem = await updateSettings({ rolloverEnabled: event.target.checked });
    notify(problem || (event.target.checked ? 'Unused budget will roll over' : 'Rollover turned off'));
  }

  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const { budgets, categories } = data;
  const byCategory = {};
  budgets.categories.forEach(item => {
    if (item.category) byCategory[item.category._id] = item;
  });
  const overall = budgets.overall;

  return (
    <>
      <div className="card">
        <h3 className="card-title"><Icon name="tgt" size={24} />Monthly budget · {monthLabel(month)}</h3>
        {overall ? (
          <div className="stats4">
            <div><small>Total budget</small><b>{formatMoney(currency, overall.amount)}</b></div>
            <div><small>Spent</small><b className="neg">{formatMoney(currency, overall.spent)}</b></div>
            <div><small>Remaining</small><b className={overall.remaining < 0 ? 'neg' : 'pos'}>{formatMoney(currency, overall.remaining)}</b></div>
            <div><small>Usage</small><b style={{ color: percentColor(overall.percent) }}>{overall.percent}%</b></div>
          </div>
        ) : (
          <p className="muted">You have not set an overall monthly budget yet.</p>
        )}
        {overall && <BudgetBar percent={overall.percent} tall />}

        <div className="budget-form wide">
          <BudgetInline item={overall} onSave={amount => save(null, amount)} onRemove={() => remove(overall, 'overall')} />
        </div>

        <label className="switch-row">
          <span>Roll unused budget over to the next month <i className="chip">Optional</i></span>
          <input type="checkbox" checked={Boolean(me.rolloverEnabled)} onChange={toggleRollover} />
        </label>
      </div>

      <h3 className="section-title">Category budgets</h3>
      <div className="budget-grid">
        {categories.map(c => (
          <BudgetCard key={c._id + (byCategory[c._id] ? byCategory[c._id].baseAmount : '')}
            title={c.name} icon={categoryIcon(c.name)} item={byCategory[c._id] || null}
            currency={currency} rollover={budgets.rollover}
            onSave={amount => save(c._id, amount)} onRemove={() => remove(byCategory[c._id], c.name)} />
        ))}
      </div>
    </>
  );
}

// The overall budget's input row.
function BudgetInline({ item, onSave, onRemove }) {
  const [value, setValue] = useState(item ? String(item.baseAmount) : '');
  return (
    <form className="budget-form" onSubmit={event => { event.preventDefault(); onSave(parseFloat(value)); }}>
      <div className="ig">
        <input type="number" min="0.01" step="0.01" value={value} onChange={e => setValue(e.target.value)} placeholder="Overall monthly budget" aria-label="Overall monthly budget" />
      </div>
      <button className="btn btn-sm">{item ? 'Update' : 'Set budget'}</button>
      {item && <button type="button" className="btn btn-ghost btn-sm" onClick={onRemove}>Remove</button>}
    </form>
  );
}
