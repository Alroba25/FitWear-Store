import type { ReactNode } from "react";
import { AccountShell } from "@/features/account";

export const instant = false;

export default function AccountLayout({ children }: { children: ReactNode }) {
  return <AccountShell>{children}</AccountShell>;
}
