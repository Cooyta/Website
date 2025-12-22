// src/pages/SubCategoriesPage.tsx

import { useParams, Link } from "react-router-dom";
import { useCategoryByPath, useCategoryChildren, getCategoryPathFromSlugs } from "@/hooks/useCategories";
import { ChevronRight, ArrowLeft, Grid3x3 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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

  if (categoryLoading || subsLoading) return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    </div>
  );

  if (categoryError) return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-destructive mb-2">Error Loading Category</h2>
        <p className="text-muted-foreground">{categoryError.message}</p>
        <Link to="/categories">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Categories
          </Button>
        </Link>
      </div>
    </div>
  );

  if (subsError) return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-destructive mb-2">Error Loading Subcategories</h2>
        <p className="text-muted-foreground">{subsError.message}</p>
      </div>
    </div>
  );

  if (!selectedCategory) {
    return (
      <div className="max-w-7xl mx-auto p-8">
        <div className="text-center py-12">
          <Grid3x3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-semibold mb-2">Category Not Found</h2>
          <p className="text-muted-foreground mb-4">The requested category does not exist.</p>
          <Link to="/categories">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Browse All Categories
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!subcategories || subcategories.length === 0) {
    return (
      <div className="max-w-7xl mx-auto p-8">
        <div className="space-y-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/categories" className="hover:text-primary">Categories</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="font-medium text-foreground">{selectedCategory.name}</span>
          </div>

          <div className="text-center py-12">
            <Grid3x3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h1 className="text-3xl font-bold mb-4">{selectedCategory.name}</h1>
            {selectedCategory.description && (
              <p className="text-xl text-muted-foreground mb-8">{selectedCategory.description}</p>
            )}
            <p className="text-muted-foreground mb-6">No subcategories available yet.</p>
            <Link to={`/categories/${selectedCategory.slug}/products`}>
              <Button size="lg">
                Browse Products in {selectedCategory.name}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-8 space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/categories" className="hover:text-primary">Categories</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="font-medium text-foreground">{selectedCategory.name}</span>
      </div>

      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">{selectedCategory.name} Subcategories</h1>
        {selectedCategory.description && (
          <p className="text-xl text-muted-foreground mb-6">{selectedCategory.description}</p>
        )}
        <Badge variant="outline" className="text-sm">
          {subcategories.length} subcategories available
        </Badge>
      </div>

      {/* Subcategories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subcategories.map((sub) => (
          <SubCategoryCard key={sub.id} subcategory={sub} parentCategory={selectedCategory} />
        ))}
      </div>

      {/* Back to Parent */}
      <div className="text-center">
        <Link to="/categories">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to All Categories
          </Button>
        </Link>
      </div>
    </div>
  );
}

function SubCategoryCard({
  subcategory,
  parentCategory
}: {
  subcategory: { id: string; name: string; slug: string; description?: string };
  parentCategory: { path: string; slug: string }
}) {
  const { children: segments } = useCategoryChildren(subcategory.id);
  const subPath = `${parentCategory.path}.${subcategory.slug}`;
  const subUrl = `/categories/${subPath.replace(/\./g, '/')}`;

  return (
    <Card className="hover:shadow-lg transition-all duration-200 group cursor-pointer h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl group-hover:text-primary transition-colors">
            <Link to={subUrl} className="flex items-center gap-2">
              {subcategory.name}
              <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            {segments.length} segments
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        {subcategory.description && (
          <CardDescription className="mb-4">{subcategory.description}</CardDescription>
        )}

        {segments.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Available Segments:</h4>
            <div className="flex flex-wrap gap-1">
              {segments.slice(0, 2).map((segment) => (
                <Link
                  key={segment.id}
                  to={`/categories/${subPath.replace(/\./g, '/')}/${segment.slug}`}
                  className="text-xs bg-muted hover:bg-muted/80 px-2 py-1 rounded-md transition-colors"
                >
                  {segment.name}
                </Link>
              ))}
              {segments.length > 2 && (
                <span className="text-xs text-muted-foreground px-2 py-1">
                  +{segments.length - 2} more
                </span>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
