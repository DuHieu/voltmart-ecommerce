'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ProductType } from '@/types';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { CATEGORIES_LIST } from '@/utils/categoryUtils';
import {
  Heart,
  Minus,
  Plus,
  ShoppingCart,
  ArrowRight,
  Package,
} from 'lucide-react';

interface ProductQuickViewModalProps {
  product: ProductType | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProductQuickViewModal({
  product,
  open,
  onOpenChange,
}: ProductQuickViewModalProps) {
  const { addToCart, openCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (open) {
      setQuantity(1);
    }
  }, [open, product?.product_id]);

  if (!product) {
    return null;
  }

  const category = CATEGORIES_LIST.find((c) => c.id === product.category_id);
  const wishlisted = isWishlisted(product.product_id);
  const outOfStock = product.stock <= 0;

  const handleAdd = async () => {
    await addToCart(product, quantity);
    onOpenChange(false);
    openCart();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden gap-0">
        <div className="grid grid-cols-1 sm:grid-cols-2">
          {/* Product Image */}
          <div className="relative aspect-square bg-muted/60">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.title}
                fill
                sizes="(max-width: 640px) 100vw, 336px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted-foreground/50">
                <Package className="h-12 w-12" />
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="flex flex-col justify-between p-5 sm:p-6 gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 pr-6">
                {category && (
                  <Badge variant="secondary" className="text-[11px] font-medium">
                    {category.name}
                  </Badge>
                )}
                {outOfStock ? (
                  <Badge variant="destructive" className="text-[11px]">
                    Out of Stock
                  </Badge>
                ) : (
                  <Badge
                    variant="secondary"
                    className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[11px]"
                  >
                    In Stock ({product.stock})
                  </Badge>
                )}
                {product.sku && (
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {product.sku}
                  </span>
                )}
              </div>

              <DialogHeader className="gap-1.5 text-left">
                <DialogTitle className="text-lg font-bold leading-snug">
                  {product.title}
                </DialogTitle>
                <p className="text-2xl font-bold text-foreground">
                  ${product.price.toFixed(2)}
                </p>
                <DialogDescription className="text-xs leading-relaxed text-muted-foreground line-clamp-4">
                  {product.description}
                </DialogDescription>
              </DialogHeader>
            </div>

            <div className="space-y-3 border-t border-border/50 pt-4">
              {/* Quantity + Wishlist */}
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center rounded-lg border border-border">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || outOfStock}
                    className="cursor-pointer rounded-r-none"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </Button>
                  <span className="min-w-[36px] text-center text-sm font-medium">
                    {quantity}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock, q + 1))
                    }
                    disabled={quantity >= product.stock || outOfStock}
                    className="cursor-pointer rounded-l-none"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => toggleWishlist(product)}
                  className="cursor-pointer gap-1.5"
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      wishlisted ? 'fill-destructive text-destructive' : ''
                    }`}
                  />
                  {wishlisted ? 'Saved' : 'Save'}
                </Button>
              </div>

              {/* Add to Cart */}
              <Button
                size="lg"
                className="w-full cursor-pointer font-semibold"
                disabled={outOfStock}
                onClick={() => void handleAdd()}
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                {outOfStock
                  ? 'Out of Stock'
                  : `Add to Cart - $${(product.price * quantity).toFixed(2)}`}
              </Button>

              {/* Full product details link */}
              <Button
                variant="ghost"
                size="sm"
                className="w-full cursor-pointer text-xs text-muted-foreground hover:text-foreground"
                render={
                  <Link
                    href={`/products/${product.product_id}`}
                    onClick={() => onOpenChange(false)}
                  />
                }
              >
                View Full Specs & Reviews
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
