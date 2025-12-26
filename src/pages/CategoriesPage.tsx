// src/pages/CategoriesPage.tsx

import { Link } from "react-router-dom";
import { useRootCategories } from "@/hooks/useCategories";
import { ChevronRight, Grid3x3 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function CategoriesPage() {
  const { categories: rootCategories, loading, error } = useRootCategories();

  if (loading) return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    </div>
  );

  if (error) return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-destructive mb-2">Error Loading Categories</h2>
        <p className="text-muted-foreground">{error.message}</p>
      </div>
    </div>
  );

  if (rootCategories.length === 0) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <Grid3x3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-semibold mb-2">No Categories Available</h2>
          <p className="text-muted-foreground">Categories will be available once the database is seeded.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Browse Categories</h1>
        <p className="text-xl text-muted-foreground mb-8">
          Discover handmade products across our hierarchical category system
        </p>
        <div className="flex justify-center gap-4 text-sm text-muted-foreground">
          <span>Categories → Subcategories → Segments → Subsegments</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rootCategories.map((cat) => (
          <CategoryCard key={cat.id} category={cat} />
        ))}
      </div>


    </div>
  );
}

function CategoryCard({ category }: { category: { id: string; name: string; slug: string; description?: string } }) {
  return (
    <Card className="hover:shadow-lg transition-all duration-200 group cursor-pointer">
      <CardHeader className="pb-3">
        <CardTitle className="text-xl group-hover:text-primary transition-colors">
          <Link to={`/categories/${category.slug}`} className="flex items-center gap-2">
            {category.name}
            <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {category.description && (
          <CardDescription>{category.description}</CardDescription>
        )}
      </CardContent>
    </Card>
  );
}
