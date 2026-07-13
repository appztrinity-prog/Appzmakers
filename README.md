# AppZ Website

Full-stack repository for the **AppZ Makers** IT Services Management System — company website, public APIs, and admin CMS.

This monorepo keeps backend and frontend in one place so the team can share conventions, docs, and (later) CI/CD and deployment pipelines.

---

## Team structure

| Role | Responsibility | Working directory |
|------|----------------|-------------------|
| Backend engineer | API, database, auth, uploads, CMS APIs | `backend/` |
| Frontend engineer | UI, routing, client state, public site | `frontend/` |

Work on `main` by default. Use feature branches when a change is large, risky, or needs review.

---

## Repository structure

```text
project-root/
├── backend/          # Node.js + Express API
├── frontend/         # React/Vite app (teammate owns this)
├── docs/             # Shared project documentation
├── .editorconfig
├── .gitignore
├── LICENSE
└── README.md
```

---

## Technologies

### Backend (`backend/`)

- Node.js (ES Modules)
- Express.js
- MySQL 8 + Sequelize ORM
- JWT authentication & role-based access
- Express Validator, Multer, Sharp
- Helmet, Morgan, CORS, rate limiting

### Frontend (`frontend/`)

- Planned: React + Vite (or team-agreed stack)
- Consumes the backend REST API

---

## Local development

### Prerequisites

- Node.js **≥ 18**
- MySQL **8**
- Git

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your DB credentials, JWT secret, and SMTP settings

npm install
npm run db:test
npm run db:migrate
npm run db:seed
npm run dev
```

API defaults to `http://localhost:5000`. Health check: `GET /api/health`.

Default seeded admin (change after first login in production):

- Email: `admin@appzmakers.com`
- Password: `Admin@12345`

### Frontend

```bash
cd frontend
# After the frontend app is scaffolded:
npm install
npm run dev
```

Point the frontend API base URL at the backend (e.g. `http://localhost:5000`).

---

## Environment setup

| File | Purpose | Committed? |
|------|---------|------------|
| `backend/.env.example` | Template of required variables | Yes |
| `backend/.env` | Local secrets (DB, JWT, SMTP, etc.) | **Never** |
| `frontend/.env` / `.env.local` | Client env (API URL, public keys) | **Never** |

Copy examples, never commit real secrets. Rotate any credential that was ever pushed by mistake.

---

## Git workflow

1. Pull latest `main` before starting work: `git pull origin main`
2. Make changes only in your owned folder (`backend/` or `frontend/`)
3. Stage and commit with [Conventional Commits](https://www.conventionalcommits.org/):

   ```text
   feat: add services list endpoint
   fix: correct slug uniqueness check
   docs: update API setup steps
   chore: bump dependencies
   ```

4. Push: `git push origin main` (or open a PR from a feature branch when the team requires it)
5. If Git reports conflicts, resolve them carefully — prefer not overwriting the other person's folder unless intentional

### Conventional Commits (quick reference)

| Prefix | Use for |
|--------|---------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `chore` | Tooling, deps, repo maintenance |
| `test` | Adding or updating tests |

---

## How the frontend engineer should contribute

1. Clone the repository:

   ```bash
   git clone https://github.com/T-Kanistan/AppZ-website.git
   cd AppZ-website
   ```

2. Always start from an up-to-date `main`:

   ```bash
   git pull origin main
   ```

3. Work **only** inside `frontend/` (scaffold Vite/React there, commit the app files).
4. Commit with Conventional Commits, for example:

   ```bash
   git add frontend/
   git commit -m "feat: scaffold React Vite frontend"
   git push origin main
   ```

5. Before every push, pull again to reduce conflict risk.
6. If conflicts appear, resolve them in the conflicted files, then commit the resolution. Avoid deleting or rewriting `backend/` unless coordinating with the backend owner.

---

## License

See [LICENSE](./LICENSE).
