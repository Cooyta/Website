// src/pages/SubCategoriesPage.tsx

import { useParams, Link } from "react-router-dom";
import { useCategories, useCategoryChildren } from "@/hooks/useCategories";

export default function SubCategoriesPage() {
  const { categoryName } = useParams();

  const { categories, loading: rootLoading } = useCategories();
  if (rootLoading) return <div>Loading...</div>;

  const selectedCategory = categories.find(
    (cat) =>
      cat.slug === categoryName ||
      cat.name.toLowerCase().replace(/\s+/g, "-") === categoryName
  );

  if (!selectedCategory) {
    return <div>Category not found</div>;
  }

  const { children: subcategories, loading: subsLoading } = useCategoryChildren(
    selectedCategory.id
  );

  if (subsLoading) return <div>Loading subcategories...</div>;

  if (!subcategories || subcategories.length === 0) {
    return <div>No subcategories found.</div>;
  }

  return (
    <div>
      <h1>{selectedCategory.name}</h1>

      <ul>
        {subcategories.map((sub) => (
          <li key={sub.id}>
            <Link to={`/categories/${selectedCategory.slug}/${sub.slug}`}>
              {sub.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
