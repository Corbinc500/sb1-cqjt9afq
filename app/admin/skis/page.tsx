import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminNav } from '@/components/admin/admin-nav';
import { SkiListTable } from '@/components/admin/ski-list-table';
import { SlugBackfillButton } from '@/components/admin/slug-backfill-button';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Plus } from 'lucide-react';

export default async function SkisManagementPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  const params = await searchParams;
  const page = parseInt(params.page || '1');

  return (
    <div className="min-h-screen bg-background">
      <AdminNav username={session.username} />

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Manage Skis</h1>
          <div className="flex gap-3 items-center">
            <SlugBackfillButton />
            <Button asChild>
              <Link href="/admin/skis/new">
                <Plus className="h-4 w-4 mr-2" />
                Add New Ski
              </Link>
            </Button>
          </div>
        </div>

        <SkiListTable page={page} />
      </main>
    </div>
  );
}
