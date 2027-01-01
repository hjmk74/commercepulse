# Project structure

CommercePulse is kept as a small monorepo. The frontend, backend, and database scripts are separate so they can be developed and deployed independently.

## Top-level folders

- `frontend/`: React + Vite client application.
- `backend/`: Express API and server-side business logic.
- `database/`: MySQL schema and repeatable demo seed script.
- `docs/`: setup, import-format, deployment, and implementation notes.
- `sample-data/`: example files for testing supported imports.

## Frontend

- `src/components/`: reusable interface components.
- `src/context/`: shared application state and authentication context.
- `src/i18n/` and `src/locales/`: language setup and English/Arabic translations.
- `src/layouts/`: shared page layout.
- `src/pages/`: route-level screens.
- `src/services/`: API client and request configuration.
- `public/templates/`: downloadable import templates.

## Backend

- `src/config/`: database connection and configuration.
- `src/routes/`: API route registration.
- `src/controllers/`: HTTP handlers and request/response orchestration.
- `src/services/`: business logic, analytics, authentication, and imports.
- `src/middleware/`: authentication and centralized error handling.
- `src/utils/`: small shared helpers.

## Local configuration

1. Copy `backend/.env.example` to `backend/.env` and fill in local database and JWT values.
2. Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL`.
3. Never commit real `.env` files, database credentials, tokens, or private guest-account credentials.

## Safe maintenance

- Keep the current `frontend/` and `backend/` roots stable: Vercel projects may depend on these root directories.
- Keep SQL schema changes in `database/schema.sql` and document any required migration for existing databases.
- Put reusable business logic in backend services rather than adding more unrelated logic to controllers.
- Split large frontend screens and global styles incrementally, verifying the build and responsive UI after each change.
- Keep generated output, dependency folders, uploads, and local secrets out of Git.
- Before merging, run `npm run build` from the repository root and smoke-test login, dashboard, imports, products, and orders.
