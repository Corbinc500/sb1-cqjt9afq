'use client';

import { useEffect, useState } from 'react';
import { useCompare } from '@/hooks/use-compare';
import { Button } from './ui/button';
import { X } from 'lucide-react';
import Link from 'next/link';

export function CompareBar() {
  const [mounted, setMounted] = useState(false);
  const { skis, removeSki, clearAll } = useCompare();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || skis.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-2xl z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 overflow-x-auto">
            <span className="font-semibold whitespace-nowrap text-gray-900">
              Compare ({skis.length}/6)
            </span>
            <div className="flex gap-2">
              {skis.map((ski) => (
                <div
                  key={ski.id}
                  className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-lg"
                >
                  <span className="text-sm whitespace-nowrap text-gray-900">
                    {ski.brand} {ski.ski_name}
                  </span>
                  <button
                    onClick={() => removeSki(ski.id)}
                    className="hover:text-red-600 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={clearAll} size="sm">
              Clear All
            </Button>
            <Button asChild size="sm">
              <Link href="/compare">Compare Skis</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
