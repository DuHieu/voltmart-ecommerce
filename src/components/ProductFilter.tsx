'use client';

import { Filter, SortAsc } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FilterOptions } from '@/hooks/queries';
import { CATEGORIES_LIST } from '@/utils/categoryUtils';

interface ProductFilterProps {
  filters: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
}

const sortOptions = [
  { value: 'default', label: 'Default' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
];

const stockOptions = [
  { value: 'all', label: 'All Products' },
  { value: 'in-stock', label: 'In Stock' },
  { value: 'out-of-stock', label: 'Out of Stock' },
];

const categoryOptions = [
  { value: 'all', label: 'All Categories' },
  ...CATEGORIES_LIST.map((c) => ({ value: c.slug, label: c.name })),
];

export function ProductFilter({ filters, onFilterChange }: ProductFilterProps) {
  const handleSortChange = (value: string | null) => {
    if (value == null) return;
    onFilterChange({
      ...filters,
      sortBy: value as FilterOptions['sortBy'],
    });
  };

  const handleStockChange = (value: string | null) => {
    if (value == null) return;
    onFilterChange({
      ...filters,
      stockFilter: value as FilterOptions['stockFilter'],
    });
  };

  const handleCategoryChange = (value: string | null) => {
    if (value == null) return;
    onFilterChange({
      ...filters,
      categoryFilter: value as FilterOptions['categoryFilter'],
    });
  };

  return (
    <div className="bg-card rounded-xl border border-border/60 p-2.5 sm:p-3.5">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
        <div className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted-foreground sm:text-sm">
          <Filter className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span className="hidden sm:inline">Filters:</span>
        </div>

        {/* Sort Options */}
        <Select value={filters.sortBy} onValueChange={handleSortChange}>
          <SelectTrigger className="h-8 w-[140px] shrink-0 text-xs sm:h-9 sm:w-[180px] sm:text-sm">
            <SortAsc className="mr-1.5 h-3 w-3 sm:mr-2 sm:h-4 sm:w-4" />
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Stock Filter */}
        <Select value={filters.stockFilter} onValueChange={handleStockChange}>
          <SelectTrigger className="h-8 w-[115px] shrink-0 text-xs sm:h-9 sm:w-[150px] sm:text-sm">
            <SelectValue placeholder="Stock" />
          </SelectTrigger>
          <SelectContent>
            {stockOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Category Filter */}
        <Select
          value={filters.categoryFilter}
          onValueChange={handleCategoryChange}
        >
          <SelectTrigger className="h-8 w-[140px] shrink-0 text-xs sm:h-9 sm:w-[200px] sm:text-sm">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {categoryOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
