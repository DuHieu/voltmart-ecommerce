'use client';

import { useState, useMemo, useEffect, useDeferredValue } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/ProductCard';
import { ProductGridSkeleton } from '@/components/ProductGridSkeleton';
import { ProductQuickViewModal } from '@/components/ProductQuickViewModal';
import { useProducts, FilterOptions } from '@/hooks/queries';
import { ProductType } from '@/types';
import { ErrorState } from '@/components/ErrorState';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ProductFilter } from '@/components/ProductFilter';
import { CATEGORIES_LIST, getCategoryBySlug } from '@/utils/categoryUtils';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 16;

const getCategoryId = (categoryName: string): number | null => {
  return getCategoryBySlug(categoryName)?.id ?? null;
};

const sortProducts = (
  products: ProductType[],
  sortBy: FilterOptions['sortBy']
) => {
  const sorted = [...products];

  switch (sortBy) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price);
    case 'name-asc':
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    case 'name-desc':
      return sorted.sort((a, b) => b.title.localeCompare(a.title));
    default:
      return sorted;
  }
};

const filterProducts = (products: ProductType[], filters: FilterOptions) => {
  let filtered = products;

  if (filters.stockFilter === 'in-stock') {
    filtered = filtered.filter((product) => product.stock > 0);
  } else if (filters.stockFilter === 'out-of-stock') {
    filtered = filtered.filter((product) => product.stock === 0);
  }

  if (filters.categoryFilter !== 'all') {
    const categoryId = getCategoryId(filters.categoryFilter);
    if (categoryId !== null) {
      filtered = filtered.filter(
        (product) => product.category_id === categoryId
      );
    }
  }

  return filtered;
};

interface ClientProductsProps {
  initialProducts?: ProductType[];
}

export default function ClientProducts({
  initialProducts,
}: ClientProductsProps) {
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const urlCategory = searchParams.get('category') ?? 'all';

  const {
    data: products = [],
    isLoading: loading,
    error,
    refetch: retry,
  } = useProducts(
    initialProducts ? { initialData: initialProducts } : undefined
  );

  const [searchTerm, setSearchTerm] = useState(urlQuery);
  const [filters, setFilters] = useState<FilterOptions>(() => {
    const matched = getCategoryBySlug(urlCategory);
    return {
      sortBy: 'default',
      stockFilter: 'all',
      categoryFilter: matched
        ? (matched.slug as FilterOptions['categoryFilter'])
        : 'all',
    };
  });
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductType | null>(
    null
  );

  // Sync URL query updates (e.g. from Sidebar search form)
  useEffect(() => {
    setSearchTerm(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (urlCategory && urlCategory !== 'all') {
      const matched = getCategoryBySlug(urlCategory);
      if (matched) {
        setFilters((prev) => ({
          ...prev,
          categoryFilter: matched.slug as FilterOptions['categoryFilter'],
        }));
      }
    }
  }, [urlCategory]);

  const deferredSearch = useDeferredValue(searchTerm);

  // Reset pagination whenever search or filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [deferredSearch, filters]);

  // Compute live category counts from full product list
  const categoryCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const p of products) {
      if (p.category_id != null) {
        counts[p.category_id] = (counts[p.category_id] || 0) + 1;
      }
    }
    return counts;
  }, [products]);

  const processedProducts = useMemo(() => {
    if (!products) return [];

    let processed = products;
    const trimmed = deferredSearch.trim().toLowerCase();

    if (trimmed !== '') {
      processed = processed.filter(
        (product) =>
          product.title.toLowerCase().includes(trimmed) ||
          (product.description?.toLowerCase() || '').includes(trimmed) ||
          (product.sku?.toLowerCase() || '').includes(trimmed)
      );
    }

    processed = filterProducts(processed, filters);
    processed = sortProducts(processed, filters.sortBy);

    return processed;
  }, [products, deferredSearch, filters]);

  const visibleProducts = useMemo(
    () => processedProducts.slice(0, visibleCount),
    [processedProducts, visibleCount]
  );

  const remainingCount = Math.max(
    0,
    processedProducts.length - visibleProducts.length
  );

  const hasActiveFilters =
    filters.sortBy !== 'default' ||
    filters.stockFilter !== 'all' ||
    filters.categoryFilter !== 'all' ||
    searchTerm.trim() !== '';

  const resetAllFilters = () => {
    setFilters({
      sortBy: 'default',
      stockFilter: 'all',
      categoryFilter: 'all',
    });
    setSearchTerm('');
  };

  return (
    <ErrorBoundary>
      <div className="space-y-4">
        {/* Search Input */}
        <div className="mx-auto w-full max-w-lg">
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
            <Input
              type="text"
              placeholder="Search headphones, keyboards, 4K monitors, SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-10 w-full rounded-xl pl-10 pr-9 shadow-xs"
              aria-label="Search electronics catalog"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 rounded p-0.5 transition-colors cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Category Quick-Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() =>
              setFilters((prev) => ({ ...prev, categoryFilter: 'all' }))
            }
            className={cn(
              'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
              filters.categoryFilter === 'all'
                ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                : 'border-border/70 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
            )}
          >
            <span>All Products</span>
            <span
              className={cn(
                'rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                filters.categoryFilter === 'all'
                  ? 'bg-primary-foreground/20 text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              {products.length}
            </span>
          </button>

          {CATEGORIES_LIST.map((cat) => {
            const isSelected = filters.categoryFilter === cat.slug;
            const count = categoryCounts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    categoryFilter: cat.slug as FilterOptions['categoryFilter'],
                  }))
                }
                className={cn(
                  'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                  isSelected
                    ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                    : 'border-border/70 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
                )}
              >
                <span>{cat.name}</span>
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                    isSelected
                      ? 'bg-primary-foreground/20 text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Product Filter Dropdowns */}
        <ProductFilter filters={filters} onFilterChange={setFilters} />

        {/* Product Count and Reset */}
        <div className="bg-muted/50 flex flex-col items-center justify-between gap-3 rounded-xl px-4 py-3 sm:flex-row">
          <div className="text-muted-foreground flex items-center gap-2 text-xs sm:text-sm">
            <span>
              Showing{' '}
              <span className="font-semibold text-foreground">
                {visibleProducts.length}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-foreground">
                {processedProducts.length}
              </span>{' '}
              products
              {processedProducts.length !== products.length && (
                <span className="text-muted-foreground/80">
                  {' '}
                  (filtered from {products.length})
                </span>
              )}
            </span>
          </div>

          {hasActiveFilters && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={resetAllFilters}
              className="h-7 cursor-pointer text-xs"
            >
              <X className="mr-1 h-3 w-3" />
              Reset All Filters
            </Button>
          )}
        </div>

        {/* Products grid */}
        <div className="py-2">
          {loading && products.length === 0 ? (
            <ProductGridSkeleton count={8} />
          ) : error && products.length === 0 ? (
            <ErrorState
              title="Failed to load products"
              description="We couldn't load the products. Please try again."
              onRetry={retry}
              error={error}
              type="network"
            />
          ) : processedProducts.length === 0 ? (
            <div>
              <ErrorState
                title={
                  products.length === 0
                    ? 'No products available'
                    : 'No products match your filters'
                }
                description={
                  products.length === 0
                    ? 'No products are currently available. Please check back later.'
                    : searchTerm.trim() !== ''
                      ? 'Try a different search term or adjust your filters.'
                      : 'Try adjusting your filters to see more products.'
                }
                showRetry={false}
                type="not-found"
              />
              {products.length > 0 && (
                <div className="mt-4 text-center">
                  <Button
                    type="button"
                    onClick={resetAllFilters}
                    className="cursor-pointer"
                  >
                    Clear All Filters
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product.product_id}
                    product={product}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>

              {remainingCount > 0 && (
                <div className="mt-8 flex justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="cursor-pointer px-8 font-medium"
                  >
                    Load More Products ({remainingCount} remaining)
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Shared Quick View Modal */}
      <ProductQuickViewModal
        product={quickViewProduct}
        open={quickViewProduct !== null}
        onOpenChange={(open) => {
          if (!open) setQuickViewProduct(null);
        }}
      />
    </ErrorBoundary>
  );
}
