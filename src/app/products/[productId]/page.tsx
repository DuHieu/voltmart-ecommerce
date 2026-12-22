import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductDetailsClient from './ProductDetailsClient';
import { productServerService } from '@/services/product/productServerService';

interface ProductDetailsPageProps {
  params: Promise<{
    productId: string;
  }>;
}

export async function generateMetadata({
  params,
}: ProductDetailsPageProps): Promise<Metadata> {
  const { productId } = await params;
  const product = await productServerService.getProductById(productId);

  if (!product) {
    return {
      title: 'Product Not Found | VoltMart Electronics',
    };
  }

  return {
    title: `${product.title} | VoltMart Electronics`,
    description: product.description,
    openGraph: product.image
      ? {
          title: product.title,
          description: product.description,
          images: [product.image],
        }
      : undefined,
  };
}

export default async function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  const resolvedParams = await params;
  const product = await productServerService.getProductById(
    resolvedParams.productId
  );

  if (!product) {
    notFound();
  }

  const relatedProducts = product.category_id
    ? (await productServerService.getProductsByCategory(product.category_id))
        .filter((item) => item.product_id !== product.product_id)
        .slice(0, 4)
    : [];

  return (
    <ProductDetailsClient
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}
