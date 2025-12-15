import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminNav } from '@/components/admin/admin-nav';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createAdminAuthClient, hasServiceRoleKey } from '@/lib/supabase/admin-server';
import { Database, ClipboardList, Settings, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default async function AdminDashboard() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  const serviceRoleAvailable = hasServiceRoleKey();
  let skisCount = 0;
  let pendingSuggestionsCount = 0;
  let dataError = false;

  if (serviceRoleAvailable) {
    try {
      const supabase = await createAdminAuthClient();

      const { count: skis } = await supabase
        .from('skis')
        .select('*', { count: 'exact', head: true });
      skisCount = skis || 0;

      const { count: suggestions } = await supabase
        .from('suggestions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'Pending');
      pendingSuggestionsCount = suggestions || 0;
    } catch (error) {
      dataError = true;
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminNav username={session.username} />

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

        {!serviceRoleAvailable && (
          <Alert className="mb-6" variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Configuration Required</AlertTitle>
            <AlertDescription>
              SERVICE_ROLE_KEY is not configured. Admin features are limited.
              <br />
              To enable full admin functionality, add SERVICE_ROLE_KEY to your .env file.
              <br />
              <span className="text-sm text-muted-foreground">
                You can find this key in your Supabase project settings under API.
              </span>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link href="/admin/skis">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Skis</CardTitle>
                <Database className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{skisCount || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Click to manage catalog
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/suggestions">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Pending Suggestions
                </CardTitle>
                <ClipboardList className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {pendingSuggestionsCount || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Awaiting review
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/settings">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Settings</CardTitle>
                <Settings className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Admin</div>
                <p className="text-xs text-muted-foreground">
                  Manage account
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link
                href="/admin/skis/new"
                className="block p-3 rounded-md hover:bg-muted transition-colors"
              >
                Add New Ski
              </Link>
              <Link
                href="/admin/bulk-import"
                className="block p-3 rounded-md hover:bg-muted transition-colors"
              >
                Bulk Import Skis
              </Link>
              <Link
                href="/admin/suggestions"
                className="block p-3 rounded-md hover:bg-muted transition-colors"
              >
                Review Suggestions
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Getting Started</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>
                Welcome to the Ski Compare admin dashboard. From here you can:
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>Manage the ski catalog (add, edit, delete)</li>
                <li>Import skis in bulk from CSV</li>
                <li>Review and approve user suggestions</li>
                <li>Update your admin password</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
