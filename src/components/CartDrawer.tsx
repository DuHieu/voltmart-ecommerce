'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import {
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  Truck,
  CheckCircle2,
  ArrowRight,
  Package,
} from 'lucide-react';

const FREE_SHIPPING_THRESHOLD = 150;
const STANDARD_SHIPPING_COST = 5.99;

export function CartDrawer() {
  const {
    cartItems,
    totalItems,
    subtotal,
    isCartOpen,
    setCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
  } = useCart();
  const { user } = useAuth();

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal
  );
  const shippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );
  const hasFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shippingCost = cartItems.length === 0 || hasFreeShipping ? 0 : STANDARD_SHIPPING_COST;
  const total = subtotal + shippingCost;

  return (
    <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
      <SheetContent
        side="right"
        className="flex h-full w-full flex-col gap-0 p-0 sm:max-w-md z-[90]"
      >
        {/* Header */}
        <SheetHeader className="border-b border-border/60 px-5 py-4 pr-12">
          <SheetTitle className="flex items-center gap-2 text-base font-semibold">
            <ShoppingBag className="h-4.5 w-4.5 text-primary" />
            <span>Your Cart</span>
            {totalItems > 0 && (
              <Badge variant="secondary" className="ml-1 text-xs font-medium">
                {totalItems} {totalItems === 1 ? 'item' : 'items'}
              </Badge>
            )}
          </SheetTitle>
        </SheetHeader>

        {/* Free shipping progress */}
        {cartItems.length > 0 && (
          <div className="border-b border-border/40 bg-muted/40 px-5 py-3">
            {hasFreeShipping ? (
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Free Global Express Shipping unlocked!</span>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Truck className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span>
                    Add{' '}
                    <span className="font-semibold text-foreground">
                      ${remainingForFreeShipping.toFixed(2)}
                    </span>{' '}
                    more for free express shipping
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Body */}
        {cartItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/70 text-muted-foreground">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-foreground">
                Your cart is empty
              </h3>
              <p className="text-xs text-muted-foreground max-w-[240px]">
                Explore curated audio, computing, and smart hardware built for
                modern workspaces.
              </p>
            </div>
            <Button onClick={closeCart} className="cursor-pointer gap-1.5">
              Continue Shopping
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-5 py-3">
            <ul className="divide-y divide-border/50">
              {cartItems.map((item) => (
                <li key={item.product_id} className="flex gap-3.5 py-3.5">
                  <Link
                    href={`/products/${item.product_id}`}
                    onClick={closeCart}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted"
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground/50">
                        <Package className="h-6 w-6" />
                      </div>
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.product_id}`}
                        onClick={closeCart}
                        className="line-clamp-2 text-xs font-semibold leading-snug text-foreground hover:text-primary transition-colors"
                      >
                        {item.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() => void removeFromCart(item.product_id)}
                        className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors cursor-pointer"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-md border border-border/70 bg-background">
                        <button
                          type="button"
                          onClick={() => void updateQuantity(item.product_id, -1)}
                          className="flex h-7 w-7 items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer rounded-l-md"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[26px] text-center text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => void updateQuantity(item.product_id, 1)}
                          disabled={item.quantity >= item.stock}
                          className="flex h-7 w-7 items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer rounded-r-md"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-bold text-foreground">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-[11px] text-muted-foreground">
                            ${item.price.toFixed(2)} each
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Footer */}
        {cartItems.length > 0 && (
          <SheetFooter className="border-t border-border/60 bg-card/60 px-5 py-4 gap-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-medium text-foreground">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Shipping</span>
                {hasFreeShipping ? (
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    FREE
                  </span>
                ) : (
                  <span className="font-medium text-foreground">
                    ${STANDARD_SHIPPING_COST.toFixed(2)}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between border-t border-border/50 pt-2 text-base font-bold text-foreground">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Button
                size="lg"
                className="w-full cursor-pointer font-semibold"
                render={
                  <Link
                    href={user ? '/checkout' : '/signin?returnTo=/checkout'}
                    onClick={closeCart}
                  />
                }
              >
                {user ? 'Proceed to Checkout' : 'Sign In to Checkout'}
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full cursor-pointer"
                render={<Link href="/cart" onClick={closeCart} />}
              >
                View Full Cart
              </Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
