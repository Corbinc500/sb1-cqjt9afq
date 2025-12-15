import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { join } from 'path';
import { parse } from 'csv-parse/sync';

function generateSlug(brand: string, skiName: string, year: number): string {
  const combined = `${brand} ${skiName} ${year}`;
  return combined
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function ensureUniqueSlug(baseSlug: string, existingSlugs: string[]): string {
  let slug = baseSlug;
  let counter = 1;

  while (existingSlugs.includes(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}

async function seed() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase environment variables');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    const csvPath = join(process.cwd(), 'data', 'skis_data.csv');
    const csvData = readFileSync(csvPath, 'utf-8');

    const records = parse(csvData, {
      columns: true,
      skip_empty_lines: true,
    });

    console.log(`Found ${records.length} skis to import`);

    const { data: existingSkis } = await supabase.from('skis').select('slug');
    const existingSlugs = existingSkis?.map((s) => s.slug) || [];

    const skisToInsert = [];

    for (const record of records) {
      const baseSlug = generateSlug(
        record.Brand,
        record['Ski name'],
        parseInt(record.Year)
      );
      const slug = ensureUniqueSlug(baseSlug, existingSlugs);
      existingSlugs.push(slug);

      const ski = {
        year: parseInt(record.Year),
        brand: record.Brand,
        ski_name: record['Ski name'],
        slug,
        image_1: record.Img1 || null,
        image_2: record.Img2 || null,
        image_3: record.Img3 || null,
        ski_level: record['Ski level'],
        type: record.Type,
        technology: record.Technology || null,
        core: record.Core || null,
        terrain_recommendations: record['Terrain recommendations'] || null,
        reviews: record.Reviews || null,
        rating_stars: parseFloat(record['Ski rating in stars']) || 0,
        price_new: record['Price new'] ? parseFloat(record['Price new']) : null,
        price_now: record['Price now'] ? parseFloat(record['Price now']) : null,
        price_used: record['Price used'] ? parseFloat(record['Price used']) : null,
      };

      skisToInsert.push(ski);
    }

    const batchSize = 100;
    for (let i = 0; i < skisToInsert.length; i += batchSize) {
      const batch = skisToInsert.slice(i, i + batchSize);
      const { error } = await supabase.from('skis').insert(batch);

      if (error) {
        console.error(`Error inserting batch ${i / batchSize + 1}:`, error);
      } else {
        console.log(
          `Inserted batch ${i / batchSize + 1} (${batch.length} skis)`
        );
      }
    }

    console.log('Seed completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seed();
