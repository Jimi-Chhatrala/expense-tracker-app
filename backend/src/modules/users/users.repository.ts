import { Injectable } from '@nestjs/common';
import { SheetsRepository } from '../sheets/repositories/sheets.repository';
import { SheetsService } from '../sheets/sheets.service';
import { UserEntity } from './user.entity';

@Injectable()
export class UsersRepository extends SheetsRepository<UserEntity> {
  protected sheetName = 'Users' as const;

  constructor(sheetsService: SheetsService) {
    super(sheetsService);
  }

  async findByEmail(email: string) {
    const users = await this.findAll();
    return users.find((user) => user.email.toLowerCase() === email.toLowerCase()) || null;
  }
}
