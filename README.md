# CommercePulse

**Turn Data Into Decisions.** CommercePulse is a full-stack e-commerce analytics workspace for importing store sales, validating CSV data, and turning orders into useful business insights.

## Technology

- **Frontend:** React, Vite, JavaScript, Tailwind CSS, React Router, Recharts, Axios, Lucide React.
- **Backend:** Node.js, Express, JWT, bcrypt, Multer, Zod.
- **Database:** MySQL with `mysql2`, relational tables, indexes, and transactional imports.

## Project structure

```text
CommercePulse/
├── frontend/
│   ├── public/templates/      # Downloadable CSV/Excel import templates
│   └── src/
│       ├── components/        # Shared UI components
│       ├── context/           # App-wide state
│       ├── i18n/              # Translation setup
│       ├── layouts/           # Application layouts
│       ├── locales/           # English and Arabic translations
│       ├── pages/             # Route-level screens
│       ├── services/          # API client
│       └── styles.css         # Global and component styles
├── backend/
│   └── src/
│       ├── config/            # Database configuration
│       ├── controllers/       # HTTP request handlers
│       ├── middleware/        # Authentication and error handling
│       ├── routes/            # API route definitions
│       ├── services/          # Business logic and imports
│       └── utils/             # Shared backend utilities
├── database/                  # MySQL schema and demo seed script
├── docs/                      # Project and import documentation
├── sample-data/               # Example import files
├── .gitignore
├── package.json               # Root development scripts
└── README.md
```

The database folder is independent from the backend folder. The backend reads its configuration from `backend/.env`; the seed runner imports the backend's database connection configuration.

## 1. Prerequisites

- Node.js 20 or newer
- npm
- MySQL Server 8 or compatible
- MySQL Workbench (optional, for running SQL scripts visually)

## 2. Install dependencies

From the project root:

```bash
npm run install:all
```

## 3. Configure environment files

Copy `backend/.env.example` to `backend/.env` and set your local MySQL credentials and a private JWT secret.

Copy `frontend/.env.example` to `frontend/.env`.

Example backend configuration:

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=commercepulse
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
```

If your local MySQL root account has no password, keep `DB_PASSWORD` empty. Never commit `.env` files or share real secrets.

Frontend configuration:

```env
VITE_API_URL=http://localhost:5000/api
```

## 4. Create the database

### Fresh setup

Open `database/schema.sql` in MySQL Workbench and execute the complete script. It creates the `commercepulse` database and its tables if they do not already exist.

## 5. Add demo and private guest accounts

From the project root:

```bash
npm run seed
```

The seed command refreshes the dedicated demo store with a more realistic retail dataset: five categories, 20 products, 40 fictional customers, and 120 orders spread across the latest 90 days. Orders include multiple line items and a mix of completed, processing, shipped, cancelled, refunded, and returned statuses so the dashboard and analytics have more useful sample data.

To provision the one private guest-testing account, add `GUEST_NAME`, `GUEST_EMAIL`, and `GUEST_PASSWORD` to `backend/.env` before running the seed command. The guest receives a separate, initially empty store named `Your Store`. If that account already exists, the seed command preserves its password and all its store data; it will not reset guest data.

**Important:** running `npm run seed` replaces the existing demo store's categories, products, customers, orders, and import history. It does not delete or modify other users or their stores. Back up the database first if you have made changes to the demo store that you want to keep. Guest workspace data is preserved. The guest workspace is intentionally preserved by the seed script.

### Demo login

- **Email:** `demo@commercepulse.dev`
- **Password:** `PulseDemo2026!`

### Private guest testing account

The guest account is provisioned from private values in your local `backend/.env` and is not published in this repository. Share its credentials directly with invited testers only. Public self-registration is disabled; interested testers should contact the project owner. Do not commit `backend/.env` or publish guest credentials.

## 6. Run the application

Start both applications from the project root:

```bash
npm run dev
```

Or run them separately:

```bash
npm run dev:backend
npm run dev:frontend
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health endpoint: http://localhost:5000/api/health

## Main capabilities

- Invitation-only login with JWT authentication and hashed passwords.
- Store-aware dashboard with revenue, order, average order value, and product metrics.
- Sales analytics, category and product performance, and revenue trends.
- CSV upload preview, validation, duplicate handling, and import confirmation.
- Orders and product views.
- Sales report export.
- Light and dark appearance modes with a saved preference.

## CSV format

See [`docs/csv-format.md`](docs/csv-format.md) and the example file at [`sample-data/orders.csv`](sample-data/orders.csv) for the supported sales import columns.

## Notes

- Analytics are served by the backend and calculated from MySQL records; the sample data is explicitly for demonstration.
- Configure the local MySQL service before starting the API.
- The project archive does not include `node_modules`, local secrets, or a database dump.
- This rebuild removes the automated test directory and test scripts as requested. Validate the local installation and key workflows manually before deployment.


## Account profile

The authenticated application includes a dedicated `/profile` page for updating the account name and email address, changing the password, and viewing the active store/account details. It uses the existing `PUT /api/auth/profile`, `PUT /api/auth/password`, and `GET /api/auth/me` endpoints; no database schema change is required.

## Analytics date grouping

Daily sales trends select and group by the same `DATE(order_date)` expression. This avoids strict SQL grouping-mode incompatibilities in MySQL configurations that enforce `ONLY_FULL_GROUP_BY`. Analytics date ranges are validated as `YYYY-MM-DD` and reject reversed ranges before reaching SQL.


## Updating an existing database

After replacing the project files, install the new backend dependency for Excel workbook parsing:

```bash
npm install --prefix backend
```

The current `database/schema.sql` already includes product price and stock fields for fresh installations.

It adds `price` and `stock` columns to the existing `products` table without deleting existing records.
