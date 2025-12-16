// src/pages/SubCategoriesPage.tsx

import { useParams, Link } from "react-router-dom";
import { useCategoryByPath, useCategoryChildren, getCategoryPathFromSlugs } from "@/hooks/useCategories";

export default function SubCategoriesPage() {
  const { categoryName } = useParams();

  // Build category path from URL slug
  const categoryPath = categoryName ? getCategoryPathFromSlugs([categoryName]) : null;

  // Get category by path
  const { category: selectedCategory, loading: categoryLoading, error: categoryError } = useCategoryByPath(categoryPath);

  // Get children for navigation
  const { children: subcategories, loading: subsLoading, error: subsError } = useCategoryChildren(
    selectedCategory?.id || null
  );

  if (categoryLoading || subsLoading) return <div>Loading...</div>;
  if (categoryError) return <div>Error loading category: {categoryError.message}</div>;
  if (subsError) return <div>Error loading subcategories: {subsError.message}</div>;

  if (!selectedCategory) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold">Category Not Found</h1>
        <p>The requested category does not exist.</p>
        <Link to="/categories" className="text-primary hover:underline">Browse all categories</Link>
      </div>
    );
  }

  if (!subcategories || subcategories.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold">{selectedCategory.name}</h1>
        <p>No subcategories found.</p>
        <Link to={`/categories/${selectedCategory.slug}`} className="text-primary hover:underline">
          Browse products in this category
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">{selectedCategory.name}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subcategories.map((sub) => {
          const subPath = `${selectedCategory.path}.${sub.slug}`;
          const subUrl = `/categories/${subPath.replace(/\./g, '/')}`;
          return (
            <div key={sub.id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
              <Link to={subUrl} className="text-xl font-semibold hover:text-primary">
                {sub.name}
              </Link>
              {sub.description && (
                <p className="text-muted-foreground mt-2 text-sm">{sub.description}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
