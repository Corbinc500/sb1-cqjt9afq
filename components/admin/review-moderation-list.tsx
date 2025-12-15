'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Star, Check, X, Trash2 } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Review {
  id: string;
  ski_id: string;
  display_name: string;
  rating: number;
  title?: string;
  review_body: string;
  status: string;
  rejection_reason?: string;
  created_at: string;
  skis: {
    brand: string;
    ski_name: string;
    year: number;
  };
}

interface ReviewModerationListProps {
  pendingReviews: Review[];
  approvedReviews: Review[];
  rejectedReviews: Review[];
}

export function ReviewModerationList({
  pendingReviews,
  approvedReviews,
  rejectedReviews,
}: ReviewModerationListProps) {
  const [reviews, setReviews] = useState({
    pending: pendingReviews,
    approved: approvedReviews,
    rejected: rejectedReviews,
  });
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleApprove = async (review: Review) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/reviews/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewId: review.id }),
      });

      if (response.ok) {
        setReviews((prev) => ({
          ...prev,
          pending: prev.pending.filter((r) => r.id !== review.id),
          approved: [{ ...review, status: 'Approved' }, ...prev.approved],
        }));
      }
    } catch (error) {
      console.error('Failed to approve review', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRejectClick = (review: Review) => {
    setSelectedReview(review);
    setRejectionReason('');
    setRejectDialogOpen(true);
  };

  const handleReject = async () => {
    if (!selectedReview) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/reviews/reject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewId: selectedReview.id,
          rejectionReason,
        }),
      });

      if (response.ok) {
        setReviews((prev) => ({
          ...prev,
          pending: prev.pending.filter((r) => r.id !== selectedReview.id),
          rejected: [
            { ...selectedReview, status: 'Rejected', rejection_reason: rejectionReason },
            ...prev.rejected,
          ],
        }));
        setRejectDialogOpen(false);
        setSelectedReview(null);
      }
    } catch (error) {
      console.error('Failed to reject review', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteClick = (review: Review) => {
    setSelectedReview(review);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedReview) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/reviews/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewId: selectedReview.id }),
      });

      if (response.ok) {
        setReviews((prev) => ({
          pending: prev.pending.filter((r) => r.id !== selectedReview.id),
          approved: prev.approved.filter((r) => r.id !== selectedReview.id),
          rejected: prev.rejected.filter((r) => r.id !== selectedReview.id),
        }));
        setDeleteDialogOpen(false);
        setSelectedReview(null);
      }
    } catch (error) {
      console.error('Failed to delete review', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderReview = (review: Review, isPending: boolean = false) => (
    <Card key={review.id} className="mb-4">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">
              {review.skis.brand} {review.skis.ski_name} ({review.skis.year})
            </CardTitle>
            <div className="flex items-center gap-2 mt-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= review.rating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold">{review.display_name}</span>
              <Badge variant={review.status === 'Approved' ? 'default' : 'secondary'}>
                {review.status}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {review.title && <h4 className="font-semibold mb-2">{review.title}</h4>}
        <p className="text-sm text-muted-foreground mb-4">{review.review_body}</p>
        {review.rejection_reason && (
          <div className="bg-red-50 border border-red-200 rounded p-3 mb-4">
            <p className="text-sm font-semibold text-red-800 mb-1">Rejection Reason:</p>
            <p className="text-sm text-red-700">{review.rejection_reason}</p>
          </div>
        )}
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Submitted: {new Date(review.created_at).toLocaleString()}
          </p>
          <div className="flex gap-2">
            {isPending && (
              <>
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => handleApprove(review)}
                  disabled={isLoading}
                >
                  <Check className="h-4 w-4 mr-2" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleRejectClick(review)}
                  disabled={isLoading}
                >
                  <X className="h-4 w-4 mr-2" />
                  Reject
                </Button>
              </>
            )}
            <Button
              size="sm"
              variant="destructive"
              onClick={() => handleDeleteClick(review)}
              disabled={isLoading}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <>
      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">
            Pending ({reviews.pending.length})
          </TabsTrigger>
          <TabsTrigger value="approved">
            Approved ({reviews.approved.length})
          </TabsTrigger>
          <TabsTrigger value="rejected">
            Rejected ({reviews.rejected.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-6">
          {reviews.pending.length === 0 ? (
            <p className="text-muted-foreground">No pending reviews</p>
          ) : (
            reviews.pending.map((review) => renderReview(review, true))
          )}
        </TabsContent>

        <TabsContent value="approved" className="mt-6">
          {reviews.approved.length === 0 ? (
            <p className="text-muted-foreground">No approved reviews</p>
          ) : (
            reviews.approved.map((review) => renderReview(review))
          )}
        </TabsContent>

        <TabsContent value="rejected" className="mt-6">
          {reviews.rejected.length === 0 ? (
            <p className="text-muted-foreground">No rejected reviews</p>
          ) : (
            reviews.rejected.map((review) => renderReview(review))
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Review</AlertDialogTitle>
            <AlertDialogDescription>
              Please provide a reason for rejecting this review (optional).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Textarea
            placeholder="Rejection reason..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            rows={4}
          />
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleReject} disabled={isLoading}>
              Reject Review
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Review</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this review? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
