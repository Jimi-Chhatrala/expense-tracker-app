# Expense Tracker SaaS

A production-style full-stack expense tracker built with React, Vite, Tailwind CSS, NestJS, JWT authentication, and Google Sheets as the primary datastore.

## Apps

- `backend`: NestJS REST API with JWT auth, DTO validation, throttling, security middleware, global errors, standardized responses, and a cached Google Sheets repository layer.
- `frontend`: React + TypeScript + Vite UI with protected routes, Zustand auth persistence, React Hook Form + Zod forms, Axios API client, responsive dashboard, tables, modals, toasts, and dark mode.

## Quick Start

1. Install dependencies:

```bash
npm run install:all
```

2. Copy environment files:

```bash
copy backend\.env.example backend\.env
copy frontend\.env.example frontend\.env
```

3. Create a Google Cloud service account, enable Google Sheets API v4, share your spreadsheet with the service account email, and fill `backend/.env`.

4. Start both apps:

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`; backend runs on `http://localhost:3000/api`.

## Google Sheets Tables

The API automatically creates and syncs headers for these tabs:

- `Users`: `id | name | email | password | created_at | updated_at`
- `Expenses`: `id | user_id | title | amount | category | payment_method | note | expense_date | created_at | updated_at | deleted_at`
- `Categories`: `id | user_id | name | color | created_at`

## Documentation

- API docs: [docs/API.md](docs/API.md)
- Setup guide: [docs/SETUP.md](docs/SETUP.md)
- Postman collection: [postman/expense-tracker.postman_collection.json](postman/expense-tracker.postman_collection.json)
