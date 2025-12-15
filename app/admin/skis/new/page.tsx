import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminNav } from '@/components/admin/admin-nav';
import { SkiForm } from '@/components/admin/ski-form';

export default async function NewSkiPage() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminNav username={session.username} />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Add New Ski</h1>

        <SkiForm mode="create" />
      </main>
    </div>
  );
}
