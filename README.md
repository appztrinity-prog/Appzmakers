# AppZ Makers — team setup guide

Public website + admin CMS. Two apps in this repo:

| Folder | What it is | Default URL |
|--------|------------|-------------|
| `frontend/` | React (Vite) site and admin dashboard | http://localhost:5173 |
| `backend/` | Express + MySQL API | http://localhost:5000 |

Keep **both** running while you work. The frontend proxies `/api` and `/uploads` to the backend.

---

## What you need installed

- **Node.js 18+** (`node -v`)
- **npm** (`npm -v`)
- **MySQL 8** running locally (Workbench, XAMPP, or a service is fine)
- Git

Optional later: a Gmail App Password (newsletter / contact emails) and Google Calendar credentials (consultation sync). The site runs without those.

---

## 1. Clone and open the repo

```bash
git clone <repo-url>
cd AppZ
```

---

## 2. Create the database

In MySQL:

```sql
CREATE DATABASE `appz_makers` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Note the MySQL user and password (often `root` + your local password).

---

## 3. Backend

Open a terminal in `backend/`.

### Env file

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Edit `backend/.env` and set at least:

```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=appz_makers
DB_USER=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=change-this-to-a-long-random-string
FRONTEND_URL=http://localhost:5173
API_URL=http://localhost:5000
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
```

Leave SMTP / Google / WhatsApp blank until those features are needed. **Never commit `.env`.**

### Install, migrate, seed, start

```bash
npm install
npm run db:test
npm run db:migrate
npm run db:seed
npm run dev
```

You should see: `Server running in development mode on port 5000`  
Health check: http://localhost:5000/api/health

---

## 4. Frontend

Open a **second** terminal in `frontend/`.

```bash
cp .env.example .env
npm install
npm run dev
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Keep `VITE_API_URL=/api` and `VITE_USE_MOCK=false` so the site talks to the real backend.

Open http://localhost:5173

---

## 5. Admin login

1. Go to http://localhost:5173/admin/login
2. Default seeded account:

| Field | Value |
|-------|--------|
| Email | `admin@appzmakers.com` |
| Password | `Admin@12345` |

Change this password before any shared or production use.

---

## Daily workflow

1. Start MySQL.
2. Terminal 1: `cd backend` → `npm run dev`
3. Terminal 2: `cd frontend` → `npm run dev`
4. Use the site at `:5173` and admin at `:5173/admin/login`

After pulling new code, if someone added a migration:

```bash
cd backend
npm install
npm run db:migrate
```

Then in `frontend/`:

```bash
npm install
```

---

## Useful backend commands

| Command | Purpose |
|---------|---------|
| `npm run db:test` | Check MySQL connection |
| `npm run db:migrate` | Apply new tables / columns |
| `npm run db:migrate:status` | See which migrations ran |
| `npm run db:seed` | Seed default admin + settings |
| `npm run dev` | API with file watch |
| `npm start` | Production-style start (no watch) |

---

## What lives where (for content work)

Public pages are filled from admin. Common CMS screens:

- **Website Settings** — company info, banners
- **Services / Products / Case Studies / Teams**
- **Blogs / Events / Testimonials / FAQs**
- **Director / Awards / Partners** — About Us
- **Career / Jobs, Job Applications**
- **Enquiries, Quotations, Consultations, Newsletter**

Public About tabs: Overview, Corporate Info, Leadership Team, Director, Awards, Partners.

---

## Optional: email and calendar

**SMTP** (newsletter, contact, password reset): in `backend/.env` set `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`. For Gmail use an [App Password](https://support.google.com/accounts/answer/185833), not the account password.

**Google Calendar** (consultation bookings): fill `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, then from `backend/` run `npm run google:auth` and store the refresh token.

The rest of the app works without these.

---

## Common problems

| Problem | Fix |
|---------|-----|
| `ECONNREFUSED` in the Vite terminal | Backend is not running on port 5000 |
| Database does not exist | Create `appz_makers` (step 2) |
| Access denied for MySQL | Wrong `DB_USER` / `DB_PASSWORD` in `backend/.env` |
| Admin login fails | Run `npm run db:seed` in `backend/` |
| Empty Awards / Partners / Director | Run `npm run db:migrate` so later modules exist |
| Images 404 | Backend must be running; uploads go through the Vite `/uploads` proxy |
| PowerShell rejects `&&` | Run commands one at a time, or use `;` |

---

## Do not

- Commit `.env`, credentials, or `credentials.json`
- Point `VITE_USE_MOCK=true` unless you intentionally want fake data
- Run `db:drop` or `migrate:undo:all` on a shared database unless the team agrees
