'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Search, X } from 'lucide-react';
import { useState, useEffect } from 'react';

interface SkiFiltersProps {
  brands: string[];
  years: number[];
  levels: string[];
  types: string[];
}

export function SkiFilters({ brands, years, levels, types }: SkiFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    searchParams.getAll('brands') || []
  );
  const [selectedYears, setSelectedYears] = useState<string[]>(
    searchParams.getAll('years') || []
  );
  const [selectedLevels, setSelectedLevels] = useState<string[]>(
    searchParams.getAll('levels') || []
  );
  const [selectedTypes, setSelectedTypes] = useState<string[]>(
    searchParams.getAll('types') || []
  );
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [maxRating, setMaxRating] = useState(searchParams.get('maxRating') || '');
  const [minPriceNow, setMinPriceNow] = useState(searchParams.get('minPriceNow') || '');
  const [maxPriceNow, setMaxPriceNow] = useState(searchParams.get('maxPriceNow') || '');
  const [keywords, setKeywords] = useState(searchParams.get('keywords') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'rating_stars');
  const [sortOrder, setSortOrder] = useState(searchParams.get('sortOrder') || 'desc');

  const applyFilters = () => {
    const params = new URLSearchParams();

    if (search) params.set('search', search);
    selectedBrands.forEach((b) => params.append('brands', b));
    selectedYears.forEach((y) => params.append('years', y));
    selectedLevels.forEach((l) => params.append('levels', l));
    selectedTypes.forEach((t) => params.append('types', t));
    if (minRating) params.set('minRating', minRating);
    if (maxRating) params.set('maxRating', maxRating);
    if (minPriceNow) params.set('minPriceNow', minPriceNow);
    if (maxPriceNow) params.set('maxPriceNow', maxPriceNow);
    if (keywords) params.set('keywords', keywords);
    params.set('sortBy', sortBy);
    params.set('sortOrder', sortOrder);

    router.push(`/?${params.toString()}`);
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedBrands([]);
    setSelectedYears([]);
    setSelectedLevels([]);
    setSelectedTypes([]);
    setMinRating('');
    setMaxRating('');
    setMinPriceNow('');
    setMaxPriceNow('');
    setKeywords('');
    setSortBy('rating_stars');
    setSortOrder('desc');
    router.push('/');
  };

  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="search">Search</Label>
        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="search"
            placeholder="Brand or ski name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
            className="pl-10"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="sort">Sort By</Label>
        <div className="flex gap-2 mt-2">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger id="sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rating_stars">Rating</SelectItem>
              <SelectItem value="price_now">Price</SelectItem>
              <SelectItem value="year">Year</SelectItem>
              <SelectItem value="brand">Brand</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortOrder} onValueChange={setSortOrder}>
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">High-Low</SelectItem>
              <SelectItem value="asc">Low-High</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Accordion type="multiple" className="w-full">
        <AccordionItem value="brands">
          <AccordionTrigger>Brands</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {brands.map((brand) => (
                <div key={brand} className="flex items-center space-x-2">
                  <Checkbox
                    id={`brand-${brand}`}
                    checked={selectedBrands.includes(brand)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedBrands([...selectedBrands, brand]);
                      } else {
                        setSelectedBrands(selectedBrands.filter((b) => b !== brand));
                      }
                    }}
                  />
                  <label
                    htmlFor={`brand-${brand}`}
                    className="text-sm cursor-pointer"
                  >
                    {brand}
                  </label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="years">
          <AccordionTrigger>Years</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {years.map((year) => (
                <div key={year} className="flex items-center space-x-2">
                  <Checkbox
                    id={`year-${year}`}
                    checked={selectedYears.includes(String(year))}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedYears([...selectedYears, String(year)]);
                      } else {
                        setSelectedYears(selectedYears.filter((y) => y !== String(year)));
                      }
                    }}
                  />
                  <label htmlFor={`year-${year}`} className="text-sm cursor-pointer">
                    {year}
                  </label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="levels">
          <AccordionTrigger>Ski Levels</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              {levels.map((level) => (
                <div key={level} className="flex items-center space-x-2">
                  <Checkbox
                    id={`level-${level}`}
                    checked={selectedLevels.includes(level)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedLevels([...selectedLevels, level]);
                      } else {
                        setSelectedLevels(selectedLevels.filter((l) => l !== level));
                      }
                    }}
                  />
                  <label htmlFor={`level-${level}`} className="text-sm cursor-pointer">
                    {level}
                  </label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="types">
          <AccordionTrigger>Types</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {types.map((type) => (
                <div key={type} className="flex items-center space-x-2">
                  <Checkbox
                    id={`type-${type}`}
                    checked={selectedTypes.includes(type)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedTypes([...selectedTypes, type]);
                      } else {
                        setSelectedTypes(selectedTypes.filter((t) => t !== type));
                      }
                    }}
                  />
                  <label htmlFor={`type-${type}`} className="text-sm cursor-pointer">
                    {type}
                  </label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="rating">
          <AccordionTrigger>Rating</AccordionTrigger>
          <AccordionContent>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="minRating" className="text-xs">Min</Label>
                <Input
                  id="minRating"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={minRating}
                  onChange={(e) => setMinRating(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="maxRating" className="text-xs">Max</Label>
                <Input
                  id="maxRating"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={maxRating}
                  onChange={(e) => setMaxRating(e.target.value)}
                  placeholder="5"
                />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="price">
          <AccordionTrigger>Price Now</AccordionTrigger>
          <AccordionContent>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="minPriceNow" className="text-xs">Min</Label>
                <Input
                  id="minPriceNow"
                  type="number"
                  value={minPriceNow}
                  onChange={(e) => setMinPriceNow(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="maxPriceNow" className="text-xs">Max</Label>
                <Input
                  id="maxPriceNow"
                  type="number"
                  value={maxPriceNow}
                  onChange={(e) => setMaxPriceNow(e.target.value)}
                  placeholder="1500"
                />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="keywords">
          <AccordionTrigger>Keywords</AccordionTrigger>
          <AccordionContent>
            <Input
              placeholder="Search in technology, core, terrain..."
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
            />
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="flex gap-2">
        <Button onClick={applyFilters} className="flex-1">
          Apply Filters
        </Button>
        <Button onClick={clearFilters} variant="outline" size="icon">
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
