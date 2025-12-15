'use client';

import { useEffect, useState } from 'react';
import { getSuggestions, approveSuggestion, rejectSuggestion } from '@/app/admin/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Suggestion = {
  id: string;
  year: number;
  brand: string;
  ski_name: string;
  submitted_by_name?: string;
  submitted_by_email?: string;
  notes?: string;
  image_1?: string;
  image_2?: string;
  image_3?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  rejection_reason?: string;
  created_at: string;
};

export function SuggestionList() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [filteredSuggestions, setFilteredSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState<Suggestion | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [approveFormData, setApproveFormData] = useState({
    year: '',
    brand: '',
    ski_name: '',
    ski_level: '',
    type: '',
    technology: '',
    core: '',
    terrain_recommendations: '',
    reviews: '',
    rating_stars: '',
    price_new: '',
    price_now: '',
    price_used: '',
    image_1: '',
    image_2: '',
    image_3: '',
  });

  useEffect(() => {
    loadSuggestions();
  }, []);

  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredSuggestions(suggestions);
    } else {
      setFilteredSuggestions(suggestions.filter(s => s.status === statusFilter));
    }
  }, [statusFilter, suggestions]);

  const loadSuggestions = async () => {
    setLoading(true);
    const result = await getSuggestions();
    if ('data' in result && result.data) {
      setSuggestions(result.data);
      setFilteredSuggestions(result.data);
    }
    setLoading(false);
  };

  const handleApproveClick = (suggestion: Suggestion) => {
    setSelectedSuggestion(suggestion);
    setApproveFormData({
      year: suggestion.year.toString(),
      brand: suggestion.brand,
      ski_name: suggestion.ski_name,
      ski_level: '',
      type: '',
      technology: '',
      core: '',
      terrain_recommendations: '',
      reviews: suggestion.notes || '',
      rating_stars: '0',
      price_new: '',
      price_now: '',
      price_used: '',
      image_1: suggestion.image_1 || '',
      image_2: suggestion.image_2 || '',
      image_3: suggestion.image_3 || '',
    });
    setApproveModalOpen(true);
  };

  const handleRejectClick = (suggestion: Suggestion) => {
    setSelectedSuggestion(suggestion);
    setRejectionReason('');
    setRejectModalOpen(true);
  };

  const handleApproveSubmit = async () => {
    if (!selectedSuggestion) return;

    setProcessing(true);
    setError(null);

    const skiData = {
      year: parseInt(approveFormData.year),
      brand: approveFormData.brand,
      ski_name: approveFormData.ski_name,
      ski_level: approveFormData.ski_level,
      type: approveFormData.type,
      technology: approveFormData.technology || null,
      core: approveFormData.core || null,
      terrain_recommendations: approveFormData.terrain_recommendations || null,
      reviews: approveFormData.reviews || null,
      rating_stars: parseFloat(approveFormData.rating_stars) || 0,
      price_new: approveFormData.price_new ? parseFloat(approveFormData.price_new) : null,
      price_now: approveFormData.price_now ? parseFloat(approveFormData.price_now) : null,
      price_used: approveFormData.price_used ? parseFloat(approveFormData.price_used) : null,
      image_1: approveFormData.image_1 || null,
      image_2: approveFormData.image_2 || null,
      image_3: approveFormData.image_3 || null,
    };

    if (!skiData.year || !skiData.brand || !skiData.ski_name || !skiData.ski_level || !skiData.type) {
      setError('Please fill in all required fields (marked with *)');
      setProcessing(false);
      return;
    }

    const result = await approveSuggestion(selectedSuggestion.id, skiData);

    if ('error' in result && result.error) {
      setError(result.error);
      setProcessing(false);
    } else {
      setApproveModalOpen(false);
      loadSuggestions();
      setProcessing(false);
    }
  };

  const handleRejectSubmit = async () => {
    if (!selectedSuggestion) return;

    if (!rejectionReason.trim()) {
      setError('Please provide a reason for rejection');
      return;
    }

    setProcessing(true);
    setError(null);

    const result = await rejectSuggestion(selectedSuggestion.id, rejectionReason);

    if ('error' in result && result.error) {
      setError(result.error);
      setProcessing(false);
    } else {
      setRejectModalOpen(false);
      loadSuggestions();
      setProcessing(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <Label htmlFor="statusFilter">Filter by Status</Label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[200px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Suggestions</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Approved">Approved</SelectItem>
              <SelectItem value="Rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="text-sm text-muted-foreground">
          Showing {filteredSuggestions.length} of {suggestions.length} suggestions
        </div>
      </div>

      <div className="space-y-4">
        {filteredSuggestions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              No suggestions found.
            </CardContent>
          </Card>
        ) : (
          filteredSuggestions.map((suggestion) => (
            <Card key={suggestion.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-xl">
                    {suggestion.brand} {suggestion.ski_name} ({suggestion.year})
                  </CardTitle>
                  <Badge
                    variant={
                      suggestion.status === 'Pending'
                        ? 'default'
                        : suggestion.status === 'Approved'
                        ? 'default'
                        : 'destructive'
                    }
                  >
                    {suggestion.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {suggestion.submitted_by_name && (
                  <div>
                    <span className="text-sm font-medium">Submitted by:</span>{' '}
                    <span className="text-sm">{suggestion.submitted_by_name}</span>
                    {suggestion.submitted_by_email && (
                      <span className="text-sm text-muted-foreground">
                        {' '}
                        ({suggestion.submitted_by_email})
                      </span>
                    )}
                  </div>
                )}

                {suggestion.notes && (
                  <div>
                    <span className="text-sm font-medium">Notes:</span>
                    <p className="text-sm mt-1">{suggestion.notes}</p>
                  </div>
                )}

                {suggestion.rejection_reason && (
                  <Alert variant="destructive">
                    <XCircle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Rejection Reason:</strong> {suggestion.rejection_reason}
                    </AlertDescription>
                  </Alert>
                )}

                {suggestion.status === 'Pending' && (
                  <div className="flex gap-2 pt-4">
                    <Button onClick={() => handleApproveClick(suggestion)} size="sm">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Approve & Edit
                    </Button>
                    <Button
                      onClick={() => handleRejectClick(suggestion)}
                      variant="destructive"
                      size="sm"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Reject
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={approveModalOpen} onOpenChange={setApproveModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Approve Suggestion & Create Ski</DialogTitle>
          </DialogHeader>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="approve_year">Year *</Label>
                <Input
                  id="approve_year"
                  type="number"
                  value={approveFormData.year}
                  onChange={(e) =>
                    setApproveFormData({ ...approveFormData, year: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="approve_brand">Brand *</Label>
                <Input
                  id="approve_brand"
                  value={approveFormData.brand}
                  onChange={(e) =>
                    setApproveFormData({ ...approveFormData, brand: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="approve_ski_name">Ski Name *</Label>
                <Input
                  id="approve_ski_name"
                  value={approveFormData.ski_name}
                  onChange={(e) =>
                    setApproveFormData({ ...approveFormData, ski_name: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="approve_ski_level">Ski Level *</Label>
                <Input
                  id="approve_ski_level"
                  value={approveFormData.ski_level}
                  onChange={(e) =>
                    setApproveFormData({ ...approveFormData, ski_level: e.target.value })
                  }
                  placeholder="e.g., Intermediate–Advanced"
                />
              </div>
              <div>
                <Label htmlFor="approve_type">Type *</Label>
                <Input
                  id="approve_type"
                  value={approveFormData.type}
                  onChange={(e) =>
                    setApproveFormData({ ...approveFormData, type: e.target.value })
                  }
                  placeholder="e.g., All-mountain freeride"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="approve_rating">Rating (Stars) *</Label>
              <Input
                id="approve_rating"
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={approveFormData.rating_stars}
                onChange={(e) =>
                  setApproveFormData({ ...approveFormData, rating_stars: e.target.value })
                }
              />
            </div>

            <div>
              <Label htmlFor="approve_technology">Technology</Label>
              <Textarea
                id="approve_technology"
                value={approveFormData.technology}
                onChange={(e) =>
                  setApproveFormData({ ...approveFormData, technology: e.target.value })
                }
                rows={2}
              />
            </div>

            <div>
              <Label htmlFor="approve_reviews">Reviews</Label>
              <Textarea
                id="approve_reviews"
                value={approveFormData.reviews}
                onChange={(e) =>
                  setApproveFormData({ ...approveFormData, reviews: e.target.value })
                }
                rows={3}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="approve_price_new">Price New</Label>
                <Input
                  id="approve_price_new"
                  type="number"
                  step="0.01"
                  value={approveFormData.price_new}
                  onChange={(e) =>
                    setApproveFormData({ ...approveFormData, price_new: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="approve_price_now">Price Now</Label>
                <Input
                  id="approve_price_now"
                  type="number"
                  step="0.01"
                  value={approveFormData.price_now}
                  onChange={(e) =>
                    setApproveFormData({ ...approveFormData, price_now: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="approve_price_used">Price Used</Label>
                <Input
                  id="approve_price_used"
                  type="number"
                  step="0.01"
                  value={approveFormData.price_used}
                  onChange={(e) =>
                    setApproveFormData({ ...approveFormData, price_used: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveModalOpen(false)} disabled={processing}>
              Cancel
            </Button>
            <Button onClick={handleApproveSubmit} disabled={processing}>
              {processing ? 'Processing...' : 'Approve & Create Ski'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectModalOpen} onOpenChange={setRejectModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Suggestion</DialogTitle>
          </DialogHeader>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div>
              <Label htmlFor="rejection_reason">Reason for Rejection *</Label>
              <Textarea
                id="rejection_reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
                placeholder="Explain why this suggestion is being rejected..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectModalOpen(false)} disabled={processing}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRejectSubmit} disabled={processing}>
              {processing ? 'Processing...' : 'Reject Suggestion'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
