import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

// The library is in Kenya, so form times are East Africa Time.
const LIBRARY_UTC_OFFSET = '+03:00';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    const { spaceId, date } = dto;
    const startTime = new Date(`${date}T${dto.startTime}:00${LIBRARY_UTC_OFFSET}`);
    const endTime = new Date(`${date}T${dto.endTime}:00${LIBRARY_UTC_OFFSET}`);

    if (endTime <= startTime) {
      throw new BadRequestException('End time must be after start time');
    }
    if (startTime < new Date()) {
      throw new BadRequestException('You cannot book a time in the past');
    }

    const space = await this.prisma.space.findUnique({
      where: { id: spaceId },
    });
    if (!space) {
      throw new NotFoundException(`Space "${spaceId}" not found`);
    }

    try {
      // Check and create in one transaction, so two people clicking at the
      // same moment cannot both get the room.
      return await this.prisma.$transaction(
        async (tx) => {
          // Overlap: an existing booking starts before we end
          // AND ends after we start. Back-to-back bookings are fine.
          const clash = await tx.booking.findFirst({
            where: {
              spaceId,
              status: 'CONFIRMED',
              startTime: { lt: endTime },
              endTime: { gt: startTime },
            },
          });
          if (clash) {
            throw new ConflictException('That space is already booked then');
          }
          return tx.booking.create({
            data: { userId, spaceId, startTime, endTime },
            include: { space: true },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2034'
      ) {
        throw new ConflictException('That space was just booked. Try again.');
      }
      throw error;
    }
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { startTime: 'asc' },
    });
  }
}
