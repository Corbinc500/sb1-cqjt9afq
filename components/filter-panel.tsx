'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { SlidersHorizontal } from 'lucide-react';
import { SkiFilters } from './ski-filters';

interface FilterPanelProps {
  brands: string[];
  years: number[];
  levels: string[];
  types: string[];
}

export function FilterPanel({ brands, years, levels, types }: FilterPanelProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="default">
          <SlidersHorizontal className="h-4 w-4 mr-2" />
          Filters
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] sm:w-[400px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Filter Skis</SheetTitle>
          <SheetDescription>
            Narrow down your search by brand, year, level, and more.
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6">
          <SkiFilters brands={brands} years={years} levels={levels} types={types} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
