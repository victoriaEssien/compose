import { AppShell } from "@/components/app-shell";
import { Toaster } from "@/components/ui/sonner";
import { requireUser } from "@/server/auth";
import { hasSlideTheme, loadSlideTheme } from "@/server/brand";

/** Guards every signed-in page and wraps it in the workspace shell. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [theme, configured] = await Promise.all([loadSlideTheme(user.id), hasSlideTheme(user.id)]);

  return (
    <>
      <AppShell
        user={{ name: user.name, email: user.email, image: user.image ?? null }}
        brand={{
          name: theme.brandName,
          tagline: theme.tagline,
          swatches: [theme.colors.page, theme.colors.primary, theme.colors.accent],
          configured,
        }}
      >
        {children}
      </AppShell>
      <Toaster />
    </>
  );
}
