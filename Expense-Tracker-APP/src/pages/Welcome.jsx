import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import './Auth.css';

const FEATURES = [
  ['💸', 'Track every expense and income'],
  ['🎯', 'Set monthly budgets and get alerts'],
  ['📊', 'See where your money goes'],
  ['🔁', 'Repeat bills automatically'],
];

export default function Welcome() {
  return (
    <div className="auth-wrap">
      <div className="card welcome">
        <Logo />
        <h2>Take control of your spending</h2>
        <p className="muted">Record expenses, set budgets and review your month in one clean dashboard.</p>
        <ul className="features">
          {FEATURES.map(([icon, text]) => (
            <li key={text}><span>{icon}</span>{text}</li>
          ))}
        </ul>
        <Link to="/sign-up" className="btn btn-block">Get started</Link>
        <p className="center">Already have an account? <Link to="/sign-in">Sign in</Link></p>
      </div>
    </div>
  );
}
