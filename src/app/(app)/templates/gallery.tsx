import Link from "next/link";

import { SectionHeader } from "@/components/page-header";
import { SlideFill } from "@/components/slides/slide-frame";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Template } from "@/slides/contract";
import { withDecorationLevel } from "@/slides/post";
import { isCarousel, latestTemplates, slideRange } from "@/slides/registry";
import { templateExamples } from "@/slides/samples";
import type { SlideTheme } from "@/slides/theme";

/** Every slide of a template's made-up examples, in order, decorated as the brand starts posts. */
function exampleSlides(template: Template, theme: SlideTheme) {
  return (templateExamples[template.id] ?? []).flatMap((example) => {
    const post = withDecorationLevel(template, example, theme.decoration);
    return post.slides.map((_, index) => ({ post, index }));
  });
}

function UseTemplate({ template }: { template: Template }) {
  return (
    <Button asChild variant="outline" size="sm">
      <Link href={`/posts/new?template=${template.id}`}>Use this template</Link>
    </Button>
  );
}

const slideCard = "shadow-card overflow-hidden rounded-lg border";

/**
 * Every template with every slide of its made-up examples, in the person's slide style, drawn by
 * the editor's own renderer. A carousel is a row that scrolls sideways; single posts share a grid.
 */
export function TemplateGallery({ theme }: { theme: SlideTheme }) {
  const carousels = latestTemplates.filter(isCarousel);
  const singles = latestTemplates.filter((template) => !isCarousel(template));

  return (
    <>
      <section className="mt-12">
        <SectionHeader title="Carousels" />
        <div className="grid grid-cols-1 gap-12">
          {carousels.map((template) => {
            const slides = exampleSlides(template, theme);
            return (
              <article key={template.id} aria-labelledby={`template-${template.id}`}>
                <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                  <div className="max-w-xl min-w-0">
                    <h3 id={`template-${template.id}`} className="font-display text-lg">
                      {template.name}
                    </h3>
                    <p className="text-muted-foreground mt-1 text-sm leading-relaxed text-pretty">
                      {template.description}
                    </p>
                    <p className="text-muted-foreground mt-2 text-xs font-medium">
                      {slideRange(template)}
                    </p>
                  </div>
                  <UseTemplate template={template} />
                </div>
                <ul className="-mx-4 mt-5 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:-mx-10 lg:scroll-px-10 lg:px-10">
                  {slides.map(({ post, index }, at) => (
                    <li
                      key={at}
                      className={cn(slideCard, "w-[min(13.5rem,70vw)] shrink-0 snap-start sm:w-60")}
                    >
                      <SlideFill
                        post={post}
                        index={index}
                        theme={theme}
                        label={`${template.name}, example slide ${at + 1} of ${slides.length}`}
                      />
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-14">
        <SectionHeader title="Single posts" />
        <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {singles.map((template) => {
            const slides = exampleSlides(template, theme);
            return (
              <article
                key={template.id}
                aria-labelledby={`template-${template.id}`}
                className={cn("flex flex-col", slides.length > 1 && "sm:col-span-2")}
              >
                <ul className={cn("grid gap-3 sm:gap-5", slides.length > 1 && "grid-cols-2")}>
                  {slides.map(({ post, index }, at) => (
                    <li key={at} className={slideCard}>
                      <SlideFill
                        post={post}
                        index={index}
                        theme={theme}
                        label={`${template.name}, example ${at + 1} of ${slides.length}`}
                      />
                    </li>
                  ))}
                </ul>
                <h3 id={`template-${template.id}`} className="font-display mt-4 text-lg">
                  {template.name}
                </h3>
                <p className="text-muted-foreground mt-1 max-w-md text-sm leading-relaxed text-pretty">
                  {template.description}
                </p>
                <div className="mt-auto pt-4">
                  <UseTemplate template={template} />
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
