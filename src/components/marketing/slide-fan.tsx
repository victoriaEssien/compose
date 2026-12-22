import Image, { type StaticImageData } from "next/image";
import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

export type FanSlide = { src: StaticImageData; alt: string };

// Where each print lies, as a fraction of the fan's width, and how far it is turned. The middle
// one sits on top; the two behind it spread a little further when the fan is hovered.
const places = [
  { x: "-108%", y: "-46%", turn: -7, spread: -9, layer: 0 },
  { x: "-50%", y: "-50%", turn: 0, spread: 0, layer: 2 },
  { x: "8%", y: "-46%", turn: 7, spread: 9, layer: 1 },
];

/**
 * Three slides of one post, fanned out like prints on a desk. Real template output, rendered by
 * `pnpm landing-images` from the made-up sample posts.
 */
export function SlideFan({
  slides,
  sizes,
  priority = false,
  className,
}: {
  slides: [FanSlide, FanSlide, FanSlide];
  /** The width one slide is shown at, for the image sizes the browser picks from. */
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("group/fan relative aspect-[5/4] w-full", className)}>
      {slides.map((slide, i) => {
        const place = places[i];
        return (
          <div
            key={slide.alt}
            style={
              {
                "--x": place.x,
                "--y": place.y,
                "--turn": `${place.turn}deg`,
                "--spread": `${place.spread}deg`,
                zIndex: place.layer,
              } as CSSProperties
            }
            className={cn(
              "absolute top-1/2 left-1/2 w-[44%]",
              "[transform:translate(var(--x),var(--y))_rotate(var(--turn))]",
              "motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out",
              "motion-safe:group-hover/fan:[transform:translate(var(--x),var(--y))_rotate(var(--spread))]",
            )}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              sizes={sizes}
              priority={priority}
              placeholder="blur"
              className="shadow-stage block h-auto w-full rounded-[0.625rem] ring-1 ring-black/5"
            />
          </div>
        );
      })}
    </div>
  );
}
