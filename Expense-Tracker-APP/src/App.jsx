// App.jsx
// Decides what to show:
//   not signed in -> the Welcome page and the sign-up / sign-in / forgot / reset screens
//   signed in     -> the tracker (sidebar, header and one page)

import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useApp } from './context/AppContext.jsx';
import { DialogHost, Toast } from './components/Modal.jsx';
import Layout from './components/Layout.jsx';
import Welcome from './pages/Welcome.jsx';
import AuthScreen from './pages/AuthScreen.jsx';
import Dashboard from './pages/Dashboard.jsx';
import EntryForm from './pages/EntryForm.jsx';
import Transactions from './pages/Transactions.jsx';
import Budgets from './pages/Budgets.jsx';
import Categories from './pages/Categories.jsx';
import Reports from './pages/Reports.jsx';
import Notifications from './pages/Notifications.jsx';
import Settings from './pages/Settings.jsx';

export default function App() {
  const { me, loading } = useApp();
  const navigate = useNavigate();

  let routes;
  if (loading) {
    // The server is still checking the saved token.
    routes = <p className="boot muted">Loading...</p>;
  } else if (!me) {
    routes = (
      <Routes>
        <Route path="/" element={<Welcome onStart={mode => navigate(mode === 'login' ? '/sign-in' : '/sign-up')} />} />
        <Route path="/sign-in" element={<AuthScreen mode="login" />} />
        <Route path="/sign-up" element={<AuthScreen mode="register" />} />
        <Route path="/forgot-password" element={<AuthScreen mode="forgot" />} />
        <Route path="/reset-password/:token" element={<AuthScreen mode="reset" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  } else {
    routes = (
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="add-expense" element={<EntryForm kind="expense" />} />
          <Route path="add-income" element={<EntryForm kind="income" />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="transactions/:id/edit" element={<EntryForm />} />
          <Route path="budgets" element={<Budgets />} />
          <Route path="categories" element={<Categories />} />
          <Route path="reports" element={<Reports />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    );
  }

  return (
    <>
      {routes}
      <DialogHost />
      <Toast />
    </>
  );
}
