import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ExpenseModal, ExpenseFormValues } from '../components/expenses/ExpenseModal';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { createExpense, deleteExpense, ExpenseFilters, listExpenses, updateExpense } from '../features/expenses/expenses.api';
import { listCategories } from '../features/categories/categories.api';
import { money } from '../lib/utils';
import { Category, Expense, Pagination } from '../types/api';

export function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, totalRecords: 0, totalPages: 1 });
  const [filters, setFilters] = useState<ExpenseFilters>({ page: 1, limit: 10, sortBy: 'expense_date', sortOrder: 'desc' });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);

  async function load() {
    setLoading(true);
    const [expenseResult, categoryResult] = await Promise.all([listExpenses(filters), listCategories()]);
    setExpenses(expenseResult.records);
    setPagination(expenseResult.pagination);
    setCategories(categoryResult);
    setLoading(false);
  }

  useEffect(() => { void load(); }, [filters.page, filters.search, filters.category, filters.paymentMethod, filters.fromDate, filters.toDate, filters.minAmount, filters.maxAmount]);

  async function save(values: ExpenseFormValues) {
    try {
      if (editing) {
        await updateExpense(editing.id, values);
        toast.success('Expense updated');
      } else {
        await createExpense(values);
        toast.success('Expense created');
      }
      setModalOpen(false);
      setEditing(null);
      await load();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save expense');
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this expense?')) return;
    await deleteExpense(id);
    toast.success('Expense deleted');
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-bold">Expenses</h1><p className="text-sm text-slate-500">Search, filter, and manage transactions.</p></div>
        <Button onClick={() => { setEditing(null); setModalOpen(true); }}><Plus size={16} /> Add expense</Button>
      </div>
      <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-4">
        <div className="relative"><Search className="absolute left-3 top-3 text-slate-400" size={16} /><Input className="pl-9" placeholder="Search" value={filters.search || ''} onChange={(e) => setFilters({ ...filters, page: 1, search: e.target.value })} /></div>
        <Select value={filters.category || ''} onChange={(e) => setFilters({ ...filters, page: 1, category: e.target.value })}><option value="">All categories</option>{categories.map((category) => <option key={category.id}>{category.name}</option>)}</Select>
        <Select value={filters.paymentMethod || ''} onChange={(e) => setFilters({ ...filters, page: 1, paymentMethod: e.target.value })}><option value="">All methods</option><option>Card</option><option>Cash</option><option>UPI</option><option>Bank Transfer</option><option>Wallet</option></Select>
        <div className="grid grid-cols-2 gap-2"><Input type="number" placeholder="Min" onChange={(e) => setFilters({ ...filters, page: 1, minAmount: e.target.value })} /><Input type="number" placeholder="Max" onChange={(e) => setFilters({ ...filters, page: 1, maxAmount: e.target.value })} /></div>
      </div>
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {loading ? <p className="p-6 text-sm text-slate-500">Loading expenses...</p> : expenses.length === 0 ? <div className="p-6"><EmptyState title="No expenses found" description="Adjust filters or add a new expense." /></div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><tr><th className="px-4 py-3">Title</th><th>Category</th><th>Method</th><th>Date</th><th>Amount</th><th className="text-right pr-4">Actions</th></tr></thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense.id} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="px-4 py-3 font-medium">{expense.title}<p className="text-xs text-slate-500">{expense.note}</p></td>
                    <td>{expense.category}</td><td>{expense.payment_method}</td><td>{expense.expense_date}</td><td className="font-semibold">{money(expense.amount)}</td>
                    <td className="pr-4 text-right"><Button variant="ghost" className="h-8 w-8 p-0" onClick={() => { setEditing(expense); setModalOpen(true); }}><Edit2 size={16} /></Button><Button variant="ghost" className="h-8 w-8 p-0 text-rose-600" onClick={() => remove(expense.id)}><Trash2 size={16} /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>{pagination.totalRecords} records</span>
        <div className="flex gap-2"><Button variant="secondary" disabled={pagination.page <= 1} onClick={() => setFilters({ ...filters, page: (filters.page || 1) - 1 })}>Prev</Button><Button variant="secondary" disabled={pagination.page >= pagination.totalPages} onClick={() => setFilters({ ...filters, page: (filters.page || 1) + 1 })}>Next</Button></div>
      </div>
      <ExpenseModal open={modalOpen} onClose={() => setModalOpen(false)} expense={editing} categories={categories} onSubmit={save} />
    </div>
  );
}
