import { createClient } from '@/lib/supabase/public-server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      submitted_by_name,
      submitted_by_email,
      year,
      brand,
      ski_name,
      notes,
      image_url_1,
      image_url_2,
      image_url_3,
    } = body;

    if (!year || !brand || !ski_name) {
      return NextResponse.json(
        { error: 'Year, brand, and ski name are required' },
        { status: 400 }
      );
    }

    const supabase = createClient();

    if (!supabase) {
      return NextResponse.json(
        { error: 'Database not configured. Please contact the administrator.' },
        { status: 503 }
      );
    }

    const { error } = await supabase.from('suggestions').insert({
      submitted_by_name,
      submitted_by_email,
      year,
      brand,
      ski_name,
      notes,
      image_url_1,
      image_url_2,
      image_url_3,
      status: 'Pending',
    });

    if (error) {
      console.error('Error inserting suggestion:', error);
      return NextResponse.json(
        { error: 'Failed to submit suggestion' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing suggestion:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
