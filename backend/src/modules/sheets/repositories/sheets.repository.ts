import { NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { nowIso } from '../../../common/utils/date.util';
import { SheetName, SheetRow } from '../sheet.schema';
import { SheetsService } from '../sheets.service';

export abstract class SheetsRepository<T extends SheetRow> {
  protected abstract sheetName: SheetName;

  constructor(protected readonly sheetsService: SheetsService) {}

  async findAll(): Promise<T[]> {
    const rows = await this.sheetsService.findAll(this.sheetName);
    return rows.map((row) => row.data as T);
  }

  async findById(id: string): Promise<T | null> {
    const rows = await this.sheetsService.findAll(this.sheetName);
    return (rows.find((row) => row.data.id === id)?.data as T) || null;
  }

  async findStoredById(id: string) {
    const rows = await this.sheetsService.findAll(this.sheetName);
    return rows.find((row) => row.data.id === id) || null;
  }

  async create(payload: Partial<T>): Promise<T> {
    const now = nowIso();
    const record = { id: randomUUID(), created_at: now, updated_at: now, ...payload } as unknown as T;
    return this.sheetsService.append(this.sheetName, record) as Promise<T>;
  }

  async update(id: string, payload: Partial<T>): Promise<T> {
    const stored = await this.findStoredById(id);
    if (!stored) {
      throw new NotFoundException(`${this.sheetName} record not found`);
    }
    const updated = { ...stored.data, ...payload, updated_at: nowIso() } as unknown as T;
    return this.sheetsService.update(this.sheetName, stored.rowIndex, updated) as Promise<T>;
  }

  async delete(id: string): Promise<T> {
    const stored = await this.findStoredById(id);
    if (!stored) {
      throw new NotFoundException(`${this.sheetName} record not found`);
    }
    await this.sheetsService.deleteRow(this.sheetName, stored.rowIndex);
    return stored.data as T;
  }
}
