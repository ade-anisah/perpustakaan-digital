import { Controller, Get, Post, Patch, Param, Body, ParseIntPipe } from '@nestjs/common';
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

  /** Peminjaman aktif milik satu anggota. */
  @Get('member/:memberId/active')
  findActiveByMember(@Param('memberId', ParseIntPipe) memberId: number): Loan[] {
    return this.loansService.findActiveByMember(memberId);
  }

  @Post()
  create(@Body() dto: CreateLoanDto): Loan {
    return this.loansService.create(dto.memberId, dto.bookId);
  }

  /** Mengembalikan buku untuk satu peminjaman. */
  @Patch(':id/return')
  returnLoan(@Param('id', ParseIntPipe) id: number): Loan {
    return this.loansService.returnLoan(id);
  }
}