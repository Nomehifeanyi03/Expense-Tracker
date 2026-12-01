// Reports.jsx
// Spending by category (pie), income and spending over time (bars), and a comparison
// with the previous period. The period can be 1, 3, 6 or 12 months, ending at the chosen month.

import { useState } from 'react';
import api, { downloadFile } from '../api/axios.js';
import { useApp } from '../context/AppContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import Icon from '../components/Icon.jsx';
import Pie from '../components/Pie.jsx';
import { ErrorBox, Loading } from '../components/Bits.jsx';
import { errorMessage, formatMoney, monthLabel, monthShort } from '../lib.js';
import './Reports.css';

const PERIODS = [[1, 'Month'], [3, '3 months'], [6, '6 months'], [12, '12 months']];

function Change({ label, item, currency, goodWhenUp }) {
  const up = item.difference > 0;
  const good = up === goodWhenUp;
  return (
    <div>
      <small className="muted">{label}</small>
      <div className="change-nums">
        <b>{formatMoney(currency, item.current)}</b>
        <small className="muted">was {formatMoney(currency, item.previous)}</small>
      </div>
      <p>
        {item.difference === 0 ? 'No change.' : (
          <>
            {label} is <b className={good ? 'pos' : 'neg'}>{up ? 'up' : 'down'} {formatMoney(currency, Math.abs(item.difference))}
            {item.percent !== null ? ` (${Math.abs(item.percent)}%)` : ''}</b> compared with the previous period.
          </>
        )}
      </p>
    </div>
  );
}

export default function Reports() {
  const { me, month, notify } = useApp();
  const [months, setMonths] = useState(3);
  const currency = me.defaultCurrency;

  const { data, error, reload } = useFetch(
    async () => (await api.get('/reports', { params: { month, months } })).data,
    [month, months]
  );

  async function exportPeriod(kind) {
    try {
      await downloadFile(`/export/${kind}`, {}, `transactions.${kind}`);
    } catch (problem) {
      notify(errorMessage(problem));
    }
  }

  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const pieItems = data.byCategory.map(item => ({
    label: item.category ? item.category.name : 'Other',
    value: item.total,
    color: item.category ? item.category.color : '#94a3b8',
  }));
  const highest = Math.max(1, ...data.monthly.map(m => Math.max(m.income, m.expenses)));
  const { summary } = data;

  return (
    <>
      <div className="row-actions left">
        <b>Period ending {monthLabel(month)}</b>
        <div className="tabs inline">
          {PERIODS.map(([value, label]) => (
            <button key={value} className={months === value ? 'on' : ''} onClick={() => setMonths(value)}>{label}</button>
          ))}
        </div>
        <span className="grow" />
        <button className="btn btn-ghost btn-sm" onClick={() => exportPeriod('csv')}><Icon name="down" size={16} /> Export all (CSV)</button>
        <button className="btn btn-ghost btn-sm" onClick={() => exportPeriod('pdf')}><Icon name="down" size={16} /> Export all (PDF)</button>
      </div>

      <div className="grid3">
        <div className="stat stat-ok">
          <span className="stat-icon" style={{ background: 'var(--ok)' }}><Icon name="wal" size={30} /></span>
          <div><div className="stat-label" style={{ color: 'var(--okt)' }}>Income</div><div className="stat-num" style={{ color: 'var(--okt)' }}>{formatMoney(currency, summary.income)}</div></div>
        </div>
        <div className="stat stat-bad">
          <span className="stat-icon" style={{ background: '#ef4a5f' }}><Icon name="minus" size={32} /></span>
          <div><div className="stat-label">Expenses</div><div className="stat-num" style={{ color: 'var(--bad)' }}>{formatMoney(currency, summary.expenses)}</div></div>
        </div>
        <div className="stat stat-br">
          <span className="stat-icon" style={{ background: 'var(--ac)' }}><Icon name="bars" size={30} /></span>
          <div><div className="stat-label">Net savings</div><div className="stat-num" style={{ color: '#2f55d9' }}>{formatMoney(currency, summary.net)}</div></div>
        </div>
      </div>

      <div className="split">
        <div className="card">
          <h3 className="card-title"><Icon name="bars" size={24} />Spending by category</h3>
          <Pie items={pieItems} currency={currency} showAmounts />
        </div>
        <div className="card">
          <h3 className="card-title"><Icon name="bars" size={24} />Income and spending over time</h3>
          <div className="bars">
            {data.monthly.map(m => (
              <div className="bar-col" key={m.month}>
                <div className="bar-pair" title={`${monthLabel(m.month)}: income ${formatMoney(currency, m.income)}, spending ${formatMoney(currency, m.expenses)}`}>
                  <i style={{ height: `${(m.income / highest) * 100}%`, background: 'var(--ok)' }} />
                  <i style={{ height: `${(m.expenses / highest) * 100}%`, background: 'var(--bad)' }} />
                </div>
                <small>{monthShort(m.month)}</small>
              </div>
            ))}
          </div>
          <small className="muted">Green is income, red is spending.</small>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title"><Icon name="cal" size={24} />{months === 1 ? 'This month vs last month' : 'This period vs previous period'}</h3>
        <div className="grid2">
          <Change label="Spending" item={data.comparison.expenses} currency={currency} goodWhenUp={false} />
          <Change label="Income" item={data.comparison.income} currency={currency} goodWhenUp />
        </div>
      </div>
    </>
  );
}
