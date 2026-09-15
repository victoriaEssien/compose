import { Logo } from "@/components/logo";
import { SlidePreview } from "@/components/slide-preview";
import { sampleSlides } from "@/templates/fixtures";
import type { BrandKit } from "@/types/brand";

/** The same demo identity the landing hero uses, so the two surfaces agree. */
const demoKit: BrandKit = {
  name: "The Codebreaker",
  username: "@thecodebreaker",
  logoUrl: null,
  avatarUrl: null,
  fonts: { primary: "Playfair Display", secondary: "IBM Plex Sans" },
  colors: { background: "#FBFAF7", text: "#16150F", accent: "#B4432A", muted: "#6B675C" },
  style: { radius: 4, card: "outlined", illustration: "line", codeBlock: "light" },
  voice: null,
};

/**
 * Sign-in and password reset share this. The panel carries one real slide,
 * because the only claim worth making before someone hands over an email
 * address is the thing itself.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <aside className="bg-ink text-ink-foreground hidden flex-col justify-between border-r p-12 lg:flex">
        <Logo size="md" />

        <div className="flex justify-center py-8">
          <SlidePreview
            input={{ content: sampleSlides.cover, designConfig: null, imageUrl: null, index: 0 }}
            brand={demoKit}
            format="carousel"
            total={3}
            assetUrls={new Map()}
            width={300}
            className="shadow-pop rounded-lg border-0 ring-1 ring-white/15"
          />
        </div>

        <p className="display-lg max-w-sm text-[1.75rem] text-balance">
          Paste your notes. Post the carousel.
        </p>
      </aside>

      <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-12 sm:px-8">
        <div className="mb-10 lg:hidden">
          <Logo size="md" />
        </div>
        {children}
      </main>
    </div>
  );
}
