import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Search, Plus, Clock, DollarSign } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { SEO } from '@/components/SEO';

interface Service {
  id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  tags: string[];
  delivery_time_days: number;
  revision_count: number;
  category_path: string[];
  seller_id: string;
  profiles: {
    username: string;
    display_name: string;
    avatar_url?: string;
  };
}

const Services = () => {
  const { user } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showCreateRequest, setShowCreateRequest] = useState(false);
  const [requestForm, setRequestForm] = useState({
    title: '',
    description: '',
    budget: '',
    deadline: '',
    attachments: [] as string[]
  });

  const fetchServices = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('services')
      .select(`
        *,
        profiles!services_account_id_fkey (
          username,
          display_name,
          avatar_url
        )
      `)
      .order('created_at', { ascending: false });

    if (searchTerm) {
      query = query.or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`);
    }

    if (categoryFilter !== 'all') {
      query = query.contains('category_path', [categoryFilter]);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching services:', error);
      toast.error('Failed to load services');
    } else {
      setServices(data || []);
    }
    setLoading(false);
  }, [searchTerm, categoryFilter]);

  useEffect(() => {
    fetchServices();
  }, [searchTerm, categoryFilter, fetchServices]);

  const handleCreateRequest = async () => {
    if (!requestForm.description.trim()) {
      toast.error('Please provide a description');
      return;
    }

    try {
      const { data, error } = await supabase.rpc('create_service_request', {
        description_param: requestForm.description,
        budget_param: requestForm.budget ? parseFloat(requestForm.budget) : null,
        deadline_param: requestForm.deadline ? new Date(requestForm.deadline).toISOString() : null,
        attachments_param: requestForm.attachments
      });

      if (error) throw error;

      toast.success('Service request created successfully!');
      setShowCreateRequest(false);
      setRequestForm({ title: '', description: '', budget: '', deadline: '', attachments: [] });
    } catch (error: unknown) {
      console.error('Error creating request:', error);
      toast.error((error as Error).message || 'Failed to create request');
    }
  };

  const categories = [
    'all',
    'web-development',
    'graphic-design',
    'writing',
    'marketing',
    'video-editing',
    'music-production',
    'photography',
    'other'
  ];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <SEO 
        title="Services Marketplace"
        description="Find and hire professional services from verified providers. Browse our curated marketplace of skilled freelancers and service providers."
      />
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Search className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Services Marketplace</h1>
        </div>
        <Dialog open={showCreateRequest} onOpenChange={setShowCreateRequest}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Post Service Request
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Service Request</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the service you need..."
                  value={requestForm.description}
                  onChange={(e) => setRequestForm(prev => ({ ...prev, description: e.target.value }))}
                  rows={4}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="budget">Budget (optional)</Label>
                  <Input
                    id="budget"
                    type="number"
                    placeholder="0.00"
                    value={requestForm.budget}
                    onChange={(e) => setRequestForm(prev => ({ ...prev, budget: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="deadline">Deadline (optional)</Label>
                  <Input
                    id="deadline"
                    type="datetime-local"
                    value={requestForm.deadline}
                    onChange={(e) => setRequestForm(prev => ({ ...prev, deadline: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowCreateRequest(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateRequest}>
                  Create Request
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="flex-1">
          <Input
            placeholder="Search services..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map(category => (
              <SelectItem key={category} value={category}>
                {category === 'all' ? 'All Categories' : category.replace('-', ' ')}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-6 bg-gray-200 rounded"></div>
              </CardHeader>
              <CardContent>
                <div className="h-16 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="text-center py-12">
          <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No services found</h3>
          <p className="text-muted-foreground mb-4">Try adjusting your search or filters.</p>
          <Button onClick={() => setShowCreateRequest(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Post Your Own Request
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <Card key={service.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2">{service.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      by {service.profiles?.display_name || service.profiles?.username}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">
                      ${service.price}
                    </p>
                    <p className="text-xs text-muted-foreground">starting price</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                  {service.description}
                </p>

                <div className="flex items-center gap-4 mb-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {service.delivery_time_days} days
                  </div>
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-4 w-4" />
                    {service.revision_count} revisions
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mb-4">
                  {service.tags.slice(0, 3).map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {service.tags.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{service.tags.length - 3} more
                    </Badge>
                  )}
                </div>

                <Button className="w-full" variant="outline">
                  View Details
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Services;