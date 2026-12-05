import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { jest } from '@jest/globals';
import { ReviewsService } from './reviews.service';

describe('ReviewsService', () => {
  const findBook = jest.fn<any>();
  const findMany = jest.fn<any>();
  const findReview = jest.fn<any>();
  const remove = jest.fn<any>();
  const service = new ReviewsService({
    book: { findUnique: findBook },
    review: { findMany, findUnique: findReview, delete: remove },
  } as any);

  beforeEach(() => {
    findBook.mockReset().mockResolvedValue({ id: 1 });
    findMany.mockReset();
    findReview.mockReset().mockResolvedValue({ id: 5, userId: 1 });
    remove.mockReset();
  });

  it('averages ratings to one decimal place', async () => {
    findMany.mockResolvedValue([{ rating: 5 }, { rating: 4 }, { rating: 4 }]);
    await expect(service.findForBook(1)).resolves.toMatchObject({
      average: 4.3,
      count: 3,
    });
  });

  it('has no average when there are no reviews', async () => {
    findMany.mockResolvedValue([]);
    await expect(service.findForBook(1)).resolves.toMatchObject({
      average: null,
    });
  });

  it('404s for a missing book', async () => {
    findBook.mockResolvedValue(null);
    await expect(service.findForBook(1)).rejects.toThrow(NotFoundException);
  });

  it("stops a patron deleting someone else's review", async () => {
    await expect(
      service.remove(5, { userId: 2, role: 'PATRON' }),
    ).rejects.toThrow(ForbiddenException);
    expect(remove).not.toHaveBeenCalled();
  });

  it('lets a librarian delete any review', async () => {
    await service.remove(5, { userId: 2, role: 'LIBRARIAN' });
    expect(remove).toHaveBeenCalled();
  });
});
