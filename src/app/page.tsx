import { ArrowRight, ArrowDown } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { KitSwitcher } from "@/app/kit-switcher";
import type { Kit } from "@/app/kit-switcher";
import { Logo } from "@/components/logo";
import { SlidePreview } from "@/components/slide-preview";
import { Button } from "@/components/ui/button";
import { currentUserId } from "@/server/auth";
import { sampleSlides } from "@/templates/fixtures";
import { templateNames } from "@/templates/names";
import type { TemplateKind } from "@/types/slide";
import { exampleContent } from "@/types/post";
import { brandPresets } from "@/types/brand";
import type { BrandKit, BrandPreset } from "@/types/brand";

/**
 * Not a Brand Kit anyone owns. Every slide on this page is drawn by the real
 * renderer from one of these, so the page shows actual product output rather
 * than a mockup of it, and the kit switcher is the product doing its job.
 */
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
 * Which kit each surface demonstrates, and why.
 *
 * The band is near-black, so the hero and the switcher open on the paper kit and
 * the slides read as objects lying on it. The layout grid sits on the page's own
 * white, so it demos the dark kit for the same reason. Both are real presets a
 * new account can pick, and the switcher reaches all four either way.
 */
const heroOrder = ["editorial-light", "minimal-dark", "terminal", "warm"];
const gridPreset = brandPresets.find((preset) => preset.id === "minimal-dark")!;

/** The same identity, wearing one of the looks a new account can pick. */
function kitFrom(preset: BrandPreset): BrandKit {
  return {
    ...demoKit,
    fonts: { ...preset.fonts },
    colors: { ...preset.colors },
    style: { ...preset.style },
  };
}

const run = [sampleSlides.cover, sampleSlides.numbered_list, sampleSlides.code] as const;

const layouts = [
  "cover",
  "numbered_list",
  "code",
  "comparison",
  "quote",
  "text",
  "screenshot",
  "project",
  "final",
] as const satisfies readonly TemplateKind[];

export default async function Home() {
  if (await currentUserId()) redirect("/dashboard");

  const ordered = heroOrder.map((id) => brandPresets.find((preset) => preset.id === id)!);
  const gridKit = kitFrom(gridPreset);

  const kits: Kit[] = await Promise.all(
    ordered.map(async (preset) => {
      const kit = kitFrom(preset);

      return {
        id: preset.id,
        name: preset.name,
        background: preset.colors.background,
        accent: preset.colors.accent,
        deck: await Promise.all(
          run.map(async (content, at) => (
            <SlidePreview
              key={content.template}
              input={{ content, designConfig: null, imageUrl: null, index: at }}
              brand={kit}
              format="carousel"
              total={run.length}
              assetUrls={new Map()}
              width={252}
              className="rounded-lg border-0"
            />
          )),
        ),
      };
    }),
  );

  return (
    <div className="min-h-dvh">
      {/*
        The band keeps its colour in both editions. The marketing surface should
        not change personality because of an OS setting.
      */}
      <div className="bg-ink text-ink-foreground">
        <header className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-5 sm:px-8">
          <Logo size="md" />
          <div className="ml-auto flex items-center gap-1.5">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="text-ink-muted hover:bg-ink-foreground/10 hover:text-ink-foreground"
            >
              <Link href="/sign-in">Sign in</Link>
            </Button>
            <Button asChild variant="onInk" size="sm">
              <Link href="/sign-in">Start free</Link>
            </Button>
          </div>
        </header>

        <section className="mx-auto max-w-6xl px-5 pt-14 pb-16 sm:px-8 sm:pt-20 sm:pb-20">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="display-xl text-[clamp(2.5rem,6vw,4rem)] text-balance">
              Paste your notes. Post the carousel.
            </h1>
            <p className="text-ink-muted mx-auto mt-6 max-w-lg text-lg leading-relaxed text-pretty">
              Compose designs every slide in your colours, in about a minute.
            </p>
            <div className="mt-9 flex flex-col items-center gap-3">
              <Button asChild variant="onInk" size="lg">
                <Link href="/sign-in">
                  Start free
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <p className="text-ink-muted text-sm">Free to use.</p>
            </div>
          </div>

          <div className="mt-16 sm:mt-20">
            <KitSwitcher kits={kits} />
          </div>
        </section>
      </div>

      <main>
        <section className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
          <h2 className="display-lg mx-auto max-w-lg text-center text-[clamp(1.75rem,3.6vw,2.5rem)] text-balance">
            Rough in. Finished out.
          </h2>

          <div className="mt-14 grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-10">
            <figure className="flex flex-col">
              <figcaption className="legend text-muted-foreground mb-3">What you paste</figcaption>
              <div className="bg-card shadow-card rounded-xl border p-6">
                <p className="text-[0.9375rem] leading-relaxed text-pretty">
                  {exampleContent}
                  <span
                    aria-hidden="true"
                    className="bg-tone ml-0.5 inline-block h-[1.05em] w-0.5 translate-y-[0.18em]"
                  />
                </p>
              </div>
            </figure>

            <div
              aria-hidden="true"
              className="text-muted-foreground flex items-center justify-center md:self-center"
            >
              <ArrowDown className="size-5 md:hidden" />
              <ArrowRight className="hidden size-5 md:block" />
            </div>

            <figure className="flex flex-col">
              <figcaption className="legend text-muted-foreground mb-3">What you get</figcaption>
              <div className="bg-surface flex flex-col items-center gap-4 rounded-xl border p-6">
                <SlidePreview
                  input={{
                    content: sampleSlides.cover,
                    designConfig: null,
                    imageUrl: null,
                    index: 0,
                  }}
                  brand={demoKit}
                  format="carousel"
                  total={3}
                  assetUrls={new Map()}
                  width={224}
                  className="shadow-lift rounded-md border-0"
                />
                <p className="text-muted-foreground text-center text-xs text-pretty">
                  1080 x 1350, signed with your handle, and every word still editable.
                </p>
              </div>
            </figure>
          </div>
        </section>

        <section className="border-t">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
            <div className="max-w-md">
              <h2 className="display-lg text-[clamp(1.75rem,3.6vw,2.5rem)] text-balance">
                Nine layouts. Compose picks.
              </h2>
              <p className="text-muted-foreground mt-4 text-pretty">
                Change any of them in a click.
              </p>
            </div>

            <ol className="mt-14 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
              {layouts.map((kind, at) => (
                <li key={kind} className="flex flex-col gap-3">
                  <SlidePreview
                    input={{
                      content: sampleSlides[kind],
                      designConfig: null,
                      imageUrl: null,
                      index: at,
                    }}
                    brand={gridKit}
                    format="carousel"
                    total={layouts.length}
                    assetUrls={new Map()}
                    width={160}
                    className="shadow-card rounded-md"
                  />
                  <p className="text-muted-foreground text-[0.8125rem]">{templateNames[kind]}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-t">
          <div className="mx-auto max-w-6xl px-5 py-24 text-center sm:px-8 sm:py-32">
            <h2 className="display-lg mx-auto max-w-2xl text-[clamp(1.75rem,4vw,2.75rem)] text-balance">
              Turn the notes you wrote tonight into tomorrow&rsquo;s post.
            </h2>
            <div className="mt-10">
              <Button asChild size="lg">
                <Link href="/sign-in">
                  Start free
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-ink text-ink-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-10 sm:px-8">
          <Logo />
          <Link
            href="/sign-in"
            className="text-ink-muted hover:text-ink-foreground focus-visible:ring-ink-foreground rounded-sm text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            Sign in
          </Link>
        </div>
      </footer>
    </div>
  );
}
