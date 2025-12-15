export interface Ski {
  id: string;
  year: number;
  brand: string;
  ski_name: string;
  slug: string;
  image_1?: string;
  image_2?: string;
  image_3?: string;
  ski_level: string;
  type: string;
  technology?: string;
  core?: string;
  terrain_recommendations?: string;
  reviews?: string;
  rating_stars: number;
  price_new?: number;
  price_now?: number;
  price_used?: number;
  created_at: string;
  updated_at: string;
}

export interface Suggestion {
  id: string;
  submitted_by_name?: string;
  submitted_by_email?: string;
  year: number;
  brand: string;
  ski_name: string;
  notes?: string;
  image_url_1?: string;
  image_url_2?: string;
  image_url_3?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  rejection_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface SkiFilters {
  search?: string;
  brands?: string[];
  years?: number[];
  levels?: string[];
  types?: string[];
  minRating?: number;
  maxRating?: number;
  minPriceNew?: number;
  maxPriceNew?: number;
  minPriceNow?: number;
  maxPriceNow?: number;
  minPriceUsed?: number;
  maxPriceUsed?: number;
  keywords?: string;
  sortBy?: 'rating' | 'price_now' | 'year' | 'brand';
  sortOrder?: 'asc' | 'desc';
}

export interface Review {
  id: string;
  ski_id: string;
  display_name: string;
  rating: number;
  title?: string;
  review_body: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  rejection_reason?: string;
  created_at: string;
  updated_at: string;
}
