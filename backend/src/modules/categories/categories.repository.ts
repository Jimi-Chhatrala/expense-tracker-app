import { Injectable } from '@nestjs/common';
import { SheetsRepository } from '../sheets/repositories/sheets.repository';
import { SheetsService } from '../sheets/sheets.service';
import { CategoryEntity } from './category.entity';

@Injectable()
export class CategoriesRepository extends SheetsRepository<CategoryEntity> {
  protected sheetName = 'Categories' as const;

  constructor(sheetsService: SheetsService) {
    super(sheetsService);
  }
}
