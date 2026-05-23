import { BarChart3, CreditCard, FolderKanban, LogOut, Moon, Sun, UserRound } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Button } from '../ui/Button';
import { useAuthStore } from '../../store/auth.store';
import { cn } from '../../lib/utils';

const links = [
  { to: '/', label: 'Dashboard', icon: BarChart3 },
  { to: '/expenses', label: 'Expenses', icon: CreditCard },
  { to: '/categories', label: 'Categories', icon: FolderKanban },
  { to: '/profile', label: 'Profile', icon: UserRound }
];

export function AppLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white px-4 py-5 dark:border-slate-800 dark:bg-slate-900 lg:block">
        <div className="text-xl font-bold text-brand-700 dark:text-brand-100">SpendWise</div>
        <nav className="mt-8 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => cn('flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium', isActive ? 'bg-brand-50 text-brand-700 dark:bg-slate-800 dark:text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800')}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="lg:pl-64">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
          <div>
            <p className="text-sm text-slate-500">Welcome back</p>
            <h1 className="font-semibold">{user?.name}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" className="h-9 w-9 p-0" onClick={() => setDark((value) => !value)} aria-label="Toggle theme">
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </Button>
            <Button variant="secondary" onClick={() => { logout(); navigate('/login'); }}>
              <LogOut size={16} /> Logout
            </Button>
          </div>
        </header>
        <div className="p-4 sm:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
