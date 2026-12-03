import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const due = new Date('2026-12-10T12:00:00Z');

  it('charges nothing for an on-time return', () => {
    expect(calculateFine(due, new Date('2026-12-09T12:00:00Z'), 10)).toBe(0);
    expect(calculateFine(due, due, 10)).toBe(0);
  });

  it('charges per day for a late return', () => {
    expect(calculateFine(due, new Date('2026-12-13T12:00:00Z'), 10)).toBe(30);
  });

  it('counts part of a day as a full day', () => {
    expect(calculateFine(due, new Date('2026-12-10T13:00:00Z'), 10)).toBe(10);
  });
});
