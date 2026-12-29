"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Unhandled application error", error.digest);
  }, [error]);

  return (
    <div role="alert" className="space-y-4 rounded-2xl border border-border bg-surface p-6">
      <h1 className="text-xl font-bold">We could not load this page</h1>
      <p className="text-sm text-muted-foreground">
        Something went wrong on our side, or the database is not reachable. Try again in a moment.
      </p>
      {error.digest && <p className="text-xs text-muted-foreground">Reference: {error.digest}</p>}
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
