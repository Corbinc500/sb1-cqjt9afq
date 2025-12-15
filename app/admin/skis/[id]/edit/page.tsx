import { getSession } from '@/lib/auth';
import { redirect, notFound } from 'next/navigation';
import { AdminNav } from '@/components/admin/admin-nav';
import { SkiForm } from '@/components/admin/ski-form';
import { getSki } from '@/app/admin/actions';

export default async function EditSkiPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  const { id } = await params;
  const result = await getSki(id);

  if ('error' in result || !('data' in result)) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminNav username={session.username} />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Edit Ski</h1>

        <SkiForm ski={result.data} mode="edit" />
      </main>
    </div>
  );
}
