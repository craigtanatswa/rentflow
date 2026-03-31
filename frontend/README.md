# RentFlow Frontend

Next.js SaaS dashboard for the RentFlow property rental management system.

## Tech Stack

- **Next.js 14** (App Router)
- **React 18**
- **TypeScript**
- **Tailwind CSS**
- **Axios**
- **Lucide React** (icons)
- **React Hot Toast** (notifications)
- **date-fns** (date formatting)

## Prerequisites

- Node.js 18+
- npm or yarn
- RentFlow backend running on port 8080

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

### 3. Run development server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

## Pages

| Route | Description |
|-------|-------------|
| `/login` | Sign in page |
| `/register` | Create account page |
| `/dashboard` | Overview with key stats |
| `/properties` | Manage properties |
| `/units` | Manage property units |
| `/tenants` | Register and manage tenants |
| `/leases` | Create and manage lease agreements |
| `/payments` | Record and track rent payments |
| `/maintenance` | Submit and track maintenance requests |

## Project Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── properties/page.tsx
│   │   ├── units/page.tsx
│   │   ├── tenants/page.tsx
│   │   ├── leases/page.tsx
│   │   ├── payments/page.tsx
│   │   └── maintenance/page.tsx
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── layout/
│   │   ├── Header.tsx
│   │   └── Sidebar.tsx
│   └── ui/
│       ├── Badge.tsx
│       ├── Button.tsx
│       ├── Input.tsx
│       ├── Modal.tsx
│       ├── StatsCard.tsx
│       └── Table.tsx
├── context/
│   └── AuthContext.tsx
├── lib/
│   ├── api.ts
│   └── axios.ts
├── middleware.ts
└── types/
    └── index.ts
```

## Authentication

- JWT tokens are stored in `localStorage`
- A cookie is also set for middleware-based route protection
- Unauthenticated users are redirected to `/login`
- Authenticated users visiting `/login` or `/register` are redirected to `/dashboard`

## Build for Production

```bash
npm run build
npm start
```
