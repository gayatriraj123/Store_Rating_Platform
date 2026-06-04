# Store Rating Platform Backend

Express + MySQL backend for role-based store ratings.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create the database and tables:

```bash
mysql -u root -p < schema.sql
```

3. Update `.env` with your MySQL credentials and a strong `JWT_SECRET`.

4. Create the first admin directly in MySQL using a bcrypt hash. After that, admin users can create other admins through `POST /api/admin/users`.

5. Start the server:

```bash
npm run dev
```

Base URL:

```text
http://localhost:5000/api
```

Protected routes require:

```text
Authorization: Bearer <token>
Content-Type: application/json
```

## Postman Samples

### Auth

`POST /api/auth/register`

```json
{
  "name": "Regular User Account Name",
  "email": "user@example.com",
  "password": "Password@123",
  "role": "USER"
}
```

Allowed signup roles: `USER`, `STORE_OWNER`, or `ADMIN`.

`POST /api/auth/login`

```json
{
  "email": "user@example.com",
  "password": "Password@123"
}
```

`PUT /api/auth/change-password`

```json
{
  "oldPassword": "Password@123",
  "newPassword": "NewPass@123"
}
```

### Admin

`GET /api/admin/dashboard`

No body.

`POST /api/admin/users`

```json
{
  "name": "Store Owner Account Name",
  "email": "owner@example.com",
  "password": "OwnerPass@123",
  "address": "456 Market Road, Pune",
  "role": "STORE_OWNER"
}
```

`POST /api/admin/stores`

```json
{
  "name": "Fresh Basket Store",
  "email": "freshbasket@example.com",
  "address": "Shop 12, Market Road, Pune",
  "owner_id": 2
}
```

`GET /api/admin/users?name=Account&role=USER&sortBy=name&sortOrder=ASC&page=1&limit=10`

No body.

`GET /api/admin/users/2`

No body.

`GET /api/admin/stores?search=Fresh&sortBy=averageRating&sortOrder=DESC&page=1&limit=10`

No body.

### User

`GET /api/user/stores?name=Fresh&address=Pune&sortBy=name&sortOrder=ASC&page=1&limit=10`

No body.

`POST /api/user/ratings`

```json
{
  "storeId": 1,
  "rating": 5
}
```

`PUT /api/user/ratings/1`

```json
{
  "rating": 4
}
```

`GET /api/user/profile`

No body.

### Store Owner

`GET /api/owner/dashboard`

No body.

`GET /api/owner/ratings`

No body.

## Query Options

Pagination uses `page` and `limit`.

Admin users support `name`, `email`, `address`, `role`, `sortBy`, and `sortOrder`.

Admin stores support `search`, `sortBy`, and `sortOrder`.

User stores support `name`, `address`, `sortBy`, and `sortOrder`.

## Response Shape

Success:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": []
}
```
