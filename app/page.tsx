import { createClient } from '@/lib/supabase/public-server';
import { SkiGrid } from '@/components/ski-grid';
import { CompareBar } from '@/components/compare-bar';
import { SiteHeader } from '@/components/site-header';
import { AdBanner } from '@/components/ad-banner';
import { FilterPanel } from '@/components/filter-panel';

export const dynamic = 'force-dynamic';

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const supabase = createClient();

  if (!supabase) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SiteHeader />
        <AdBanner />

        <main className="container mx-auto px-4 py-12">
          <div className="text-center py-12 bg-white rounded-lg border">
            <h2 className="text-2xl font-bold mb-4">Database Not Configured</h2>
            <p className="text-muted-foreground mb-4">
              Supabase environment variables are not configured.
            </p>
            <p className="text-sm text-muted-foreground">
              Please set up your .env file with the required Supabase credentials to use this application.
            </p>
          </div>
        </main>

        <CompareBar />
      </div>
    );
  }

  let query = supabase
    .from('skis')
    .select('*', { count: 'exact' });

  if (params.search) {
    const searchTerm = params.search as string;
    query = query.or(`brand.ilike.%${searchTerm}%,ski_name.ilike.%${searchTerm}%`);
  }

  if (params.brands) {
    const brands = Array.isArray(params.brands) ? params.brands : [params.brands];
    query = query.in('brand', brands);
  }

  if (params.years) {
    const years = Array.isArray(params.years) ? params.years : [params.years];
    query = query.in('year', years.map(Number));
  }

  if (params.levels) {
    const levels = Array.isArray(params.levels) ? params.levels : [params.levels];
    query = query.in('ski_level', levels);
  }

  if (params.types) {
    const types = Array.isArray(params.types) ? params.types : [params.types];
    query = query.in('type', types);
  }

  if (params.minRating) {
    query = query.gte('rating_stars', Number(params.minRating));
  }

  if (params.maxRating) {
    query = query.lte('rating_stars', Number(params.maxRating));
  }

  if (params.minPriceNow) {
    query = query.gte('price_now', Number(params.minPriceNow));
  }

  if (params.maxPriceNow) {
    query = query.lte('price_now', Number(params.maxPriceNow));
  }

  if (params.keywords) {
    const keywords = params.keywords as string;
    query = query.or(
      `technology.ilike.%${keywords}%,core.ilike.%${keywords}%,terrain_recommendations.ilike.%${keywords}%`
    );
  }

  const sortBy = (params.sortBy as string) || 'rating_stars';
  const sortOrder = (params.sortOrder as string) || 'desc';
  query = query.order(sortBy, { ascending: sortOrder === 'asc' });

  const page = Number(params.page) || 1;
  const limit = 48;
  const offset = (page - 1) * limit;

  query = query.range(offset, offset + limit - 1);

  const { data: skis, count } = await query;

  const { data: allBrands } = await supabase
    .from('skis')
    .select('brand')
    .order('brand');

  const { data: allYears } = await supabase
    .from('skis')
    .select('year')
    .order('year', { ascending: false });

  const { data: allLevels } = await supabase
    .from('skis')
    .select('ski_level')
    .order('ski_level');

  const { data: allTypes } = await supabase
    .from('skis')
    .select('type')
    .order('type');

  const brands = Array.from(new Set(allBrands?.map((b: any) => b.brand) || [])) as string[];
  const years = Array.from(new Set(allYears?.map((y: any) => y.year) || [])) as number[];
  const levels = Array.from(new Set(allLevels?.map((l: any) => l.ski_level) || [])) as string[];
  const types = Array.from(new Set(allTypes?.map((t: any) => t.type) || [])) as string[];

  const totalPages = Math.ceil((count || 0) / limit);

  return (
    <div className="min-h-screen bg-gray-50">
      <SiteHeader />
      <AdBanner />

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <FilterPanel
              brands={brands}
              years={years}
              levels={levels}
              types={types}
            />
            <div className="text-sm text-muted-foreground">
              {count || 0} {count === 1 ? 'ski' : 'skis'} found
            </div>
          </div>
        </div>

        <SkiGrid skis={skis || []} totalPages={totalPages} currentPage={page} count={count || 0} />
      </main>

      <CompareBar />
    </div>
  );
}
