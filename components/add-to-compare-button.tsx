'use client';

import { Ski } from '@/lib/types';
import { useCompare } from '@/hooks/use-compare';
import { Button } from './ui/button';
import { Plus, Check } from 'lucide-react';

export function AddToCompareButton({ ski }: { ski: Ski }) {
  const { addSki, removeSki, isInCompare } = useCompare();
  const inCompare = isInCompare(ski.id);

  const handleClick = () => {
    if (inCompare) {
      removeSki(ski.id);
    } else {
      addSki(ski);
    }
  };

  return (
    <Button onClick={handleClick} variant={inCompare ? 'secondary' : 'default'} size="lg" className="w-full">
      {inCompare ? (
        <>
          <Check className="h-5 w-5 mr-2" />
          Added to Compare
        </>
      ) : (
        <>
          <Plus className="h-5 w-5 mr-2" />
          Add to Compare
        </>
      )}
    </Button>
  );
}
