// src/hooks/useCategories.ts

import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parent_id?: string | null;
  path: string;
  level: number;
  sort_order: number | null;
  is_active: boolean;
  metadata?: Record<string, unknown>;
}

interface UseCategoriesResult {
  categories: Category[];
  loading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
}

interface UseCategoryChildrenResult {
  children: Category[];
  loading: boolean;
  error: Error | null;
}

interface UseCategoryByPathResult {
  category: Category | null;
  loading: boolean;
  error: Error | null;
}

interface UseCategoryPathResult {
  path: string | null;
  loading: boolean;
  error: Error | null;
}

const CATEGORY_CACHE: Record<string, Category[]> = {};
const CATEGORY_ERROR_CACHE: Record<string, Error> = {};

export function useCategories(): UseCategoriesResult {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        // Check cache first
        if (CATEGORY_CACHE['all']) {
          if (active) {
            setCategories(CATEGORY_CACHE['all']);
            setLoading(false);
          }
          return;
        }

        const { data, error } = await supabase
          .from("categories")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true });

        if (!active) return;

        if (error) {
          throw error;
        }

        if (data) {
          const typedData = data as Category[];
          CATEGORY_CACHE['all'] = typedData;
          setCategories(typedData);
        }
      } catch (err) {
        if (active) {
          CATEGORY_ERROR_CACHE['all'] = err as Error;
          setError(err as Error);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const refresh = async () => {
    delete CATEGORY_CACHE['all'];
    delete CATEGORY_ERROR_CACHE['all'];
    setRefreshKey(prev => prev + 1);
  };

  return { categories, loading, error, refresh };
}

export function useRootCategories(): UseCategoriesResult {
  const { categories, loading, error, refresh } = useCategories();

  const rootCategories = useMemo(() => {
    return categories.filter(c => c.level === 1);
  }, [categories]);

  return { categories: rootCategories, loading, error, refresh };
}

export function useCategoryChildren(parentId: string | null): UseCategoryChildrenResult {
  const [children, setChildren] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!parentId) {
      setChildren([]);
      setLoading(false);
      return;
    }

    let active = true;

    const cacheKey = `children_${parentId}`;
    const load = async () => {
      try {
        // Check cache first
        if (CATEGORY_CACHE[cacheKey]) {
          if (active) {
            setChildren(CATEGORY_CACHE[cacheKey]);
            setLoading(false);
          }
          return;
        }

        const { data, error } = await supabase
          .from("categories")
          .select("*")
          .eq("parent_id", parentId)
          .eq("is_active", true)
          .order("sort_order", { ascending: true });

        if (!active) return;

        if (error) {
          throw error;
        }

        if (data) {
          const typedData = data as Category[];
          CATEGORY_CACHE[cacheKey] = typedData;
          setChildren(typedData);
        }
      } catch (err) {
        if (active) {
          CATEGORY_ERROR_CACHE[cacheKey] = err as Error;
          setError(err as Error);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [parentId]);

  return { children, loading, error };
}

export function useCategoryByPath(path: string | null): UseCategoryByPathResult {
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!path) {
      setCategory(null);
      setLoading(false);
      return;
    }

    let active = true;

    const cacheKey = `path_${path}`;
    const load = async () => {
      try {
        // Check cache first
        if (CATEGORY_CACHE[cacheKey]) {
          if (active) {
            setCategory(CATEGORY_CACHE[cacheKey][0] || null);
            setLoading(false);
          }
          return;
        }

        const { data, error } = await supabase
          .from("categories")
          .select("*")
          .eq("path", path)
          .eq("is_active", true)
          .single();

        if (!active) return;

        if (error) {
          throw error;
        }

        if (data) {
          const typedData = data as Category;
          CATEGORY_CACHE[cacheKey] = [typedData];
          setCategory(typedData);
        }
      } catch (err) {
        if (active) {
          CATEGORY_ERROR_CACHE[cacheKey] = err as Error;
          setError(err as Error);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [path]);

  return { category, loading, error };
}

export function useCategoryPath(categoryId: string | null): UseCategoryPathResult {
  const [path, setPath] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!categoryId) {
      setPath(null);
      setLoading(false);
      return;
    }

    let active = true;

    const cacheKey = `id_${categoryId}`;
    const load = async () => {
      try {
        // Check cache first
        if (CATEGORY_CACHE[cacheKey]) {
          if (active) {
            setPath(CATEGORY_CACHE[cacheKey][0]?.path || null);
            setLoading(false);
          }
          return;
        }

        const { data, error } = await supabase
          .from("categories")
          .select("path")
          .eq("id", categoryId)
          .eq("is_active", true)
          .single();

        if (!active) return;

        if (error) {
          throw error;
        }

        if (data) {
          const typedData = data as { path: string };
           CATEGORY_CACHE[cacheKey] = [{ path: typedData.path } as { path: string }];
          setPath(typedData.path);
        }
      } catch (err) {
        if (active) {
          CATEGORY_ERROR_CACHE[cacheKey] = err as Error;
          setError(err as Error);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [categoryId]);

  return { path, loading, error };
}

export function getCategoryPathFromSlugs(slugs: string[]): string {
  if (!slugs || slugs.length === 0) return '';
  return slugs.join('.');
}

export function getCategorySlugsFromPath(path: string): string[] {
  if (!path) return [];
  return path.split('.');
}

export function useCategoryLevelsFromPath(path: string | null) {
  const { categories } = useCategories();

  return useMemo(() => {
    if (!path) return { level1: null, level2: null, level3: null, level4: null };

    const slugs = getCategorySlugsFromPath(path);
    const result: { level1: Category | null; level2: Category | null; level3: Category | null; level4: Category | null } = { level1: null, level2: null, level3: null, level4: null };

    let currentPath = '';
    for (let i = 0; i < slugs.length && i < 4; i++) {
      currentPath = currentPath ? `${currentPath}.${slugs[i]}` : slugs[i];
      const category = categories.find(c => c.path === currentPath);
      if (category) {
        result[`level${i + 1}`] = category;
      }
    }

    return result;
  }, [path, categories]);
}
