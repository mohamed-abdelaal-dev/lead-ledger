# LeadLedger Suite

A full-stack lead management system built with Angular 21, NestJS, and SQLite.

## 🏗️ Architecture

```
leadledger-suite/
├── apps/
│   ├── web/          # Public lead form website (Angular 21)
│   ├── admin/        # Admin dashboard (Angular 21)
│   └── api/          # Backend API (NestJS + SQLite)
├── libs/
│   ├── contracts/    # Shared DTOs, interfaces, enums
│   ├── ui/           # Shared styles & components
│   └── utils/        # Common utilities
└── database/         # SQLite database file
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm 10+

### Installation

```bash
# Install root dependencies
npm install

# Install API dependencies
cd apps/api && npm install && cd ../..
```

### Seed the Database

```bash
npm run seed
```

This creates sample users and leads:

- **Admin:** admin@leadledger.com / admin123
- **Agent:** agent@leadledger.com / agent123
- **Viewer:** viewer@leadledger.com / viewer123

### Development

```bash
# Terminal 1: Start API (http://localhost:3000)
npm run dev:api

# Terminal 2: Start Public Website (http://localhost:4200)
npm run dev:web

# Terminal 3: Start Admin Dashboard (http://localhost:4300)
npm run dev:admin
```

Or run all together:

```bash
npm run dev
```

## 📋 Features

### Public Website

- Lead submission form with validation
- Honeypot spam protection
- Success/error pages
- Responsive design

### Admin Dashboard

- JWT authentication with refresh tokens
- Dashboard with lead statistics
- Leads table with search, filters, sorting, pagination
- Lead detail with status workflow (New → Contacted → Qualified/Disqualified)
- Tags and user assignment
- CSV export
- Audit log for all lead changes
- User management (Admin only)
- RBAC: Admin, Agent, Viewer roles

### API

- RESTful endpoints with validation
- SQLite database (easily swappable to PostgreSQL/MySQL)
- Repository pattern for data access
- Rate limiting on public endpoints
- JWT authentication with access + refresh tokens

## 🔧 Tech Stack

| Layer    | Technology                     |
| -------- | ------------------------------ |
| Frontend | Angular 21, Tailwind CSS, SCSS |
| Backend  | NestJS, TypeORM, SQLite        |
| Auth     | JWT (access + refresh tokens)  |
| State    | Angular Signals                |

## 📁 Key Files

### API

- `apps/api/src/entities/` - TypeORM entities
- `apps/api/src/modules/auth/` - JWT authentication
- `apps/api/src/modules/leads/` - Leads CRUD with repository pattern
- `apps/api/src/modules/audit/` - Change audit logging

### Frontend Apps

- `apps/web/src/app/pages/lead-form/` - Public lead submission
- `apps/admin/src/app/core/services/auth.service.ts` - Auth state with Signals
- `apps/admin/src/app/pages/leads/` - Leads management UI

### Shared

- `libs/contracts/src/` - Shared DTOs and enums
- `libs/ui/src/styles/` - Design tokens and components

## 🔒 RBAC Permissions

| Role   | Leads Read | Leads Write | Leads Delete | Export | Users | Audit |
| ------ | ---------- | ----------- | ------------ | ------ | ----- | ----- |
| Admin  | ✅         | ✅          | ✅           | ✅     | ✅    | ✅    |
| Agent  | ✅         | ✅          | ❌           | ✅     | ❌    | ✅    |
| Viewer | ✅         | ❌          | ❌           | ❌     | ❌    | ❌    |

## 🔄 Swapping Database

The repository pattern allows easy database migration:

1. Update `apps/api/src/app.module.ts` TypeORM config
2. No changes needed in controllers/services
3. Run TypeORM migrations

Example PostgreSQL config:

```typescript
TypeOrmModule.forRoot({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  database: 'leadledger',
  username: 'user',
  password: 'password',
  entities: [...],
  synchronize: false, // Use migrations in production
})
```

## 📜 Scripts

| Script              | Description                    |
| ------------------- | ------------------------------ |
| `npm run dev:web`   | Start website on :4200         |
| `npm run dev:admin` | Start dashboard on :4300       |
| `npm run dev:api`   | Start API on :3000             |
| `npm run dev`       | Start all apps                 |
| `npm run build`     | Build all apps                 |
| `npm run seed`      | Seed database with sample data |
