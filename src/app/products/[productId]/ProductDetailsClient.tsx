'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { ProductType } from '@/types';
import { CATEGORIES_LIST } from '@/utils/categoryUtils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProductCard } from '@/components/ProductCard';
import { ProductQuickViewModal } from '@/components/ProductQuickViewModal';
import {
  ShoppingCart,
  Heart,
  Share2,
  Minus,
  Plus,
  ChevronLeft,
  ChevronRight,
  Truck,
  Shield,
  RotateCcw,
  Check,
  Star,
  Package,
} from 'lucide-react';
import { ReviewTab } from './_components/review-tab';
import { DescriptionTab } from './_components/description-tab';
import { ShopProfileCard } from '@/components/ShopProfileCard';
import { getProductRichInfo } from '@/data/productRichDetails';

type ProductDetailsClientProps = {
  product: ProductType;
  relatedProducts?: ProductType[];
};

const getProductHash = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

export default function ProductDetailsClient({
  product,
  relatedProducts = [],
}: ProductDetailsClientProps) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAddedToCart, setIsAddedToCart] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductType | null>(
    null
  );

  const productImages = product.image ? [product.image] : [];
  const category = CATEGORIES_LIST.find((c) => c.id === product.category_id);
  const wishlisted = isWishlisted(product.product_id);

  // Deterministic rating/review count consistent with ProductCard
  const hash = getProductHash(product.product_id || product.title);
  const rating = Number((4.3 + (hash % 7) * 0.1).toFixed(1));
  const reviewCount = 40 + (hash % 160);

  const handleAddToCart = async () => {
    try {
      await addToCart(product, quantity);
      setIsAddedToCart(true);
      setTimeout(() => setIsAddedToCart(false), 1800);
    } catch (err) {
      console.error('Error adding to cart:', err);
    }
  };

  const handleShare = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: product.title,
          text: product.description,
          url: shareUrl,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Link copied to clipboard');
        return;
      }
      toast.info('Share link ready', { description: shareUrl });
    } catch (err) {
      // Ignore user cancelling the native share sheet
      if (err instanceof Error && err.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Link copied to clipboard');
      } catch {
        toast.error('Could not copy link');
      }
    }
  };

  const incrementQuantity = () => {
    if (quantity < product.stock) {
      setQuantity((q) => q + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity((q) => q - 1);
    }
  };

  const nextImage = () => {
    setSelectedImageIndex((prev) => (prev + 1) % productImages.length);
  };

  const prevImage = () => {
    setSelectedImageIndex(
      (prev) => (prev - 1 + productImages.length) % productImages.length
    );
  };

  return (
    <div className="bg-background min-h-screen">
      <div className="container mx-auto px-4 py-6 sm:py-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
        >
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          {category && (
            <>
              <Link
                href={`/category/${category.slug}`}
                className="hover:text-foreground transition-colors"
              >
                {category.name}
              </Link>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" />
            </>
          )}
          <span className="truncate font-medium text-foreground max-w-[260px] sm:max-w-md">
            {product.title}
          </span>
        </nav>

        <div className="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Product Image */}
          <div className="space-y-4">
            <div className="group bg-muted/50 border border-border/60 relative aspect-square overflow-hidden rounded-2xl">
              {productImages.length > 0 ? (
                <Image
                  src={productImages[selectedImageIndex]}
                  alt={product.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  priority
                />
              ) : (
                <div className="bg-muted flex h-full w-full flex-col items-center justify-center gap-2">
                  <Package className="text-muted-foreground/40 h-12 w-12" />
                  <span className="text-muted-foreground text-sm">
                    No image available
                  </span>
                </div>
              )}

              {productImages.length > 1 && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="bg-background/80 absolute top-1/2 left-4 -translate-y-1/2 backdrop-blur-sm cursor-pointer"
                    onClick={prevImage}
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="bg-background/80 absolute top-1/2 right-4 -translate-y-1/2 backdrop-blur-sm cursor-pointer"
                    onClick={nextImage}
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </>
              )}

              <div className="absolute top-4 right-4 flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="bg-background/85 cursor-pointer backdrop-blur-sm"
                  onClick={() => toggleWishlist(product)}
                  aria-label={
                    wishlisted ? 'Remove from wishlist' : 'Add to wishlist'
                  }
                >
                  <Heart
                    className={`h-4 w-4 ${
                      wishlisted ? 'fill-destructive text-destructive' : ''
                    }`}
                  />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="bg-background/85 cursor-pointer backdrop-blur-sm"
                  onClick={() => void handleShare()}
                  aria-label="Share product"
                >
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {productImages.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {productImages.map((image, index) => (
                  <button
                    key={index}
                    type="button"
                    className={`aspect-square cursor-pointer overflow-hidden rounded-lg border-2 transition-colors ${
                      selectedImageIndex === index
                        ? 'border-primary'
                        : 'border-border'
                    }`}
                    onClick={() => setSelectedImageIndex(index)}
                  >
                    <Image
                      src={image}
                      alt={`${product.title} ${index + 1}`}
                      width={100}
                      height={100}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {category && (
                  <Link href={`/category/${category.slug}`}>
                    <Badge
                      variant="secondary"
                      className="hover:bg-primary/15 hover:text-primary transition-colors text-xs"
                    >
                      {category.name}
                    </Badge>
                  </Link>
                )}
                {product.sku && (
                  <Badge
                    variant="outline"
                    className="font-mono text-[11px] text-muted-foreground"
                  >
                    SKU: {product.sku}
                  </Badge>
                )}
              </div>

              <h1 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
                {product.title}
              </h1>

              {/* Rating summary */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }, (_, index) => {
                    const filled = index < Math.floor(rating);
                    const halfFilled =
                      index === Math.floor(rating) && rating % 1 >= 0.5;
                    return (
                      <Star
                        key={index}
                        className={`h-4 w-4 ${
                          filled
                            ? 'fill-primary text-primary'
                            : halfFilled
                              ? 'fill-primary/50 text-primary'
                              : 'fill-muted text-muted-foreground/30'
                        }`}
                      />
                    );
                  })}
                </div>
                <span className="text-sm font-medium text-foreground">
                  {rating.toFixed(1)}
                </span>
                <span className="text-xs text-muted-foreground">
                  ({reviewCount} reviews)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="text-foreground text-3xl font-bold">
                  ${product.price.toFixed(2)}
                </span>
                {product.stock > 0 ? (
                  <Badge
                    variant="secondary"
                    className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  >
                    In Stock ({product.stock} available)
                  </Badge>
                ) : (
                  <Badge variant="destructive">Out of Stock</Badge>
                )}
              </div>
            </div>

            <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
              {product.description}
            </p>

            {/* Quantity and Add to Cart */}
            <div className="space-y-4">
              <div>
                <h3 className="mb-2.5 text-sm font-medium">Quantity</h3>
                <div className="flex items-center gap-3">
                  <div className="border-border flex items-center rounded-lg border">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={decrementQuantity}
                      disabled={quantity <= 1}
                      className="cursor-pointer rounded-r-none"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="min-w-[52px] px-3 py-2 text-center text-sm font-medium">
                      {quantity}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={incrementQuantity}
                      disabled={quantity >= product.stock}
                      className="cursor-pointer rounded-l-none"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <span className="text-muted-foreground text-xs sm:text-sm">
                    {product.stock} items available
                  </span>
                </div>
              </div>

              <div className="flex gap-2.5">
                <Button
                  type="button"
                  size="lg"
                  className="h-11 flex-1 cursor-pointer font-semibold"
                  disabled={!product.stock || product.stock === 0}
                  onClick={() => void handleAddToCart()}
                >
                  {isAddedToCart ? (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Added to Cart!
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Add to Cart - ${(product.price * quantity).toFixed(2)}
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-lg"
                  className="h-11 w-11 shrink-0 cursor-pointer"
                  onClick={() => toggleWishlist(product)}
                  aria-label={
                    wishlisted ? 'Remove from wishlist' : 'Add to wishlist'
                  }
                >
                  <Heart
                    className={`h-4.5 w-4.5 ${
                      wishlisted ? 'fill-destructive text-destructive' : ''
                    }`}
                  />
                </Button>
              </div>
            </div>

            {/* Shipping Info */}
            <div className="border-border grid grid-cols-1 gap-4 border-t pt-6 sm:grid-cols-3">
              <div className="flex items-center gap-3">
                <Truck className="text-primary h-5 w-5 shrink-0" />
                <div>
                  <p className="text-sm font-medium">Free Shipping</p>
                  <p className="text-muted-foreground text-xs">
                    Orders over $150
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Shield className="text-primary h-5 w-5 shrink-0" />
                <div>
                  <p className="text-sm font-medium">Secure Payment</p>
                  <p className="text-muted-foreground text-xs">SSL encrypted</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <RotateCcw className="text-primary h-5 w-5 shrink-0" />
                <div>
                  <p className="text-sm font-medium">30-Day Returns</p>
                  <p className="text-muted-foreground text-xs">
                    No questions asked
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Direct Brand Assurance Bar */}
        <ShopProfileCard />

        {/* Product Details Tabs */}
        <Tabs defaultValue="description" className="mb-12">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="description">Description & Details</TabsTrigger>
            <TabsTrigger value="specs">Specifications</TabsTrigger>
            <TabsTrigger value="reviews">Customer Reviews</TabsTrigger>
          </TabsList>

          <TabsContent value="description" className="mt-6">
            <DescriptionTab product={product} />
          </TabsContent>

          <TabsContent value="specs" className="mt-6">
            <Card className="border-border/60 shadow-sm">
              <CardContent className="space-y-6 p-6">
                {getProductRichInfo(product).specGroups.map((group, gIdx) => (
                  <div key={gIdx} className="space-y-3">
                    <h4 className="border-b border-border/40 pb-2 text-sm font-bold uppercase tracking-wider text-primary">
                      {group.group}
                    </h4>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-sm">
                      {group.items.map((item, iIdx) => (
                        <div
                          key={iIdx}
                          className="flex justify-between border-b border-border/20 py-2 sm:pr-4"
                        >
                          <span className="text-muted-foreground">
                            {item.label}
                          </span>
                          <span className="font-medium text-foreground text-right pl-2">
                            {item.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="mt-6">
            <ReviewTab product={product} />
          </TabsContent>
        </Tabs>

        {/* Related Electronics */}
        {relatedProducts.length > 0 && (
          <section className="border-t border-border/50 pt-10">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                  Related Electronics
                </h2>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  More curated hardware from{' '}
                  {category ? category.name : 'our catalog'}
                </p>
              </div>
              {category && (
                <Link
                  href={`/category/${category.slug}`}
                  className="text-primary hover:underline text-xs font-medium sm:text-sm whitespace-nowrap"
                >
                  View all
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {relatedProducts.map((related) => (
                <ProductCard
                  key={related.product_id}
                  product={related}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <ProductQuickViewModal
        product={quickViewProduct}
        open={quickViewProduct !== null}
        onOpenChange={(open) => {
          if (!open) setQuickViewProduct(null);
        }}
      />
    </div>
  );
}
