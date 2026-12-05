import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { jest } from '@jest/globals';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const findUnique = jest.fn<any>();
  const create = jest.fn<any>();
  const signAsync = jest.fn<any>().mockResolvedValue('token');
  const service = new AuthService(
    { user: { findUnique, create } } as any,
    { signAsync } as any,
  );
  const dto = { email: 'a@b.com', name: 'Ann', password: 'Password123' };

  beforeEach(() => {
    findUnique.mockReset();
    create.mockReset();
  });

  it('always registers a PATRON, even if a role is sent', async () => {
    findUnique.mockResolvedValue(null);
    create.mockImplementation(({ data }: any) => Promise.resolve(data));

    const user = await service.register({ ...dto, role: 'LIBRARIAN' } as any);

    expect(user).toMatchObject({ role: 'PATRON' });
    expect(user).not.toHaveProperty('password');
  });

  it('rejects a duplicate email', async () => {
    findUnique.mockResolvedValue({ id: 1 });
    await expect(service.register(dto)).rejects.toThrow(ConflictException);
  });

  it('rejects a wrong password', async () => {
    findUnique.mockResolvedValue({ password: await bcrypt.hash('other', 4) });
    await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
  });
});
