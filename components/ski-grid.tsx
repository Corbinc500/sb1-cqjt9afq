'use client';

import { Ski } from '@/lib/types';
import { SkiCard } from './ski-card';
import { Button } from './ui/button';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';

interface SkiGridProps {
  skis: Ski[];
  totalPages: number;
  currentPage: number;
  count: number;
}

export function SkiGrid({ skis, totalPages, currentPage, count }: SkiGridProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    router.push(`/?${params.toString()}`);
  };

  const hasActiveFilters = () => {
    return searchParams.toString().length > 0 && searchParams.toString() !== 'page=1';
  };

  const resetFilters = () => {
    router.push('/');
  };

  if (skis.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-lg border">
        <p className="text-muted-foreground text-lg font-medium mb-2">No skis found</p>
        {hasActiveFilters() ? (
          <>
            <p className="text-sm text-muted-foreground mb-6">Your filters are hiding all skis</p>
            <Button onClick={resetFilters} size="lg" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Reset All Filters
            </Button>
          </>
        ) : (
          <p className="text-sm text-muted-foreground mt-2">No skis available at this time</p>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {skis.map((ski) => (
          <SkiCard key={ski.id} ski={ski} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-8">
          <Button
            variant="outline"
            size="icon"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <div className="flex gap-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum: number;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }

              return (
                <Button
                  key={pageNum}
                  variant={currentPage === pageNum ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => goToPage(pageNum)}
                >
                  {pageNum}
                </Button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
