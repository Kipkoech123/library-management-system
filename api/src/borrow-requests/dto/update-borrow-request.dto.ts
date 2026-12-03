import { BorrowStatus } from '@prisma/client';
import { IsEnum, IsISO8601, IsOptional } from 'class-validator';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status!: BorrowStatus;

  // Optional, used when approving. Default: 14 days from now.
  @IsOptional()
  @IsISO8601({ strict: true })
  dueDate?: string;

  // Optional, used when marking as returned. Default: now.
  @IsOptional()
  @IsISO8601({ strict: true })
  returnDate?: string;
}
