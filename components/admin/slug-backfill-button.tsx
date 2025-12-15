'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { backfillMissingSlugs } from '@/app/admin/actions';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function SlugBackfillButton() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<{ success?: boolean; error?: string; message?: string; count?: number } | null>(null);

  const handleBackfill = async () => {
    if (!confirm('This will generate slugs for all skis that are missing them. Continue?')) {
      return;
    }

    setIsProcessing(true);
    setResult(null);

    const response = await backfillMissingSlugs();

    if ('error' in response && response.error) {
      setResult({ error: response.error });
    } else if ('success' in response) {
      setResult({
        success: true,
        count: response.count,
        message: response.message
      });
    }

    setIsProcessing(false);
  };

  return (
    <div className="space-y-3">
      <Button
        onClick={handleBackfill}
        disabled={isProcessing}
        variant="outline"
        size="sm"
      >
        <RefreshCw className={`h-4 w-4 mr-2 ${isProcessing ? 'animate-spin' : ''}`} />
        {isProcessing ? 'Generating Slugs...' : 'Generate Missing Slugs'}
      </Button>

      {result && (
        <Alert variant={result.error ? 'destructive' : 'default'}>
          {result.error ? (
            <AlertCircle className="h-4 w-4" />
          ) : (
            <CheckCircle className="h-4 w-4" />
          )}
          <AlertDescription>
            {result.error || result.message}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
