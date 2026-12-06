# Store Rating

Users can sign up, rate stores from 1 to 5, and edit their ratings. Store owners can see their average rating and who rated their store. Administrators can add users and stores and view totals for users, stores, and ratings.

Built with React, Vite, Express, PostgreSQL, and Prisma.

## Run locally

Install Node.js 24 and PostgreSQL 15 or later. Create a PostgreSQL database named `store_rating`.

Create `Backend/.env` with the following values. Replace `your_password` with your local PostgreSQL password and choose your own JWT secret.

```dotenv
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/store_rating"
JWT_SECRET="replace_with_your_own_random_secret"
FRONTEND_URL="http://localhost:5173"
```

From the project root, set up the database and start the backend.

```sh
cd Backend
npm ci
npx prisma migrate deploy
npx prisma generate
node prisma/seed-demo.js
npm run dev
```

Open a second terminal in the project root and start the frontend.

```sh
cd Frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Demo accounts

Demo password for all three accounts: `StoreDemo!2026`

| Role | Email |
| --- | --- |
| Administrator | `admin@store-demo.test` |
| Normal user | `user01@store-demo.test` |
| Store owner | `owner01@store-demo.test` |
