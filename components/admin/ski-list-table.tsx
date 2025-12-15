'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSkis, deleteSki } from '@/app/admin/actions';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';

export function SkiListTable({ page }: { page: number }) {
  const router = useRouter();
  const [skis, setSkis] = useState<any[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSkis();
  }, [page]);

  const loadSkis = async () => {
    setLoading(true);
    const result = await getSkis(page);
    if ('data' in result && result.data) {
      setSkis(result.data);
      setCount(result.count || 0);
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this ski?')) return;

    const result = await deleteSki(id);
    if ('error' in result && result.error) {
      alert(result.error);
    } else {
      loadSkis();
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Brand</TableHead>
              <TableHead>Ski Name</TableHead>
              <TableHead>Year</TableHead>
              <TableHead>Level</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {skis.map((ski) => (
              <TableRow key={ski.id}>
                <TableCell className="font-medium">{ski.brand}</TableCell>
                <TableCell>{ski.ski_name}</TableCell>
                <TableCell>{ski.year}</TableCell>
                <TableCell>{ski.ski_level}</TableCell>
                <TableCell>{ski.type}</TableCell>
                <TableCell>{ski.rating_stars.toFixed(1)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex gap-2 justify-end">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/admin/skis/${ski.id}/edit`}>
                        <Pencil className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(ski.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4 text-sm text-muted-foreground">
        Showing {skis.length} of {count} total skis
      </div>
    </div>
  );
}
