"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";

export default function PublicError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Public route error:", error);
  }, [error]);

  return (
    <Container className="py-24 text-center">
      <div className="mx-auto max-w-md space-y-6">
        <h1 className="text-3xl font-bold tracking-tight text-ink">Something went wrong</h1>
        <p className="text-muted-foreground">
          We encountered an issue loading this page. Please try again.
        </p>
        <div>
          <Button onClick={() => reset()} variant="default">
            Try again
          </Button>
        </div>
      </div>
    </Container>
  );
}

