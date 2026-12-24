# 🏦 YourBank — Modern Banking Web Application

A sleek, responsive, and modern fullstack banking platform. The frontend is built with **React**, **TypeScript**, **Tailwind CSS** and **Motion**, the backend with **Node.js**, **Express**, **Prisma** and **SQL**. Users can register, log in and manage their own accounts and money in a personal dashboard.

---

## Tech Stack

**Frontend**
- **Framework:** React 18+ (TypeScript)
- **Styling:** Tailwind CSS
- **Animations:** Motion (`motion/react`)
- **Routing:** React Router DOM
- **State management:** Zustand (with `persist` for the session)
- **Forms & validation:** React Hook Form + Zod
- **Build Tool:** Vite

**Backend**
- **Runtime & framework:** Node.js, Express, TypeScript
- **Database & ORM:** SQL (SQLite by default, PostgreSQL-ready) with Prisma
- **Auth:** JWT + bcrypt password hashing
- **Validation:** Zod

---

## Features

The application consists of **8 pages**:
1. **Home Page** — Welcome banners, bank overviews, and key advantages.
2. **About Page** — Information about the bank: mission, values, team, and company milestones.
3. **Security Page** — Overview of data protection and account safety: encryption, fraud prevention, and tips for keeping your money secure.
4. **Careers Page** — Job openings catalog with detailed descriptions and requirements.
5. **Login Page** — Secure user sign-in form with validation and loading states.
6. **Register Page** — User sign-up flow with responsive design and smooth transition animations.
7. **Profile (Dashboard)** — Personal area with total balance, all accounts, money operations and transaction history.
8. **Settings** — Profile photo, name, password change and profile deletion.

### Authentication

- **Login** and **Sign Up** forms with client-side validation (Zod), server error messages and loading states.
- Passwords are stored only as bcrypt hashes; sessions use JWT tokens (7 days).
- **Protected routes:** the dashboard and settings are available only to signed-in users.
- **Demo account:** one click on "Try demo account" opens a ready profile with sample accounts and transaction history. The demo data is reset on every demo login; password change and profile deletion are disabled for it.

### Banking dashboard

- **Multiple accounts:** open Checking or Savings accounts, close an account once its balance is zero.
- **Deposit and withdraw** money with an insufficient-funds check.
- **Transfers by IBAN** to any account in the system, or between your own accounts in one click.
- **Transaction history** with type, amount, note, date and balance after each operation.
- **Total balance** across all accounts and quick actions: copy IBAN, preset amounts.
- Operations run inside database transactions, so a transfer can never be applied halfway. Money is stored in cents to avoid floating-point errors.

### Settings

- Upload or remove an **avatar** (cropped and compressed in the browser before upload).
- Change **display name**.
- **Change password** (requires the current password).
- **Delete profile** (requires password, all funds must be withdrawn first).

### Additional Highlights

- **Fully Responsive:** Optimized UI for mobile phones, tablets, and desktop displays using Tailwind's fluid breakpoint system (`sm`, `md`, `lg`).
- **Smooth Animations:** Scroll-triggered fade-ins, stagger effects, and interactive hover feedback powered by `motion/react`.

---

<img width="1872" height="900" alt="backing-company png" src="https://github.com/user-attachments/assets/e941f6b2-dec6-48f1-8fad-4b4b260382cd" />

---

[![Live Demo](https://img.shields.io/badge/demo-online-brightgreen?style=for-the-badge&logo=netlify)](https://banking-company12.netlify.app/)

---

## Getting Started

### 1. Backend

```bash
cd server
npm install
cp .env.example .env      # then set JWT_SECRET
npx prisma db push        # creates the database
npm run dev               # http://localhost:4000
```

`server/.env`:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="a-long-random-string"
PORT=4000
CLIENT_ORIGIN="http://localhost:5173"
```

To use PostgreSQL, change `provider` to `"postgresql"` in `prisma/schema.prisma` and set `DATABASE_URL` to your connection string.

### 2. Frontend

```bash
npm install
npm run dev               # http://localhost:5173
```

Optional `.env` in the frontend root:

```env
VITE_API_URL=http://localhost:4000/api
```

Then open the app and press **Try demo account**, or register your own user.

---

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create a user (with a first account) |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/demo` | Sign in to the demo account |
| GET | `/api/auth/me` | Current user |
| GET / POST | `/api/accounts` | List / open accounts |
| DELETE | `/api/accounts/:id` | Close an account |
| GET | `/api/accounts/:id/transactions` | Transaction history |
| POST | `/api/accounts/:id/deposit` | Deposit |
| POST | `/api/accounts/:id/withdraw` | Withdraw |
| POST | `/api/accounts/transfer` | Transfer by IBAN |
| PATCH | `/api/profile` | Change name |
| PUT | `/api/profile/avatar` | Set or remove avatar |
| POST | `/api/profile/password` | Change password |
| DELETE | `/api/profile` | Delete profile |

All routes except `register`, `login` and `demo` require an `Authorization: Bearer <token>` header.

---

## Project Structure

```
├── src/                      # Frontend
│   ├── api/                  # fetch client
│   ├── store/                # Zustand stores (auth, bank)
│   ├── components/           # Auth, Profile, Navbar, animations...
│   └── pages/                # Home, About, Security, Careers, Login, Register, Profile, Settings
└── server/                   # Backend
    ├── prisma/schema.prisma  # User, Account, Transaction
    └── src/
        ├── routes/           # auth, accounts, profile
        ├── middleware/       # JWT auth, error handling
        └── lib/              # demo data, IBAN generator
```

---

> ⚠️ This is a learning/portfolio project, not a real bank. All money, accounts and IBANs are fictional.
