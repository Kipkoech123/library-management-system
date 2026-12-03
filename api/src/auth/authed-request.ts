import { Request } from 'express';

// What a request looks like after JwtAuthGuard has checked the token.
export type AuthedRequest = Request & {
  user: { userId: number; email: string; role: string };
};
