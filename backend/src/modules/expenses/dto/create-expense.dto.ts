import { IsDateString, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateExpenseDto {
  @IsString()
  title: string;

  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsString()
  category: string;

  @IsString()
  payment_method: string;

  @IsOptional()
  @IsString()
  note?: string;

  @IsDateString()
  expense_date: string;
}
