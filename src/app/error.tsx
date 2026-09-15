"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error("route error", error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-7 px-6 text-center">
      <Logo size="md" />
      <div>
        <h1 className="display-lg text-[clamp(2rem,7vw,3rem)] text-balance">
          That did not load.
        </h1>
        <p className="text-muted-foreground mt-4 text-pretty">
          Something broke on our side. Nothing you saved is affected.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button size="lg" onClick={reset}>
          Try again
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/dashboard">Go to your posts</Link>
        </Button>
      </div>
    </main>
  );
}
