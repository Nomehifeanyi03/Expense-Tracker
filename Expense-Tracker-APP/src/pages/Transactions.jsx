// Transactions.jsx
// The full list with filters, search, paging, repeating entries, export (CSV and PDF) and CSV import.

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { downloadFile } from '../api/axios.js';
import { useApp } from '../context/AppContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useTransactionActions } from '../hooks/useTransactionActions.js';
import Icon from '../components/Icon.jsx';
import TransactionRow from '../components/TransactionRow.jsx';
import { Empty, ErrorBox, Loading } from '../components/Bits.jsx';
import { PAYMENT_METHODS, categoryIcon, errorMessage } from '../lib.js';
import './Transactions.css';

const BLANK = { type: '', category: '', paymentMethod: '', startDate: '', endDate: '', minAmount: '', maxAmount: '' };
const PAGE_SIZE = 20;

export default function Transactions() {
  const { me, notify, confirm, refreshUnread } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState('all'); // 'all' or 'repeating'
  const [filters, setFilters] = useState(BLANK);
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState('');
  const fileInput = useRef(null);

  // Wait a moment after typing before asking the server, so it is not asked on every key.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchText]);

  // Only the filters that have a value are sent.
  const params = {};
  Object.entries({ ...filters, search }).forEach(([key, value]) => {
    if (value !== '') params[key] = value;
  });
  const paramsKey = JSON.stringify(params);

  const { data, error, loading, reload } = useFetch(async () => {
    const [list, categories] = await Promise.all([
      tab === 'all'
        ? api.get('/transactions', { params: { ...params, page, limit: PAGE_SIZE } })
        : api.get('/transactions/recurring'),
      api.get('/categories'),
    ]);
    const body = list.data;
    return tab === 'all'
      ? { rows: body.transactions, total: body.total, pages: body.pages, categories: categories.data }
      : { rows: body, total: body.length, pages: 1, categories: categories.data };
  }, [tab, paramsKey, page]);

  const { remove, viewReceipt } = useTransactionActions(reload);

  function setFilter(name, value) {
    setFilters(current => ({ ...current, [name]: value }));
    setPage(1);
  }

  function clearFilters() {
    setFilters(BLANK);
    setSearchText('');
    setSearch('');
    setPage(1);
  }

  async function exportFile(kind) {
    setBusy(kind);
    try {
      await downloadFile(`/export/${kind}`, params, `transactions.${kind}`);
    } catch (problem) {
      notify(errorMessage(problem));
    }
    setBusy('');
  }

  async function importFile(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;

    const ok = await confirm({
      title: 'Import transactions?',
      message: `Entries from ${file.name} will be added to your account.\n\nColumns: Date (YYYY-MM-DD), Type, Category, Payment method, Amount, Description, Notes, Tags.`,
      confirmText: 'Import CSV',
    });
    if (!ok) return;

    setBusy('import');
    try {
      const upload = new FormData();
      upload.append('file', file);
      const response = await api.post('/import/csv', upload);
      const extra = response.data.unknownCategories ? ` ${response.data.unknownCategories} row(s) had an unknown category and went to Other.` : '';
      notify(`Imported ${response.data.imported} transactions.${extra}`);
      refreshUnread();
      reload();
    } catch (problem) {
      const rows = problem.response && problem.response.data && problem.response.data.errors;
      if (rows) {
        await confirm({
          title: 'Nothing was imported',
          message: `${problem.response.data.message}\n\n` + rows.map(r => `Row ${r.row}: ${r.problems.join('; ')}`).join('\n'),
          hideCancel: true,
        });
      } else {
        notify(errorMessage(problem));
      }
    }
    setBusy('');
  }

  const currency = me.defaultCurrency;
  const filtering = Object.keys(params).length > 0;

  return (
    <>
      <div className="card">
        <div className="tabs">
          <button className={tab === 'all' ? 'on' : ''} onClick={() => { setTab('all'); setPage(1); }}>All transactions</button>
          <button className={tab === 'repeating' ? 'on' : ''} onClick={() => setTab('repeating')}>Repeating</button>
        </div>

        {tab === 'all' && (
          <>
            <div className="filters">
              <div className="ig"><Icon name="tag" size={18} /><input value={searchText} onChange={e => setSearchText(e.target.value)} placeholder="Search description, notes or tags" aria-label="Search" /></div>
              <div className="ig">
                <select value={filters.type} onChange={e => setFilter('type', e.target.value)} aria-label="Type">
                  <option value="">Expenses and income</option>
                  <option value="expense">Expenses only</option>
                  <option value="income">Income only</option>
                </select>
              </div>
              <div className="ig">
                <select value={filters.category} onChange={e => setFilter('category', e.target.value)} aria-label="Category">
                  <option value="">All categories</option>
                  {data && data.categories.map(c => <option key={c._id} value={c._id}>{categoryIcon(c.name)} {c.name}</option>)}
                </select>
              </div>
              <div className="ig">
                <select value={filters.paymentMethod} onChange={e => setFilter('paymentMethod', e.target.value)} aria-label="Payment method">
                  <option value="">All payment methods</option>
                  {PAYMENT_METHODS.map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div className="ig"><input type="date" value={filters.startDate} onChange={e => setFilter('startDate', e.target.value)} aria-label="From date" title="From date" /></div>
              <div className="ig"><input type="date" value={filters.endDate} onChange={e => setFilter('endDate', e.target.value)} aria-label="To date" title="To date" /></div>
              <div className="ig"><input type="number" min="0" value={filters.minAmount} onChange={e => setFilter('minAmount', e.target.value)} placeholder="Min amount" aria-label="Minimum amount" /></div>
              <div className="ig"><input type="number" min="0" value={filters.maxAmount} onChange={e => setFilter('maxAmount', e.target.value)} placeholder="Max amount" aria-label="Maximum amount" /></div>
            </div>

            <div className="row-actions left">
              {filtering && <button className="btn btn-ghost btn-sm" onClick={clearFilters}>Clear filters</button>}
              <span className="grow" />
              <button className="btn btn-ghost btn-sm" disabled={busy === 'csv'} onClick={() => exportFile('csv')}><Icon name="down" size={16} /> Export CSV</button>
              <button className="btn btn-ghost btn-sm" disabled={busy === 'pdf'} onClick={() => exportFile('pdf')}><Icon name="down" size={16} /> Export PDF</button>
              <button className="btn btn-ghost btn-sm" disabled={busy === 'import'} onClick={() => fileInput.current.click()}><Icon name="up" size={16} /> Import CSV <i className="chip">Optional</i></button>
              <input ref={fileInput} type="file" accept=".csv" hidden onChange={importFile} />
            </div>
          </>
        )}
        {tab === 'repeating' && <p className="muted">Entries that repeat automatically. Edit one to change or stop its repeat.</p>}
      </div>

      <div className="card">
        {error && !data && <ErrorBox message={error} onRetry={reload} />}
        {!data && !error && <Loading />}
        {data && (
          <>
            <h3 className="card-title"><Icon name="list" size={24} />{data.total} {data.total === 1 ? 'transaction' : 'transactions'}</h3>
            {data.rows.length === 0 && (
              <Empty>{filtering ? 'No transactions match these filters.' : tab === 'repeating' ? 'No repeating entries yet.' : 'No transactions yet. Add an expense or income to get started.'}</Empty>
            )}
            {data.rows.map(t => (
              <TransactionRow key={t._id} t={t} currency={currency} dateFormat={me.dateFormat} detailed
                onEdit={() => navigate(`/transactions/${t._id}/edit`)} onDelete={remove} onReceipt={viewReceipt} />
            ))}
            {data.pages > 1 && (
              <div className="pager">
                <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Previous</button>
                <span className="muted">Page {page} of {data.pages}</span>
                <button className="btn btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next →</button>
              </div>
            )}
          </>
        )}
        {loading && data && <p className="muted small">Updating...</p>}
      </div>
    </>
  );
}
