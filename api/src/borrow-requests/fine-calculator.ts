const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Fine for a returned book. Any part of a late day counts as a full day.
 * Pure function: same inputs always give the same answer, no database.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  const lateMs = returnDate.getTime() - dueDate.getTime();
  if (lateMs <= 0) {
    return 0;
  }
  return Math.ceil(lateMs / MS_PER_DAY) * ratePerDay;
}
