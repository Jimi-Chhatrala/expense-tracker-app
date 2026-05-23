import { SheetRow } from '../sheets/sheet.schema';

export interface CategoryEntity extends SheetRow {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
}
