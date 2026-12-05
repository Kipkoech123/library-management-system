import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { jest } from '@jest/globals';
import { BookingsService } from './bookings.service';

describe('BookingsService', () => {
  const findSpace = jest.fn<any>();
  const findClash = jest.fn<any>();
  const create = jest.fn<any>();
  const tx = { booking: { findFirst: findClash, create } };
  const service = new BookingsService({
    space: { findUnique: findSpace },
    $transaction: (fn: any) => fn(tx),
  } as any);
  const dto = {
    spaceId: 'quiet-room',
    date: '2099-01-10',
    startTime: '09:00',
    endTime: '10:00',
  };

  beforeEach(() => {
    findSpace.mockReset().mockResolvedValue({ id: 'quiet-room' });
    findClash.mockReset().mockResolvedValue(null);
    create.mockReset().mockResolvedValue({ id: 1 });
  });

  it('books a free space using East Africa Time', async () => {
    await service.create(1, dto);
    const { data } = create.mock.calls[0][0] as any;
    expect(data.startTime.toISOString()).toBe('2099-01-10T06:00:00.000Z');
  });

  it('rejects an overlapping booking and saves nothing', async () => {
    findClash.mockResolvedValue({ id: 9 });
    await expect(service.create(1, dto)).rejects.toThrow(ConflictException);
    expect(create).not.toHaveBeenCalled();
  });

  it('rejects an end time before the start time', async () => {
    await expect(
      service.create(1, { ...dto, endTime: '08:00' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects a time in the past', async () => {
    await expect(
      service.create(1, { ...dto, date: '2000-01-10' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects an unknown space', async () => {
    findSpace.mockResolvedValue(null);
    await expect(service.create(1, dto)).rejects.toThrow(NotFoundException);
  });
});
