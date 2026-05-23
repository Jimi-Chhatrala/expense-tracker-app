export const SHEET_SCHEMAS = {
  Users: ['id', 'name', 'email', 'password', 'created_at', 'updated_at'],
  Expenses: ['id', 'user_id', 'title', 'amount', 'category', 'payment_method', 'note', 'expense_date', 'created_at', 'updated_at', 'deleted_at'],
  Categories: ['id', 'user_id', 'name', 'color', 'created_at']
} as const;

export type SheetName = keyof typeof SHEET_SCHEMAS;
export type SheetRow = Record<string, string>;

export interface StoredRow<T> {
  rowIndex: number;
  data: T;
}
