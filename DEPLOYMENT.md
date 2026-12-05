# Deployment

**Status: not deployed yet.** Update this file with what actually happens.

## Database
Use your hosted PostgreSQL database and copy its connection string.

## api/ (Render web service)
- Root directory: `api`
- Build command: `npm ci --include=dev && npx prisma generate && npm run build && npx prisma migrate deploy`
- Start command: `npm run start:prod`
- Environment variables: `NODE_VERSION=24`, `DATABASE_URL`, `JWT_SECRET` (long and random), `CORS_ORIGIN` (the frontend URL, no trailing slash)

Seed only once, from your computer, with `SEED_LIBRARIAN_PASSWORD` and `SEED_PATRON_PASSWORD` set in `api/.env`. Seeding deletes existing data.

## client/ (Vercel)
- Root directory: `client`
- Framework: Vite
- Environment variable: `VITE_API_URL` = the backend URL, no trailing slash
- `client/vercel.json` stops page refreshes from showing 404

## Issues resolved before deployment
- Anyone could register as a librarian. Registration now always creates a patron.
- Anyone could create, edit or delete genres. These now need a librarian login.
- Default starter tests failed because they did not supply dependencies. Replaced with real tests.
- CORS allowed every website. It can now be limited with `CORS_ORIGIN`.

If the database already has accounts created before this fix, check that only real librarians have the `LIBRARIAN` role.

## Issues found during deployment
_Add them here._
