// src/pages/CategoryProductsPage.tsx

import { useParams } from "react-router-dom";
import { useCategories, useCategoryChildren } from "@/hooks/useCategories";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  image_url?: string;
  category_id?: string;
  category_path?: string;
  description?: string;
}

export default function CategoryProductsPage() {
  const { categoryName, subCategoryName, segmentName, subsegmentName } = useParams();

  const { categories, loading: rootLoading } = useCategories();

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const selectedCategory = categories.find(
    (cat) =>
      cat.slug === categoryName ||
      cat.name.toLowerCase().replace(/\s+/g, "-") === categoryName
  );

  const { children: subcategories } = useCategoryChildren(selectedCategory?.id || null);

  const selectedSubCategory =
    subCategoryName &&
    subcategories?.find(
      (sub) =>
        sub.slug === subCategoryName ||
        sub.name.toLowerCase().replace(/\s+/g, "-") === subCategoryName
    );

  const { children: segments } = useCategoryChildren(selectedSubCategory?.id || null);

  const selectedSegment =
    segmentName &&
    segments?.find(
      (seg) =>
        seg.slug === segmentName ||
        seg.name.toLowerCase().replace(/\s+/g, "-") === segmentName
    );

  const { children: subsegments } = useCategoryChildren(selectedSegment?.id || null);

  const selectedSubsegment =
    subsegmentName &&
    subsegments?.find(
      (ss) =>
        ss.slug === subsegmentName ||
        ss.name.toLowerCase().replace(/\s+/g, "-") === subsegmentName
    );

  const finalCategory =
    selectedSubsegment ||
    selectedSegment ||
    selectedSubCategory ||
    selectedCategory;

  if (rootLoading) return <div>Loading...</div>;

  if (!selectedCategory) return <div>Category not found</div>;

  useEffect(() => {
    const loadProducts = async () => {
      setLoadingProducts(true);

      const path = finalCategory?.path;

      if (!path) {
        setProducts([]);
        setLoadingProducts(false);
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .like("category_path", `${path}%`)
        .order("created_at", { ascending: false });

      if (!error && data) {
        setProducts(data as Product[]);
      } else {
        setProducts([]);
      }

      setLoadingProducts(false);
    };

    loadProducts();
  }, [finalCategory?.path]);

  return (
    <div>
      <h1>{finalCategory?.name ?? "Loading..."}</h1>

      {loadingProducts ? (
        <div>Loading products...</div>
      ) : products.length === 0 ? (
        <div>No products found.</div>
      ) : (
        <ul>
          {products.map((p) => (
            <li key={p.id}>
              {p.name} — ${p.price}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
