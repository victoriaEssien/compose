/** Better Auth server instance and session helpers. */
import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { env } from "@/lib/env";
import { seedBrandKit } from "./brand";
import { db } from "./db/client";
import * as schema from "./db/schema";

/**
 * Vercel gives every deployment its own hostname, so a single BETTER_AUTH_URL
 * cannot match them all and the origin check would reject sign-in.
 */
function vercelOrigins() {
  const { VERCEL_PROJECT_PRODUCTION_URL, VERCEL_URL } = env();

  return [VERCEL_PROJECT_PRODUCTION_URL, VERCEL_URL]
    .filter((host): host is string => Boolean(host))
    .map((host) => `https://${host}`);
}

function googleProvider() {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = env();
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) return {};
  return {
    google: {
      clientId: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
      // Lets someone with several Google accounts choose, instead of silently using the last one.
      prompt: "select_account" as const,
    },
  };
}

/** Whether Google sign-in has its credentials. Without them nobody can sign in. */
export function googleConfigured() {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = env();
  return Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);
}

export const auth = betterAuth({
  appName: "Compose",
  baseURL: env().BETTER_AUTH_URL,
  secret: env().BETTER_AUTH_SECRET,
  trustedOrigins: vercelOrigins(),
  database: drizzleAdapter(db(), { provider: "pg", schema }),
  // Google is the only way in. Accounts made with a password before that sign in with the Google
  // account for the same address: Google verifies the address, so it is trusted to link them.
  socialProviders: googleProvider(),
  account: { accountLinking: { enabled: true, trustedProviders: ["google"] } },
  databaseHooks: {
    user: { create: { after: async (created) => seedBrandKit(created.id) } },
  },
  // nextCookies() has to stay last so it can set cookies from server actions.
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/** Redirects to sign-in rather than returning null, for use in server components. */
export async function requireUserId() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session.user.id;
}

/** The whole user, for the chrome that shows who is signed in. */
export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session.user;
}

export async function currentUserId() {
  return (await getSession())?.user.id ?? null;
}
