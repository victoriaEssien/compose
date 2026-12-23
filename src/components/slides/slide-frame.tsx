"use client";

import { type ReactElement, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";

import { SMALLEST_READABLE, type SlideReport, type SlotBox } from "@/slides/checks";
import type { PostData } from "@/slides/contract";
import { slideShell } from "@/slides/document";
import { renderSlide } from "@/slides/draw";
import { fitSlide } from "@/slides/fit";
import { getTemplate } from "@/slides/registry";
import type { SlideTheme } from "@/slides/theme";

export type { SlideReport, SlotBox };

/**
 * The smallest type the slot's text is set in. Read from the text itself: a slot can be a wrapper
 * whose own size is the page default, with the words in a child, as the review's verdict is.
 */
function textSize(doc: Document, el: HTMLElement): number {
  let size = Infinity;
  const walker = doc.createTreeWalker(el, 4 /* NodeFilter.SHOW_TEXT */);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim() || !node.parentElement) continue;
    size = Math.min(
      size,
      Number.parseFloat(doc.defaultView!.getComputedStyle(node.parentElement).fontSize),
    );
  }
  return size;
}

function measure(doc: Document): SlideReport {
  const slotsIn = (selector: string) =>
    [
      ...new Set(
        Array.from(doc.querySelectorAll(selector)).flatMap((el) => [
          el.getAttribute("data-slot") ?? "",
          ...Array.from(
            el.querySelectorAll("[data-slot]"),
            (s) => s.getAttribute("data-slot") ?? "",
          ),
        ]),
      ),
    ].filter(Boolean);

  const boxes: Record<string, SlotBox[]> = {};
  const small = new Set<string>();
  // Text that runs off the slide does not fit, even where nothing shrinks it, such as a stamp.
  const offSlide = new Set<string>();
  const view = doc.defaultView!;
  const lowRes = new Set<string>();
  for (const el of Array.from(doc.querySelectorAll<HTMLElement>("[data-slot]"))) {
    const slot = el.getAttribute("data-slot")!;
    const r = el.getBoundingClientRect();
    (boxes[slot] ??= []).push({ x: r.x, y: r.y, width: r.width, height: r.height });
    if (el instanceof HTMLImageElement) {
      if (el.naturalWidth > 0) {
        const needed = Math.max(r.width / el.naturalWidth, r.height / el.naturalHeight);
        if (needed > 1.15) lowRes.add(slot);
      }
    } else if (!el.hasAttribute("data-empty") && el.textContent?.trim()) {
      const size = textSize(doc, el);
      if (size < SMALLEST_READABLE) small.add(slot);
      if (
        r.left < -1 ||
        r.top < -1 ||
        r.right > view.innerWidth + 1 ||
        r.bottom > view.innerHeight + 1
      ) {
        offSlide.add(slot);
      }
    }
  }
  return {
    overflow: [...new Set([...slotsIn("[data-overflow]"), ...offSlide])],
    empty: slotsIn("[data-empty]"),
    small: [...small],
    lowRes: [...lowRes],
    boxes,
  };
}

/** Lives inside the slide's own document: fits the text after every change, then measures. */
function Fitted({
  doc,
  children,
  onFit,
}: {
  doc: Document;
  children: ReactElement;
  onFit: (report: SlideReport) => void;
}) {
  useLayoutEffect(() => {
    let live = true;
    const run = () => {
      if (!live) return;
      fitSlide(doc.body);
      onFit(measure(doc));
    };
    run();
    // Faces still loading measure wrong: fit again once they are in (the stylesheet that declares
    // them may itself still be on its way), and once images decode.
    void doc.fonts.ready.then(run);
    doc.fonts.addEventListener("loadingdone", run);
    const pending = Array.from(doc.images).filter((img) => !img.complete);
    pending.forEach((img) => img.addEventListener("load", run, { once: true }));
    return () => {
      live = false;
      doc.fonts.removeEventListener("loadingdone", run);
      pending.forEach((img) => img.removeEventListener("load", run));
    };
  });
  return children;
}

/**
 * One slide of a post, drawn by its template in a document of its own (a same-origin iframe), as
 * export draws it, so nothing from the app's styles can reach it. `width` is the size on screen;
 * the slide is laid out at full size and scaled.
 */
export function SlideFrame({
  post,
  index,
  theme,
  width,
  label,
  onReport,
  onSlotClick,
  onSlotHover,
  className,
}: {
  post: PostData;
  index: number;
  theme: SlideTheme;
  width: number;
  /** What the slide shows, for screen readers. */
  label: string;
  onReport?: (report: SlideReport) => void;
  /** Makes the slide clickable: the slot clicked, or null for the background. */
  onSlotClick?: (slot: string | null) => void;
  onSlotHover?: (slot: string | null) => void;
  className?: string;
}) {
  const template = getTemplate(post.template.id, post.template.version);
  const size = template?.format ?? { width: 1080, height: 1350 };
  const scale = width / size.width;
  const frame = useRef<HTMLIFrameElement>(null);
  const [mounted, setMounted] = useState<{ root: Root; doc: Document } | null>(null);
  const callbacks = useRef({ onReport, onSlotClick, onSlotHover });
  callbacks.current = { onReport, onSlotClick, onSlotHover };

  // Write the shell once, synchronously, so there is no load event to miss.
  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(slideShell(size));
    doc.close();
    const root = createRoot(doc.getElementById("slide")!);
    const slotAt = (target: EventTarget | null) =>
      (target as Element | null)?.closest?.("[data-slot]")?.getAttribute("data-slot") ?? null;
    const click = (event: MouseEvent) => callbacks.current.onSlotClick?.(slotAt(event.target));
    const move = (event: MouseEvent) => callbacks.current.onSlotHover?.(slotAt(event.target));
    const leave = () => callbacks.current.onSlotHover?.(null);
    doc.addEventListener("click", click);
    doc.addEventListener("mousemove", move);
    doc.addEventListener("mouseleave", leave);
    setMounted({ root, doc });
    return () => {
      doc.removeEventListener("click", click);
      doc.removeEventListener("mousemove", move);
      doc.removeEventListener("mouseleave", leave);
      setMounted(null);
      // Unmounting a root while React is rendering warns; let this render finish first.
      setTimeout(() => root.unmount());
    };
    // The format is fixed for a post's lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.width, size.height]);

  // A slide depends on its own data, where it sits and the kinds around it (for "2 of 4"), not
  // on the rest of the post: an edit elsewhere leaves it alone. Only a changed measurement is
  // reported, so a parent that stores the report does not set off another round.
  const slide = post.slides[index];
  const shape = post.slides.map((s) => s.kind).join(" ");
  const last = useRef("");
  useEffect(() => {
    if (!mounted || !template) return;
    const report = (next: SlideReport) => {
      const key = JSON.stringify(next);
      if (key === last.current) return;
      last.current = key;
      callbacks.current.onReport?.(next);
    };
    mounted.root.render(
      <Fitted doc={mounted.doc} onFit={report}>
        {renderSlide(post, index, theme)}
      </Fitted>,
    );
    // post is read through slide and shape, which are what it depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, template, slide, shape, index, theme]);

  const interactive = Boolean(onSlotClick);
  return (
    <div
      role="img"
      aria-label={label}
      className={className}
      style={{
        position: "relative",
        width,
        height: size.height * scale,
        overflow: "hidden",
        flex: "none",
      }}
    >
      <iframe
        ref={frame}
        title={label}
        tabIndex={-1}
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: size.width,
          height: size.height,
          border: 0,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
          pointerEvents: interactive ? "auto" : "none",
          cursor: interactive ? "pointer" : undefined,
        }}
      />
    </div>
  );
}

/** A slide as wide as its container, for grids and cards whose width is set by the layout. */
export function SlideFill(props: Omit<Parameters<typeof SlideFrame>[0], "width">) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const template = getTemplate(props.post.template.id, props.post.template.version);
  const size = template?.format ?? { width: 1080, height: 1350 };
  // Holds the slide's shape before it is measured, so nothing below it jumps.
  return (
    <div ref={box} style={{ aspectRatio: `${size.width} / ${size.height}` }}>
      {width > 0 && <SlideFrame {...props} width={width} />}
    </div>
  );
}
