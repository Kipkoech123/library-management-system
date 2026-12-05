import { jest } from '@jest/globals';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  const run = (required: string[] | undefined, role: string) => {
    const reflector = { getAllAndOverride: jest.fn(() => required) };
    const context: any = {
      getHandler: () => null,
      getClass: () => null,
      switchToHttp: () => ({ getRequest: () => ({ user: { role } }) }),
    };
    return new RolesGuard(reflector as any).canActivate(context);
  };

  it('allows anyone when no role is required', () => {
    expect(run(undefined, 'PATRON')).toBe(true);
  });

  it('blocks a patron from a librarian route', () => {
    expect(run(['LIBRARIAN'], 'PATRON')).toBe(false);
  });

  it('allows a librarian', () => {
    expect(run(['LIBRARIAN'], 'LIBRARIAN')).toBe(true);
  });
});
