'use client';

import { useCompare } from '@/hooks/use-compare';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { Star, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { generateSlug } from '@/lib/utils/slug';

export default function ComparePage() {
  const { skis, removeSki, clearAll } = useCompare();

  if (skis.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b">
          <div className="container mx-auto px-4 py-6">
            <Link href="/" className="text-sm text-muted-foreground hover:underline">
              Back to Browse
            </Link>
          </div>
        </header>

        <main className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl font-bold mb-4">Compare Skis</h1>
          <p className="text-muted-foreground mb-8">
            You haven't selected any skis to compare yet.
          </p>
          <Button asChild>
            <Link href="/">Browse Skis</Link>
          </Button>
        </main>
      </div>
    );
  }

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
        <div className="container mx-auto px-4 py-6 flex justify-between items-center">
          <Link href="/" className="text-sm text-muted-foreground hover:underline">
            Back to Browse
          </Link>
          <Button variant="outline" onClick={clearAll}>
            Clear All
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">
          Compare Skis ({skis.length}/6)
        </h1>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="sticky left-0 bg-background border p-4 text-left font-semibold min-w-[200px]">
                  Specification
                </th>
                {skis.map((ski) => (
                  <th key={ski.id} className="border p-4 min-w-[250px]">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <div className="text-left">
                          <div className="font-bold">{ski.brand}</div>
                          <div className="font-bold">{ski.ski_name}</div>
                          <div className="text-sm font-normal text-muted-foreground">
                            {ski.year}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeSki(ski.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      <Link
                        href={`/skis/${ski.slug || generateSlug(ski.brand, ski.ski_name, ski.year)}`}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        View Details
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="sticky left-0 bg-background border p-4 font-semibold">
                  Rating
                </td>
                {skis.map((ski) => (
                  <td key={ski.id} className="border p-4">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold">{formatRating(ski.rating_stars)}</span>
                    </div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-background border p-4 font-semibold">
                  Ski Level
                </td>
                {skis.map((ski) => (
                  <td key={ski.id} className="border p-4">
                    <Badge>{ski.ski_level}</Badge>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-background border p-4 font-semibold">
                  Type
                </td>
                {skis.map((ski) => (
                  <td key={ski.id} className="border p-4">
                    <Badge variant="outline">{ski.type}</Badge>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-background border p-4 font-semibold">
                  Price New
                </td>
                {skis.map((ski) => (
                  <td key={ski.id} className="border p-4">
                    {formatPrice(ski.price_new)}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-background border p-4 font-semibold">
                  Price Now
                </td>
                {skis.map((ski) => (
                  <td key={ski.id} className="border p-4 font-bold text-green-600">
                    {formatPrice(ski.price_now)}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-background border p-4 font-semibold">
                  Price Used
                </td>
                {skis.map((ski) => (
                  <td key={ski.id} className="border p-4">
                    {formatPrice(ski.price_used)}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-background border p-4 font-semibold">
                  Technology
                </td>
                {skis.map((ski) => (
                  <td key={ski.id} className="border p-4 text-sm">
                    {ski.technology || 'N/A'}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-background border p-4 font-semibold">
                  Core
                </td>
                {skis.map((ski) => (
                  <td key={ski.id} className="border p-4 text-sm">
                    {ski.core || 'N/A'}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-background border p-4 font-semibold">
                  Terrain
                </td>
                {skis.map((ski) => (
                  <td key={ski.id} className="border p-4 text-sm">
                    {ski.terrain_recommendations || 'N/A'}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-background border p-4 font-semibold">
                  Reviews
                </td>
                {skis.map((ski) => (
                  <td key={ski.id} className="border p-4 text-sm">
                    <div className="max-h-32 overflow-y-auto">
                      {ski.reviews || 'No reviews available'}
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
