export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Expense {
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

export interface Category {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface Pagination {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

export interface DashboardAnalytics {
  totalExpenses: number;
  monthlyExpenses: number;
  categoryTotals: { category: string; total: number }[];
  recentExpenses: Expense[];
  trends: { month: string; total: number }[];
}
