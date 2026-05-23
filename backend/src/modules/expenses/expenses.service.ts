import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CurrentUser } from '../../common/interfaces/current-user.interface';
import { nowIso } from '../../common/utils/date.util';
import { paginate } from '../../common/utils/pagination.util';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { ExpenseQueryDto } from './dto/expense-query.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { ExpenseEntity } from './expense.entity';
import { ExpensesRepository } from './expenses.repository';

@Injectable()
export class ExpensesService {
  constructor(private readonly expensesRepository: ExpensesRepository) {}

  async create(user: CurrentUser, dto: CreateExpenseDto) {
    return this.expensesRepository.create(this.toSheetRow(user.id, dto));
  }

  async findAll(user: CurrentUser, query: ExpenseQueryDto) {
    const expenses = (await this.expensesRepository.findAll())
      .filter((expense) => expense.user_id === user.id && !expense.deleted_at)
      .filter((expense) => this.matchesFilters(expense, query))
      .sort((a, b) => this.compare(a, b, query.sortBy, query.sortOrder));

    const { records, pagination } = paginate(expenses, query.page, query.limit);
    return { records, pagination };
  }

  async findOne(user: CurrentUser, id: string) {
    const expense = await this.expensesRepository.findById(id);
    if (!expense || expense.deleted_at) {
      throw new NotFoundException('Expense not found');
    }
    if (expense.user_id !== user.id) {
      throw new ForbiddenException('You cannot access this expense');
    }
    return expense;
  }

  async update(user: CurrentUser, id: string, dto: UpdateExpenseDto) {
    await this.findOne(user, id);
    return this.expensesRepository.update(id, this.toSheetRow(user.id, dto));
  }

  async remove(user: CurrentUser, id: string) {
    await this.findOne(user, id);
    return this.expensesRepository.update(id, { deleted_at: nowIso() } as Partial<ExpenseEntity>);
  }

  private toSheetRow(userId: string, dto: Partial<CreateExpenseDto>): Partial<ExpenseEntity> {
    return {
      user_id: userId,
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.amount !== undefined ? { amount: String(dto.amount) } : {}),
      ...(dto.category !== undefined ? { category: dto.category } : {}),
      ...(dto.payment_method !== undefined ? { payment_method: dto.payment_method } : {}),
      ...(dto.note !== undefined ? { note: dto.note || '' } : {}),
      ...(dto.expense_date !== undefined ? { expense_date: dto.expense_date } : {})
    } as Partial<ExpenseEntity>;
  }

  private matchesFilters(expense: ExpenseEntity, query: ExpenseQueryDto) {
    const amount = Number(expense.amount || 0);
    const haystack = `${expense.title} ${expense.note}`.toLowerCase();
    return (
      (!query.search || haystack.includes(query.search.toLowerCase())) &&
      (!query.category || expense.category === query.category) &&
      (!query.paymentMethod || expense.payment_method === query.paymentMethod) &&
      (!query.fromDate || expense.expense_date >= query.fromDate) &&
      (!query.toDate || expense.expense_date <= query.toDate) &&
      (query.minAmount === undefined || amount >= query.minAmount) &&
      (query.maxAmount === undefined || amount <= query.maxAmount)
    );
  }

  private compare(a: ExpenseEntity, b: ExpenseEntity, sortBy: string, sortOrder: 'asc' | 'desc') {
    const left = a[sortBy] ?? '';
    const right = b[sortBy] ?? '';
    const normalized = sortBy === 'amount' ? Number(left) - Number(right) : String(left).localeCompare(String(right));
    return sortOrder === 'asc' ? normalized : -normalized;
  }
}
