import { Injectable } from '@nestjs/common';
import { BooksService } from '../books/books.service';
import { MembersService } from '../members/members.service';

/** Kontrak data Peminjaman. returnDate bernilai null selama buku belum dikembalikan. */
export interface Loan {
  id: number;
  bookId: number;
  memberId: number;
  loanDate: string;
  returnDate: string | null;
}

/**
 * LoansService: business logic peminjaman.
 * Memakai BooksService dan MembersService lewat Dependency Injection.
 */
@Injectable()
export class LoansService {
  private loans: Loan[] = [];

  constructor(
    private readonly booksService: BooksService,
    private readonly membersService: MembersService,
  ) {}

  /** Mengambil semua peminjaman. */
  findAll(): Loan[] {
    return this.loans;
  }

  /** Membuat peminjaman. Urutan validasi: anggota ada, buku ada, stok > 0. */
  create(memberId: number, bookId: number): Loan {
    this.membersService.findOne(memberId); // 404 bila anggota tidak ada
    this.booksService.findOne(bookId); // 404 bila buku tidak ada
    this.booksService.decreaseStock(bookId); // 400 bila stok habis, lalu stok berkurang 1

    const loan: Loan = {
      id: this.loans.length + 1,
      bookId,
      memberId,
      loanDate: new Date().toISOString(),
      returnDate: null,
    };
    this.loans.push(loan);
    return loan;
  }
}