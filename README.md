# TaskNest

<p>
  <img src="https://skillicons.dev/icons?i=react,nextjs,ts,js,github,postgres,vscode,prisma" alt="Tech stack: React, Next.js, TypeScript, JavaScript, GitHub, PostgreSQL, VS Code, Prisma" />
</p>

A full-stack task manager where every user has a private task list, built with Next.js, TypeScript, Prisma and PostgreSQL.

I built TaskNest while learning full-stack development. It covers the parts most apps need: sign-up and login, protected APIs, user roles, a relational database and a simple frontend.

## Features

- **Sign up and log in** with email and password
- **Private tasks:** each user only sees, edits and deletes their own tasks
- **Create, view, edit, complete and delete** tasks
- **Filter** the dashboard by All, Pending or Completed
- **Two roles**
  - `MEMBER`: manages their own tasks
  - `ADMIN`: also sees the list of members and can remove one (their tasks are removed too)
- **Logout**, and automatic redirect to login when the session expires

## Technologies used

- **Next.js** (Pages Router): pages and API routes
- **React**: frontend components, state and forms
- **TypeScript**: types for the whole project
- **PostgreSQL**: database
- **Prisma**: ORM, schema and migrations
- **JSON Web Tokens (jsonwebtoken)**: login sessions
- **bcryptjs**: password hashing
- **HTTP-only cookies**: storing the login token safely
- **CSS Modules**: one small stylesheet per component

## How authentication works

1. On login, the server checks the password with bcrypt and creates a signed JWT.
2. The JWT is stored in an **HTTP-only cookie**, so page JavaScript can't read it.
3. The browser sends the cookie with every request.
4. Middleware (`withAuth`) verifies the token and loads the user from the database. If either fails, the API answers `401`.
5. `withAdmin` lets only ADMIN users through to the members API (`403` for everyone else).
6. For tasks, the API also checks that the task belongs to the logged-in user. Someone else's task returns `404`, so its existence isn't revealed.

Public sign-up always creates a `MEMBER`. The API never reads a role from the request.

## Getting started

### Requirements

- Node.js 20 or newer
- PostgreSQL running locally

### Setup

```bash
git clone https://github.com/<your-username>/tasknest.git
cd tasknest
npm install
```

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://postgres:<password>@localhost:5432/tasknest"
JWT_SECRET="<a long random string>"
```

Create the database tables and generate the Prisma client:

```bash
npx prisma migrate dev
npx prisma generate
```

Start the app:

```bash
npm run dev
```

Open http://localhost:3000, create an account from the sign-up page and log in.

### Making an admin

Every new account is a `MEMBER`. To try the admin features, open Prisma Studio, change one user's `role` to `ADMIN`, then log in again:

```bash
npx prisma studio
```

### Reset the database

```bash
npx prisma migrate reset   # deletes all data and recreates the tables
npx prisma generate
```

## API

| Method | Route | Who can use it | Description |
|---|---|---|---|
| `GET` | `/api/health` | anyone | Server health check |
| `POST` | `/api/auth/register` | anyone | Create an account (always MEMBER) |
| `POST` | `/api/auth/login` | anyone | Log in and receive the auth cookie |
| `POST` | `/api/auth/logout` | anyone | Clear the auth cookie |
| `GET` | `/api/auth/me` | logged in | Current user |
| `GET` | `/api/tasks` | logged in | List my tasks |
| `POST` | `/api/tasks` | logged in | Create a task |
| `GET` | `/api/tasks/:id` | owner | Get one task |
| `PUT` | `/api/tasks/:id` | owner | Replace title, description and status |
| `PATCH` | `/api/tasks/:id` | owner | Change the status |
| `DELETE` | `/api/tasks/:id` | owner | Delete a task |
| `GET` | `/api/members` | ADMIN | List members |
| `DELETE` | `/api/members/:id` | ADMIN | Remove a member and their tasks |

Errors always use the same shape:

```json
{ "error": "Task not found" }
```

## Project structure

```
tasknest/
├── components/        TaskList, StatusBadge
├── lib/               prisma, password, jwt, cookies, auth, validation, middleware, types
├── pages/
│   ├── api/
│   │   ├── auth/      register, login, logout, me
│   │   ├── tasks/     index, [id]
│   │   ├── members/   index, [id]
│   │   └── health.ts
│   ├── tasks/         new, [id]/index, [id]/edit
│   ├── index.tsx      home
│   ├── register.tsx
│   ├── login.tsx
│   ├── dashboard.tsx
│   └── members.tsx
├── prisma/            schema.prisma, migrations
└── styles/            globals.css and one CSS module per component
```

## What I learned

- Building REST APIs with Next.js API routes and consistent status codes
- Hashing passwords with bcrypt and why `===` can't compare hashes
- Signing and verifying JWTs, and storing them in HTTP-only cookies
- The difference between authentication (`401`) and authorization (`403`)
- Writing middleware as functions that wrap other functions
- Modelling a one-to-many relation (User → Tasks) with Prisma
- Managing form state, loading states and errors in React

## Possible improvements

- Due dates and search for tasks
- Email verification and password reset
- Limiting repeated login attempts
- Automated tests
