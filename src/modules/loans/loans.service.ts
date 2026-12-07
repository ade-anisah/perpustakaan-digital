import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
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

/** Batas jumlah buku yang boleh dipinjam bersamaan oleh satu anggota. */
const MAX_ACTIVE_LOANS = 3;

/**
 * LoansService: business logic peminjaman.
 * Memakai BooksService dan MembersService lewat Dependency Injection.
 */
@Injectable()
export class LoansService {
  private readonly logger = new Logger(LoansService.name);
  private loans: Loan[] = [];

  constructor(
    private readonly booksService: BooksService,
    private readonly membersService: MembersService,
  ) {}

  /** Mengambil semua peminjaman. */
  findAll(): Loan[] {
    return this.loans;
  }

  /** Mengambil peminjaman aktif (belum dikembalikan) milik satu anggota. */
  findActiveByMember(memberId: number): Loan[] {
    this.membersService.findOne(memberId); // 404 bila anggota tidak ada
    return this.loans.filter(
      (l) => l.memberId === memberId && l.returnDate === null,
    );
  }

  /**
   * Membuat peminjaman. Urutan validasi: anggota ada, buku ada,
   * batas 3 buku aktif, stok > 0.
   */
  create(memberId: number, bookId: number): Loan {
    this.membersService.findOne(memberId);
    this.booksService.findOne(bookId);

    const activeCount = this.loans.filter(
      (l) => l.memberId === memberId && l.returnDate === null,
    ).length;
    if (activeCount >= MAX_ACTIVE_LOANS) {
      this.logger.warn(
        `Peminjaman ditolak: anggota ${memberId} masih meminjam ${activeCount} buku`,
      );
      throw new BadRequestException(
        `Anggota sudah meminjam ${MAX_ACTIVE_LOANS} buku, kembalikan dulu sebelum meminjam lagi`,
      );
    }

    this.booksService.decreaseStock(bookId);

    const loan: Loan = {
      id: this.loans.length + 1,
      bookId,
      memberId,
      loanDate: new Date().toISOString(),
      returnDate: null,
    };
    this.loans.push(loan);
    this.logger.log(`Peminjaman #${loan.id}: anggota ${memberId} meminjam buku ${bookId}`);
    return loan;
  }

  /** Mengembalikan buku: mengisi returnDate dan menambah stok kembali. */
  returnLoan(id: number): Loan {
    const loan = this.loans.find((l) => l.id === id);
    if (!loan) {
      throw new NotFoundException(`Peminjaman dengan id ${id} tidak ditemukan`);
    }
    if (loan.returnDate !== null) {
      throw new BadRequestException(`Peminjaman id ${id} sudah dikembalikan`);
    }
    loan.returnDate = new Date().toISOString();
    this.booksService.increaseStock(loan.bookId);
    this.logger.log(`Pengembalian #${loan.id}: buku ${loan.bookId} kembali`);
    return loan;
  }
}