import { Inbox } from 'lucide-react';

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="grid place-items-center rounded-lg border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
      <Inbox className="mb-3 text-slate-400" size={32} />
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}
