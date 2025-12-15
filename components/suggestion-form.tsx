'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export function SuggestionForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const data = {
      submitted_by_name: formData.get('name') as string,
      submitted_by_email: formData.get('email') as string,
      year: parseInt(formData.get('year') as string),
      brand: formData.get('brand') as string,
      ski_name: formData.get('ski_name') as string,
      notes: formData.get('notes') as string,
      image_url_1: formData.get('image_url_1') as string,
      image_url_2: formData.get('image_url_2') as string,
      image_url_3: formData.get('image_url_3') as string,
    };

    try {
      const response = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to submit suggestion');
      }

      router.push('/suggest/success');
    } catch (err) {
      setError('Failed to submit suggestion. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ski Information</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Your Name (Optional)</Label>
              <Input id="name" name="name" placeholder="John Doe" />
            </div>

            <div>
              <Label htmlFor="email">Your Email (Optional)</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="john@example.com"
              />
            </div>
          </div>

          <div className="border-t pt-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="year" className="required">
                  Year *
                </Label>
                <Input
                  id="year"
                  name="year"
                  type="number"
                  required
                  min="1990"
                  max="2030"
                  placeholder="2025"
                />
              </div>

              <div>
                <Label htmlFor="brand" className="required">
                  Brand *
                </Label>
                <Input
                  id="brand"
                  name="brand"
                  required
                  placeholder="Nordica"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="ski_name" className="required">
                Ski Name *
              </Label>
              <Input
                id="ski_name"
                name="ski_name"
                required
                placeholder="Enforcer 94"
              />
            </div>

            <div>
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                name="notes"
                rows={4}
                placeholder="Any additional information about this ski..."
              />
            </div>

            <div>
              <Label htmlFor="image_url_1">Image URL 1 (Optional)</Label>
              <Input
                id="image_url_1"
                name="image_url_1"
                type="url"
                placeholder="https://example.com/image1.jpg"
              />
            </div>

            <div>
              <Label htmlFor="image_url_2">Image URL 2 (Optional)</Label>
              <Input
                id="image_url_2"
                name="image_url_2"
                type="url"
                placeholder="https://example.com/image2.jpg"
              />
            </div>

            <div>
              <Label htmlFor="image_url_3">Image URL 3 (Optional)</Label>
              <Input
                id="image_url_3"
                name="image_url_3"
                type="url"
                placeholder="https://example.com/image3.jpg"
              />
            </div>
          </div>

          {error && (
            <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Submitting...' : 'Submit Suggestion'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
