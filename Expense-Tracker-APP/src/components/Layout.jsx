// Layout.jsx
// The frame around every tracker page: the sidebar and the header (greeting, bell, month picker).

import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import { monthLabel, monthOptions } from '../lib.js';
import './Layout.css';

const NAV = [
  { to: '/', icon: 'home', label: 'Dashboard', end: true },
  { to: '/add-expense', icon: 'plus', label: 'Add Expense' },
  { to: '/add-income', icon: 'wal', label: 'Add Income' },
  { to: '/transactions', icon: 'list', label: 'Transactions' },
  { to: '/budgets', icon: 'tgt', label: 'Budgets' },
  { to: '/categories', icon: 'grid', label: 'Categories' },
  { to: '/reports', icon: 'bars', label: 'Reports' },
  { to: '/notifications', icon: 'bell', label: 'Notifications' },
  { to: '/settings', icon: 'gear', label: 'Settings' },
];

export default function Layout() {
  const { me, month, setMonth, unread, logout } = useApp();
  const navigate = useNavigate();
  const firstName = me.name.split(' ')[0];

  function signOut() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <div className="app">
      <aside className="side">
        <Logo />
        <nav>
          {NAV.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
              <Icon name={item.icon} size={20} />
              {item.label}
              {item.to === '/notifications' && unread > 0 && <i className="nav-badge">{unread}</i>}
            </NavLink>
          ))}
        </nav>
        <div className="side-spacer" />
        <button className="nav-link" onClick={signOut}>
          <Icon name="out" size={20} />
          Logout
        </button>
        <div className="promo">
          <Icon name="tgt" size={26} />
          <br />
          Spend wisely,
          <br />
          live better!
        </div>
      </aside>

      <main className="main">
        <div className="page-head">
          <div>
            <h1>Hello, {firstName}! 👋</h1>
            <p className="muted">Here’s your expense summary</p>
          </div>
          <div className="head-right">
            <button className="pill bell" onClick={() => navigate('/notifications')} aria-label={`Notifications, ${unread} unread`}>
              <Icon name="bell" size={20} />
              {unread > 0 && <i className="badge">{unread}</i>}
            </button>
            <label className="pill">
              <Icon name="cal" size={20} />
              <select value={month} onChange={event => setMonth(event.target.value)} aria-label="Month">
                {monthOptions(12).map(m => (
                  <option key={m} value={m}>{monthLabel(m)}</option>
                ))}
              </select>
              <Icon name="chev" size={16} />
            </label>
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
