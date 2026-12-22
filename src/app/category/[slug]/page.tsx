import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import CategoryPage from '@/components/CategoryPage';
import { ProductGridSkeleton } from '@/components/ProductGridSkeleton';
import { getCategoryBySlug, CATEGORIES_LIST } from '@/utils/categoryUtils';
import { productServerService } from '@/services/product/productServerService';
import { Metadata } from 'next';

interface CategoryRouteProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return CATEGORIES_LIST.map((c) => ({
    slug: c.slug,
  }));
}

export async function generateMetadata({
  params,
}: CategoryRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    return {
      title: 'Category Not Found | VoltMart',
    };
  }

  return {
    title: `${category.name} | VoltMart Electronics`,
    description: category.description,
  };
}

export default async function DynamicCategoryPage({
  params,
}: CategoryRouteProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const initialProducts = await productServerService.getProductsByCategory(
    category.id
  );

  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-6">
          <ProductGridSkeleton count={8} />
        </div>
      }
    >
      <CategoryPage
        categoryName={category.name}
        categoryId={category.id}
        categoryDescription={category.description}
        initialProducts={initialProducts}
      />
    </Suspense>
  );
}
