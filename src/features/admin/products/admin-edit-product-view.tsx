"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Skeleton } from "@/components/ui";
import { AdminProductForm } from "@/features/admin/products/admin-product-form";
import { useAuth } from "@/features/auth";
import type { AdaptedProduct } from "@/lib/adapters/product.adapter";
import { fetchAdminProductById } from "@/services/admin-product.service";
import { isApiError, isNotFoundError } from "@/types/api";

export function AdminEditProductView({ productId }: { productId: string }) {
  const { user } = useAuth();
  const activeUserId = user?.id ?? null;

  const [refreshToken, setRefreshToken] = useState(0);
  const requestKey = activeUserId
    ? `${activeUserId}::${productId}::${refreshToken}`
    : "";

  const [loadState, setLoadState] = useState<{
    key: string;
    product: AdaptedProduct | null;
    notFound: boolean;
    error: string | null;
  }>({ key: "", product: null, notFound: false, error: null });

  useEffect(() => {
    if (!activeUserId) return;
    const controller = new AbortController();

    fetchAdminProductById(productId, controller.signal)
      .then((product) => {
        if (controller.signal.aborted) return;
        setLoadState({
          key: requestKey,
          product,
          notFound: false,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (
          isNotFoundError(error) ||
          (isApiError(error) && error.status === 400)
        ) {
          setLoadState({
            key: requestKey,
            product: null,
            notFound: true,
            error: error.message,
          });
          return;
        }
        setLoadState({
          key: requestKey,
          product: null,
          notFound: false,
          error: isApiError(error)
            ? error.message
            : "Unable to load product details.",
        });
      });

    return () => controller.abort();
  }, [activeUserId, productId, requestKey]);

  const isLoading = Boolean(activeUserId) && loadState.key !== requestKey;
  const product = loadState.key === requestKey ? loadState.product : null;
  const notFound = loadState.key === requestKey ? loadState.notFound : false;
  const loadError = loadState.key === requestKey ? loadState.error : null;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="rounded-[var(--radius-md)] border border-border bg-surface p-8 text-center">
        <p className="font-display text-xl font-medium text-heading">
          Product not found
        </p>
        <p className="mt-1 text-xs text-muted">{loadError}</p>
        <Link
          href="/admin/products"
          className="mt-4 inline-flex h-10 items-center justify-center rounded-[var(--radius-sm)] bg-brand-black px-5 text-xs font-medium uppercase tracking-wider text-brand-white"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  if (loadError || !product) {
    return (
      <div
        role="alert"
        className="rounded-[var(--radius-md)] border border-danger/30 bg-danger-bg p-8 text-center"
      >
        <p className="text-sm font-medium text-danger">{loadError}</p>
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={() => setRefreshToken((t) => t + 1)}
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <AdminProductForm
      key={product.backendId}
      mode="edit"
      initialProduct={product}
    />
  );
}
