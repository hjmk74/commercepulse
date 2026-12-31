# Implementation notes

- Product create, edit and delete flows are available. Products referenced by existing order items cannot be deleted; edit them instead.
- Product forms capture name, SKU, category, price and stock. Product image upload controls are intentionally not exposed in the add/edit forms.
- Data Imports has separate Products and Orders / Sales modes and accepts CSV and Excel workbooks.
- `database/schema.sql` includes the current product price and stock columns for fresh installations. Existing databases should be compared with this schema before applying manual migrations.
- Profile is view-only for account identity and combines workspace preferences (language and theme). Settings redirects to Profile.
- The Guest Store selector is removed from the sidebar because the guest workspace uses one store.
- Guest account identity is not editable in the UI. Backend profile/password endpoints remain in the API for future owner-managed workflows; they are not exposed by the guest UI.
- Local credentials belong in `backend/.env`, created from `backend/.env.example`; the real `.env` file is excluded from version control.
