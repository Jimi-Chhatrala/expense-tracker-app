import { SheetRow } from '../sheets/sheet.schema';

export interface UserEntity extends SheetRow {
  id: string;
  name: string;
  email: string;
  password: string;
  created_at: string;
  updated_at: string;
}
