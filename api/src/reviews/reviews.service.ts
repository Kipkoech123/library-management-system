import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

// Only the reviewer's name is public, never their email or password.
const REVIEWER = { user: { select: { id: true, name: true } } } as const;

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async findForBook(bookId: number) {
    await this.ensureBook(bookId);
    const reviews = await this.prisma.review.findMany({
      where: { bookId },
      include: REVIEWER,
      orderBy: { createdAt: 'desc' },
    });
    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    return {
      average: reviews.length
        ? Math.round((total / reviews.length) * 10) / 10
        : null,
      count: reviews.length,
      reviews,
    };
  }

  // One review per person per book: sending again updates the old one.
  async save(userId: number, bookId: number, dto: CreateReviewDto) {
    await this.ensureBook(bookId);
    const data = { rating: dto.rating, comment: dto.comment?.trim() || null };
    return this.prisma.review.upsert({
      where: { bookId_userId: { bookId, userId } },
      create: { bookId, userId, ...data },
      update: data,
      include: REVIEWER,
    });
  }

  async remove(id: number, user: { userId: number; role: string }) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) {
      throw new NotFoundException(`Review ${id} not found`);
    }
    if (review.userId !== user.userId && user.role !== 'LIBRARIAN') {
      throw new ForbiddenException('You can only delete your own review');
    }
    await this.prisma.review.delete({ where: { id } });
    return { deleted: true };
  }

  private async ensureBook(id: number) {
    const book = await this.prisma.book.findUnique({ where: { id } });
    if (!book) {
      throw new NotFoundException(`Book with id ${id} not found`);
    }
  }
}
