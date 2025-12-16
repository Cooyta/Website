// src/pages/CategoriesPage.tsx

import { Link } from "react-router-dom";
import { useRootCategories } from "@/hooks/useCategories";

export default function CategoriesPage() {
  const { categories: rootCategories, loading, error } = useRootCategories();

  if (loading) return <div>Loading categories...</div>;
  if (error) return <div>Error loading categories: {error.message}</div>;

  if (rootCategories.length === 0) {
    return <div>No categories available.</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Browse Categories</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rootCategories.map((cat) => (
          <div key={cat.id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
            <Link to={`/categories/${cat.slug}`} className="text-xl font-semibold hover:text-primary">
              {cat.name}
            </Link>
            {cat.description && (
              <p className="text-muted-foreground mt-2 text-sm">{cat.description}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
