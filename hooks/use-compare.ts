'use client';

import { Ski } from '@/lib/types';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CompareStore {
  skis: Ski[];
  addSki: (ski: Ski) => void;
  removeSki: (skiId: string) => void;
  clearAll: () => void;
  isInCompare: (skiId: string) => boolean;
}

export const useCompare = create<CompareStore>()(
  persist(
    (set, get) => ({
      skis: [],
      addSki: (ski) => {
        const current = get().skis;
        if (current.length >= 6) {
          alert('You can only compare up to 6 skis at a time');
          return;
        }
        if (current.find((s) => s.id === ski.id)) {
          return;
        }
        set({ skis: [...current, ski] });
      },
      removeSki: (skiId) => {
        set({ skis: get().skis.filter((s) => s.id !== skiId) });
      },
      clearAll: () => set({ skis: [] }),
      isInCompare: (skiId) => get().skis.some((s) => s.id === skiId),
    }),
    {
      name: 'ski-compare-storage',
    }
  )
);
