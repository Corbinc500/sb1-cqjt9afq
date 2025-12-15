'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createSki, updateSki } from '@/app/admin/actions';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Loader2 } from 'lucide-react';
import type { Ski } from '@/lib/types';

interface SkiFormProps {
  ski?: Ski;
  mode: 'create' | 'edit';
}

export function SkiForm({ ski, mode }: SkiFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    year: ski?.year?.toString() || '',
    brand: ski?.brand || '',
    ski_name: ski?.ski_name || '',
    ski_level: ski?.ski_level || '',
    type: ski?.type || '',
    technology: ski?.technology || '',
    core: ski?.core || '',
    terrain_recommendations: ski?.terrain_recommendations || '',
    reviews: ski?.reviews || '',
    rating_stars: ski?.rating_stars?.toString() || '',
    price_new: ski?.price_new?.toString() || '',
    price_now: ski?.price_now?.toString() || '',
    price_used: ski?.price_used?.toString() || '',
    image_1: ski?.image_1 || '',
    image_2: ski?.image_2 || '',
    image_3: ski?.image_3 || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const skiData: any = {
      year: parseInt(formData.year),
      brand: formData.brand,
      ski_name: formData.ski_name,
      ski_level: formData.ski_level,
      type: formData.type,
      technology: formData.technology || null,
      core: formData.core || null,
      terrain_recommendations: formData.terrain_recommendations || null,
      reviews: formData.reviews || null,
      rating_stars: parseFloat(formData.rating_stars) || 0,
      price_new: formData.price_new ? parseFloat(formData.price_new) : null,
      price_now: formData.price_now ? parseFloat(formData.price_now) : null,
      price_used: formData.price_used ? parseFloat(formData.price_used) : null,
      image_1: formData.image_1 || null,
      image_2: formData.image_2 || null,
      image_3: formData.image_3 || null,
    };

    if (!skiData.year || !skiData.brand || !skiData.ski_name || !skiData.ski_level || !skiData.type) {
      setError('Please fill in all required fields');
      setIsSubmitting(false);
      return;
    }

    let result;
    if (mode === 'create') {
      result = await createSki(skiData);
    } else {
      result = await updateSki(ski!.id, skiData);
    }

    if ('error' in result && result.error) {
      setError(result.error);
      setIsSubmitting(false);
    } else {
      router.push('/admin/skis');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="year">Year *</Label>
              <Input
                id="year"
                name="year"
                type="number"
                value={formData.year}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <Label htmlFor="brand">Brand *</Label>
              <Input
                id="brand"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <Label htmlFor="ski_name">Ski Name *</Label>
              <Input
                id="ski_name"
                name="ski_name"
                value={formData.ski_name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="ski_level">Ski Level *</Label>
              <Input
                id="ski_level"
                name="ski_level"
                value={formData.ski_level}
                onChange={handleChange}
                placeholder="e.g., Intermediate–Advanced"
                required
              />
            </div>
            <div>
              <Label htmlFor="type">Type *</Label>
              <Input
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                placeholder="e.g., All-mountain freeride"
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="rating_stars">Rating (Stars) *</Label>
            <Input
              id="rating_stars"
              name="rating_stars"
              type="number"
              step="0.1"
              min="0"
              max="5"
              value={formData.rating_stars}
              onChange={handleChange}
              required
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Technical Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="technology">Technology</Label>
            <Textarea
              id="technology"
              name="technology"
              value={formData.technology}
              onChange={handleChange}
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="core">Core</Label>
            <Textarea
              id="core"
              name="core"
              value={formData.core}
              onChange={handleChange}
              rows={2}
            />
          </div>

          <div>
            <Label htmlFor="terrain_recommendations">Terrain Recommendations</Label>
            <Textarea
              id="terrain_recommendations"
              name="terrain_recommendations"
              value={formData.terrain_recommendations}
              onChange={handleChange}
              rows={2}
            />
          </div>

          <div>
            <Label htmlFor="reviews">Reviews</Label>
            <Textarea
              id="reviews"
              name="reviews"
              value={formData.reviews}
              onChange={handleChange}
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pricing</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="price_new">Price New</Label>
              <Input
                id="price_new"
                name="price_new"
                type="number"
                step="0.01"
                value={formData.price_new}
                onChange={handleChange}
              />
            </div>
            <div>
              <Label htmlFor="price_now">Price Now</Label>
              <Input
                id="price_now"
                name="price_now"
                type="number"
                step="0.01"
                value={formData.price_now}
                onChange={handleChange}
              />
            </div>
            <div>
              <Label htmlFor="price_used">Price Used</Label>
              <Input
                id="price_used"
                name="price_used"
                type="number"
                step="0.01"
                value={formData.price_used}
                onChange={handleChange}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Images</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="image_1">Image 1 URL</Label>
            <Input
              id="image_1"
              name="image_1"
              type="url"
              value={formData.image_1}
              onChange={handleChange}
            />
          </div>
          <div>
            <Label htmlFor="image_2">Image 2 URL</Label>
            <Input
              id="image_2"
              name="image_2"
              type="url"
              value={formData.image_2}
              onChange={handleChange}
            />
          </div>
          <div>
            <Label htmlFor="image_3">Image 3 URL</Label>
            <Input
              id="image_3"
              name="image_3"
              type="url"
              value={formData.image_3}
              onChange={handleChange}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button type="submit" disabled={isSubmitting} className="flex-1">
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {mode === 'create' ? 'Creating...' : 'Updating...'}
            </>
          ) : (
            <>{mode === 'create' ? 'Create Ski' : 'Update Ski'}</>
          )}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
