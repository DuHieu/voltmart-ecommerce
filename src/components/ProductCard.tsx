'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ProductType } from '@/types';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Star, Heart, ShoppingCart, Eye, Package, Zap, Check } from 'lucide-react';
import { useState } from 'react';
import Image from 'next/image';

interface ProductCardProps {
  product: ProductType;
  onQuickView?: (product: ProductType) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const router = useRouter();
  const [justAdded, setJustAdded] = useState(false);

  const wishlisted = isWishlisted(product.product_id);
  const productHref = `/products/${product.product_id}`;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void addToCart(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) {
      onQuickView(product);
    } else {
      router.push(productHref);
    }
  };

  // Deterministic ratings and reviews based on product ID to eliminate hydration mismatches
  const getProductHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  };

  const hash = getProductHash(product.product_id || product.title);
  const rating = Number((4.3 + (hash % 7) * 0.1).toFixed(1));
  const reviewCount = 40 + (hash % 160);
  const isOnSale = hash % 10 > 6;
  const originalPrice = isOnSale ? Math.round(product.price * 1.25) : null;

  const renderStars = () => {
    return Array.from({ length: 5 }, (_, index) => {
      const filled = index < Math.floor(rating);
      const halfFilled = index === Math.floor(rating) && rating % 1 >= 0.5;

      return (
        <Star
          key={index}
          className={`h-3 w-3 ${
            filled
              ? 'fill-primary text-primary'
              : halfFilled
                ? 'fill-primary/50 text-primary'
                : 'fill-muted text-muted-foreground/30'
          }`}
        />
      );
    });
  };

  return (
    <Card className="group border-border/60 bg-card/60 hover:border-primary/20 hover:shadow-primary/5 relative overflow-hidden backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-muted/40">
        {/* Sale Badge */}
        {isOnSale && (
          <div className="pointer-events-none absolute top-2 left-2 z-20">
            <div className="bg-destructive text-destructive-foreground flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold shadow-sm">
              <Zap className="h-3 w-3" />
              SALE
            </div>
          </div>
        )}

        {/* Wishlist Button */}
        <div className="absolute top-2 right-2 z-20">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`cursor-pointer rounded-full p-1.5 shadow-sm backdrop-blur-sm transition-all duration-200 hover:scale-110 ${
              wishlisted
                ? 'bg-destructive/90 text-destructive-foreground'
                : 'bg-background/80 text-muted-foreground hover:bg-background/95 hover:text-foreground'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${wishlisted ? 'fill-current' : ''}`}
            />
          </button>
        </div>

        {/* Product Image wrapped in Link for automatic prefetch */}
        <Link href={productHref} className="block h-full w-full">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.title}
              width={400}
              height={400}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="bg-muted/50 flex h-full w-full items-center justify-center">
              <div className="flex flex-col items-center text-center">
                <Package className="text-muted-foreground/40 mb-2 h-8 w-8" />
                <span className="text-muted-foreground/60 text-xs font-medium">
                  No Image
                </span>
              </div>
            </div>
          )}
        </Link>

        {/* Quick Actions Overlay (pure CSS hover, zero JS re-renders) */}
        <div className="bg-background/75 pointer-events-none absolute inset-0 hidden items-center justify-center gap-2 opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100 sm:flex">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={handleQuickView}
            className="h-8 cursor-pointer text-xs shadow-sm"
          >
            <Eye className="mr-1 h-3 w-3" />
            Quick View
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="h-8 cursor-pointer text-xs shadow-sm"
          >
            {justAdded ? (
              <>
                <Check className="mr-1 h-3 w-3" />
                Added
              </>
            ) : (
              <>
                <ShoppingCart className="mr-1 h-3 w-3" />
                Add
              </>
            )}
          </Button>
        </div>

        {/* Low Stock Indicator */}
        {product.stock <= 5 && product.stock > 0 && (
          <div className="pointer-events-none absolute bottom-2 left-2">
            <div className="bg-accent text-accent-foreground rounded-md px-2 py-1 text-xs font-medium shadow-xs">
              {product.stock} left
            </div>
          </div>
        )}
      </div>

      {/* Product Details */}
      <CardContent className="space-y-1.5 p-2.5 sm:space-y-2 sm:p-3">
        {/* Rating & Stock */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-0.5 sm:gap-1">
            <div className="flex items-center gap-0.5">{renderStars()}</div>
            <span className="text-muted-foreground hidden text-xs sm:inline">
              {rating.toFixed(1)} ({reviewCount})
            </span>
            <span className="text-muted-foreground text-[10px] sm:hidden">
              {rating.toFixed(1)}
            </span>
          </div>
          <div className="flex items-center gap-0.5 sm:gap-1">
            <div
              className={`h-1.5 w-1.5 rounded-full ${
                product.stock > 0 ? 'bg-emerald-500' : 'bg-destructive'
              }`}
            />
            <span
              className={`text-[10px] font-medium sm:text-xs ${
                product.stock > 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-destructive'
              }`}
            >
              {product.stock > 0 ? 'In Stock' : 'Out'}
            </span>
          </div>
        </div>

        {/* Product Title */}
        <Link href={productHref} className="block">
          <h3 className="text-foreground group-hover:text-primary line-clamp-1 text-xs font-semibold transition-colors duration-200 sm:text-sm">
            {product.title}
          </h3>
          <p className="text-muted-foreground line-clamp-2 hidden text-xs sm:block">
            {product.description ||
              'Premium quality product with exceptional features.'}
          </p>
        </Link>

        {/* Price Section */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-foreground text-sm font-bold sm:text-lg">
              ${product.price.toFixed(2)}
            </span>
            {originalPrice && (
              <span className="text-muted-foreground hidden text-xs line-through sm:inline">
                ${originalPrice.toFixed(2)}
              </span>
            )}
          </div>
          {isOnSale && (
            <div className="bg-primary/10 text-primary hidden rounded-md px-1.5 py-0.5 text-xs font-medium sm:block">
              Save ${(originalPrice! - product.price).toFixed(0)}
            </div>
          )}
        </div>

        {/* Feature Badges - hidden on smallest mobile */}
        <div className="hidden items-center gap-1 sm:flex">
          <span className="bg-primary/10 text-primary rounded-md px-1.5 py-0.5 text-xs font-medium">
            Free Ship
          </span>
          <span className="bg-secondary/80 text-secondary-foreground rounded-md px-1.5 py-0.5 text-xs font-medium">
            30-Day
          </span>
        </div>

        {/* Mobile Action Button */}
        <div className="pt-0.5 sm:hidden">
          <Button
            type="button"
            className="h-7 w-full cursor-pointer text-[11px]"
            onClick={handleAddToCart}
            disabled={product.stock === 0}
          >
            {justAdded ? (
              <>
                <Check className="mr-1 h-3 w-3" />
                Added!
              </>
            ) : (
              <>
                <ShoppingCart className="mr-1 h-3 w-3" />
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
