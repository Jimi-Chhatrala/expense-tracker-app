import { Injectable } from '@nestjs/common';
import { CurrentUser } from '../../common/interfaces/current-user.interface';
import { ExpensesRepository } from '../expenses/expenses.repository';

@Injectable()
export class DashboardService {
  constructor(private readonly expensesRepository: ExpensesRepository) {}

  async getAnalytics(user: CurrentUser) {
    const expenses = (await this.expensesRepository.findAll()).filter((expense) => expense.user_id === user.id && !expense.deleted_at);
    const now = new Date();
    const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const totalExpenses = expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
    const monthlyExpenses = expenses
      .filter((expense) => expense.expense_date.startsWith(monthPrefix))
      .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
    const categoryMap = new Map<string, number>();
    const trendMap = new Map<string, number>();

    for (const expense of expenses) {
      categoryMap.set(expense.category, (categoryMap.get(expense.category) || 0) + Number(expense.amount || 0));
      const month = expense.expense_date.slice(0, 7);
      trendMap.set(month, (trendMap.get(month) || 0) + Number(expense.amount || 0));
    }

    return {
      totalExpenses,
      monthlyExpenses,
      categoryTotals: Array.from(categoryMap, ([category, total]) => ({ category, total })),
      recentExpenses: expenses.sort((a, b) => b.expense_date.localeCompare(a.expense_date)).slice(0, 5),
      trends: Array.from(trendMap, ([month, total]) => ({ month, total })).sort((a, b) => a.month.localeCompare(b.month))
    };
  }
}
