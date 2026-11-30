// EntryForm.jsx
// Add Expense, Add Income and Edit. For a new entry, `kind` is 'expense' or 'income'.
// On the edit address (/transactions/:id/edit) the entry is loaded from the server.

import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios.js';
import { useApp } from '../context/AppContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import Icon from '../components/Icon.jsx';
import { ErrorBox, Loading } from '../components/Bits.jsx';
import { PAYMENT_METHODS, REPEATS, categoryIcon, dateOnly, errorMessage, todayText } from '../lib.js';
import './EntryForm.css';

const MAX_RECEIPT = 5 * 1024 * 1024; // 5 MB
const RECEIPT_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];

export default function EntryForm({ kind }) {
  const { id } = useParams();
  const { data, error, reload } = useFetch(async () => {
    const [categories, entry] = await Promise.all([
      api.get('/categories'),
      id ? api.get(`/transactions/${id}`) : Promise.resolve(null),
    ]);
    return { categories: categories.data, entry: entry ? entry.data : null };
  }, [id]);

  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return <Loading />;
  return <EntryFormBody key={id || kind} kind={kind} categories={data.categories} entry={data.entry} />;
}

function EntryFormBody({ kind, categories, entry }) {
  const { me, notify, refreshUnread } = useApp();
  const navigate = useNavigate();
  const editing = Boolean(entry);
  const originalRepeat = (entry && entry.recurring && entry.recurring.frequency) || 'never';

  const [form, setForm] = useState({
    type: entry ? entry.type : kind,
    amount: entry ? String(entry.amount) : '',
    date: entry ? dateOnly(entry.date) : todayText(),
    category: entry && entry.category ? entry.category._id : '',
    paymentMethod: entry ? entry.paymentMethod : 'Cash',
    description: entry ? entry.description || '' : '',
    notes: entry ? entry.notes || '' : '',
    tags: entry ? (entry.tags || []).join(', ') : '',
    repeat: originalRepeat,
    endDate: '',
  });
  const [file, setFile] = useState(null);
  const [removeReceipt, setRemoveReceipt] = useState(false);
  const [problem, setProblem] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (name, value) => setForm(current => ({ ...current, [name]: value }));
  const hasReceipt = editing && entry.receipt && entry.receipt.fileName;
  const isIncome = form.type === 'income';

  function chooseFile(event) {
    const chosen = event.target.files[0];
    if (!chosen) return setFile(null);
    if (!RECEIPT_TYPES.includes(chosen.type)) {
      event.target.value = '';
      return setProblem('A receipt must be a JPG, PNG or PDF file');
    }
    if (chosen.size > MAX_RECEIPT) {
      event.target.value = '';
      return setProblem('A receipt must be 5 MB or smaller');
    }
    setProblem('');
    setFile(chosen);
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;

    // The same checks as the server (FR-10)
    const amount = parseFloat(form.amount);
    if (!(amount > 0)) return setProblem('Enter an amount greater than 0');
    if (!form.date) return setProblem('Choose a date');
    if (!form.category) return setProblem('Choose a category');
    if (form.repeat !== 'never' && form.endDate && form.endDate < form.date) {
      return setProblem('The end date must be after the date of the entry');
    }

    const body = {
      type: form.type,
      amount: Math.round(amount * 100) / 100,
      date: form.date,
      category: form.category,
      paymentMethod: form.paymentMethod,
      description: form.description.trim(),
      notes: form.notes.trim(),
      tags: form.tags,
    };
    // The repeat setting is only sent when it is new or changed. Sending it again for an entry
    // that already repeats would restart its schedule.
    if (!editing || form.repeat !== originalRepeat) {
      if (form.repeat !== 'never') {
        body.recurring = { frequency: form.repeat };
        if (form.endDate) body.recurring.endDate = form.endDate;
      } else if (editing) {
        body.recurring = null; // stop repeating
      }
    }

    setSaving(true);
    setProblem('');
    try {
      const response = editing ? await api.put(`/transactions/${entry._id}`, body) : await api.post('/transactions', body);
      const savedId = response.data._id;

      let receiptProblem = '';
      try {
        if (file) {
          const upload = new FormData();
          upload.append('receipt', file);
          await api.post(`/transactions/${savedId}/receipt`, upload);
        } else if (removeReceipt && hasReceipt) {
          await api.delete(`/transactions/${savedId}/receipt`);
        }
      } catch (receiptError) {
        receiptProblem = ` The receipt could not be saved: ${errorMessage(receiptError)}`;
      }

      notify((editing ? 'Changes saved.' : isIncome ? 'Income added.' : 'Expense added.') + receiptProblem);
      refreshUnread(); // a budget alert may have been created
      navigate('/transactions');
    } catch (saveError) {
      setProblem(errorMessage(saveError));
      setSaving(false);
    }
  }

  const title = editing ? 'Edit entry' : isIncome ? 'Add Income' : 'Add Expense';
  const showEndDate = form.repeat !== 'never' && (!editing || form.repeat !== originalRepeat);

  return (
    <form className="card" onSubmit={submit} noValidate>
      <h3 className="card-title"><Icon name={isIncome ? 'wal' : 'plus'} size={24} />{title}</h3>

      <div className="form-grid">
        {editing && (
          <label className="field">Type
            <select value={form.type} onChange={e => set('type', e.target.value)}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </label>
        )}
        <label className="field">Description
          <input value={form.description} maxLength={80} onChange={e => set('description', e.target.value)} placeholder={isIncome ? 'e.g. Salary' : 'e.g. Lunch'} />
        </label>
        <label className="field">Amount ({me.defaultCurrency})
          <input type="number" step="0.01" min="0.01" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0.00" />
        </label>
        <label className="field">Category
          <select value={form.category} onChange={e => set('category', e.target.value)}>
            <option value="">Choose a category</option>
            {categories.map(c => <option key={c._id} value={c._id}>{categoryIcon(c.name)} {c.name}</option>)}
          </select>
        </label>
        <label className="field">Date
          <input type="date" value={form.date} onChange={e => set('date', e.target.value)} />
        </label>
        <label className="field">Payment method
          <select value={form.paymentMethod} onChange={e => set('paymentMethod', e.target.value)}>
            {PAYMENT_METHODS.map(m => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label className="field">Tags <i className="chip">Optional</i>
          <input value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="work, lunch" />
        </label>
        <label className="field">Notes <i className="chip">Optional</i>
          <input value={form.notes} maxLength={200} onChange={e => set('notes', e.target.value)} />
        </label>
        <label className="field">Repeat
          <select value={form.repeat} onChange={e => set('repeat', e.target.value)}>
            {REPEATS.map(r => <option key={r} value={r}>{r === 'never' ? 'Never' : r[0].toUpperCase() + r.slice(1)}</option>)}
          </select>
        </label>
        {showEndDate && (
          <label className="field">Stop repeating on <i className="chip">Optional</i>
            <input type="date" value={form.endDate} min={form.date} onChange={e => set('endDate', e.target.value)} />
          </label>
        )}
        <label className="field">Receipt <i className="chip">Optional</i>
          <input type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" onChange={chooseFile} />
          <small className="muted">JPG, PNG or PDF, up to 5 MB</small>
        </label>
      </div>

      {hasReceipt && !file && (
        <label className="check">
          <input type="checkbox" checked={removeReceipt} onChange={e => setRemoveReceipt(e.target.checked)} />
          Remove the current receipt ({entry.receipt.originalName})
        </label>
      )}
      {editing && originalRepeat !== 'never' && form.repeat === originalRepeat && (
        <p className="muted small">This entry repeats {originalRepeat}. Choose a different option to change how it repeats, or “Never” to stop it.</p>
      )}

      {problem && <p className="err" role="alert">{problem}</p>}
      <div className="row-actions">
        <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
        <button className="btn" disabled={saving}>{saving ? 'Saving...' : editing ? 'Save changes' : isIncome ? 'Save income' : 'Save expense'}</button>
      </div>
    </form>
  );
}
