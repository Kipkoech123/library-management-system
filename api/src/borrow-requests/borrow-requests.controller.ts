import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import type { AuthedRequest } from '../auth/authed-request';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard) // every route here needs a login
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  @Post('borrow-requests')
  create(@Req() req: AuthedRequest, @Body() dto: CreateBorrowRequestDto) {
    // The user id comes from the token, so nobody can borrow as someone else.
    return this.service.create(req.user.userId, dto);
  }

  @Get('borrow-requests/mine')
  findMine(@Req() req: AuthedRequest) {
    return this.service.findMine(req.user.userId);
  }

  @Get('admin/borrow-requests')
  @Roles(Role.LIBRARIAN)
  findAll() {
    return this.service.findAll();
  }

  @Patch(['borrow-requests/:id', 'admin/borrow-requests/:id'])
  @Roles(Role.LIBRARIAN)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.service.updateStatus(id, dto);
  }
}
