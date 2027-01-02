# CommercePulse

CommercePulse is a full-stack e-commerce analytics application built with React, Vite, Tailwind CSS, Node.js, Express and MySQL. It helps store owners import sales data, monitor performance and turn store activity into clear business insights.

## Features

- Store-aware dashboard with revenue, orders and product metrics
- Sales analytics, revenue trends and product/category performance
- Product and order management
- CSV and Excel import workflows with data validation
- Sales report export
- English and Arabic interface with RTL support
- Light and dark appearance modes
- Invitation-only authentication with JWT

## Repository structure

```text
CommercePulse/
├── .github/
│   └── workflows/             # Formatting workflow
├── backend/
│   └── src/
│       ├── config/            # MySQL connection
│       ├── controllers/       # API request handlers
│       ├── middleware/        # Authentication and error handling
│       ├── routes/            # API route definitions
│       ├── services/          # Authentication, analytics and import logic
│       ├── utils/              # Shared HTTP utilities
│       ├── app.js              # Express application setup
│       └── server.js           # API entry point
├── database/
│   ├── schema.sql             # Database schema
│   └── seed.js                # Demo data setup
├── docs/
│   ├── csv-format.md          # Supported import columns
│   ├── implementation-status.md
│   └── project-structure.md
├── frontend/
│   ├── public/
│   │   └── templates/         # Product and order Excel templates
│   └── src/
│       ├── components/        # Shared interface components
│       ├── context/           # Application state
│       ├── i18n/              # Internationalization setup
│       ├── layouts/           # Application layouts
│       ├── locales/           # English and Arabic translations
│       ├── pages/             # Dashboard, imports, login and data screens
│       ├── services/          # API client
│       ├── main.jsx           # Frontend entry point
│       └── styles.css         # Global styles
├── sample-data/               # Example sales import file
├── .gitignore
├── .prettierrc.json
├── package.json               # Root development scripts
└── README.md
```

## Requirements

- Node.js 20 or newer
- npm
- MySQL 8.0 or compatible

## Local setup

1. Install the project dependencies:

```bash
npm run install:all
```

2. Create the database by running `database/schema.sql` in MySQL Workbench or your preferred MySQL client.

3. Configure the backend environment by copying `backend/.env.example` to `backend/.env`. Add your database credentials and a strong, private JWT secret.

4. Configure the frontend environment by copying `frontend/.env.example` to `frontend/.env`.

5. Start the application:

```bash
npm run dev
```

Frontend: `http://localhost:5173`  
API: `http://localhost:5000/api`  
Health check: `http://localhost:5000/api/health`

## Environment variables

See [backend/.env.example](backend/.env.example) and [frontend/.env.example](frontend/.env.example) for the required configuration.

The backend uses MySQL connection settings and a private JWT secret. The frontend uses `VITE_API_URL` to connect to the API. Never commit real `.env` files or production secrets.

## Database and demo data

The schema in `database/schema.sql` is intended for a fresh database. To create or refresh the sample demo-store data, run:

```bash
npm run seed
```

The seed script refreshes the demo store with fictional products, customers and orders for exploring the dashboard and analytics. It does not reset other users' stores.

A public demo account is provided for evaluating the application:

- **Email:** `demo@commercepulse.dev`
- **Password:** `PulseDemo2026!`

Private guest-testing accounts are provisioned separately and are not published in this repository. Public self-registration is disabled; users who need a full account should contact the project owner.

Back up your database before running seed or database maintenance commands, especially if you have changed the demo data.

## Data imports

CommercePulse supports importing product and sales/order data from CSV and Excel files. Use the templates in `frontend/public/templates/` and refer to [docs/csv-format.md](docs/csv-format.md) for the supported sales-import columns. Example files are available in `sample-data/`.

## Security notes

- Passwords are stored as hashes and API access uses JWT authentication.
- Keep database credentials and JWT secrets private.
- Configure the production frontend origin and database connection before deployment.
- Use HTTPS for deployed environments.
- The sample data is fictional and intended for demonstration.

## Current status

CommercePulse is an actively developed portfolio project. The deployed application depends on a configured MySQL database and correctly set production environment variables. Validate authentication, imports, uploads and the main dashboard workflows in the deployed environment before sharing it as a live demo.
