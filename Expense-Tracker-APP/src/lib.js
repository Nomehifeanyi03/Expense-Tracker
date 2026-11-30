// lib.js
// Lists of allowed values (they match what the backend accepts) and small helper functions.

export const CURRENCIES = ['NGN', 'USD', 'EUR', 'GBP', 'GHS', 'KES', 'ZAR', 'CAD'];
export const THEMES = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];
export const DATE_FORMATS = [
  { value: 'MMM D, YYYY', label: 'Nov 8, 2026' },
  { value: 'DD/MM/YYYY', label: '08/11/2026' },
  { value: 'YYYY-MM-DD', label: '2026-11-08' },
];
export const PAYMENT_METHODS = ['Cash', 'Card', 'Transfer', 'Mobile money'];
export const REPEATS = ['never', 'daily', 'weekly', 'monthly', 'yearly'];
export const SWATCHES = ['#3b82f6', '#f97316', '#ec4899', '#14b8a6', '#eab308', '#8b5cf6', '#ef4444', '#22c55e'];

// The server stores a name and a colour for each category, so the icon is chosen by name.
const ICONS = {
  'Food & Drinks': '🍔',
  Transport: '🚌',
  Housing: '🏠',
  Utilities: '💡',
  Entertainment: '🎬',
  Health: '💊',
  Other: '📦',
  Shopping: '🛍️',
};
export const categoryIcon = name => ICONS[name] || '🏷️';

export function notificationIcon(type) {
  const icons = { budget_reached: '🔴', budget_warning: '🟠', weekly_summary: '✉️', recurring_created: '📅', system: '🎯' };
  return icons[type] || '🔔';
}

// Today's date as text, for example "2026-11-29".
export const todayText = () => new Date().toLocaleDateString('en-CA');
export const currentMonth = () => todayText().slice(0, 7);

// The last `count` months, newest first, as "2026-11".
export function monthOptions(count = 12) {
  const [year, month] = currentMonth().split('-').map(Number);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(year, month - 1 - i, 15);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
}

export const monthLabel = month =>
  new Date(month + '-15T12:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
export const monthShort = month =>
  new Date(month + '-15T12:00').toLocaleDateString('en-US', { month: 'short' });

// Shows an amount with its currency, for example "$1,500.00".
export function formatMoney(currency, amount) {
  const code = currency || 'USD';
  const locale = code === 'NGN' ? 'en-NG' : 'en-US';
  return new Intl.NumberFormat(locale, { style: 'currency', currency: code }).format(amount || 0);
}

// The server sends dates like "2026-11-08T00:00:00.000Z". Keep only the day.
export const dateOnly = value => String(value || '').slice(0, 10);

// Shows a date in the format the user chose in Settings.
export function formatDate(format, value) {
  const day = dateOnly(value);
  if (!day) return '';
  const [year, month, dd] = day.split('-');
  if (format === 'DD/MM/YYYY') return `${dd}/${month}/${year}`;
  if (format === 'YYYY-MM-DD') return day;
  return new Date(day + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Green under 80%, orange from 80% to 99%, red from 100%.
export function percentColor(percent) {
  if (percent >= 100) return 'var(--bad)';
  if (percent >= 80) return 'var(--warn)';
  return 'var(--ok)';
}

// Turns a failed request into a message the user can read.
export function errorMessage(error) {
  if (error && error.response && error.response.data && error.response.data.message) {
    return error.response.data.message;
  }
  return 'Cannot reach the server. Please check your connection and try again.';
}
