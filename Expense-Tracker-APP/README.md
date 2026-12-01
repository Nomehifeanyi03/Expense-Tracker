# Expense Tracker - Web App

React + Vite frontend for the Expense Tracker API.

## Run it

1. Start the backend first (`npm run dev` in `Expense_Tracker_API`). It must show
   `Server is running on port 4000` and `MongoDB connected`.
2. In this folder:
   ```bash
   npm install
   npm run dev
   ```
3. Open http://localhost:5173

## Settings

- `.env` holds `VITE_API_URL=http://localhost:4000/api` (the backend address).
  After changing `.env`, stop and start `npm run dev` again.
- The app must run on port 5173, because the backend's `CLIENT_URL` allows only that address.
  The backend `.env` must have `CLIENT_URL=http://localhost:5173` (no slash at the end).

## Folders

- `src/api/axios.js` - the one connection to the backend (adds the login token, handles expired sessions)
- `src/context/AppContext.jsx` - signed-in user, month, bell count, messages and pop-up questions
- `src/pages/` - one file per screen
- `src/components/` - sidebar/header, rows, pie chart, pop-ups
- `src/lib.js` - lists of allowed values and formatting helpers
- `src/index.css` - global styles: colours (light and dark), reset, and the pieces many screens share
  (cards, grids, forms, buttons, tabs, alerts, list rows, progress bars)
- Each page and component has its own CSS file next to it, for example `pages/Dashboard.css`,
  `components/Layout.css`, `components/Modal.css`. It is plain CSS (no Tailwind).
