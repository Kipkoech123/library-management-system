import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const FINE_RATE_PER_DAY = 10; // KES
const LOAN_DAYS = 14;

// Which status changes make sense.
const ALLOWED_NEXT: Record<BorrowStatus, BorrowStatus[]> = {
  PENDING: ['APPROVED', 'REJECTED'],
  APPROVED: ['RETURNED'],
  REJECTED: [],
  RETURNED: [],
};

// Never send the user's password hash back.
const DETAILS = {
  book: { select: { id: true, title: true, author: true } },
  user: { select: { id: true, name: true, email: true } },
} satisfies Prisma.BorrowRequestInclude;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });
    if (!book) {
      throw new NotFoundException(`Book with id ${dto.bookId} not found`);
    }

    const open = await this.prisma.borrowRequest.findFirst({
      where: {
        userId,
        bookId: dto.bookId,
        status: { in: ['PENDING', 'APPROVED'] },
      },
    });
    if (open) {
      throw new ConflictException(
        'You already have an open request for this book',
      );
    }

    return this.prisma.borrowRequest.create({
      data: { userId, bookId: dto.bookId },
      include: DETAILS,
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: DETAILS,
      orderBy: { requestedAt: 'desc' },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: DETAILS,
      orderBy: { requestedAt: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    try {
      // A transaction: all the checks and the update succeed or fail together.
      return await this.prisma.$transaction(
        async (tx) => {
          const request = await tx.borrowRequest.findUnique({
            where: { id },
            include: { book: true },
          });
          if (!request) {
            throw new NotFoundException(`Borrow request ${id} not found`);
          }
          if (!ALLOWED_NEXT[request.status].includes(dto.status)) {
            throw new BadRequestException(
              `Cannot change status from ${request.status} to ${dto.status}`,
            );
          }

          const data: Prisma.BorrowRequestUpdateInput = { status: dto.status };

          if (dto.status === 'APPROVED') {
            const onLoan = await tx.borrowRequest.count({
              where: { bookId: request.bookId, status: 'APPROVED' },
            });
            if (onLoan >= request.book.totalCopies) {
              throw new ConflictException('No copies of this book are free');
            }
            const dueDate = dto.dueDate
              ? new Date(dto.dueDate)
              : new Date(Date.now() + LOAN_DAYS * 24 * 60 * 60 * 1000);
            data.dueDate = dueDate;
          }

          if (dto.status === 'RETURNED') {
            const returnDate = dto.returnDate
              ? new Date(dto.returnDate)
              : new Date();
            data.returnDate = returnDate;
            data.fineAmount = request.dueDate
              ? calculateFine(request.dueDate, returnDate, FINE_RATE_PER_DAY)
              : 0;
          }

          return tx.borrowRequest.update({
            where: { id },
            data,
            include: DETAILS,
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      // P2034: two librarians changed the same data at the same moment.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2034'
      ) {
        throw new ConflictException('Someone else made a change. Try again.');
      }
      throw error;
    }
  }
}
