import { Injectable } from '@nestjs/common';
import { SheetsRepository } from '../sheets/repositories/sheets.repository';
import { SheetsService } from '../sheets/sheets.service';
import { ExpenseEntity } from './expense.entity';

@Injectable()
export class ExpensesRepository extends SheetsRepository<ExpenseEntity> {
  protected sheetName = 'Expenses' as const;

  constructor(sheetsService: SheetsService) {
    super(sheetsService);
  }
}
