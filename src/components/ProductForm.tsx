import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Loader2, Upload, X } from 'lucide-react';
import { useRootCategories, useCategoryChildren, Category, useCategoryLevelsFromPath } from '@/hooks/useCategories';

interface Product {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  category_path: string;
  stock_quantity: number;
  is_available: boolean;
  type: 'physical' | 'digital' | 'service';
  condition: 'new' | 'used' | 'refurbished' | 'handmade';
  material?: string;
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
    unit: string;
  };
  images: string[];
  videos?: string[];
  attributes: Record<string, unknown>;
  seo_title?: string;
  seo_description?: string;
  tags: string[];
  featured_until?: string;
  status: 'draft' | 'active' | 'paused' | 'archived';
  created_at: string;
  updated_at: string;
}

interface ProductFormProps {
  product?: Product;
}

export const ProductForm = ({ product }: ProductFormProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    stock_quantity: '',
    category_path: '',
    type: 'physical' as 'physical' | 'digital' | 'service',
    condition: 'new' as 'new' | 'used' | 'refurbished' | 'handmade',
    material: '',
    weight: '',
    dimensions: {
      length: '',
      width: '',
      height: '',
      unit: 'cm'
    },
    images: [] as string[],
    videos: [] as string[],
    attributes: {} as Record<string, unknown>,
    seo_title: '',
    seo_description: '',
    tags: [] as string[],
    featured_until: '',
    status: 'draft' as 'draft' | 'active' | 'paused' | 'archived',
  });
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  // State for dynamic 4-level category dropdowns
  const [selectedLevel1Id, setSelectedLevel1Id] = useState<string | null>(null);
  const [selectedLevel2Id, setSelectedLevel2Id] = useState<string | null>(null);
  const [selectedLevel3Id, setSelectedLevel3Id] = useState<string | null>(null);
  const [selectedLevel4Id, setSelectedLevel4Id] = useState<string | null>(null);
  const [selectedMaterial, setSelectedMaterial] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<'physical' | 'digital' | 'service'>('physical');
  const [selectedCondition, setSelectedCondition] = useState<'new' | 'used' | 'refurbished' | 'handmade'>('new');

  // Fetch data from database using the new hooks
  const { categories: level1Categories, loading: level1Loading, error: level1Error } = useRootCategories();
  const { children: level2Categories, loading: level2Loading, error: level2Error } = useCategoryChildren(selectedLevel1Id);
  const { children: level3Categories, loading: level3Loading, error: level3Error } = useCategoryChildren(selectedLevel2Id);
  const { children: level4Categories, loading: level4Loading, error: level4Error } = useCategoryChildren(selectedLevel3Id);

  // Initialize category levels from category_path when editing
  const categoryLevels = useCategoryLevelsFromPath(formData.category_path);

  // Clear child selections when parent changes
  useEffect(() => {
    setSelectedLevel2Id(null);
    setSelectedLevel3Id(null);
    setSelectedLevel4Id(null);
  }, [selectedLevel1Id]);

  useEffect(() => {
    setSelectedLevel3Id(null);
    setSelectedLevel4Id(null);
  }, [selectedLevel2Id]);

  useEffect(() => {
    setSelectedLevel4Id(null);
  }, [selectedLevel3Id]);

  useEffect(() => {
    if (product) {
      setFormData({
        title: product.title || '',
        description: product.description || '',
        price: product.price?.toString() || '',
        stock_quantity: product.stock_quantity?.toString() || '',
        category_path: product.category_path || '',
        type: product.type || 'physical',
        condition: product.condition || 'new',
        material: product.material || '',
        weight: product.weight?.toString() || '',
        dimensions: product.dimensions ? {
          length: product.dimensions.length?.toString() || '',
          width: product.dimensions.width?.toString() || '',
          height: product.dimensions.height?.toString() || '',
          unit: product.dimensions.unit || 'cm'
        } : { length: '', width: '', height: '', unit: 'cm' },
        images: product.images || [],
        videos: product.videos || [],
        attributes: product.attributes || {},
        seo_title: product.seo_title || '',
        seo_description: product.seo_description || '',
        tags: product.tags || [],
        featured_until: product.featured_until || '',
        status: product.status || 'draft',
      });

      // Initialize category selection based on category_path
      if (categoryLevels.level1) setSelectedLevel1Id(categoryLevels.level1.id);
      if (categoryLevels.level2) setSelectedLevel2Id(categoryLevels.level2.id);
      if (categoryLevels.level3) setSelectedLevel3Id(categoryLevels.level3.id);
      if (categoryLevels.level4) setSelectedLevel4Id(categoryLevels.level4.id);

      setSelectedMaterial(product.material || null);
      setSelectedType(product.type || 'physical');
      setSelectedCondition(product.condition || 'new');
    }
  }, [product, categoryLevels]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const handleImageUpload = async () => {
    const imageUrls: string[] = [];

    if (files.length > 0) {
      setUploading(true);
      for (const file of files) {
        const fileExt = file.name.split('.').pop();
        const filePath = `${user?.id}/products/${Date.now()}.${fileExt}`;
        const { error: uploadError, data: uploadData } = await supabase.storage
          .from('products')
          .upload(filePath, file);

        if (uploadError) {
          toast.error(`Failed to upload ${file.name}: ${uploadError.message}`);
          continue;
        }

        const { data: { publicUrl } } = supabase.storage.from('products').getPublicUrl(filePath);
        imageUrls.push(publicUrl);
      }
      setUploading(false);
      return imageUrls;
    }
    return [];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('You must be logged in.');
      return;
    }

    setIsSubmitting(true);

    const uploadedImageUrls = await handleImageUpload();
    const allImageUrls = [...formData.images, ...uploadedImageUrls];

    // Get category information for storage
    const deepestCategoryId = selectedLevel4Id || selectedLevel3Id || selectedLevel2Id || selectedLevel1Id;
    const deepestCategory = level4Categories.find(c => c.id === selectedLevel4Id) ||
                           level3Categories.find(c => c.id === selectedLevel3Id) ||
                           level2Categories.find(c => c.id === selectedLevel2Id) ||
                           level1Categories.find(c => c.id === selectedLevel1Id);

      // Build category path from selected categories
      let categoryPath = '';
      if (deepestCategory) {
        categoryPath = deepestCategory.path;
      }

      const productData = {
        seller_id: user.id,
        title: formData.title,
        description: formData.description,
        price: parseFloat(formData.price),
        currency: 'USD',
        category_path: categoryPath,
        stock_quantity: parseInt(formData.stock_quantity, 10),
        is_available: true,
        type: formData.type,
        condition: formData.condition,
        material: formData.material || undefined,
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        dimensions: formData.dimensions.length && formData.dimensions.width && formData.dimensions.height ? {
          length: parseFloat(formData.dimensions.length),
          width: parseFloat(formData.dimensions.width),
          height: parseFloat(formData.dimensions.height),
          unit: formData.dimensions.unit
        } : undefined,
        images: allImageUrls,
        videos: formData.videos,
        attributes: formData.attributes as Record<string, unknown>,
        seo_title: formData.seo_title || undefined,
        seo_description: formData.seo_description || undefined,
        tags: formData.tags,
        featured_until: formData.featured_until ? new Date(formData.featured_until).toISOString() : undefined,
        status: formData.status,
      };

    let error;
    if (product) {
      // Update existing product
      const { error: updateError } = await supabase
        .from('products')
        .update(productData)
        .eq('id', product.id);
      error = updateError;
    } else {
      // Create new product
      const { error: insertError } = await supabase
        .from('products')
        .insert({ ...productData, created_at: new Date().toISOString() });
      error = insertError;
    }

    setIsSubmitting(false);

    if (error) {
      toast.error(`Failed to ${product ? 'update' : 'create'} product.`);
    } else {
      toast.success(`Product ${product ? 'updated' : 'created'} successfully!`);
      navigate('/seller/dashboard');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title">Product Title</Label>
            <Input id="title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required rows={5} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Pricing & Inventory</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="price">Price ($)</Label>
            <Input id="price" type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required />
          </div>
          <div>
            <Label htmlFor="stock_quantity">Stock Quantity</Label>
            <Input id="stock_quantity" type="number" value={formData.stock_quantity} onChange={e => setFormData({...formData, stock_quantity: e.target.value})} required />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Product Details</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="type">Product Type</Label>
            <Select value={selectedType} onValueChange={(value: 'physical' | 'digital' | 'service') => {
              setSelectedType(value);
              setFormData({...formData, type: value});
            }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="physical">Physical Product</SelectItem>
                <SelectItem value="digital">Digital Product</SelectItem>
                <SelectItem value="service">Service</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="condition">Condition</Label>
            <Select value={selectedCondition} onValueChange={(value: 'new' | 'used' | 'refurbished' | 'handmade') => {
              setSelectedCondition(value);
              setFormData({...formData, condition: value});
            }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="used">Used</SelectItem>
                <SelectItem value="refurbished">Refurbished</SelectItem>
                <SelectItem value="handmade">Handmade</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="weight">Weight (grams)</Label>
            <Input id="weight" type="number" step="0.01" value={formData.weight} onChange={e => setFormData({...formData, weight: e.target.value})} />
          </div>
        </CardContent>
      </Card>

      {selectedType === 'physical' && (
        <Card>
          <CardHeader><CardTitle>Dimensions</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="length">Length</Label>
              <Input id="length" type="number" step="0.01" value={formData.dimensions.length} onChange={e => setFormData({...formData, dimensions: {...formData.dimensions, length: e.target.value}})} />
            </div>
            <div>
              <Label htmlFor="width">Width</Label>
              <Input id="width" type="number" step="0.01" value={formData.dimensions.width} onChange={e => setFormData({...formData, dimensions: {...formData.dimensions, width: e.target.value}})} />
            </div>
            <div>
              <Label htmlFor="height">Height</Label>
              <Input id="height" type="number" step="0.01" value={formData.dimensions.height} onChange={e => setFormData({...formData, dimensions: {...formData.dimensions, height: e.target.value}})} />
            </div>
            <div>
              <Label htmlFor="unit">Unit</Label>
              <Select value={formData.dimensions.unit} onValueChange={(value) => setFormData({...formData, dimensions: {...formData.dimensions, unit: value}})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cm">cm</SelectItem>
                  <SelectItem value="in">in</SelectItem>
                  <SelectItem value="mm">mm</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Categorization</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {/* Level 1: Root Categories */}
          <div>
            <Label htmlFor="level1">Category</Label>
            <Select
              value={selectedLevel1Id || ''}
              onValueChange={(value) => {
                setSelectedLevel1Id(value);
                // Clear all deeper levels and set category_path to level 1
                const category = level1Categories.find(c => c.id === value);
                setFormData(prev => ({
                  ...prev,
                  category_path: category?.path || ''
                }));
              }}
              disabled={level1Loading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {level1Categories.map(category => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Level 2: Subcategories - Only show if Level 1 is selected */}
          {selectedLevel1Id && (
            <div>
              <Label htmlFor="level2">Subcategory</Label>
              <Select
                value={selectedLevel2Id || ''}
                onValueChange={(value) => {
                  setSelectedLevel2Id(value);
                  // Set category_path to level 2 if no deeper levels
                  const category = level2Categories.find(c => c.id === value);
                  setFormData(prev => ({
                    ...prev,
                    category_path: level3Categories.length === 0 ? (category?.path || '') : prev.category_path
                  }));
                }}
                disabled={level2Loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a subcategory" />
                </SelectTrigger>
                <SelectContent>
                  {level2Categories.map(category => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Level 3: Segments - Only show if Level 2 is selected */}
          {selectedLevel2Id && level3Categories.length > 0 && (
            <div>
              <Label htmlFor="level3">Segment</Label>
              <Select
                value={selectedLevel3Id || ''}
                onValueChange={(value) => {
                  setSelectedLevel3Id(value);
                  // Set category_path to level 3 if no deeper levels
                  const category = level3Categories.find(c => c.id === value);
                  setFormData(prev => ({
                    ...prev,
                    category_path: level4Categories.length === 0 ? (category?.path || '') : prev.category_path
                  }));
                }}
                disabled={level3Loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a segment" />
                </SelectTrigger>
                <SelectContent>
                  {level3Categories.map(category => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Level 4: Subsegments - Only show if Level 3 is selected */}
          {selectedLevel3Id && level4Categories.length > 0 && (
            <div>
              <Label htmlFor="level4">Subsegment</Label>
              <Select
                value={selectedLevel4Id || ''}
                onValueChange={(value) => {
                  setSelectedLevel4Id(value);
                  // Set category_path to level 4 (deepest)
                  const category = level4Categories.find(c => c.id === value);
                  setFormData(prev => ({
                    ...prev,
                    category_path: category?.path || ''
                  }));
                }}
                disabled={level4Loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a subsegment" />
                </SelectTrigger>
                <SelectContent>
                  {level4Categories.map(category => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label htmlFor="material">Material</Label>
            <Select
              value={selectedMaterial || ''}
              onValueChange={value => {
                setSelectedMaterial(value);
                setFormData(prev => ({ ...prev, material: value }));
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a material" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Plastic">Plastic</SelectItem>
                <SelectItem value="Metal">Metal</SelectItem>
                <SelectItem value="Wood">Wood</SelectItem>
                <SelectItem value="Fabric">Fabric</SelectItem>
                <SelectItem value="Glass">Glass</SelectItem>
                <SelectItem value="Ceramic">Ceramic</SelectItem>
                <SelectItem value="Leather">Leather</SelectItem>
                <SelectItem value="Rubber">Rubber</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>SEO & Additional Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="seo_title">SEO Title</Label>
            <Input id="seo_title" value={formData.seo_title} onChange={e => setFormData({...formData, seo_title: e.target.value})} />
          </div>
          <div>
            <Label htmlFor="seo_description">SEO Description</Label>
            <Textarea id="seo_description" value={formData.seo_description} onChange={e => setFormData({...formData, seo_description: e.target.value})} rows={3} />
          </div>
          <div>
            <Label htmlFor="featured_until">Featured Until (optional)</Label>
            <Input id="featured_until" type="datetime-local" value={formData.featured_until} onChange={e => setFormData({...formData, featured_until: e.target.value})} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Images</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            {formData.images.map((url, index) => (
              <div key={index} className="relative">
                <img src={url} alt={`Product image ${index + 1}`} className="w-full h-auto rounded-md" />
              </div>
            ))}
          </div>
          <div>
            <Label htmlFor="product-images">Upload New Images</Label>
            <Input id="product-images" type="file" multiple onChange={handleFileChange} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={() => navigate('/seller/dashboard')}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting || uploading}>
          {(isSubmitting || uploading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSubmitting ? 'Saving...' : (product ? 'Save Changes' : 'Create Product')}
        </Button>
      </div>
    </form>
  );
};
