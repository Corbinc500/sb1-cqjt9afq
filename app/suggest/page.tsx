import { SuggestionForm } from '@/components/suggestion-form';
import Link from 'next/link';

export default function SuggestPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <Link href="/" className="text-sm text-muted-foreground hover:underline">
            Back to Home
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Suggest a Ski</h1>
          <p className="text-muted-foreground">
            Help us expand our catalog by suggesting a ski that's not currently listed.
            Our team will review your submission.
          </p>
        </div>

        <SuggestionForm />
      </main>
    </div>
  );
}
