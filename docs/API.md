# API Documentation

Base URL: `http://localhost:3000/api`

All protected endpoints require:

```http
Authorization: Bearer <accessToken>
```

Responses use:

```json
{
  "success": true,
  "message": "Request successful",
  "data": {},
  "timestamp": "2026-05-17T00:00:00.000Z"
}
```

## Auth

### POST `/auth/signup`

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "password123"
}
```

### POST `/auth/login`

```json
{
  "email": "jane@example.com",
  "password": "password123"
}
```

## Expenses

### GET `/expenses`

Query parameters:

- `search`
- `category`
- `paymentMethod`
- `fromDate`
- `toDate`
- `minAmount`
- `maxAmount`
- `page`
- `limit`
- `sortBy`
- `sortOrder`

### POST `/expenses`

```json
{
  "title": "Coffee",
  "amount": 4.5,
  "category": "Food",
  "payment_method": "Card",
  "note": "Client meeting",
  "expense_date": "2026-05-17"
}
```

### GET `/expenses/:id`

Returns one expense.

### PATCH `/expenses/:id`

Accepts any expense fields from the create payload.

### DELETE `/expenses/:id`

Soft deletes by setting `deleted_at`.

## Categories

### GET `/categories`

Returns current user's categories.

### POST `/categories`

```json
{
  "name": "Food",
  "color": "#16a34a"
}
```

### PATCH `/categories/:id`

```json
{
  "name": "Groceries",
  "color": "#1777b8"
}
```

### DELETE `/categories/:id`

Archives a category by renaming it.

## Dashboard

### GET `/dashboard`

Returns totals, monthly spending, category totals, recent expenses, and monthly trends.
