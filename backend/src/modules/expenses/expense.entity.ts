import { SheetRow } from '../sheets/sheet.schema';

export interface ExpenseEntity extends SheetRow {
  id: string;
  user_id: string;
  title: string;
  amount: string;
  category: string;
  payment_method: string;
  note: string;
  expense_date: string;
  created_at: string;
  updated_at: string;
  deleted_at: string;
}
