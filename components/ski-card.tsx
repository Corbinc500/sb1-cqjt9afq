'use client';

import { useState, useEffect } from 'react';
import { Ski } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Star, Plus, Check } from 'lucide-react';
import Link from 'next/link';
import { useCompare } from '@/hooks/use-compare';
import { generateSlug } from '@/lib/utils/slug';

interface SkiCardProps {
  ski: Ski;
}

export function SkiCard({ ski }: SkiCardProps) {
  const [mounted, setMounted] = useState(false);
  const { addSki, removeSki, isInCompare } = useCompare();
  const inCompare = mounted ? isInCompare(ski.id) : false;

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCompare) {
      removeSki(ski.id);
    } else {
      addSki(ski);
    }
  };

  const formatPrice = (price?: number) => {
    if (!price) return null;
    return `$${price}`;
  };

  const formatRating = (rating?: number | null) => {
    if (rating == null) return 'N/A';
    return rating.toFixed(1);
  };

  const slug = ski.slug || generateSlug(ski.brand, ski.ski_name, ski.year);
  const skiUrl = `/skis/${slug}`;

  return (
    <Card className="group h-full flex flex-col overflow-hidden border-gray-200 hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
      <Link href={skiUrl} className="flex-1 flex flex-col">
        <CardHeader className="p-0">
          <div className="aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
            <div className="w-full h-full flex items-center justify-center text-sm text-gray-400 group-hover:scale-105 transition-transform duration-300">
              {ski.image_1 ? 'Ski Image' : 'No Image'}
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 p-4 space-y-3">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
              {ski.brand}
            </p>
            <h3 className="font-semibold text-base leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
              {ski.ski_name}
            </h3>
            <p className="text-sm text-gray-600 mt-1">{ski.year}</p>
          </div>

          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="font-semibold text-sm">{formatRating(ski.rating_stars)}</span>
            <span className="text-xs text-gray-500 ml-1">/ 5.0</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary" className="text-xs font-normal">
              {ski.ski_level}
            </Badge>
            <Badge variant="outline" className="text-xs font-normal">
              {ski.type}
            </Badge>
          </div>

          {formatPrice(ski.price_now) && (
            <div className="pt-2 border-t">
              <div className="flex items-baseline gap-1">
                <span className="text-xs text-gray-500">Price:</span>
                <span className="font-bold text-lg text-gray-900">
                  {formatPrice(ski.price_now)}
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Link>

      <CardFooter className="p-4 pt-0 mt-auto">
        <Button
          variant={inCompare ? 'default' : 'outline'}
          size="sm"
          className="w-full"
          onClick={handleCompareClick}
        >
          {inCompare ? (
            <>
              <Check className="h-4 w-4 mr-2" />
              Added to Compare
            </>
          ) : (
            <>
              <Plus className="h-4 w-4 mr-2" />
              Add to Compare
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
