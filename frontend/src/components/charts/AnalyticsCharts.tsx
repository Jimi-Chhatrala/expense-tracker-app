import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { DashboardAnalytics } from '../../types/api';

const colors = ['#1777b8', '#16a34a', '#f59e0b', '#e11d48', '#7c3aed', '#0891b2'];

export function AnalyticsCharts({ analytics }: { analytics: DashboardAnalytics }) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <div className="h-80 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 font-semibold">Expense trends</h2>
        <ResponsiveContainer width="100%" height="85%">
          <LineChart data={analytics.trends}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="total" stroke="#1777b8" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="h-80 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 font-semibold">Category split</h2>
        <ResponsiveContainer width="100%" height="85%">
          <PieChart>
            <Pie data={analytics.categoryTotals} dataKey="total" nameKey="category" outerRadius={95} label>
              {analytics.categoryTotals.map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="h-80 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">
        <h2 className="mb-4 font-semibold">Category totals</h2>
        <ResponsiveContainer width="100%" height="85%">
          <BarChart data={analytics.categoryTotals}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="total" fill="#16a34a" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
