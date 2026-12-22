"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

/** Google's own mark, in its own colours, as its sign-in guidelines ask. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-[1.125rem]">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

/**
 * The one way in. Signing in and signing up are the same button: a new Google account gets a
 * Compose account on its first visit. `ready` is false when the server has no Google credentials.
 */
export function GoogleButton({
  ready,
  className,
  wide = false,
}: {
  ready: boolean;
  className?: string;
  /** Fill the width of its column, as on the sign-in page. */
  wide?: boolean;
}) {
  const [state, setState] = useState<"idle" | "pending" | "failed">("idle");

  async function start() {
    setState("pending");
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
      errorCallbackURL: "/sign-in",
    });
    // On success the browser is already on its way to Google, so the button stays busy.
    if (error) setState("failed");
  }

  return (
    <div className={cn("flex flex-col gap-2", wide ? "w-full" : "items-start", className)}>
      <Button
        size="lg"
        onClick={start}
        disabled={!ready || state === "pending"}
        className={cn("gap-2.5", wide && "w-full")}
      >
        {state === "pending" ? <Loader2 className="animate-spin" /> : <GoogleMark />}
        Continue with Google
      </Button>
      {state === "failed" && (
        <p role="alert" className="text-destructive text-sm">
          Google sign-in did not start. Try again in a moment.
        </p>
      )}
    </div>
  );
}
