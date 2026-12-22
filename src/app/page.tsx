import { Suspense } from 'react';
import ClientProducts from '@/components/ClientProducts';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { HeroBanner } from '@/components/HeroBanner';
import { ProductGridSkeleton } from '@/components/ProductGridSkeleton';
import { productServerService } from '@/services/product/productServerService';

export default async function Home() {
  const initialProducts = await productServerService.getProducts();

  return (
    <ErrorBoundary>
      <div className="bg-background min-h-screen">
        <div className="container mx-auto px-4 py-6">
          <HeroBanner />
          <div id="catalog-section" className="space-y-4 pt-2">
            <Suspense fallback={<ProductGridSkeleton count={8} />}>
              <ClientProducts initialProducts={initialProducts} />
            </Suspense>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}
