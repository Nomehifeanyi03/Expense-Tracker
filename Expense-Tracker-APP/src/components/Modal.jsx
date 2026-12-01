// Modal.jsx
// The pop-up question (confirm / type something) and the short message at the bottom.

import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import './Modal.css';

export function DialogHost() {
  const { dialog, closeDialog } = useApp();
  const [value, setValue] = useState('');

  useEffect(() => {
    setValue(dialog && dialog.inputValue ? dialog.inputValue : '');
  }, [dialog]);

  if (!dialog) return null;

  function submit(event) {
    event.preventDefault();
    closeDialog(dialog.input ? value : true);
  }

  return (
    <div className="modal-back" onClick={event => event.target === event.currentTarget && closeDialog(false)}>
      <form className="modal" role="dialog" aria-modal="true" onSubmit={submit}>
        <div className={'modal-icon' + (dialog.danger ? ' danger' : '')}>{dialog.danger ? '🗑️' : '💬'}</div>
        <h3>{dialog.title}</h3>
        {dialog.message && <p className="muted pre">{dialog.message}</p>}
        {dialog.input && (
          <div className="ig">
            <input autoFocus type={dialog.input} placeholder={dialog.inputLabel} value={value}
              onChange={event => setValue(event.target.value)} />
          </div>
        )}
        <div className="modal-actions">
          {!dialog.hideCancel && (
            <button type="button" className="btn btn-ghost" onClick={() => closeDialog(false)}>Cancel</button>
          )}
          <button className={'btn' + (dialog.danger ? ' btn-danger' : '')}>{dialog.confirmText || 'OK'}</button>
        </div>
      </form>
    </div>
  );
}

export function Toast() {
  const { toast } = useApp();
  return toast ? <div className="toast" role="status">{toast}</div> : null;
}
