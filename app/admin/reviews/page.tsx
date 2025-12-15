import { createAdminClient } from '@/lib/supabase/admin-server';
import { verifyAdmin } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { ReviewModerationList } from '@/components/admin/review-moderation-list';

export default async function AdminReviewsPage() {
  const admin = await verifyAdmin();
  if (!admin) {
    redirect('/admin/login');
  }

  const supabase = await createAdminClient();

  const { data: pendingReviews } = await supabase
    .from('reviews')
    .select(`
      *,
      skis:ski_id (
        brand,
        ski_name,
        year
      )
    `)
    .eq('status', 'Pending')
    .order('created_at', { ascending: false });

  const { data: approvedReviews } = await supabase
    .from('reviews')
    .select(`
      *,
      skis:ski_id (
        brand,
        ski_name,
        year
      )
    `)
    .eq('status', 'Approved')
    .order('created_at', { ascending: false })
    .limit(20);

  const { data: rejectedReviews } = await supabase
    .from('reviews')
    .select(`
      *,
      skis:ski_id (
        brand,
        ski_name,
        year
      )
    `)
    .eq('status', 'Rejected')
    .order('created_at', { ascending: false })
    .limit(20);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Review Moderation</h1>

      <ReviewModerationList
        pendingReviews={pendingReviews || []}
        approvedReviews={approvedReviews || []}
        rejectedReviews={rejectedReviews || []}
      />
    </div>
  );
}
