import { redirect } from "next/navigation";

import { GoogleButton } from "@/components/google-button";
import { currentUserId, googleConfigured } from "@/server/auth";

export const metadata = { title: "Sign in" };

/** Better Auth sends people back here with ?error= when Google sign-in does not finish. */
function failure(code: string) {
  if (code === "access_denied") return "Sign-in was cancelled at Google. Nothing was shared.";
  return "Google sign-in did not finish. Try again.";
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await currentUserId()) redirect("/dashboard");
  const { error } = await searchParams;
  const ready = googleConfigured();

  return (
    <>
      <h1 className="display-lg text-[2.25rem]">Sign in to Compose</h1>
      <p className="text-muted-foreground mt-3 text-[0.9375rem] leading-relaxed">
        New here? The same button makes your account. It&rsquo;s free.
      </p>

      {error && (
        <p
          role="alert"
          className="border-destructive/25 bg-destructive/5 text-destructive mt-6 rounded-lg border px-3.5 py-2.5 text-sm"
        >
          {failure(error)}
        </p>
      )}
      {!ready && (
        <p className="border-tone-border bg-tone-surface text-tone mt-6 rounded-lg border px-3.5 py-2.5 text-sm">
          Sign-in is not set up on this server yet.
          {process.env.NODE_ENV !== "production" &&
            " Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local."}
        </p>
      )}

      <GoogleButton ready={ready} wide className="mt-8" />

      <p className="text-muted-foreground mt-6 text-xs leading-relaxed">
        Compose asks Google only for your name, email address and profile picture.
      </p>
    </>
  );
}
