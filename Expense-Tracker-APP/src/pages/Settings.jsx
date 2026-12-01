// Settings.jsx
// Profile, password, preferences (currency, date format, theme), notifications and the account.

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import Icon from '../components/Icon.jsx';
import { CURRENCIES, DATE_FORMATS, THEMES } from '../lib.js';
import './Settings.css';

export default function Settings() {
  const { me, notify, confirm, updateProfile, updateSettings, changePassword, deleteAccount, logout } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState(me.name);
  const [passwords, setPasswords] = useState({ current: '', next: '', again: '' });
  const [profileProblem, setProfileProblem] = useState('');
  const [passwordProblem, setPasswordProblem] = useState('');
  const [busy, setBusy] = useState(false);

  async function saveSetting(changes, message = 'Saved') {
    const problem = await updateSettings(changes);
    notify(problem || message);
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (!name.trim()) return setProfileProblem('Name is required');
    setProfileProblem('');
    setBusy(true);
    const problem = await updateProfile(name.trim());
    setBusy(false);
    if (problem) setProfileProblem(problem);
    else notify('Profile updated');
  }

  async function savePassword(event) {
    event.preventDefault();
    if (passwords.next.length < 6) return setPasswordProblem('New password must be at least 6 characters');
    if (passwords.next !== passwords.again) return setPasswordProblem('The new passwords do not match');
    setPasswordProblem('');
    setBusy(true);
    const problem = await changePassword(passwords.current, passwords.next);
    setBusy(false);
    if (problem) return setPasswordProblem(problem);
    setPasswords({ current: '', next: '', again: '' });
    notify('Password updated');
  }

  async function removeAccount() {
    const password = await confirm({
      title: 'Delete your account?',
      message: 'Your profile, transactions, budgets and settings will be permanently deleted. This cannot be undone.\n\nEnter your password to confirm.',
      input: 'password',
      inputLabel: 'Your password',
      confirmText: 'Delete account',
      danger: true,
    });
    if (password === false) return;
    const problem = await deleteAccount(password);
    if (problem) return notify(problem);
    navigate('/', { replace: true });
  }

  function signOut() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <div className="grid2 top">
      <form className="card" onSubmit={saveProfile}>
        <h3 className="card-title"><Icon name="user" size={24} />Profile</h3>
        <div className="avatar-row">
          <span className="avatar">{me.name[0].toUpperCase()}</span>
          <div><b>{me.name}</b><small className="muted block">{me.email}</small></div>
        </div>
        <label className="field">Full name
          <input value={name} maxLength={50} onChange={e => setName(e.target.value)} />
        </label>
        {profileProblem && <p className="err" role="alert">{profileProblem}</p>}
        <button className="btn" disabled={busy}>Save profile</button>
      </form>

      <div className="card">
        <h3 className="card-title"><Icon name="gear" size={24} />Preferences</h3>
        <label className="field">Default currency
          <select value={me.defaultCurrency} onChange={e => saveSetting({ defaultCurrency: e.target.value })}>
            {CURRENCIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </label>
        <p className="muted small">Changing the currency changes the label on your amounts. Existing amounts are not converted.</p>
        <label className="field">Date format
          <select value={me.dateFormat} onChange={e => saveSetting({ dateFormat: e.target.value })}>
            {DATE_FORMATS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        </label>
        <div className="field">Theme <i className="chip">Optional</i>
          <div className="tabs inline">
            {THEMES.map(t => (
              <button key={t.value} type="button" className={me.theme === t.value ? 'on' : ''} onClick={() => saveSetting({ theme: t.value })}>{t.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title"><Icon name="bell" size={24} />Notifications</h3>
        <label className="switch-row"><span>Email alerts when a budget is reached</span>
          <input type="checkbox" checked={Boolean(me.emailAlertsEnabled)} onChange={e => saveSetting({ emailAlertsEnabled: e.target.checked })} /></label>
        <label className="switch-row"><span>Weekly spending summary</span>
          <input type="checkbox" checked={Boolean(me.weeklySummaryEnabled)} onChange={e => saveSetting({ weeklySummaryEnabled: e.target.checked })} /></label>
        <label className="switch-row"><span>Roll unused budget over to the next month</span>
          <input type="checkbox" checked={Boolean(me.rolloverEnabled)} onChange={e => saveSetting({ rolloverEnabled: e.target.checked })} /></label>
        <p className="muted small">In-app alerts at 80% and 100% of a budget are always on.</p>
      </div>

      <form className="card" onSubmit={savePassword}>
        <h3 className="card-title"><Icon name="lock" size={24} />Change password</h3>
        <label className="field">Current password
          <input type="password" autoComplete="current-password" value={passwords.current} onChange={e => setPasswords({ ...passwords, current: e.target.value })} />
        </label>
        <label className="field">New password
          <input type="password" autoComplete="new-password" value={passwords.next} onChange={e => setPasswords({ ...passwords, next: e.target.value })} />
        </label>
        <label className="field">Confirm new password
          <input type="password" autoComplete="new-password" value={passwords.again} onChange={e => setPasswords({ ...passwords, again: e.target.value })} />
        </label>
        {passwordProblem && <p className="err" role="alert">{passwordProblem}</p>}
        <button className="btn" disabled={busy}>Update password</button>
      </form>

      <div className="card">
        <h3 className="card-title"><Icon name="lock" size={24} />Account</h3>
        <div className="switch-row"><span>Signed in as<small className="muted block">{me.email}</small></span><button className="btn btn-ghost btn-sm" onClick={signOut}>Log out</button></div>
        <div className="switch-row"><span>Session<small className="muted block">Ends after 30 days of inactivity</small></span></div>
        <div className="switch-row"><span>Your data<small className="muted block">Only you can see your transactions</small></span></div>
        <div className="alert alert-bad danger-zone">
          <span>Delete account and all data</span>
          <button className="btn btn-ghost btn-sm btn-danger-outline" onClick={removeAccount}>Delete account</button>
        </div>
      </div>
    </div>
  );
}
