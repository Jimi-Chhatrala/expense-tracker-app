import { Edit2, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Input } from '../components/ui/Input';
import { createCategory, deleteCategory, listCategories, updateCategory } from '../features/categories/categories.api';
import { Category } from '../types/api';

const schema = z.object({ name: z.string().min(2), color: z.string().regex(/^#[0-9a-fA-F]{6}$/) });
type FormValues = z.infer<typeof schema>;

export function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Category | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { name: '', color: '#1777b8' } });

  async function load() { setCategories(await listCategories()); }
  useEffect(() => { void load(); }, []);

  const onSubmit = handleSubmit(async (values) => {
    if (editing) {
      await updateCategory(editing.id, values);
      toast.success('Category updated');
    } else {
      await createCategory(values);
      toast.success('Category created');
    }
    setEditing(null);
    reset({ name: '', color: '#1777b8' });
    await load();
  });

  async function remove(id: string) {
    if (!confirm('Delete this category?')) return;
    await deleteCategory(id);
    toast.success('Category archived');
    await load();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <Card className="p-5">
        <h1 className="text-xl font-semibold">{editing ? 'Edit category' : 'New category'}</h1>
        <form className="mt-5 space-y-4" onSubmit={onSubmit}>
          <div><Input placeholder="Category name" {...register('name')} />{errors.name && <p className="mt-1 text-sm text-rose-600">{errors.name.message}</p>}</div>
          <div className="flex gap-3"><Input type="color" className="w-16 p-1" {...register('color')} /><Input placeholder="#1777b8" {...register('color')} /></div>
          <Button disabled={isSubmitting}>{editing ? <Edit2 size={16} /> : <Plus size={16} />} {editing ? 'Save changes' : 'Create category'}</Button>
        </form>
      </Card>
      <div className="space-y-3">
        {categories.length === 0 ? <EmptyState title="No categories" description="Create color-coded categories for cleaner reports." /> : categories.map((category) => (
          <div key={category.id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3"><span className="h-4 w-4 rounded-full" style={{ background: category.color }} /><span className="font-medium">{category.name}</span></div>
            <div><Button variant="ghost" className="h-8 w-8 p-0" onClick={() => { setEditing(category); reset({ name: category.name, color: category.color }); }}><Edit2 size={16} /></Button><Button variant="ghost" className="h-8 w-8 p-0 text-rose-600" onClick={() => remove(category.id)}><Trash2 size={16} /></Button></div>
          </div>
        ))}
      </div>
    </div>
  );
}
