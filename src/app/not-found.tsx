import { ErrorState } from "@/components/ui/error-state";

export default function NotFoundPage() {
  return (
    <main className="flex flex-1 flex-col">
      <ErrorState
        code="404"
        eyebrow="Page Not Found"
        title="We couldn't find that page"
        description="The page you requested may have moved, been renamed, or is no longer available in the FitWear collection."
        showHomeAction
        showShopAction
        showBackAction
      />
    </main>
  );
}
