// src/pages/CategoryProductsPage.tsx

import { useParams, Link } from "react-router-dom";
import { useCategories, useCategoryChildren, useCategoryByPath, getCategoryPathFromSlugs } from "@/hooks/useCategories";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState, useMemo } from "react";

interface Product {
  id: string;
  title: string;
  slug?: string;
  price: number;
  image_url?: string;
  category_path?: string;
  description?: string;
}

export default function CategoryProductsPage() {
  const { categoryName, subCategoryName, segmentName, subsegmentName } = useParams();

  const { categories, loading: rootLoading, error: rootError } = useCategories();
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Build the full category path from URL slugs
  const categoryPath = useMemo(() => {
    const slugs = [categoryName, subCategoryName, segmentName, subsegmentName].filter(Boolean) as string[];
    return getCategoryPathFromSlugs(slugs);
  }, [categoryName, subCategoryName, segmentName, subsegmentName]);

  // Get category by path
  const { category: selectedCategory, loading: categoryLoading, error: categoryError } = useCategoryByPath(categoryPath);

  // Get children for navigation
  const { children: subcategories } = useCategoryChildren(selectedCategory?.id || null);

  // Build breadcrumb navigation
  const breadcrumbPath = useMemo(() => {
    if (!selectedCategory) return [];

    const pathParts = selectedCategory.path.split('.');
    const breadcrumbs: { name: string; path: string }[] = [];

    for (let i = 0; i < pathParts.length; i++) {
      const partialPath = pathParts.slice(0, i + 1).join('.');
      const category = categories.find(c => c.path === partialPath);
      if (category) {
        breadcrumbs.push({
          name: category.name,
          path: `/categories/${partialPath.replace(/\./g, '/')}`
        });
      }
    }

    return breadcrumbs;
  }, [selectedCategory, categories]);

  useEffect(() => {
    const loadProducts = async () => {
      if (!categoryPath) {
        setProducts([]);
        setLoadingProducts(false);
        return;
      }

      try {
        setLoadingProducts(true);
        setError(null);

        // Use ltree path matching for hierarchical queries
        // Since Supabase's .or() doesn't support complex raw SQL, use filter with RPC approach
        // For now, use a simpler query that matches the category path directly
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("status", "active")
          .filter("category_path", "eq", categoryPath)
          .order("created_at", { ascending: false });

        if (error) {
          throw error;
        }

        setProducts(data as Product[]);
      } catch (err) {
        setError(err as Error);
        setProducts([]);
      } finally {
        setLoadingProducts(false);
      }
    };

    loadProducts();
  }, [categoryPath]);

  if (rootLoading || categoryLoading) return <div>Loading...</div>;
  if (rootError) return <div>Error loading categories: {rootError.message}</div>;
  if (categoryError) return <div>Category not found</div>;

  if (!selectedCategory) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold">Category Not Found</h1>
        <p>The requested category does not exist.</p>
        <Link to="/categories" className="text-primary hover:underline">Browse all categories</Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb navigation */}
      <div className="mb-4">
        <Link to="/categories" className="text-muted-foreground hover:text-primary">Categories</Link>
        {breadcrumbPath.map((crumb, index) => (
          <span key={crumb.path}>
            <span className="mx-2">/</span>
            {index < breadcrumbPath.length - 1 ? (
              <Link to={crumb.path} className="text-muted-foreground hover:text-primary">{crumb.name}</Link>
            ) : (
              <span className="font-semibold">{crumb.name}</span>
            )}
          </span>
        ))}
      </div>

      <h1 className="text-3xl font-bold mb-6">{selectedCategory.name}</h1>

      {selectedCategory.description && (
        <p className="text-muted-foreground mb-8">{selectedCategory.description}</p>
      )}

      {/* Subcategories navigation */}
      {subcategories.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Subcategories</h2>
          <div className="flex flex-wrap gap-2">
            {subcategories.map((sub) => {
              const subPath = `${selectedCategory.path}.${sub.slug}`;
              const subUrl = `/categories/${subPath.replace(/\./g, '/')}`;
              return (
                <Link
                  key={sub.id}
                  to={subUrl}
                  className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  {sub.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Products */}
      {loadingProducts ? (
        <div>Loading products...</div>
      ) : error ? (
        <div className="text-red-500">Error loading products: {error.message}</div>
      ) : products.length === 0 ? (
        <div>No products found in this category.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <div key={p.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
              <h3 className="font-semibold mb-2">{p.title}</h3>
              <p className="text-primary font-bold">${p.price}</p>
              {p.description && (
                <p className="text-sm text-muted-foreground mt-2">{p.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
