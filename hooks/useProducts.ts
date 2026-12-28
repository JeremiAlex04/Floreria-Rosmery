import { useState, useEffect } from "react";
import type { Plant } from "@/app/API_Plantas";
import { api } from "@/lib/api-client";

let cachedProducts: Plant[] | null = null;
let pendingProducts: Promise<Plant[]> | null = null;

export function invalidateProductsCache() {
  cachedProducts = null;
  pendingProducts = null;
}

export async function fetchProductsCached(): Promise<Plant[]> {
  if (cachedProducts) return cachedProducts;
  if (!pendingProducts) {
    pendingProducts = api<Plant[]>("catalog/products")
      .then((data) => {
        cachedProducts = data;
        return data;
      })
      .catch((err) => {
        pendingProducts = null;
        throw err;
      });
  }
  return pendingProducts;
}

export function useProducts(enabled = true) {
  const [products, setProducts] = useState<Plant[]>(() => cachedProducts || []);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    fetchProductsCached()
      .then((data) => {
        if (active) setProducts(data);
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, [enabled]);

  return products;
}
