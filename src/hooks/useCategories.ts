// src/hooks/useCategories.ts

import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parent_id?: string | null;
  path?: string;
  level: number;
  sort_order: number | null;
  is_active: boolean;
  metadata?: Record<string, any>;
}

interface UseCategoriesResult {
  categories: Category[];
  loading: boolean;
}

export function useCategories(): UseCategoriesResult {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (!active) return;

      if (!error && data) {
        setCategories(data as Category[]);
      }

      setLoading(false);
    };

    load();

    return () => {
      active = false;
    };
  }, []);

  return { categories, loading };
}

interface UseCategoryChildrenResult {
  children: Category[];
  loading: boolean;
}

export function useCategoryChildren(parentId: string | null): UseCategoryChildrenResult {
  const [children, setChildren] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!parentId) {
      setChildren([]);
      setLoading(false);
      return;
    }

    let active = true;

    const load = async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("parent_id", parentId)
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (!active) return;

      if (!error && data) {
        setChildren(data as Category[]);
      }

      setLoading(false);
    };

    load();

    return () => {
      active = false;
    };
  }, [parentId]);

  return { children, loading };
}
