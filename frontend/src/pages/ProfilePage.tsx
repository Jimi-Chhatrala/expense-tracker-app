import { Card } from '../components/ui/Card';
import { useAuthStore } from '../store/auth.store';

export function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  return (
    <Card className="max-w-2xl p-6">
      <h1 className="text-xl font-semibold">Profile</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div><p className="text-sm text-slate-500">Name</p><p className="font-medium">{user?.name}</p></div>
        <div><p className="text-sm text-slate-500">Email</p><p className="font-medium">{user?.email}</p></div>
      </div>
    </Card>
  );
}
