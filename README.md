# Sandip Portfolio

## Local development

1. Copy `.env.example` to `.env` and set `DATABASE_URL` and `SESSION_SECRET`.
   URL-encode reserved characters in the database password (for example, `@`
   becomes `%40`). Keep `.env` local; it is ignored by Git.
2. Install dependencies with `npm install`.
3. Apply the PostgreSQL migration and seed the original portfolio content:

   ```sh
   npm run db:migrate -- --name portfolio_admin
   npm run db:seed
   ```

4. Set `ADMIN_EMAIL` and a unique password with at least 14 characters in
   `.env`, then create or rotate the administrator account:

   ```sh
   npm run admin:create
   ```

5. Run `npm run dev`, then visit `/admin`.

For an already migrated database, use `npm run db:deploy` in deployment
instead of `db:migrate`. `npm run build` applies pending migrations before
building, so ensure `DATABASE_URL` points to the intended database and has
permission to apply schema changes. Seed and admin-account commands are
idempotent.

The admin edits the hero, profile image and description, all landing-page
section copy and controls, contact form labels/options, social profile links,
search/social metadata, skill categories and skills, and project case studies.
Text fields are grouped by page section and can be searched in the admin.
JPEG, PNG, and WebP uploads (up to 6 MB) are stored in PostgreSQL and served
through immutable media URLs. Public page styling and layout remain unchanged.
Contact form submissions are saved in PostgreSQL and can be reviewed in the
admin's **Submissions** menu. The form does not send email.
