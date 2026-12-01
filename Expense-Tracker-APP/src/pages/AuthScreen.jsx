// AuthScreen.jsx
// Sign in, sign up, forgot password and reset password. `mode` picks one.

import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import Icon from '../components/Icon.jsx';
import Logo from '../components/Logo.jsx';
import './Auth.css';

const TEXT = {
  login: ['Welcome back', 'Sign in to manage your spending', 'Sign in'],
  register: ['Create your account', 'Start tracking your spending today', 'Sign up'],
  forgot: ['Forgot password?', "Enter your email and we'll send you a reset link", 'Send reset link'],
  reset: ['Set a new password', 'Choose a new password for your account', 'Update password'],
};

export default function AuthScreen({ mode }) {
  const { login, register, forgotPassword, resetPassword, notify } = useApp();
  const navigate = useNavigate();
  const { token } = useParams(); // only present on the reset screen
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [title, subtitle, button] = TEXT[mode];

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.target);
    const email = (form.get('email') || '').trim().toLowerCase();
    const password = form.get('pw');

    if (mode === 'reset' && password !== form.get('pw2')) {
      setError('Passwords do not match');
      return;
    }

    setBusy(true);
    setError('');
    let problem = null; // each action returns an error message, or null when it worked

    if (mode === 'login') {
      problem = await login(email, password);
    } else if (mode === 'register') {
      problem = await register({ name: (form.get('name') || '').trim(), email, password });
    } else if (mode === 'forgot') {
      problem = await forgotPassword(email);
      if (!problem) {
        // The same message is shown whether or not the email has an account.
        notify('If that email is registered, a reset link is on its way.');
        navigate('/sign-in');
      }
    } else {
      problem = await resetPassword(token, password);
      if (!problem) {
        notify('Password updated. Please sign in.');
        navigate('/sign-in');
      }
    }

    if (problem) setError(problem);
    setBusy(false);
  }

  const showTabs = mode === 'login' || mode === 'register';

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <Link to="/" className="auth-back">← Back to home</Link>

        {showTabs && (
          <div className="auth-tabs" role="group" aria-label="Account access">
            <Link to="/sign-up" aria-current={mode === 'register'}>Sign up</Link>
            <Link to="/sign-in" aria-current={mode === 'login'}>Sign in</Link>
          </div>
        )}

        <Logo />
        <h2 className="center">{title}</h2>
        <p className="muted center">{subtitle}</p>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <div className="ig"><Icon name="user" size={18} /><input name="name" required maxLength={50} autoComplete="name" placeholder="Full name" /></div>
          )}
          {mode !== 'reset' && (
            <div className="ig"><Icon name="mail" size={18} /><input name="email" type="email" required autoComplete="email" placeholder="Email address" /></div>
          )}
          {mode === 'login' && (
            <div className="ig"><Icon name="lock" size={18} /><input name="pw" type="password" required autoComplete="current-password" placeholder="Password" /></div>
          )}
          {mode === 'register' && (
            <div className="ig"><Icon name="lock" size={18} /><input name="pw" type="password" minLength={6} required autoComplete="new-password" placeholder="Password (min 6 characters)" /></div>
          )}
          {mode === 'reset' && (
            <>
              <div className="ig"><Icon name="lock" size={18} /><input name="pw" type="password" minLength={6} required autoComplete="new-password" placeholder="New password" /></div>
              <div className="ig"><Icon name="lock" size={18} /><input name="pw2" type="password" minLength={6} required autoComplete="new-password" placeholder="Confirm new password" /></div>
            </>
          )}
          {error && <p className="err" role="alert">{error}</p>}
          <button className="btn btn-block" disabled={busy}>{busy ? 'Please wait...' : button}</button>
        </form>

        {showTabs && (
          <>
            <p className="or">or</p>
            <button className="btn btn-ghost btn-block" disabled title="Google sign-in is not connected yet">
              Continue with Google (coming soon)
            </button>
          </>
        )}

        <p className="center links">
          {mode === 'login' && (<><Link to="/sign-up">Create an account</Link> · <Link to="/forgot-password">Forgot password?</Link></>)}
          {mode === 'register' && (<>Already have an account? <Link to="/sign-in">Sign in</Link></>)}
          {(mode === 'forgot' || mode === 'reset') && <Link to="/sign-in">Back to sign in</Link>}
        </p>
      </div>
    </div>
  );
}
