import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { GoogleButton } from "@/components/google-button";
import { Logo } from "@/components/logo";
import { pictures } from "@/components/marketing/pictures";
import { SlideFan } from "@/components/marketing/slide-fan";
import { Button } from "@/components/ui/button";
import { currentUserId, googleConfigured } from "@/server/auth";
import { bookRecap } from "@/slides/book-recap";
import { pinBoard } from "@/slides/pin-board";
import { templateShape } from "@/slides/registry";
import { samples } from "@/slides/samples";
import { sideBySide } from "@/slides/side-by-side";

/**
 * The landing page, written for a stranger arriving cold (PRODUCT.md). Every slide on it is real
 * template output, drawn from the made-up sample posts, so the page shows the thing itself.
 */

/** The book slide shown beside its notes. Its slot values are the notes, so the two always agree. */
const placedSlide = samples.find((s) => s.name === "book-recap")!.post.slides[2];
const slots = placedSlide.slots as Record<string, string>;
const bookSlots = bookRecap.kinds.book.slots;

/** The notes as someone would type them: the line breaks on the slide are the only thing added. */
const notes = [
  `${slots.title} (${slots.author})`,
  `${slots.reaction.replace(/\n/g, " ")} ${slots.aside}`,
];

const placed = (["title", "author", "reaction", "aside"] as const).map((id) => ({
  label: bookSlots[id].label,
  text: slots[id].replace(/\n/g, " "),
}));

const templateCards = [
  { template: bookRecap, picture: pictures.recapCover },
  { template: sideBySide, picture: pictures.sideBySide },
  { template: pinBoard, picture: pictures.pinBoard },
];

const steps = [
  {
    title: "Pick a template",
    text: "A recap of what you read, a side by side, a quote on a pin board.",
  },
  {
    title: "Paste your notes",
    text: "However you wrote them, with your photos. Anything Compose could not place is listed, never dropped.",
  },
  {
    title: "Adjust, then export",
    text: "Change any word on the slide, switch layouts, then download the numbered images.",
  },
];

export default async function Home() {
  if (await currentUserId()) redirect("/dashboard");
  const ready = googleConfigured();

  return (
    <div className="min-h-dvh overflow-x-clip">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Logo size="md" />
        <Button asChild variant="ghost">
          <Link href="/sign-in">Sign in</Link>
        </Button>
      </header>

      <main>
        {/* Hero: the promise, the one action, and a real post beside them. */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-8 pb-16 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-6 lg:pt-14 lg:pb-24">
          <div className="max-w-xl">
            <p className="text-muted-foreground mb-5 text-sm font-medium">
              Carousels and posts for Instagram
            </p>
            <h1 className="display-xl text-[clamp(2.75rem,6.6vw,4.25rem)]">
              <span className="block text-balance">Your words, placed.</span>
              <span className="text-muted-foreground block text-balance">Never rewritten.</span>
            </h1>
            <p className="text-muted-foreground mt-6 max-w-md text-lg leading-relaxed text-pretty">
              Pick a template, paste your notes and add your photos. Compose puts every line where
              it belongs, exactly as you typed it. Adjust anything on the slide, then export.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
              <GoogleButton ready={ready} />
              <p className="text-muted-foreground text-sm">Free to use.</p>
            </div>
          </div>

          <figure className="flex flex-col items-center">
            <SlideFan
              priority
              slides={[pictures.recapBookLeft, pictures.recapCover, pictures.recapBookCentre]}
              sizes="(min-width: 1024px) 260px, 44vw"
              className="max-w-[36rem]"
            />
            <figcaption className="text-muted-foreground mt-2 text-center text-[0.8125rem]">
              A sample post. The books are made up; the templates are real.
            </figcaption>
          </figure>
        </section>

        {/* Word for word: the notes and the slide they became, side by side. */}
        <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8 lg:pb-28">
          <div className="max-w-2xl">
            <h2 className="display-lg text-[clamp(2rem,4.5vw,3rem)] text-balance">
              What you typed is what gets posted.
            </h2>
            <p className="text-muted-foreground mt-4 text-lg leading-relaxed text-pretty">
              &ldquo;The girl said&rdquo; never turns into &ldquo;said by the girl&rdquo;. Capitals,
              slang and 😭 come through as you typed them, and every word on a slide is checked
              against your notes.
            </p>
          </div>

          <div className="bg-card mt-10 grid grid-cols-[minmax(0,1fr)] items-center gap-6 rounded-3xl border p-4 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,0.9fr)] lg:gap-10 lg:p-12">
            <div className="flex flex-col gap-5">
              <div className="bg-surface rounded-2xl border p-5 sm:p-6">
                <div className="text-muted-foreground mb-4 flex items-center justify-between text-xs font-medium">
                  <span>Your notes</span>
                  <span>Typed on a phone</span>
                </div>
                <div className="space-y-3 text-[0.9375rem] leading-7">
                  {notes.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </div>

              <ul className="grid gap-2.5" aria-label="Where each piece went">
                {placed.map((piece) => (
                  <li
                    key={piece.label}
                    className="grid grid-cols-[0.375rem_7.5rem_minmax(0,1fr)] items-baseline gap-x-3 text-sm leading-relaxed"
                  >
                    <span className="bg-ai mt-2 size-1.5 self-start rounded-full" />
                    <span className="text-muted-foreground">{piece.label}</span>
                    <span className="text-pretty">{piece.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col items-center gap-2" aria-hidden="true">
              <span className="bg-ai-surface text-ai inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
                <Sparkles className="size-3.5" />
                Placed
              </span>
              <ArrowRight className="text-ai hidden size-5 lg:block" />
              <ArrowDown className="text-ai size-5 lg:hidden" />
            </div>

            <Image
              src={pictures.recapBookRight.src}
              alt={pictures.recapBookRight.alt}
              sizes="(min-width: 1024px) 420px, 90vw"
              placeholder="blur"
              className="shadow-stage mx-auto h-auto w-full max-w-[26rem] rounded-xl ring-1 ring-black/5"
            />
          </div>
        </section>

        {/* Templates. */}
        <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8 lg:pb-28">
          <div className="max-w-2xl">
            <h2 className="display-lg text-[clamp(2rem,4.5vw,3rem)] text-balance">
              Start from a template, not a blank page.
            </h2>
            <p className="text-muted-foreground mt-4 text-lg leading-relaxed text-pretty">
              Each one is designed for one kind of post, and wears your brand&rsquo;s colours and
              type.
            </p>
          </div>

          <ul className="mt-10 grid gap-5 sm:grid-cols-3">
            {templateCards.map(({ template, picture }) => (
              <li key={template.id} className="bg-card rounded-2xl border p-3">
                <Image
                  src={picture.src}
                  alt={picture.alt}
                  sizes="(min-width: 1152px) 350px, (min-width: 640px) 30vw, 90vw"
                  placeholder="blur"
                  className="h-auto w-full rounded-xl"
                />
                <div className="px-2 pt-4 pb-2">
                  <h3 className="font-display text-lg">{template.name}</h3>
                  <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                    {template.description}
                  </p>
                  <p className="text-muted-foreground mt-3 text-xs font-medium">
                    {templateShape(template)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* How it works, in three plain steps. */}
        <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8 lg:pb-28">
          <ol className="grid border-y sm:grid-cols-3 sm:divide-x">
            {steps.map((step, i) => (
              <li
                key={step.title}
                className="border-b py-7 last:border-b-0 sm:border-b-0 sm:px-7 sm:first:pl-0 sm:last:pr-0"
              >
                <span className="font-display text-muted-foreground text-sm">0{i + 1}</span>
                <h3 className="font-display mt-3 text-xl">{step.title}</h3>
                <p className="text-muted-foreground mt-2 text-[0.9375rem] leading-relaxed">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* The same action again, for someone who read to the end. */}
        <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
          <div className="bg-card flex flex-col items-center rounded-3xl border px-6 py-14 text-center sm:py-20">
            <h2 className="display-lg max-w-xl text-[clamp(2rem,4.5vw,3rem)] text-balance">
              Your next post is already in your notes.
            </h2>
            <div className="mt-8 flex flex-col items-center gap-3">
              <GoogleButton ready={ready} className="items-center" />
              <p className="text-muted-foreground text-sm">Free to use.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 pt-4 pb-10 sm:px-8">
        <Logo size="sm" />
        <p className="text-muted-foreground text-sm">&copy; {new Date().getFullYear()} Compose</p>
      </footer>
    </div>
  );
}
