import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Select } from '../ui/Select';
import { Category, Expense } from '../../types/api';

const schema = z.object({
  title: z.string().min(2),
  amount: z.coerce.number().positive(),
  category: z.string().min(1),
  payment_method: z.string().min(1),
  note: z.string().optional(),
  expense_date: z.string().min(1)
});
export type ExpenseFormValues = z.infer<typeof schema>;

export function ExpenseModal({ open, onClose, onSubmit, expense, categories }: {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: ExpenseFormValues) => Promise<void>;
  expense?: Expense | null;
  categories: Category[];
}) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ExpenseFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', amount: 0, category: '', payment_method: 'Card', note: '', expense_date: new Date().toISOString().slice(0, 10) }
  });

  useEffect(() => {
    if (expense) {
      reset({ title: expense.title, amount: Number(expense.amount), category: expense.category, payment_method: expense.payment_method, note: expense.note, expense_date: expense.expense_date });
    } else {
      reset({ title: '', amount: 0, category: categories[0]?.name || '', payment_method: 'Card', note: '', expense_date: new Date().toISOString().slice(0, 10) });
    }
  }, [expense, reset, categories, open]);

  return (
    <Modal title={expense ? 'Edit expense' : 'Add expense'} open={open} onClose={onClose}>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div><Input placeholder="Title" {...register('title')} />{errors.title && <p className="mt-1 text-sm text-rose-600">{errors.title.message}</p>}</div>
        <div><Input type="number" step="0.01" placeholder="Amount" {...register('amount')} />{errors.amount && <p className="mt-1 text-sm text-rose-600">{errors.amount.message}</p>}</div>
        <div>
          <Select {...register('category')}>{categories.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}</Select>
          {errors.category && <p className="mt-1 text-sm text-rose-600">{errors.category.message}</p>}
        </div>
        <Select {...register('payment_method')}><option>Card</option><option>Cash</option><option>UPI</option><option>Bank Transfer</option><option>Wallet</option></Select>
        <div>
          <Input type="date" {...register('expense_date')} />
          {errors.expense_date && <p className="mt-1 text-sm text-rose-600">{errors.expense_date.message}</p>}
        </div>
        <div>
          <Input placeholder="Note" {...register('note')} />
        </div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save expense'}</Button>
        </div>
      </form>
    </Modal>
  );
}
