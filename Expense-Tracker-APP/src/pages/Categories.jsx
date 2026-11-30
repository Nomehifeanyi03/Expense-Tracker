// Categories.jsx
// The 7 default categories are locked. Custom categories can be added, renamed and deleted.
// Deleting a custom category moves its transactions to "Other" (the server does this).

import { useState } from 'react';
import api from '../api/axios.js';
import { useApp } from '../context/AppContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import Icon from '../components/Icon.jsx';
import { ErrorBox, Loading } from '../components/Bits.jsx';
import { SWATCHES, categoryIcon, errorMessage } from '../lib.js';
import './Categories.css';

export default function Categories() {
  const { notify, confirm } = useApp();
  const [name, setName] = useState('');
  const [color, setColor] = useState(SWATCHES[0]);
  const [problem, setProblem] = useState('');
  const [saving, setSaving] = useState(false);

  const { data, error, reload } = useFetch(async () => (await api.get('/categories')).data, []);

  async function add(event) {
    event.preventDefault();
    if (!name.trim()) return setProblem('Enter a category name');
    setSaving(true);
    setProblem('');
    try {
      await api.post('/categories', { name: name.trim(), color });
      setName('');
      notify('Category added');
      reload();
    } catch (failure) {
      setProblem(errorMessage(failure));
    }
    setSaving(false);
  }

  async function rename(category) {
    const answer = await confirm({
      title: 'Rename category',
      input: 'text',
      inputLabel: 'Category name',
      inputValue: category.name,
      confirmText: 'Save name',
    });
    if (answer === false) return;
    const newName = String(answer).trim();
    if (!newName || newName === category.name) return;
    try {
      await api.put(`/categories/${category._id}`, { name: newName });
      notify('Category renamed');
      reload();
    } catch (failure) {
      notify(errorMessage(failure));
    }
  }

  async function remove(category) {
    const ok = await confirm({
      title: `Delete “${category.name}”?`,
      message: 'Its transactions will be moved to Other. This cannot be undone.',
      confirmText: 'Delete category',
      danger: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/categories/${category._id}`);
      notify('Category deleted. Its transactions were moved to Other.');
      reload();
    } catch (failure) {
      notify(errorMessage(failure));
    }
  }

  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  return (
    <div className="split">
      <div className="card">
        <h3 className="card-title"><Icon name="grid" size={24} />Your categories</h3>
        {data.map(c => (
          <div className="tx" key={c._id}>
            <span className="tx-ico">{categoryIcon(c.name)}</span>
            <div className="tx-main">
              <b>{c.name} <i className={'chip ' + (c.isDefault ? '' : 'chip-warn')}>{c.isDefault ? 'Default' : 'Custom'}</i></b>
            </div>
            <span className="dot big" style={{ background: c.color }} title={c.color} />
            {c.isDefault ? (
              <small className="muted locked">Locked</small>
            ) : (
              <>
                <button className="icon-btn" title="Rename" aria-label={`Rename ${c.name}`} onClick={() => rename(c)}><Icon name="edit" size={17} /></button>
                <button className="del-btn" title="Delete" aria-label={`Delete ${c.name}`} onClick={() => remove(c)}><Icon name="trash" size={17} /></button>
              </>
            )}
          </div>
        ))}
      </div>

      <form className="card" onSubmit={add}>
        <h3 className="card-title"><Icon name="plus" size={24} />New category</h3>
        <div className="ig"><Icon name="tag" size={18} /><input value={name} maxLength={30} onChange={e => setName(e.target.value)} placeholder="Category name (e.g. Gifts)" aria-label="Category name" /></div>
        <p className="muted small">Colour</p>
        <div className="swatches">
          {SWATCHES.map(s => (
            <button type="button" key={s} className={'swatch' + (s === color ? ' on' : '')} style={{ background: s }} onClick={() => setColor(s)} aria-label={`Colour ${s}`} aria-pressed={s === color} />
          ))}
        </div>
        {problem && <p className="err" role="alert">{problem}</p>}
        <button className="btn btn-block" disabled={saving}>{saving ? 'Adding...' : 'Add category'}</button>
        <p className="muted small">Default categories are locked. Deleting a custom category moves its transactions to Other.</p>
      </form>
    </div>
  );
}
