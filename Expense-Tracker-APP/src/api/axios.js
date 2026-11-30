// One shared connection to the backend.
// It adds the login token to every request, and sends the user to sign in when the session ends.

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// A wrong password also gives a 401, so these forms must not be treated as an expired session.
const AUTH_FORMS = ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password'];

api.interceptors.response.use(
  response => response,
  error => {
    const status = error.response && error.response.status;
    const url = (error.config && error.config.url) || '';
    if (status === 401 && !AUTH_FORMS.some(path => url.includes(path))) {
      localStorage.removeItem('token');
      window.location.assign('/sign-in');
    }
    return Promise.reject(error);
  }
);

// Downloads a file from the server (CSV or PDF export) with the login token attached.
export async function downloadFile(path, params, fallbackName) {
  try {
    const response = await api.get(path, { params, responseType: 'blob' });
    const header = response.headers['content-disposition'] || '';
    const match = header.match(/filename="?([^";]+)"?/);
    const link = document.createElement('a');
    const url = URL.createObjectURL(response.data);
    link.href = url;
    link.download = match ? match[1] : fallbackName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  } catch (error) {
    // For a download, the error body arrives as a Blob, so read the message out of it.
    if (error.response && error.response.data instanceof Blob) {
      try {
        error.response.data = JSON.parse(await error.response.data.text());
      } catch {
        /* keep the original error */
      }
    }
    throw error;
  }
}

export default api;
