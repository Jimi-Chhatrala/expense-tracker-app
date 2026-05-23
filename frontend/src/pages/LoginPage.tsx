import { zodResolver } from '@hookform/resolvers/zod';
import { WalletCards } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { login } from '../features/auth/auth.api';
import { useAuthStore } from '../store/auth.store';

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });
type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async (values) => {
    const session = await login(values);
    setSession(session.user, session.accessToken);
    toast.success('Signed in');
    navigate('/');
  });

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4 dark:bg-slate-950">
      <Card className="w-full max-w-md p-6">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-md bg-brand-600 text-white"><WalletCards /></span>
          <div><h1 className="text-2xl font-bold">SpendWise</h1><p className="text-sm text-slate-500">Sign in to your workspace</p></div>
        </div>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div><Input placeholder="Email" {...register('email')} />{errors.email && <p className="mt-1 text-sm text-rose-600">{errors.email.message}</p>}</div>
          <div><Input type="password" placeholder="Password" {...register('password')} />{errors.password && <p className="mt-1 text-sm text-rose-600">{errors.password.message}</p>}</div>
          <Button className="w-full" disabled={isSubmitting}>{isSubmitting ? 'Signing in...' : 'Login'}</Button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-500">No account? <Link className="font-medium text-brand-600" to="/signup">Create one</Link></p>
      </Card>
    </div>
  );
}
