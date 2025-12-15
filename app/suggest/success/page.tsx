import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';

export default function SuggestionSuccessPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center max-w-md px-4">
        <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
        <h1 className="text-3xl font-bold mb-2">Thank You!</h1>
        <p className="text-muted-foreground mb-8">
          Your ski suggestion has been submitted successfully. Our team will review it
          and add it to the catalog if approved.
        </p>
        <div className="flex gap-4 justify-center">
          <Button asChild>
            <Link href="/">Browse Skis</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/suggest">Submit Another</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
