// AppContext.jsx
// Everything the whole app shares: who is signed in, the chosen month, the unread count,
// the short message at the bottom, and the pop-up question.
// The browser keeps only the login token. Everything else comes from the backend.

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '../api/axios.js';
import { currentMonth, errorMessage } from '../lib.js';

const AppContext = createContext(null);

// Runs an API call. Returns null if it worked, or an error message if it failed.
async function attempt(request) {
  try {
    await request();
    return null;
  } catch (error) {
    return errorMessage(error);
  }
}

export function AppProvider({ children }) {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('token')));
  const [month, setMonth] = useState(currentMonth());
  const [unread, setUnread] = useState(0);
  const [toast, setToast] = useState('');
  const [dialog, setDialog] = useState(null);
  const toastTimer = useRef(null);

  // When the page opens with a saved token, ask the server who it belongs to.
  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    api.get('/auth/me')
      .then(response => setMe(response.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // The theme saved on the account: 'system', 'light' or 'dark'.
  const theme = me ? me.theme : 'system';
  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'system') html.removeAttribute('data-theme');
    else html.setAttribute('data-theme', theme);
  }, [theme]);

  // The number on the bell. Pages call this after something that may create an alert.
  const refreshUnread = useCallback(() => {
    api.get('/notifications', { params: { limit: 1 } })
      .then(response => setUnread(response.data.unreadCount))
      .catch(() => {});
  }, []);

  const meId = me ? me._id : null;
  useEffect(() => {
    if (meId) refreshUnread();
    else setUnread(0);
  }, [meId, refreshUnread]);

  // A short message at the bottom of the screen.
  const notify = useCallback(text => {
    setToast(text);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  }, []);

  // A pop-up question. Resolves to false when cancelled, true when confirmed,
  // or the typed text when options.input is set (for example 'password' or 'text').
  const confirm = useCallback(
    options => new Promise(resolve => setDialog({ ...options, resolve })),
    []
  );
  const closeDialog = result => {
    if (dialog) dialog.resolve(result);
    setDialog(null);
  };

  // ---- Account actions: each returns an error message, or null when it worked ----

  function startSession({ token, user }) {
    localStorage.setItem('token', token);
    setMe(user);
  }

  const login = (email, password) =>
    attempt(async () => startSession((await api.post('/auth/login', { email, password })).data));

  const register = ({ name, email, password }) =>
    attempt(async () => startSession((await api.post('/auth/register', { name, email, password })).data));

  const forgotPassword = email => attempt(() => api.post('/auth/forgot-password', { email }));
  const resetPassword = (token, password) => attempt(() => api.post('/auth/reset-password', { token, password }));

  // The server keeps no session, so removing the token is enough to sign out.
  function logout() {
    localStorage.removeItem('token');
    setMe(null);
    setMonth(currentMonth());
  }

  const updateProfile = name =>
    attempt(async () => setMe((await api.put('/account/profile', { name })).data));

  // changes can hold: defaultCurrency, dateFormat, theme, emailAlertsEnabled,
  // weeklySummaryEnabled, rolloverEnabled
  const updateSettings = changes =>
    attempt(async () => setMe((await api.patch('/account/settings', changes)).data));

  const changePassword = (currentPassword, newPassword) =>
    attempt(() => api.put('/account/password', { currentPassword, newPassword }));

  const deleteAccount = password =>
    attempt(async () => {
      await api.delete('/account', { data: { password } });
      logout();
    });

  const value = {
    me, loading, month, setMonth, unread, refreshUnread, toast, notify, dialog, confirm, closeDialog,
    login, register, forgotPassword, resetPassword, logout,
    updateProfile, updateSettings, changePassword, deleteAccount,
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside <AppProvider>.');
  return value;
}
