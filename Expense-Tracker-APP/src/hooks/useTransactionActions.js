// useTransactionActions.js
// Delete and view-receipt actions, shared by the Dashboard and the Transactions page.

import api from '../api/axios.js';
import { useApp } from '../context/AppContext.jsx';
import { errorMessage } from '../lib.js';

export function useTransactionActions(onChange) {
  const { confirm, notify } = useApp();

  async function remove(t) {
    const name = t.description || (t.category && t.category.name) || 'This entry';
    const ok = await confirm({
      title: 'Delete this entry?',
      message: `"${name}" will be permanently removed. This cannot be undone.`,
      confirmText: 'Delete entry',
      danger: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/transactions/${t._id}`);
      notify('Entry deleted');
      onChange();
    } catch (error) {
      notify(errorMessage(error));
    }
  }

  // Receipts are private, so they are fetched with the login token and opened from memory.
  async function viewReceipt(t) {
    try {
      const response = await api.get(`/transactions/${t._id}/receipt`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      notify('Could not open the receipt');
    }
  }

  return { remove, viewReceipt };
}
