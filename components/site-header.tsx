'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCompare } from '@/hooks/use-compare';

interface SiteHeaderProps {
  onSearch?: (query: string) => void;
  searchQuery?: string;
}

export function SiteHeader({ onSearch, searchQuery = '' }: SiteHeaderProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [mounted, setMounted] = useState(false);
  const { skis } = useCompare();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(localQuery);
    }
  };

  const handleSearchClear = () => {
    setLocalQuery('');
    if (onSearch) {
      onSearch('');
    }
    setIsSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2">
          <div className="flex flex-col">
            <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Powder Index
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          {isSearchOpen ? (
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <Input
                type="text"
                placeholder="Search skis..."
                value={localQuery}
                onChange={(e) => {
                  setLocalQuery(e.target.value);
                  if (onSearch) {
                    onSearch(e.target.value);
                  }
                }}
                className="w-[200px] md:w-[300px]"
                autoFocus
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleSearchClear}
              >
                <X className="h-5 w-5" />
              </Button>
            </form>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </Button>
          )}

          <Link href="/compare">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white" aria-label="Compare skis">
              Compare {mounted && skis.length > 0 && `(${skis.length})`}
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
