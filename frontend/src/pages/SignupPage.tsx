import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { signup } from '../features/auth/auth.api';
import { useAuthStore } from '../store/auth.store';

const schema = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(8) });
type FormValues = z.infer<typeof schema>;

export function SignupPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema) });
  const onSubmit = handleSubmit(async (values) => {
    try {
      const session = await signup(values);
      setSession(session.user, session.accessToken);
      toast.success('Account created');
      navigate('/');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create account');
    }
  });

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4 dark:bg-slate-950">
      <Card className="w-full max-w-md p-6">
        <h1 className="text-2xl font-bold">Create account</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500">Start tracking expenses with a Sheets-backed workspace.</p>
        <form className="space-y-4" onSubmit={onSubmit} noValidate>
          <div><Input placeholder="Name" {...register('name')} />{errors.name && <p className="mt-1 text-sm text-rose-600">{errors.name.message}</p>}</div>
          <div><Input placeholder="Email" {...register('email')} />{errors.email && <p className="mt-1 text-sm text-rose-600">{errors.email.message}</p>}</div>
          <div><Input type="password" placeholder="Password" {...register('password')} />{errors.password && <p className="mt-1 text-sm text-rose-600">{errors.password.message}</p>}</div>
          <Button className="w-full" disabled={isSubmitting}>{isSubmitting ? 'Creating...' : 'Signup'}</Button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-500">Already registered? <Link className="font-medium text-brand-600" to="/login">Login</Link></p>
      </Card>
    </div>
  );
}
