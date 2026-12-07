import { Controller, Get, Post, Body } from '@nestjs/common';
import { LoansService } from './loans.service';
import type { Loan } from './loans.service';

/** Bentuk body request pembuatan peminjaman. */
interface CreateLoanDto {
  bookId: number;
  memberId: number;
}

/** LoansController: menangani request HTTP untuk resource /loans. */
@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Get()
  findAll(): Loan[] {
    return this.loansService.findAll();
  }

  @Post()
  create(@Body() dto: CreateLoanDto): Loan {
    return this.loansService.create(dto.memberId, dto.bookId);
  }
}