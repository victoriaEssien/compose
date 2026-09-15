import Link from "next/link";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-7 px-6 text-center">
      <Logo size="md" />
      <div>
        <h1 className="display-lg text-[clamp(2rem,7vw,3rem)] text-balance">
          Nothing here.
        </h1>
        <p className="text-muted-foreground mt-4 text-pretty">
          That post may have been deleted, or the link belongs to another account.
        </p>
      </div>
      <Button asChild size="lg">
        <Link href="/dashboard">Go to your posts</Link>
      </Button>
    </main>
  );
}
