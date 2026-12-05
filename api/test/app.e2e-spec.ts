import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { jest } from '@jest/globals';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';

// Real HTTP requests, guards and validation. Only the database is faked,
// so these tests never touch real data.
const bookings: any[] = [];
const users: any[] = [];
const booking = {
  findFirst: jest.fn(({ where }: any) =>
    Promise.resolve(
      bookings.find(
        (b) =>
          b.spaceId === where.spaceId &&
          b.startTime < where.startTime.lt &&
          b.endTime > where.endTime.gt,
      ) ?? null,
    ),
  ),
  create: jest.fn(({ data }: any) => {
    bookings.push(data);
    return Promise.resolve(data);
  }),
  findMany: jest.fn(() => Promise.resolve(bookings)),
};
const fakePrisma = {
  booking,
  space: { findUnique: () => Promise.resolve({ id: 'quiet-room' }) },
  user: {
    findUnique: ({ where }: any) =>
      Promise.resolve(users.find((u) => u.email === where.email) ?? null),
    create: ({ data }: any) => {
      const user = { id: users.length + 1, ...data };
      users.push(user);
      return Promise.resolve(user);
    },
  },
  $transaction: (fn: any) => fn({ booking }),
};

describe('Critical flows (e2e)', () => {
  let app: INestApplication;
  let patron: string;
  let librarian: string;

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret';
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(fakePrisma)
      .compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    const jwt = new JwtService({ secret: 'test-secret' });
    patron = jwt.sign({ sub: 1, role: 'PATRON' });
    librarian = jwt.sign({ sub: 2, role: 'LIBRARIAN' });
  });

  afterAll(async () => {
    await app.close();
  });

  const http = () => request(app.getHttpServer());
  const slot = (startTime: string, endTime: string) => ({
    spaceId: 'quiet-room',
    date: '2099-01-10',
    startTime,
    endTime,
  });
  const book = (body: object) =>
    http().post('/bookings').auth(patron, { type: 'bearer' }).send(body);

  it('registers and logs in, ignoring any requested role', async () => {
    const account = { email: 'new@test.com', password: 'Password123' };
    const res = await http()
      .post('/auth/register')
      .send({ ...account, name: 'New', role: 'LIBRARIAN' })
      .expect(201);
    expect(res.body.role).toBe('PATRON');
    const login = await http().post('/auth/login').send(account).expect(200);
    expect(login.body.access_token).toBeDefined();
  });

  it('needs a login to book', async () => {
    await http().post('/bookings').send(slot('09:00', '10:00')).expect(401);
  });

  it('accepts a booking, rejects an overlap, allows back-to-back', async () => {
    await book(slot('09:00', '10:00')).expect(201);
    await book(slot('09:30', '10:30')).expect(409);
    await book(slot('10:00', '11:00')).expect(201);
  });

  it('keeps patrons out of librarian routes', async () => {
    await http()
      .get('/admin/bookings')
      .auth(patron, { type: 'bearer' })
      .expect(403);
    await http()
      .get('/admin/bookings')
      .auth(librarian, { type: 'bearer' })
      .expect(200);
    await http()
      .post('/genres')
      .auth(patron, { type: 'bearer' })
      .send({ name: 'Poetry' })
      .expect(403);
    await http().delete('/genres/1').expect(401);
  });

  it('rejects a rating above 5', async () => {
    await http()
      .post('/books/1/reviews')
      .auth(patron, { type: 'bearer' })
      .send({ rating: 6 })
      .expect(400);
  });
});
