# Deployment

Deployed on 6 December 2026.

- App (Vercel): https://library-management-system-kappa-bice.vercel.app
- API (Render): https://library-management-system-k6ec.onrender.com
- Database: hosted PostgreSQL

## api/ (Render web service, free plan)
1. Connected the GitHub repository, branch `main`, root directory `api`.
2. Build command: `npm ci --include=dev && npx prisma generate && npm run build && npx prisma migrate deploy`
3. Start command: `npm run start:prod`
4. Environment variables: `NODE_VERSION`, `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`
5. Checked that `/books` returns the catalog.

## client/ (Vercel)
1. Imported the repository with root directory `client` and the Vite preset.
2. Set `VITE_API_URL` to the Render address.
3. `client/vercel.json` rewrites all paths so refreshing a page does not show 404.

## After deployment
- Changed the passwords of the two sample accounts, because the seed defaults are public.
- Confirmed that `librarian@library.com` is the only librarian account.
- Set `CORS_ORIGIN` to the Vercel address.
- Tested the live app.

## Issues and how they were resolved
| Issue | Resolution |
|---|---|
| Anyone could register as a librarian | Registration now always creates a patron |
| Anyone could change genres | Genre changes now need a librarian login |
| Starter tests failed | Replaced with unit and end-to-end tests |
| Sample passwords visible in the public repo | Changed on the live database |

## Known issue
The Render log shows errors from `ObserveModule`, an optional monitoring tool from the starter code that is not fully configured. The deploy succeeds and the app works.
