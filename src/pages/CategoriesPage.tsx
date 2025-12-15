// src/pages/CategoriesPage.tsx

import { Link } from "react-router-dom";
import { useCategories } from "@/hooks/useCategories";

export default function CategoriesPage() {
  const { categories, loading } = useCategories();

  if (loading) return <div>Loading...</div>;

  // Level 1 = root categories
  const rootCategories = categories.filter((c) => c.level === 1);

  if (rootCategories.length === 0) {
    return <div>No categories available.</div>;
  }

  return (
    <div>
      <h1>Categories</h1>

      <ul>
        {rootCategories.map((cat) => (
          <li key={cat.id}>
            <Link to={`/categories/${cat.slug}`}>{cat.name}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
