import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminNav } from '@/components/admin/admin-nav';
import { SuggestionList } from '@/components/admin/suggestion-list';

export default async function SuggestionsPage() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminNav username={session.username} />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold mb-2">Manage Suggestions</h1>
        <p className="text-muted-foreground mb-8">
          Review, approve, or reject ski suggestions submitted by users.
        </p>

        <SuggestionList />
      </main>
    </div>
  );
}
