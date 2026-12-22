'use client';

import { useState, useMemo, useDeferredValue } from 'react';
import Link from 'next/link';
import { ChevronRight, Search, SortAsc, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ProductCard } from '@/components/ProductCard';
import { ProductGridSkeleton } from '@/components/ProductGridSkeleton';
import { ProductQuickViewModal } from '@/components/ProductQuickViewModal';
import { useProductsByCategory } from '@/hooks/queries';
import { ErrorState } from '@/components/ErrorState';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ProductType } from '@/types';

interface CategoryPageProps {
  categoryName: string;
  categoryId: number;
  categoryDescription?: string;
  initialProducts?: ProductType[];
}

type SortKey = 'default' | 'price-asc' | 'price-desc' | 'name-asc';
type StockKey = 'all' | 'in-stock';

export default function CategoryPage({
  categoryName,
  categoryId,
  categoryDescription,
  initialProducts,
}: CategoryPageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('default');
  const [stockFilter, setStockFilter] = useState<StockKey>('all');
  const [quickViewProduct, setQuickViewProduct] = useState<ProductType | null>(
    null
  );

  const deferredSearch = useDeferredValue(searchTerm);

  const {
    data: products = [],
    isLoading: loading,
    error,
    refetch: fetchProducts,
  } = useProductsByCategory(
    categoryId,
    initialProducts ? { initialData: initialProducts } : undefined
  );

  const filteredProducts = useMemo(() => {
    let result = [...products];
    const trimmed = deferredSearch.trim().toLowerCase();

    if (trimmed !== '') {
      result = result.filter(
        (product) =>
          product.title.toLowerCase().includes(trimmed) ||
          (product.description?.toLowerCase() || '').includes(trimmed) ||
          (product.sku?.toLowerCase() || '').includes(trimmed)
      );
    }

    if (stockFilter === 'in-stock') {
      result = result.filter((product) => product.stock > 0);
    }

    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        break;
    }

    return result;
  }, [deferredSearch, products, sortBy, stockFilter]);

  const hasFilters =
    searchTerm.trim() !== '' || sortBy !== 'default' || stockFilter !== 'all';

  const resetFilters = () => {
    setSearchTerm('');
    setSortBy('default');
    setStockFilter('all');
  };

  return (
    <ErrorBoundary>
      <div className="bg-background min-h-screen">
        <div className="container mx-auto px-4 py-6">
          <div className="space-y-5">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <Link href="/" className="hover:text-foreground transition-colors">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-medium text-foreground">{categoryName}</span>
            </nav>

            {/* Category Header */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-baseline gap-3">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  {categoryName}
                </h1>
                <span className="text-xs font-medium text-muted-foreground">
                  {products.length} products
                </span>
              </div>
              {categoryDescription && (
                <p className="max-w-2xl text-sm text-muted-foreground">
                  {categoryDescription}
                </p>
              )}
            </div>

            {/* Search, Sort & Stock Controls */}
            <div className="bg-card flex flex-col gap-3 rounded-xl border border-border/60 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-sm">
                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                <Input
                  type="text"
                  placeholder={`Search ${categoryName.toLowerCase()}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-9 w-full pl-9 pr-8 text-sm"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 transition-colors cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Select
                  value={sortBy}
                  onValueChange={(value) => {
                    if (value != null) setSortBy(value as SortKey);
                  }}
                >
                  <SelectTrigger className="h-9 w-[160px] text-xs sm:text-sm">
                    <SortAsc className="mr-1.5 h-3.5 w-3.5" />
                    <SelectValue placeholder="Sort" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="price-asc">Price: Low to High</SelectItem>
                    <SelectItem value="price-desc">Price: High to Low</SelectItem>
                    <SelectItem value="name-asc">Name: A to Z</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={stockFilter}
                  onValueChange={(value) => {
                    if (value != null) setStockFilter(value as StockKey);
                  }}
                >
                  <SelectTrigger className="h-9 w-[125px] text-xs sm:text-sm">
                    <SelectValue placeholder="Stock" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Stock</SelectItem>
                    <SelectItem value="in-stock">In Stock</SelectItem>
                  </SelectContent>
                </Select>

                {hasFilters && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={resetFilters}
                    className="h-9 cursor-pointer text-xs"
                  >
                    Reset
                  </Button>
                )}
              </div>
            </div>

            {/* Grid */}
            <div className="pt-1">
              {loading && products.length === 0 ? (
                <ProductGridSkeleton count={8} />
              ) : error && products.length === 0 ? (
                <ErrorState
                  title={`Failed to load ${categoryName.toLowerCase()}`}
                  description={`We couldn't load the ${categoryName.toLowerCase()} products. Please try again.`}
                  onRetry={fetchProducts}
                  error={error}
                  type="network"
                />
              ) : filteredProducts.length === 0 ? (
                <ErrorState
                  title={`No ${categoryName.toLowerCase()} found`}
                  description={
                    searchTerm || stockFilter !== 'all'
                      ? 'Try adjusting your search or filter criteria.'
                      : `No ${categoryName.toLowerCase()} products are available right now.`
                  }
                  showRetry={!hasFilters}
                  onRetry={!hasFilters ? fetchProducts : undefined}
                  type="not-found"
                />
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.product_id}
                      product={product}
                      onQuickView={setQuickViewProduct}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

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
