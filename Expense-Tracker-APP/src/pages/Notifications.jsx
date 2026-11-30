// Notifications.jsx
// The notification centre: budget alerts (80% and 100%), the weekly summary and repeat messages.
// The server creates them. Here the user reads, clears and chooses which emails to receive.

import { useState } from 'react';
import api from '../api/axios.js';
import { useApp } from '../context/AppContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Empty, ErrorBox, Loading } from '../components/Bits.jsx';
import { errorMessage, formatDate, notificationIcon } from '../lib.js';
import './Notifications.css';

const COLORS = { budget_reached: '#ee3350', budget_warning: '#f59e0b', weekly_summary: '#3b6df0', recurring_created: '#1fae4f', system: '#6b7592' };

export default function Notifications() {
  const { me, notify, refreshUnread, updateSettings } = useApp();
  const [page, setPage] = useState(1);
  const [onlyUnread, setOnlyUnread] = useState(false);

  const { data, error, reload } = useFetch(async () => {
    const params = { page, limit: 10 };
    if (onlyUnread) params.unread = 'true';
    return (await api.get('/notifications', { params })).data;
  }, [page, onlyUnread]);

  function refresh() {
    refreshUnread();
    reload();
  }

  async function open(n) {
    if (n.isRead) return;
    try {
      await api.patch(`/notifications/${n._id}/read`);
      refresh();
    } catch (problem) {
      notify(errorMessage(problem));
    }
  }

  async function markAll() {
    try {
      await api.patch('/notifications/read-all');
      notify('All notifications marked as read');
      refresh();
    } catch (problem) {
      notify(errorMessage(problem));
    }
  }

  async function remove(n) {
    try {
      await api.delete(`/notifications/${n._id}`);
      refresh();
    } catch (problem) {
      notify(errorMessage(problem));
    }
  }

  async function toggle(name, checked) {
    const problem = await updateSettings({ [name]: checked });
    notify(problem || 'Saved');
  }

  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  return (
    <div className="split">
      <div className="card">
        <h3 className="card-title">
          <Icon name="bell" size={24} />Notification centre
          <button className="card-link plain" onClick={markAll} disabled={data.unreadCount === 0}>Mark all as read</button>
        </h3>
        <label className="check">
          <input type="checkbox" checked={onlyUnread} onChange={e => { setOnlyUnread(e.target.checked); setPage(1); }} />
          Show unread only ({data.unreadCount})
        </label>

        {data.notifications.length === 0 && <Empty>{onlyUnread ? 'No unread notifications.' : 'No notifications yet. Budget alerts will appear here.'}</Empty>}
        {data.notifications.map(n => (
          <div className={'tx note' + (n.isRead ? '' : ' unread')} key={n._id} onClick={() => open(n)}>
            <span className="note-ico" style={{ background: `${COLORS[n.type] || '#6b7592'}22`, color: COLORS[n.type] || '#6b7592' }}>{notificationIcon(n.type)}</span>
            <div className="tx-main">
              <b>{n.title}</b>
              <small className="wrap">{n.message}</small>
            </div>
            <small className="muted">{formatDate(me.dateFormat, n.createdAt)}</small>
            <button className="del-btn" aria-label="Delete notification" title="Delete" onClick={e => { e.stopPropagation(); remove(n); }}><Icon name="trash" size={17} /></button>
          </div>
        ))}

        {data.pages > 1 && (
          <div className="pager">
            <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Previous</button>
            <span className="muted">Page {page} of {data.pages}</span>
            <button className="btn btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next →</button>
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="card-title"><Icon name="gear" size={24} />Alert preferences</h3>
        <div className="switch-row"><span>In-app alert at 80% of a budget<small className="muted block">Always on</small></span><input type="checkbox" checked disabled readOnly /></div>
        <div className="switch-row"><span>In-app alert at 100% of a budget<small className="muted block">Always on</small></span><input type="checkbox" checked disabled readOnly /></div>
        <label className="switch-row"><span>Email alerts <i className="chip">Optional</i></span>
          <input type="checkbox" checked={Boolean(me.emailAlertsEnabled)} onChange={e => toggle('emailAlertsEnabled', e.target.checked)} /></label>
        <label className="switch-row"><span>Weekly spending summary <i className="chip">Optional</i></span>
          <input type="checkbox" checked={Boolean(me.weeklySummaryEnabled)} onChange={e => toggle('weeklySummaryEnabled', e.target.checked)} /></label>
        <p className="muted small">Your choices are saved. Sending real emails needs an email service to be set up on the server.</p>
      </div>
    </div>
  );
}
