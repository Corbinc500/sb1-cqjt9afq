import { createClient } from '@/lib/supabase/public-server';
import { notFound } from 'next/navigation';
import { Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { AddToCompareButton } from '@/components/add-to-compare-button';
import { CompareBar } from '@/components/compare-bar';
import { generateSlug } from '@/lib/utils/slug';
import { ReviewForm } from '@/components/review-form';
import { ReviewsList } from '@/components/reviews-list';

export default async function SkiDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createClient();

  if (!supabase) {
    notFound();
  }

  let { data: ski } = await supabase
    .from('skis')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (!ski) {
    const { data: allSkis } = await supabase
      .from('skis')
      .select('*');

    if (allSkis) {
      ski = allSkis.find((s: any) => {
        const generatedSlug = s.slug || generateSlug(s.brand, s.ski_name, s.year);
        return generatedSlug === slug;
      });
    }
  }

  if (!ski) {
    notFound();
  }

  const { data: reviews, count: reviewCount } = await supabase
    .from('reviews')
    .select('*', { count: 'exact' })
    .eq('ski_id', ski.id)
    .eq('status', 'Approved')
    .order('created_at', { ascending: false });

  const avgRating = reviews && reviews.length > 0
    ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length
    : null;

  const { data: similarSkis } = await supabase
    .from('skis')
    .select('*')
    .eq('type', ski.type)
    .eq('ski_level', ski.ski_level)
    .neq('id', ski.id)
    .limit(4);

  const formatPrice = (price?: number) => {
    if (!price) return 'N/A';
    return `$${price}`;
  };

  const formatRating = (rating?: number | null) => {
    if (rating == null) return 'N/A';
    return rating.toFixed(1);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <Link href="/" className="text-sm text-muted-foreground hover:underline">
            Back to Browse
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div>
            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center mb-4">
              <span className="text-muted-foreground">Ski Image</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[ski.image_1, ski.image_2, ski.image_3].map((img, i) => (
                <div
                  key={i}
                  className="aspect-video bg-muted rounded-md flex items-center justify-center"
                >
                  <span className="text-xs text-muted-foreground">
                    {img ? 'Image' : 'No Image'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h1 className="text-4xl font-bold mb-2">
              {ski.brand} {ski.ski_name}
            </h1>
            <p className="text-xl text-muted-foreground mb-4">{ski.year}</p>

            <div className="flex items-center gap-2 mb-6">
              <div className="flex items-center gap-1">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="font-bold text-lg">{formatRating(ski.rating_stars)}</span>
              </div>
              <Badge variant="secondary">{ski.ski_level}</Badge>
              <Badge variant="outline">{ski.type}</Badge>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <h3 className="font-semibold mb-2">Pricing</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Price New</p>
                    <p className="font-bold">{formatPrice(ski.price_new)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Price Now</p>
                    <p className="font-bold text-green-600">{formatPrice(ski.price_now)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Price Used</p>
                    <p className="font-bold">{formatPrice(ski.price_used)}</p>
                  </div>
                </div>
              </div>
            </div>

            <AddToCompareButton ski={ski} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <Card>
            <CardHeader>
              <CardTitle>Technical Specifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {ski.technology && (
                <div>
                  <h4 className="font-semibold mb-1">Technology</h4>
                  <p className="text-sm text-muted-foreground">{ski.technology}</p>
                </div>
              )}
              {ski.core && (
                <div>
                  <h4 className="font-semibold mb-1">Core</h4>
                  <p className="text-sm text-muted-foreground">{ski.core}</p>
                </div>
              )}
              {ski.terrain_recommendations && (
                <div>
                  <h4 className="font-semibold mb-1">Terrain Recommendations</h4>
                  <p className="text-sm text-muted-foreground">
                    {ski.terrain_recommendations}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Editorial Review</CardTitle>
            </CardHeader>
            <CardContent>
              {ski.reviews ? (
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {ski.reviews}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">No editorial review available</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">User Reviews</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle>Reviews Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="h-6 w-6 fill-yellow-400 text-yellow-400" />
                    <span className="font-bold text-2xl">
                      {avgRating ? avgRating.toFixed(1) : 'N/A'}
                    </span>
                  </div>
                  <span className="text-muted-foreground">
                    ({reviewCount || 0} {reviewCount === 1 ? 'review' : 'reviews'})
                  </span>
                </div>
                <ReviewsList reviews={reviews || []} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Write a Review</CardTitle>
              </CardHeader>
              <CardContent>
                <ReviewForm skiId={ski.id} />
              </CardContent>
            </Card>
          </div>
        </div>

        {similarSkis && similarSkis.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Similar Skis</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {similarSkis.map((similar: any) => {
                const similarSlug = similar.slug || generateSlug(similar.brand, similar.ski_name, similar.year);
                return (
                <Link key={similar.id} href={`/skis/${similarSlug}`}>
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="aspect-video bg-muted rounded-md mb-2 flex items-center justify-center">
                        <span className="text-xs text-muted-foreground">Ski Image</span>
                      </div>
                      <h3 className="font-bold text-sm leading-tight">
                        {similar.brand} {similar.ski_name}
                      </h3>
                      <p className="text-xs text-muted-foreground">{similar.year}</p>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center gap-1 text-sm">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>{formatRating(similar.rating_stars)}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <CompareBar />
    </div>
  );
}
