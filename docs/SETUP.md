# Setup Guide

## Google Sheets

1. Create a Google Cloud project.
2. Enable Google Sheets API v4.
3. Create a service account and download its JSON key.
4. Create a spreadsheet and share it with the service account email as an editor.
5. Copy the spreadsheet ID from the URL.
6. Fill `backend/.env` from `backend/.env.example`.

The backend creates `Users`, `Expenses`, and `Categories` tabs if they are missing and rewrites header rows when schemas drift.

## Local Development

```bash
npm run install:all
copy backend\.env.example backend\.env
copy frontend\.env.example frontend\.env
npm run dev
```

## Environment Variables

Backend:

- `JWT_SECRET`: long random signing secret.
- `GOOGLE_SHEETS_SPREADSHEET_ID`: target spreadsheet ID.
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`: service account client email.
- `GOOGLE_PRIVATE_KEY`: private key with escaped `\n` newlines.
- `SHEETS_CACHE_TTL_MS`: read cache TTL to reduce Sheets API calls.

Frontend:

- `VITE_API_URL`: backend API base URL.
