import { Injectable, OnModuleInit, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google, sheets_v4 } from 'googleapis';
import { SHEET_SCHEMAS, SheetName, SheetRow, StoredRow } from './sheet.schema';

interface CacheEntry {
  expiresAt: number;
  rows: StoredRow<SheetRow>[];
}

@Injectable()
export class SheetsService implements OnModuleInit {
  private sheets: sheets_v4.Sheets;
  private spreadsheetId: string;
  private cache = new Map<SheetName, CacheEntry>();
  private sheetIds = new Map<SheetName, number>();

  constructor(private readonly config: ConfigService) {
    const googleConfig = this.config.get('google') as { spreadsheetId: string; clientEmail: string; privateKey: string };
    this.spreadsheetId = googleConfig?.spreadsheetId;
    const auth = new google.auth.JWT({
      email: googleConfig?.clientEmail,
      key: googleConfig?.privateKey,
      scopes: ['https://www.googleapis.com/auth/spreadsheets']
    });
    this.sheets = google.sheets({ version: 'v4', auth });
  }

  async onModuleInit() {
    if (!this.spreadsheetId) {
      return;
    }
    await this.ensureWorkbook();
  }

  async ensureWorkbook() {
    this.assertConfigured();
    const meta = await this.sheets.spreadsheets.get({ spreadsheetId: this.spreadsheetId });
    const existing = new Set(meta.data.sheets?.map((sheet) => sheet.properties?.title).filter(Boolean));
    for (const sheet of meta.data.sheets || []) {
      const title = sheet.properties?.title as SheetName;
      const id = sheet.properties?.sheetId;
      if (title && id !== undefined && id !== null) {
        this.sheetIds.set(title, id);
      }
    }
    const requests: sheets_v4.Schema$Request[] = [];

    for (const sheetName of Object.keys(SHEET_SCHEMAS) as SheetName[]) {
      if (!existing.has(sheetName)) {
        requests.push({ addSheet: { properties: { title: sheetName } } });
      }
    }

    if (requests.length) {
      await this.sheets.spreadsheets.batchUpdate({ spreadsheetId: this.spreadsheetId, requestBody: { requests } });
      const refreshed = await this.sheets.spreadsheets.get({ spreadsheetId: this.spreadsheetId });
      for (const sheet of refreshed.data.sheets || []) {
        const title = sheet.properties?.title as SheetName;
        const id = sheet.properties?.sheetId;
        if (title && id !== undefined && id !== null) {
          this.sheetIds.set(title, id);
        }
      }
    }

    for (const sheetName of Object.keys(SHEET_SCHEMAS) as SheetName[]) {
      await this.syncHeaders(sheetName);
    }
  }

  async findAll(sheetName: SheetName, forceRefresh = false): Promise<StoredRow<SheetRow>[]> {
    this.assertConfigured();
    const cached = this.cache.get(sheetName);
    if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
      return cached.rows;
    }

    const headers = SHEET_SCHEMAS[sheetName];
    const response = await this.sheets.spreadsheets.values.get({
      spreadsheetId: this.spreadsheetId,
      range: `${sheetName}!A2:${this.columnLetter(headers.length)}`
    });
    const values = response.data.values || [];
    const rows = values.map((row, offset) => ({
      rowIndex: offset + 2,
      data: Object.fromEntries(headers.map((header, index) => [header, String(row[index] ?? '')]))
    }));
    this.cache.set(sheetName, { rows, expiresAt: Date.now() + this.config.get<number>('cacheTtlMs', 30000) });
    return rows;
  }

  async append(sheetName: SheetName, row: SheetRow): Promise<SheetRow> {
    const headers = SHEET_SCHEMAS[sheetName];
    await this.sheets.spreadsheets.values.append({
      spreadsheetId: this.spreadsheetId,
      range: `${sheetName}!A:${this.columnLetter(headers.length)}`,
      valueInputOption: 'USER_ENTERED',
      insertDataOption: 'INSERT_ROWS',
      requestBody: { values: [headers.map((header) => row[header] ?? '')] }
    });
    this.invalidate(sheetName);
    return row;
  }

  async update(sheetName: SheetName, rowIndex: number, row: SheetRow): Promise<SheetRow> {
    const headers = SHEET_SCHEMAS[sheetName];
    await this.sheets.spreadsheets.values.update({
      spreadsheetId: this.spreadsheetId,
      range: `${sheetName}!A${rowIndex}:${this.columnLetter(headers.length)}${rowIndex}`,
      valueInputOption: 'USER_ENTERED',
      requestBody: { values: [headers.map((header) => row[header] ?? '')] }
    });
    this.invalidate(sheetName);
    return row;
  }

  async deleteRow(sheetName: SheetName, rowIndex: number): Promise<void> {
    const sheetId = await this.getSheetId(sheetName);
    await this.sheets.spreadsheets.batchUpdate({
      spreadsheetId: this.spreadsheetId,
      requestBody: {
        requests: [{
          deleteDimension: {
            range: {
              sheetId,
              dimension: 'ROWS',
              startIndex: rowIndex - 1,
              endIndex: rowIndex
            }
          }
        }]
      }
    });
    this.invalidate(sheetName);
  }

  private async syncHeaders(sheetName: SheetName) {
    const headers = SHEET_SCHEMAS[sheetName];
    const response = await this.sheets.spreadsheets.values.get({
      spreadsheetId: this.spreadsheetId,
      range: `${sheetName}!A1:${this.columnLetter(headers.length)}1`
    });
    const current = response.data.values?.[0] || [];
    if (headers.some((header, index) => current[index] !== header)) {
      await this.sheets.spreadsheets.values.update({
        spreadsheetId: this.spreadsheetId,
        range: `${sheetName}!A1:${this.columnLetter(headers.length)}1`,
        valueInputOption: 'RAW',
        requestBody: { values: [[...headers]] }
      });
    }
  }

  private invalidate(sheetName: SheetName) {
    this.cache.delete(sheetName);
  }

  private assertConfigured() {
    if (!this.spreadsheetId) {
      throw new ServiceUnavailableException('Google Sheets is not configured. Set GOOGLE_SHEETS_SPREADSHEET_ID and service account credentials.');
    }
  }

  private async getSheetId(sheetName: SheetName) {
    const cached = this.sheetIds.get(sheetName);
    if (cached !== undefined) {
      return cached;
    }
    await this.ensureWorkbook();
    const sheetId = this.sheetIds.get(sheetName);
    if (sheetId === undefined) {
      throw new ServiceUnavailableException(`Sheet ${sheetName} is not available`);
    }
    return sheetId;
  }

  private columnLetter(columnNumber: number) {
    let letter = '';
    while (columnNumber > 0) {
      const modulo = (columnNumber - 1) % 26;
      letter = String.fromCharCode(65 + modulo) + letter;
      columnNumber = Math.floor((columnNumber - modulo) / 26);
    }
    return letter;
  }
}
