import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  await prisma.booking.deleteMany();
  await prisma.borrowRequest.deleteMany();
  await prisma.space.deleteMany();
  await prisma.review.deleteMany();
  await prisma.book.deleteMany();
  await prisma.genre.deleteMany();
  await prisma.user.deleteMany();

  const fiction = await prisma.genre.create({ data: { name: 'Fiction' } });
  const scifi = await prisma.genre.create({ data: { name: 'Science Fiction' } });
  const history = await prisma.genre.create({ data: { name: 'History' } });
  const tech = await prisma.genre.create({ data: { name: 'Technology' } });

  await prisma.book.createMany({
    data: [
      { title: 'Things Fall Apart', author: 'Chinua Achebe', isbn: '9780000000001', publishedYear: 1958, totalCopies: 4, genreId: fiction.id },
      { title: 'Weep Not, Child', author: 'Ngugi wa Thiongo', isbn: '9780000000002', publishedYear: 1964, totalCopies: 3, genreId: fiction.id },
      { title: 'The Alchemist', author: 'Paulo Coelho', isbn: '9780000000003', publishedYear: 1988, totalCopies: 5, genreId: fiction.id },
      { title: 'Half of a Yellow Sun', author: 'Chimamanda Ngozi Adichie', isbn: '9780000000004', publishedYear: 2006, totalCopies: 2, genreId: fiction.id },

      { title: 'Dune', author: 'Frank Herbert', isbn: '9780000000005', publishedYear: 1965, totalCopies: 3, genreId: scifi.id },
      { title: 'Neuromancer', author: 'William Gibson', isbn: '9780000000006', publishedYear: 1984, totalCopies: 2, genreId: scifi.id },
      { title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin', isbn: '9780000000007', publishedYear: 1969, totalCopies: 2, genreId: scifi.id },
      { title: 'Foundation', author: 'Isaac Asimov', isbn: '9780000000008', publishedYear: 1951, totalCopies: 4, genreId: scifi.id },

      { title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '9780000000009', publishedYear: 2011, totalCopies: 5, genreId: history.id },
      { title: 'Guns, Germs, and Steel', author: 'Jared Diamond', isbn: '9780000000010', publishedYear: 1997, totalCopies: 3, genreId: history.id },
      { title: 'A Short History of Africa', author: 'Roland Oliver and J. D. Fage', isbn: '9780000000011', publishedYear: 1962, totalCopies: 2, genreId: history.id },
      { title: 'The Dawn of Everything', author: 'David Graeber and David Wengrow', isbn: '9780000000012', publishedYear: 2021, totalCopies: 2, genreId: history.id },

      { title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780000000013', publishedYear: 2008, totalCopies: 3, genreId: tech.id },
      { title: 'The Pragmatic Programmer', author: 'Andrew Hunt and David Thomas', isbn: '9780000000014', publishedYear: 1999, totalCopies: 3, genreId: tech.id },
      { title: 'Eloquent JavaScript', author: 'Marijn Haverbeke', isbn: '9780000000015', publishedYear: 2011, totalCopies: 4, genreId: tech.id },
      { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', isbn: '9780000000016', publishedYear: 2017, totalCopies: 2, genreId: tech.id },
    ],
  });

  // These ids must match the dropdown in client/src/pages/SpaceBookingPage.jsx
  await prisma.space.createMany({
    data: [
      { id: 'quiet-room', name: 'Quiet room' },
      { id: 'group-room', name: 'Group study room' },
      { id: 'computer-lab', name: 'Computer lab' },
    ],
  });

  // Test accounts (passwords are scrambled with bcrypt before saving)
  await prisma.user.create({
    data: {
      email: 'librarian@library.com',
      name: 'Test Librarian',
      password: await bcrypt.hash(process.env.SEED_LIBRARIAN_PASSWORD ?? 'Librarian123!', 10),
      role: Role.LIBRARIAN,
    },
  });
  await prisma.user.create({
    data: {
      email: 'patron@library.com',
      name: 'Test Patron',
      password: await bcrypt.hash(process.env.SEED_PATRON_PASSWORD ?? 'Patron123!', 10),
      role: Role.PATRON,
    },
  });

  console.log('Seeded 4 genres, 16 books, 3 spaces and 2 users');
}

main()
  .catch((e) => {
    console.error(e);
    throw e;
  })
  .finally(() => prisma.$disconnect());
