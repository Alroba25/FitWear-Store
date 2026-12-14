import type { Metadata } from "next";
import { AccountOrderDetailsView } from "@/features/account";
import { MOCK_ORDERS } from "@/features/account/data/mock-account";

export const instant = false;

interface OrderDetailsPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return MOCK_ORDERS.map((order) => ({ id: order.id }));
}

export async function generateMetadata({
  params,
}: OrderDetailsPageProps): Promise<Metadata> {
  const { id } = await params;

  return {
    title: `Order ${id}`,
    description: "Inspect your FitWear order details and status.",
  };
}

export default async function AccountOrderDetailsPage({
  params,
}: OrderDetailsPageProps) {
  const { id } = await params;
  return <AccountOrderDetailsView orderId={id} />;
}
