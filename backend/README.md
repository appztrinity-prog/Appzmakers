# AppZ Makers — Backend API

Enterprise backend for the AppZ Makers IT Services Management System.

All commands below assume your current directory is `backend/`.

## Tech stack

- Node.js (ES Modules), Express.js
- MySQL + Sequelize ORM
- JWT auth, Express Validator, Multer, Sharp
- Helmet, Morgan, CORS, rate-limit, cookie-parser, Nodemailer

## Setup

```bash
cp .env.example .env
# Fill in DB credentials and secrets

npm install
npm run db:test
npm run db:migrate
npm run db:seed
npm run dev
```

Production start: `npm start`

## Health check

`GET /api/health`

## Main API paths

| Path | Module |
|------|--------|
| `/api/auth` | Authentication |
| `/api/admin/services`, `/api/services` | Services |
| `/api/admin/settings`, `/api/settings` | Website settings |
| `/api/upload` | File uploads |

See the repository root [README](../README.md) for monorepo workflow and team conventions.
