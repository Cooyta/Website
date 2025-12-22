// src/pages/CategoriesPage.tsx

import { Link } from "react-router-dom";
import { useRootCategories, useCategoryChildren } from "@/hooks/useCategories";
import { ChevronRight, Grid3x3 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function CategoriesPage() {
  const { categories: rootCategories, loading, error } = useRootCategories();

  if (loading) return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    </div>
  );

  if (error) return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-destructive mb-2">Error Loading Categories</h2>
        <p className="text-muted-foreground">{error.message}</p>
      </div>
    </div>
  );

  if (rootCategories.length === 0) {
    return (
      <div className="max-w-7xl mx-auto p-8">
        <div className="text-center py-12">
          <Grid3x3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-semibold mb-2">No Categories Available</h2>
          <p className="text-muted-foreground">Categories will be available once the database is seeded.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-8 space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Browse Categories</h1>
        <p className="text-xl text-muted-foreground mb-8">
          Discover handmade products across our hierarchical category system
        </p>
        <div className="flex justify-center gap-4 text-sm text-muted-foreground">
          <Badge variant="outline">Categories → Subcategories → Segments → Subsegments</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rootCategories.map((cat) => (
          <CategoryCard key={cat.id} category={cat} />
        ))}
      </div>

      <div className="text-center mt-12">
        <div className="inline-flex items-center gap-2 text-sm text-muted-foreground bg-muted px-4 py-2 rounded-full">
          <span>🔧 Database Status:</span>
          <Badge variant={rootCategories.length > 0 ? "default" : "secondary"}>
            {rootCategories.length > 0 ? `${rootCategories.length} Categories Loaded` : "No Categories"}
          </Badge>
        </div>
      </div>
    </div>
  );
}

function CategoryCard({ category }: { category: { id: string; name: string; slug: string; description?: string } }) {
  const { children: subcategories } = useCategoryChildren(category.id);

  return (
    <Card className="hover:shadow-lg transition-all duration-200 group cursor-pointer">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl group-hover:text-primary transition-colors">
            <Link to={`/categories/${category.slug}`} className="flex items-center gap-2">
              {category.name}
              <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            {subcategories.length} sub
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {category.description && (
          <CardDescription className="mb-4">{category.description}</CardDescription>
        )}

        {subcategories.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Popular Subcategories:</h4>
            <div className="flex flex-wrap gap-1">
              {subcategories.slice(0, 3).map((sub) => (
                <Link
                  key={sub.id}
                  to={`/categories/${category.slug}/${sub.slug}`}
                  className="text-xs bg-secondary hover:bg-secondary/80 px-2 py-1 rounded-md transition-colors"
                >
                  {sub.name}
                </Link>
              ))}
              {subcategories.length > 3 && (
                <span className="text-xs text-muted-foreground px-2 py-1">
                  +{subcategories.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
