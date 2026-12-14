import type { Metadata } from "next";
import { AdminOrderDetailsView } from "@/features/admin";
import { INITIAL_ADMIN_ORDERS } from "@/features/admin/data/mock-admin-data";

export const instant = false;

interface AdminOrderDetailsPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return INITIAL_ADMIN_ORDERS.map((order) => ({ id: order.id }));
}

export async function generateMetadata({
  params,
}: AdminOrderDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Order ${id}`,
  };
}

export default async function AdminOrderDetailsPage({
  params,
}: AdminOrderDetailsPageProps) {
  const { id } = await params;
  return <AdminOrderDetailsView orderId={id} />;
}
