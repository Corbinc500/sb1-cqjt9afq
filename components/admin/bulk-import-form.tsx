'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { bulkImportSkis } from '@/app/admin/actions';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, AlertCircle } from 'lucide-react';

export function BulkImportForm() {
  const [csvData, setCsvData] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<{ success?: boolean; error?: string; count?: number } | null>(null);

  const handleImport = async () => {
    if (!csvData.trim()) {
      setResult({ error: 'Please paste CSV data' });
      return;
    }

    setIsProcessing(true);
    setResult(null);

    try {
      const lines = csvData.trim().split('\n');
      const headers = lines[0].split(',').map(h => h.trim());

      const skisData = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        if (values.length < headers.length) continue;

        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = values[index]?.trim() || '';
        });

        const ski = {
          year: parseInt(row.Year || row.year),
          brand: row.Brand || row.brand,
          ski_name: row['Ski name'] || row.ski_name || row.name,
          ski_level: row['Ski level'] || row.ski_level || row.level,
          type: row.Type || row.type,
          technology: row.Technology || row.technology || null,
          core: row.Core || row.core || null,
          terrain_recommendations: row['Terrain recommendations'] || row.terrain_recommendations || null,
          reviews: row.Reviews || row.reviews || null,
          rating_stars: parseFloat(row['Ski rating in stars'] || row.rating_stars || '0'),
          price_new: row['Price new'] || row.price_new ? parseFloat(row['Price new'] || row.price_new) : null,
          price_now: row['Price now'] || row.price_now ? parseFloat(row['Price now'] || row.price_now) : null,
          price_used: row['Price used'] || row.price_used ? parseFloat(row['Price used'] || row.price_used) : null,
          image_1: row.Img1 || row.image_1 || null,
          image_2: row.Img2 || row.image_2 || null,
          image_3: row.Img3 || row.image_3 || null,
        };

        if (ski.year && ski.brand && ski.ski_name && ski.ski_level && ski.type) {
          skisData.push(ski);
        }
      }

      if (skisData.length === 0) {
        setResult({ error: 'No valid ski data found. Check your CSV format.' });
        setIsProcessing(false);
        return;
      }

      const result = await bulkImportSkis(skisData);

      if ('error' in result) {
        setResult({ error: result.error });
      } else if ('success' in result && 'count' in result) {
        setResult({ success: true, count: result.count });
        setCsvData('');
      }
    } catch (error) {
      setResult({ error: 'Failed to process CSV. Please check the format.' });
    }

    setIsProcessing(false);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>CSV Format</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-2">
            Required columns (case-sensitive):
          </p>
          <code className="text-xs bg-muted p-2 rounded block overflow-x-auto">
            Year,Brand,Ski name,Ski level,Type,Ski rating in stars
          </code>
          <p className="text-sm text-muted-foreground mt-4 mb-2">
            Optional columns:
          </p>
          <code className="text-xs bg-muted p-2 rounded block overflow-x-auto">
            Technology,Core,Terrain recommendations,Reviews,Price new,Price now,Price used,Img1,Img2,Img3
          </code>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Paste CSV Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            value={csvData}
            onChange={(e) => setCsvData(e.target.value)}
            placeholder="Paste your CSV data here..."
            rows={15}
            className="font-mono text-xs"
          />

          <Button
            onClick={handleImport}
            disabled={isProcessing || !csvData.trim()}
            className="w-full"
          >
            {isProcessing ? 'Processing...' : 'Import Skis'}
          </Button>

          {result && (
            <>
              {result.success ? (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    Successfully imported {result.count} skis!
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{result.error}</AlertDescription>
                </Alert>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
