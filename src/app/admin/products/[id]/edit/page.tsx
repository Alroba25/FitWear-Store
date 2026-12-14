import type { Metadata } from "next";
import { AdminEditProductView } from "@/features/admin";
import { INITIAL_ADMIN_PRODUCTS } from "@/features/admin/data/mock-admin-data";

export const instant = false;

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return INITIAL_ADMIN_PRODUCTS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: EditProductPageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Edit Product ${id}`,
  };
}

export default async function AdminEditProductPage({
  params,
}: EditProductPageProps) {
  const { id } = await params;
  return <AdminEditProductView productId={id} />;
}
