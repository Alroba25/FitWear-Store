import type { Metadata } from "next";
import { AccountWishlistView } from "@/features/account";

export const instant = false;

export const metadata: Metadata = {
  title: "My Wishlist",
  description: "View and manage your saved FitWear wishlist pieces.",
};

export default function AccountWishlistPage() {
  return <AccountWishlistView />;
}
