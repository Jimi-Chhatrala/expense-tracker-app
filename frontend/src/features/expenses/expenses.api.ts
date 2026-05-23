import { api } from '../../lib/api';
import { ApiResponse, Expense, Pagination } from '../../types/api';

export interface ExpenseFilters {
  search?: string;
  category?: string;
  paymentMethod?: string;
  fromDate?: string;
  toDate?: string;
  minAmount?: string;
  maxAmount?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ExpenseInput {
  title: string;
  amount: number;
  category: string;
  payment_method: string;
  note?: string;
  expense_date: string;
}

export async function listExpenses(filters: ExpenseFilters) {
  const { data } = await api.get<ApiResponse<{ records: Expense[]; pagination: Pagination }>>('/expenses', { params: filters });
  return data.data;
}

export async function createExpense(payload: ExpenseInput) {
  const { data } = await api.post<ApiResponse<Expense>>('/expenses', payload);
  return data.data;
}

export async function updateExpense(id: string, payload: Partial<ExpenseInput>) {
  const { data } = await api.patch<ApiResponse<Expense>>(`/expenses/${id}`, payload);
  return data.data;
}

export async function deleteExpense(id: string) {
  const { data } = await api.delete<ApiResponse<Expense>>(`/expenses/${id}`);
  return data.data;
}
