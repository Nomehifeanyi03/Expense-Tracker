// Dashboard.jsx
// This month's totals, budget status, spending pie, a quick "add expense" form,
// and the five newest entries. Everything comes from the server.

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios.js';
import { useApp } from '../context/AppContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useTransactionActions } from '../hooks/useTransactionActions.js';
import Icon from '../components/Icon.jsx';
import Pie from '../components/Pie.jsx';
import TransactionRow from '../components/TransactionRow.jsx';
import { BudgetBar, Empty, ErrorBox, Loading } from '../components/Bits.jsx';
import { categoryIcon, errorMessage, formatMoney, monthLabel, todayText } from '../lib.js';
import './Dashboard.css';

export default function Dashboard() {
  const { me, month, notify, refreshUnread } = useApp();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const { data, error, reload } = useFetch(async () => {
    const [dash, budgets, categories] = await Promise.all([
      api.get('/reports/dashboard', { params: { month } }),
      api.get('/budgets', { params: { month } }),
      api.get('/categories'),
    ]);
    return { dash: dash.data, budgets: budgets.data, categories: categories.data };
  }, [month]);

  const { remove, viewReceipt } = useTransactionActions(reload);

  async function quickAdd(event) {
    event.preventDefault();
    const form = event.target;
    const amount = parseFloat(form.amt.value);
    if (!(amount > 0) || !form.cat.value) {
      notify('Enter an amount and choose a category');
      return;
    }
    setSaving(true);
    try {
      await api.post('/transactions', {
        type: 'expense',
        amount: Math.round(amount * 100) / 100,
        date: todayText(),
        category: form.cat.value,
        paymentMethod: 'Cash',
        description: form.desc.value.trim() || 'Expense',
      });
      form.reset();
      notify('Expense added');
      refreshUnread(); // a budget alert may have been created
      reload();
    } catch (problem) {
      notify(errorMessage(problem));
    }
    setSaving(false);
  }

  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return <Loading text="Loading your dashboard..." />;

  const { dash, budgets, categories } = data;
  const currency = me.defaultCurrency;
  const budget = dash.budget;

  // Budget warnings: anything at 80% or more, highest first.
  const all = [];
  if (budgets.overall) all.push({ key: 'overall', name: 'Overall budget', percent: budgets.overall.percent });
  budgets.categories.forEach(item =>
    all.push({ key: item._id, name: item.category ? item.category.name : 'A category', percent: item.percent })
  );
  const warnings = all.filter(item => item.percent >= 80).sort((a, b) => b.percent - a.percent);

  const pieItems = dash.byCategory.map(item => ({
    label: item.category ? item.category.name : 'Other',
    value: item.total,
    color: item.category ? item.category.color : '#94a3b8',
  }));

  return (
    <>
      {warnings.map(item => (
        <div key={item.key} className={'alert ' + (item.percent >= 100 ? 'alert-bad' : 'alert-warn')}>
          {item.percent >= 100 ? 'Budget reached' : 'Heads up'}: {item.name} is at {item.percent}% of its monthly budget.
        </div>
      ))}

      <div className="grid3">
        <div className="stat stat-ok">
          <span className="stat-icon" style={{ background: 'var(--ok)' }}><Icon name="wal" size={30} /></span>
          <div>
            <div className="stat-label" style={{ color: 'var(--okt)' }}>Total Income</div>
            <div className="stat-num" style={{ color: 'var(--okt)' }}>{formatMoney(currency, dash.income)}</div>
          </div>
        </div>
        <div className="stat stat-bad">
          <span className="stat-icon" style={{ background: '#ef4a5f' }}><Icon name="minus" size={32} /></span>
          <div>
            <div className="stat-label">Total Expenses</div>
            <div className="stat-num" style={{ color: 'var(--bad)' }}>{formatMoney(currency, dash.expenses)}</div>
            <small className="muted">
              {budget ? `${budget.percent}% of ${formatMoney(currency, budget.amount)} budget` : 'No budget set'}
            </small>
          </div>
        </div>
        <div className="stat stat-br">
          <span className="stat-icon" style={{ background: 'var(--ac)' }}><Icon name="bars" size={30} /></span>
          <div>
            <div className="stat-label">Balance</div>
            <div className="stat-num" style={{ color: '#2f55d9' }}>{formatMoney(currency, dash.balance)}</div>
            <small className="muted">
              {budget ? `${formatMoney(currency, Math.max(0, budget.remaining))} budget left` : 'Income minus expenses'}
            </small>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">
          <Icon name="tgt" size={24} />Monthly Budget · {monthLabel(month)}
          <Link to="/budgets" className="card-link">Manage budgets <Icon name="arr" size={16} /></Link>
        </h3>
        {budget ? (
          <>
            <div className="stats4">
              <div><small>Total budget</small><b>{formatMoney(currency, budget.amount)}</b></div>
              <div><small>Spent</small><b className="neg">{formatMoney(currency, budget.spent)}</b></div>
              <div><small>Remaining</small><b className={budget.remaining < 0 ? 'neg' : 'pos'}>{formatMoney(currency, budget.remaining)}</b></div>
              <div><small>Usage</small><b style={{ color: budget.percent >= 100 ? 'var(--bad)' : budget.percent >= 80 ? 'var(--warn)' : 'var(--ok)' }}>{budget.percent}%</b></div>
            </div>
            <BudgetBar percent={budget.percent} tall />
          </>
        ) : (
          <Empty>No overall budget yet. <Link to="/budgets">Set one</Link> to track your spending.</Empty>
        )}
      </div>

      <div className="split">
        <div className="card">
          <h3 className="card-title"><Icon name="bars" size={24} />Expense Overview</h3>
          <Pie items={pieItems} currency={currency} />
        </div>

        <div className="card">
          <h3 className="card-title"><Icon name="plus" size={24} />Add Expense</h3>
          <form onSubmit={quickAdd}>
            <div className="ig"><Icon name="tag" size={18} /><input name="desc" maxLength={80} placeholder="Description (e.g. Lunch)" /></div>
            <div className="ig"><span className="cs">{formatMoney(currency, 0).replace(/[\d.,\s]/g, '')}</span><input name="amt" type="number" step="0.01" min="0.01" required placeholder="Amount" /></div>
            <div className="ig">
              <Icon name="grid" size={18} />
              <select name="cat" required defaultValue="">
                <option value="" disabled>Category</option>
                {categories.map(c => <option key={c._id} value={c._id}>{categoryIcon(c.name)} {c.name}</option>)}
              </select>
            </div>
            <button className="btn btn-block" disabled={saving}>{saving ? 'Adding...' : 'Add Expense'}</button>
          </form>
          <p className="small-link"><Link to="/add-expense">More options (date, receipt, repeat...)</Link></p>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">
          <Icon name="list" size={24} />Recent Transactions
          <Link to="/transactions" className="card-link">View All <Icon name="arr" size={16} /></Link>
        </h3>
        {dash.recent.length === 0 && <Empty>No transactions yet. Add your first expense above.</Empty>}
        {dash.recent.map(t => (
          <TransactionRow key={t._id} t={t} currency={currency} dateFormat={me.dateFormat}
            onEdit={() => navigate(`/transactions/${t._id}/edit`)} onDelete={remove} onReceipt={viewReceipt} />
        ))}
      </div>
    </>
  );
}
