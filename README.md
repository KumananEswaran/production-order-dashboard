# Production Order Dashboard

A dashboard where a manufacturing manager can view, create and update production orders, see which ones are most urgent, and ask AI what to work on next.

|                    |                                                     |
| ------------------ | --------------------------------------------------- |
| Live app           | https://production-order-dashboard-ashen.vercel.app |
| API docs (Swagger) | https://po-dashboard-api.onrender.com/api/docs/     |
| Demo login         | `demo@test.com` / `password`                        |

The API runs on Render's free tier, which sleeps when idle, so **the first request can take about a minute**.

## Overview

This dashboard saves a production manager time on daily tasks. It shows the most urgent orders first, marks the late ones and suggests what to work on next. To handle 80% of routine work automatically, orders would need to come in straight from the sales and factory systems, and the dashboard would plan the schedule and warn about delays. People would still approve the plan and deal with unusual cases. This first version does not do all of that yet.

## Contents

- [Features](#features)
- [Run it locally](#run-it-locally)
- [Architecture](#architecture)
- [API](#api)
- [Data, schema and seed](#data-schema-and-seed)
- [Technical choices](#technical-choices)
- [Testing](#testing)
- [Scalability](#scalability)
- [Assumptions](#assumptions)
- [AI Usage Log](#ai-usage-log)

## Features

- Order list with ID, product name, quantity, status and due date
- Create orders, and move them between Pending, In Progress and Completed, with Undo
- Search by product name or order ID, filter by status, and page through results
- Open orders sorted by due date, with overdue and due-soon warnings
- **AI priority score** from 0 to 100 on every open order
- **AI recommendation** of up to three orders to work on next
- **Login with JWT.** A 15-minute access token is held in memory, and a 30-day refresh token in an httpOnly cookie.
- Limits on failed logins and AI requests
- Interactive API documentation (Swagger)
- Responsive layout, usable with a keyboard

## Run it locally

**You need:** Node.js 22.18 or newer, a PostgreSQL database (I used [Neon](https://neon.tech)'s free tier), and optionally an OpenAI API key.

```bash
git clone https://github.com/KumananEswaran/production-order-dashboard.git
cd production-order-dashboard
```

**Backend** (http://localhost:8000):

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `backend/.env`:

| Variable                | Purpose                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| `DATABASE_URL`          | Connection string the app uses (pooled, on Neon)                                                             |
| `DATABASE_URL_UNPOOLED` | Direct connection string for migrations. Without a pooler, use the same value as above                       |
| `JWT_SECRET`            | Any long random string                                                                                       |
| `OPENAI_API_KEY`        | Optional. Without it, priority uses an estimate and the recommendation button reports that it is unavailable |
| `OPENAI_MODEL`          | Defaults to `gpt-4o-mini`                                                                                    |
| `PORT`, `CLIENT_URL`    | The example values work locally                                                                              |

Then create the tables, add the sample data and start:

```bash
npx prisma migrate deploy
npx prisma db seed
npm run db:score
npm run dev
```

`npm run db:score` asks OpenAI to score the seeded orders. Skip it if you have no key.

**Frontend** (http://localhost:5173), in a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Log in with `demo@test.com` / `password`.

## Architecture

```mermaid
flowchart LR
    B[Browser<br>Vue 3 + Pinia] -->|/api| V[Vercel<br>static app and proxy]
    V --> A[Express API<br>on Render]
    A -->|Prisma| D[(PostgreSQL<br>on Neon)]
    A -->|workload and recommendation| O[OpenAI]
```

Locally, the browser calls the API directly on port 8000.

```
backend/
  prisma/        schema, migrations, seed and scoring script
  src/
    auth/        login, tokens and route guard
    orders/      routes, validation, service, priority and AI features
    ai/          OpenAI client
    middleware/  error handling and rate limits
    docs/        OpenAPI description and Swagger UI
  tests/
frontend/
  src/
    views/       login and dashboard
    components/  form, table, filters, search, pagination, AI panel
    stores/      Pinia stores for auth and orders
    api.ts       axios client with automatic token refresh
```

The backend is grouped by feature. A request passes through the router, which validates input with small parsing functions, then the service, which talks to the database. Every error returns JSON in the shape `{ "error": "message" }`.

**Priority score.** A score from 0 to 100, made by adding two parts:

| Part     | Points  | How it is worked out                                                       |
| -------- | ------- | -------------------------------------------------------------------------- |
| Urgency  | 0 to 60 | A rule based on days until the due date, recalculated on every request     |
| Workload | 0 to 40 | AI judges the effort from product name and quantity, once, and it is saved |

**AI recommendation.** The 20 open orders due soonest are sent to OpenAI (product name, quantity, status, due date and score). Order IDs that were not in the list are discarded.

## API

Full, interactive documentation is at `/api/docs/`.

| Method and path                               | Purpose                                                                           |
| --------------------------------------------- | --------------------------------------------------------------------------------- |
| `GET /api/orders`                             | List orders. Query: `page`, `limit` (default 20, maximum 100), `status`, `search` |
| `POST /api/orders`                            | Create an order. New orders are Pending                                           |
| `PATCH /api/orders/:id`                       | Change an order's status                                                          |
| `POST /api/orders/recommendation`             | Ask AI what to work on next                                                       |
| `POST /api/auth/login`, `/refresh`, `/logout` | Sign in, renew and sign out                                                       |
| `GET /api/health`                             | Health check                                                                      |

The order routes need an `Authorization: Bearer <token>` header. To try them in Swagger, call login, copy the `accessToken` and paste it into **Authorize**.

```json
{ "productName": "Hydraulic Pump", "quantity": 40, "dueDate": "2027-01-15" }
```

## Data, schema and seed

- Schema: [backend/prisma/schema.prisma](backend/prisma/schema.prisma)
- Migrations: [backend/prisma/migrations](backend/prisma/migrations)
- Seed: [backend/prisma/seed.ts](backend/prisma/seed.ts) adds the demo user and 30 orders, with due dates relative to the day you run it. It adds orders only when there are none.

| Field         | Rules                                                           |
| ------------- | --------------------------------------------------------------- |
| `id`          | Whole number, assigned by the database                          |
| `productName` | Required, 1 to 200 characters                                   |
| `quantity`    | Whole number above zero, also enforced by a database constraint |
| `status`      | `Pending`, `In Progress` or `Completed`                         |
| `dueDate`     | `YYYY-MM-DD`, not in the past when the order is created         |

## Technical choices

| Choice                                   | Why                                                                                                                       |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Vue 3 and Vite                           | Vue is required by the brief; Vite is its standard build tool                                                             |
| Pinia                                    | The official Vue state library, with less boilerplate than Vuex                                                           |
| Tailwind CSS                             | Mobile-first responsive styling without a separate component library                                                      |
| axios                                    | One configured client, and interceptors to refresh expired tokens                                                         |
| vue-sonner                               | Accessible toast messages with an Undo action                                                                             |
| Express 5 and TypeScript                 | Simple and widely used, with type checking. Express 5 passes errors from async routes to one handler                      |
| PostgreSQL over SQLite                   | Neon hosts it for free and keeps the data when the API is redeployed, which a SQLite file on Render's free tier would not |
| Prisma 7 (`@prisma/adapter-pg`, `pg`)    | ORM with typed, parameterised queries, which protects against SQL injection                                               |
| jose, bcryptjs, cookie-parser            | JWT signing, password hashing and reading the refresh cookie                                                              |
| cors, dotenv                             | Allow the local frontend to call the API, and load `.env`                                                                 |
| openai                                   | The official client, enough for two simple calls                                                                          |
| express-rate-limit                       | Limits password guessing and AI cost                                                                                      |
| swagger-ui-express                       | Lets the API be tried in a browser                                                                                        |
| Vitest, Supertest, Vue Test Utils, jsdom | Vitest runs TypeScript and ESM with little setup, and is used for both the backend and the frontend                       |

## Testing

```bash
cd backend
npm test
```

```bash
cd frontend
npm run test:unit -- --run
```

**53 backend tests** (Vitest and Supertest) and **15 frontend tests** (Vue Test Utils). The database and OpenAI are mocked, so no connection or key is needed. They cover validation, login, rate limits, sorting, search, priority scoring and the main screen actions.

## Scalability

**In place now**

- The list is paginated, so a response never exceeds 100 orders.
- Indexes on `(status, dueDate)` and `dueDate` support filtering and sorting.
- The AI recommendation reads at most 20 orders, so its cost does not grow with the table.
- Login uses JWTs, so any API server can verify a user without a shared session store.

**Next, as orders reach the thousands and beyond**

| Problem                                                                         | Fix                                                                              |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Later pages load slower, because the database still reads all the rows it skips | Continue from the last order shown instead of counting pages (keyset pagination) |
| Search checks every order one by one                                            | Add a search index for partial text (`pg_trgm`)                                  |
| Orders are counted by status every time the list loads                          | Cache the counts and clear the cache when an order changes                       |
| With several API servers, each one counts rate limits on its own                | Keep the counts in one shared place, such as Redis                               |
| AI scoring runs inside the API, so a restart can lose it                        | Put scoring jobs in a queue that retries them                                    |

**Splitting into microservices.** One service is enough for now. If the system or the team grows, I would split it into:

- an **orders service** that stores and updates orders
- a **scoring service** that picks up new orders from a queue and asks AI to score them, so a slow AI never delays the orders
- a **login service** that signs users in
- an **API gateway**, a single entry point that sends each request to the right service

Each part could then be updated and scaled on its own, but there would be more to run and monitor.

## Assumptions

- There is one user role. Anyone signed in can view, create and update orders.
- Accounts are created by seeding. There is no public sign-up.
- Due dates are calendar dates without a time, and "today" is judged in UTC.
- Any status can change to any other, so mistakes can be corrected.
- Orders are not deleted, to keep a production record. A "Cancelled" status would be the next step.

## AI Usage Log

I used **Claude Code** as a coding assistant, and it wrote most of the code under my direction. I scaffolded the backend and the Vue app, and set the conventions and folder structure to follow.

The main prompts are below with the responses summarised.

### 1. Planning

> I am building a production order dashboard for a manufacturing manager to view, create and update orders. Each order has an ID, product name, quantity, status (Pending, In Progress or Completed) and due date.
>
> It needs a Vue 3 single-page frontend with Pinia, and a Node.js and Express REST API with validation, error handling, a lightweight database and unit tests. It should be designed to handle thousands of orders.
>
> I have scaffolded the project. Let's build the basic backend features first and the bonus features later, using Prisma for the database. Let's start planning.

**Response:** the three endpoints with validation rules, an order of work, Vitest for testing, and a choice between PostgreSQL and SQLite.

### 2. Frontend rules

I took these Vue best-practice rules from grok-build.directory and pasted them with the prompt below.

> Here are some Vue best-practice rules. Adjust them to the needs of this project and follow them for the frontend.

**Response:** a list of rules to keep (TypeScript, `<script setup>`, Pinia, mobile-first) and to drop (Vue Router, Element Plus, VueUse, lazy loading), with a reason for each.

**How I used it:** adopted the adjusted rules.

### 3. Using OpenAI

> I want to use OpenAI for a AI feature. How should we fit it into the dashboard so that it helps the production manager?

**Response:** two ideas: a button that recommends what to work on next, and a priority score where AI judges how heavy each order is, while a simple rule handles the due date.

**How I used it:** built both, with a fallback if OpenAI fails.

### 4. Authentication

> Add JWT authentication with an access token and a refresh token, and store the refresh token in an httpOnly cookie.

**Response:** built that pattern with separate access and refresh token types and a 15-minute access token. It also asked whether to allow registration.

**How I used it:** adopted it with a seeded demo account and no registration.

### 5. Protecting the login

> Use rate limiting to protect the login.

**Response:** limited failed logins per email and IP address, and also limited AI recommendation requests.

**How I used it:** adopted both limits.

### 6. Finding orders

> Add a search bar so a manager can find an order quickly.

**Response:** search by product name or order ID, running shortly after the user stops typing, alongside the status filter.

**How I used it:** adopted it.

### 7. Toast confirmations

> Add toast notifications using vue-sonner.

**Response:** toasts for created and updated orders, with an Undo option after a status change.

**How I used it:** adopted it.

### 8. API documentation

> Add Swagger documentation so the API can be tried in the browser.

**Response:** an OpenAPI description of every route, served at `/api/docs`, with a test that checks the routes are listed.

**How I used it:** adopted it and checked the endpoints in Swagger.
