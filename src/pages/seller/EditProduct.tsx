import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ProductForm } from '@/components/ProductForm';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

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

const EditProduct = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) {
        setLoading(false);
        setError("No product ID provided.");
        return;
      }

      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        if (!data) throw new Error("Product not found.");

        setProduct(data);
      } catch (err: unknown) {
        setError((err as Error).message || "Failed to fetch product details.");
        toast.error((err as Error).message || "Failed to fetch product details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return <div className="w-full px-4 sm:px-6 lg:px-8 py-8 text-center">Loading product...</div>;
  }

  if (error) {
    return <div className="w-full px-4 sm:px-6 lg:px-8 py-8 text-center text-red-500">{error}</div>;
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-6">Edit Product</h1>
      <ProductForm product={product} />
    </div>
  );
};

export default EditProduct;
