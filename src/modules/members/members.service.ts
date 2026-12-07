import { Injectable, NotFoundException } from '@nestjs/common';

/** Jenis keanggotaan perpustakaan. */
export type MemberType = 'mahasiswa' | 'dosen' | 'umum';

/** Kontrak data Anggota. */
export interface Member {
  id: number;
  name: string;
  email: string;
  memberType: MemberType;
}

/**
 * MembersService: business logic data anggota (in-memory).
 * Di-export oleh MembersModule agar dapat dipakai LoansModule.
 */
@Injectable()
export class MembersService {
  private members: Member[] = [
    { id: 1, name: 'Dewi Anggraini', email: 'dewi@example.com', memberType: 'mahasiswa' },
    { id: 2, name: 'Eko Prasetyo', email: 'eko@example.com', memberType: 'dosen' },
  ];

  /** Mengambil semua anggota. */
  findAll(): Member[] {
    return this.members;
  }

  /** Mengambil satu anggota, melempar 404 bila tidak ada. */
  findOne(id: number): Member {
    const member = this.members.find((m) => m.id === id);
    if (!member) {
      throw new NotFoundException(`Anggota dengan id ${id} tidak ditemukan`);
    }
    return member;
  }

  /** Menambah anggota baru. */
  create(data: Omit<Member, 'id'>): Member {
    const newMember: Member = { id: this.members.length + 1, ...data };
    this.members.push(newMember);
    return newMember;
  }
}