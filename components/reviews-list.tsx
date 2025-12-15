import { Star } from 'lucide-react';

interface Review {
  id: string;
  display_name: string;
  rating: number;
  title?: string;
  review_body: string;
  created_at: string;
}

interface ReviewsListProps {
  reviews: Review[];
}

export function ReviewsList({ reviews }: ReviewsListProps) {
  if (!reviews || reviews.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No reviews yet. Be the first to review!
      </p>
    );
  }

  return (
    <div className="space-y-4 max-h-96 overflow-y-auto">
      {reviews.map((review) => (
        <div key={review.id} className="border-b pb-4 last:border-b-0">
          <div className="flex items-center gap-2 mb-2">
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
            <span className="font-semibold text-sm">{review.display_name}</span>
          </div>
          {review.title && (
            <h4 className="font-semibold text-sm mb-1">{review.title}</h4>
          )}
          <p className="text-sm text-muted-foreground leading-relaxed">
            {review.review_body}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            {new Date(review.created_at).toLocaleDateString()}
          </p>
        </div>
      ))}
    </div>
  );
}
