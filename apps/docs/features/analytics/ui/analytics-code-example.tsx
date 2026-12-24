import { ServerCodeBlock } from "fumadocs-ui/components/codeblock.rsc";

const PAGE_TRACKING = `'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { analytics } from '@/app/lib/analytics-client';

export function useTrackPageViews() {
  const pathname = usePathname();
  const lastSentPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname === lastSentPath.current) return;
    lastSentPath.current = pathname;
    analytics.page(pathname);
  }, [pathname]);
}

export function AnalyticsPageViews() {
  useTrackPageViews();
  return null;
}`;

const CART_EVENT = `'use client';

import { useState } from 'react';
import { analytics } from '@/app/lib/analytics-client';

export function AddToCartButton({ productId }: { productId: string }) {
  const [status, setStatus] = useState<'idle' | 'adding' | 'added' | 'error'>('idle');

  async function handleAddToCart() {
    setStatus('adding');
    try {
      const response = await fetch('/api/cart/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      if (!response.ok) throw new Error('Cart update failed');

      analytics.track('product_added_to_cart', {
        product_id: productId,
        quantity: 1,
      });
      setStatus('added');
    } catch {
      setStatus('error');
    }
  }

  return (
    <button type="button" onClick={handleAddToCart} disabled={status === 'adding'}>
      {status === 'added' ? 'Added to cart' : status === 'error' ? 'Try again' : 'Add to cart'}
    </button>
  );
}`;

export function AnalyticsCodeExample({ example }: { example: "page-tracking" | "cart-event" }) {
  const isPageTracking = example === "page-tracking";
  return (
    <ServerCodeBlock
      lang="tsx"
      code={isPageTracking ? PAGE_TRACKING : CART_EVENT}
      codeblock={{ title: isPageTracking ? "app/components/analytics-page-view.tsx" : "app/components/add-to-cart-button.tsx" }}
    />
  );
}
