import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminNav } from '@/components/admin/admin-nav';
import { BulkImportForm } from '@/components/admin/bulk-import-form';

export default async function BulkImportPage() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminNav username={session.username} />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold mb-2">Bulk Import Skis</h1>
        <p className="text-muted-foreground mb-8">
          Import multiple skis at once from CSV data. Make sure your CSV has the correct format.
        </p>

        <BulkImportForm />
      </main>
    </div>
  );
}
