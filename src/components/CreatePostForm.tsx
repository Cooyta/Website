import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Loader2, Upload, Search, X, Tag } from 'lucide-react';

interface CreatePostFormProps {
  onPostCreated: () => void;
  setOpen: (open: boolean) => void;
}

interface TaggedProduct {
  id: string;
  title: string;
  price: number;
  images: string[];
}

export const CreatePostForm = ({ onPostCreated, setOpen }: CreatePostFormProps) => {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [taggedProducts, setTaggedProducts] = useState<TaggedProduct[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [searchResults, setSearchResults] = useState<TaggedProduct[]>([]);
  const [searching, setSearching] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  // Search for products to tag
  useEffect(() => {
    const searchProducts = async () => {
      if (!productSearch.trim() || productSearch.length < 2) {
        setSearchResults([]);
        return;
      }

      setSearching(true);
      try {
        const { data, error } = await supabase
          .from('products')
          .select('id, title, price, images')
          .eq('status', 'active')
          .ilike('title', `%${productSearch}%`)
          .limit(5);

        if (error) throw error;
        setSearchResults(data || []);
      } catch (error) {
        // Product search failed
      } finally {
        setSearching(false);
      }
    };

    const debounceTimer = setTimeout(searchProducts, 300);
    return () => clearTimeout(debounceTimer);
  }, [productSearch]);

  const addTaggedProduct = (product: TaggedProduct) => {
    if (!taggedProducts.find(p => p.id === product.id)) {
      setTaggedProducts(prev => [...prev, product]);
    }
    setProductSearch('');
    setSearchResults([]);
  };

  const removeTaggedProduct = (productId: string) => {
    setTaggedProducts(prev => prev.filter(p => p.id !== productId));
  };

  const handleCreatePost = async () => {
    if (!content.trim() && files.length === 0) {
      toast.error('Post cannot be empty. Add some text or an image.');
      return;
    }
    if (!user) {
        toast.error('You must be logged in to create a post.');
        return;
    }

    setIsSubmitting(true);
    const imageUrls: string[] = [];

    if (files.length > 0) {
      setUploading(true);
      for (const file of files) {
        const fileExt = file.name.split('.').pop();
        const filePath = `${user.id}/${Date.now()}.${fileExt}`;
        const { error: uploadError, data: uploadData } = await supabase.storage
          .from('posts')
          .upload(filePath, file);

        if (uploadError) {
          toast.error(`Failed to upload ${file.name}: ${uploadError.message}`);
          continue; // Skip this file and continue with others
        }
        
        const { data: { publicUrl } } = supabase.storage.from('posts').getPublicUrl(filePath);
        imageUrls.push(publicUrl);
      }
      setUploading(false);
    }

    // Create the post
    const { data: postData, error: postError } = await supabase
      .from('posts')
      .insert({
        user_id: user.id,
        content,
        images: imageUrls,
      })
      .select()
      .single();

    if (postError) {
      toast.error('Failed to create post. Please try again.');
      setIsSubmitting(false);
      return;
    }

    // Add product tags if unknown
    if (taggedProducts.length > 0 && postData) {
      const tagInserts = taggedProducts.map(product => ({
        post_id: postData.id,
        product_id: product.id,
        x_position: 0, // Default position, could be enhanced with image tagging
        y_position: 0,
      }));

      const { error: tagError } = await supabase
        .from('post_product_tags')
        .insert(tagInserts);

      if (tagError) {
        // Tag creation failed, but post was created successfully
      }
    }

    setIsSubmitting(false);
    toast.success('Post created successfully!');
    onPostCreated();
    setOpen(false);
    setContent('');
    setFiles([]);
    setTaggedProducts([]);
  };

  return (
    <div className="space-y-4">
      <Textarea
        placeholder="What's on your mind?"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={5}
      />

      <div className="space-y-2">
        <Label htmlFor="post-images">Images</Label>
        <Input id="post-images" type="file" multiple onChange={handleFileChange} />
      </div>
      {files.length > 0 && (
        <div className="text-sm text-muted-foreground">
          {files.length} file(s) selected.
        </div>
      )}

      {/* Product Tagging */}
      <div className="space-y-2">
        <Label>Tag Products (Optional)</Label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products to tag..."
            value={productSearch}
            onChange={(e) => setProductSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <Card className="max-h-40 overflow-y-auto">
            <CardContent className="p-2">
              {searchResults.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center gap-2 p-2 hover:bg-muted cursor-pointer rounded"
                  onClick={() => addTaggedProduct(product)}
                >
                  <img
                    src={product.images?.[0] || '/placeholder.svg'}
                    alt={product.title}
                    className="w-8 h-8 object-cover rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{product.title}</p>
                    <p className="text-xs text-muted-foreground">${product.price}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Tagged Products */}
        {taggedProducts.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {taggedProducts.map((product) => (
              <Badge key={product.id} variant="secondary" className="gap-1">
                <Tag className="h-3 w-3" />
                {product.title}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 hover:bg-transparent"
                  onClick={() => removeTaggedProduct(product.id)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      <Button onClick={handleCreatePost} disabled={isSubmitting || uploading} className="w-full">
        {(isSubmitting || uploading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {uploading ? 'Uploading images...' : isSubmitting ? 'Posting...' : 'Create Post'}
      </Button>
    </div>
  );
};
