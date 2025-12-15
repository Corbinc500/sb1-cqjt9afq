import { LoginForm } from '@/components/admin/login-form';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function AdminLoginPage() {
  const session = await getSession();

  if (session) {
    redirect('/admin');
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-full max-w-md px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Login</h1>
          <p className="text-muted-foreground">Ski Compare Admin Dashboard</p>
        </div>

        <LoginForm />
      </div>
    </div>
  );
}
