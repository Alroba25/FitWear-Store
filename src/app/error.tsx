"use client";

import { ErrorState } from "@/components/ui/error-state";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <main className="flex flex-1 flex-col">
      <ErrorState
        eyebrow="Unexpected Error"
        title="Something went wrong"
        description="We encountered an unexpected interruption while loading this page. Your shopping bag and account remain safe — please try again."
        onRetry={reset}
        retryLabel="Try Again"
        showHomeAction
      />
    </main>
  );
}
