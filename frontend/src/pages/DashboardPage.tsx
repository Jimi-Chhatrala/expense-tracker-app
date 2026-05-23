import { CreditCard, TrendingUp, Wallet } from 'lucide-react';
import { AnalyticsCharts } from '../components/charts/AnalyticsCharts';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { getDashboard } from '../features/dashboard/dashboard.api';
import { useAsync } from '../hooks/useAsync';
import { money } from '../lib/utils';

export function DashboardPage() {
  const { data, loading } = useAsync(getDashboard, []);
  if (loading) return <p className="text-sm text-slate-500">Loading dashboard...</p>;
  if (!data) return <EmptyState title="No analytics yet" description="Add your first expense to see spending insights." />;

  const stats = [
    { label: 'Total expenses', value: money(data.totalExpenses), icon: Wallet },
    { label: 'This month', value: money(data.monthlyExpenses), icon: TrendingUp },
    { label: 'Transactions', value: String(data.recentExpenses.length), icon: CreditCard }
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="p-5">
            <div className="flex items-center justify-between"><p className="text-sm text-slate-500">{label}</p><Icon className="text-brand-600" size={20} /></div>
            <p className="mt-3 text-2xl font-bold">{value}</p>
          </Card>
        ))}
      </div>
      {data.trends.length ? <AnalyticsCharts analytics={data} /> : <EmptyState title="Charts are waiting" description="Your spending charts will appear once expenses are recorded." />}
    </div>
  );
}
