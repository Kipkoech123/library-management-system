import { IsISO8601, IsNotEmpty, IsString, Matches } from 'class-validator';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

// Same shape the booking form in the client already sends.
export class CreateBookingDto {
  @IsString()
  @IsNotEmpty()
  spaceId!: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be YYYY-MM-DD' })
  @IsISO8601({ strict: true })
  date!: string;

  @Matches(TIME, { message: 'startTime must be HH:mm' })
  startTime!: string;

  @Matches(TIME, { message: 'endTime must be HH:mm' })
  endTime!: string;
}
