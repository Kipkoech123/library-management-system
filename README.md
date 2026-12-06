# Library Management System

A web app where readers find books, request loans, review them and reserve study spaces, and librarians manage it all.

## SDG 4: Quality Education
Learning needs books and a quiet place to study. The app makes both easier to find and share fairly: a searchable catalog, tracked loans, and study space bookings that cannot double-book.

## Features
- Catalog with search and genre filter
- Register and log in (patron and librarian roles)
- Reading list and borrow requests
- "My requests" page with status, due date and fine
- Study space booking with conflict checks
- Librarian pages: books, borrow requests, space bookings
- Overdue fines (KES 10 per day)
- **Advanced feature:** book reviews and star ratings

## Tech Stack
NestJS (TypeScript), Prisma, PostgreSQL, React, Vite, Tailwind CSS, Jest

## Live URLs
- App: https://library-management-system-kappa-bice.vercel.app
- API: https://library-management-system-k6ec.onrender.com (try `/books`)

The API is on a free plan, so the first request after a quiet period can take about a minute.

## Setup
You need Node 24.9 or newer (the tests require it) and a PostgreSQL database.

```bash
# backend
cd api
npm install
cp .env.example .env      # then fill in your values
npx prisma generate
npx prisma migrate deploy
npx prisma db seed        # WARNING: deletes all data, then adds sample data
npm run start:dev

# frontend, in a second terminal
cd client
npm install
cp .env.example .env
npm run dev
```

## Tests
```bash
cd api
npm test           # unit tests
npm run test:e2e   # end-to-end tests (database is faked)
```

## Screenshots
### Catalog
![Catalog](docs/screenshots/catalog.png)

### Reviews and ratings
![Book reviews](docs/screenshots/reviews.png)

### Space booking
![Space booking](docs/screenshots/booking.png)

### Librarian page
![Librarian page](docs/screenshots/admin.png)

## Schema Decisions

**Why Book references Genre instead of embedding it**

Each Book stores a `genreId` that points to a row in the Genre table, instead of
copying the genre's details inside every book.

- **One source of truth:** If "Science Fiction" is renamed, I change one Genre row
  and all books reflect it. With embedding, I would have to edit every book.
- **No typos or duplicates:** Genre names live in one place, so I can't end up
  with "Sci-Fi", "SciFi" and "Science Fiction" as three separate genres.
- **Easy queries:** I can list all books in a genre, or count books per genre,
  with a simple relation query.
- **Data integrity:** PostgreSQL's foreign key stops me from creating a book with
  a genre that doesn't exist.

**Other decisions**
- `Role` is an enum (PATRON, LIBRARIAN) so a user can only ever have a valid role.
- `Review` links a User to a Book, with `@@unique([bookId, userId])` so one person
  can leave only one review per book.

**Prisma vs. a document database (what felt different)**
In a document database like MongoDB, I would naturally nest the genre inside each
book. In Prisma, I had to define the structure up front and connect tables with
relations, and the database enforces it. It felt stricter, but it caught mistakes early.