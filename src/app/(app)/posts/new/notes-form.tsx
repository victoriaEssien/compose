"use client";

import { ImagePlus, Images, Loader2, PenLine, RotateCw, Sparkles, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { SlideFill } from "@/components/slides/slide-frame";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { prepareImage } from "@/lib/resize-image";
import { cn } from "@/lib/utils";
import type { PostData, Template } from "@/slides/contract";
import { latestTemplate } from "@/slides/registry";
import type { SlideTheme } from "@/slides/theme";
import type { LibraryPhoto, PostPhoto } from "@/types/photo";
import { createPostAction, uploadPhotoAction } from "./actions";
import { LibraryDialog } from "./library-dialog";
import { SlideList } from "./slide-list";

const MAX_PHOTOS = 24;
const MAX_NOTES = 20_000;
const AT_ONCE = 3;
// Kept for the session, so a refresh or a trip back to the templates loses nothing.
const SAVED = "compose:new-post";

/** Made-up notes in the shape each template expects, as a hint of what to paste. */
const examples: Record<string, string> = {
  own: `Five books later...
A little recap of my reading year.

Night Ferry by Ana Reyes
Stayed up until 2am for this one. The ending?? I did NOT see it coming 😭

Salt Year by Imogen Fairweather
If you want something cosy
Every chapter is a month on a tiny island 🏝️

What are you reading right now?`,
  "book-recap": `Five books later...
A little recap of my reading year.

Night Ferry by Ana Reyes
Stayed up until 2am for this one. The ending?? I did NOT see it coming 😭

The Glass Orchard by Tomas Wren
Slow start but worth it, lolll

That's five! What are you reading right now?`,
  "side-by-side": `The book I meant to read vs the book I actually read on the beach
[thick book on the left, thin one on the right]`,
  "pin-board": `"So who left the lighthouse door open?"
SOLVED
Some mysteries solve themselves`,
  recommendations: `Books for when you can't sleep

Fourteen Locked Doors by R. J. Okafor
If you loved a twisty locked room
Short chapters and a narrator you can't trust.

Salt Year by Imogen Fairweather
Every chapter is a month on a tiny island 🏝️

What kept you up past midnight?`,
  "reading-update": `Currently reading The House at Wren's End by Maud Calloway
Page 212 of 480
Every chapter ends on a cliffhanger and I keep saying "one more" at 1am.
no spoilers pls!!`,
  review: `The Lantern Keeper's Daughter by Odile Marsh, 3.5 stars
I wanted to love this so badly. Then the twist arrives and nothing before it really matters.
3.5, but I'd reread it`,
  "reader-humour": `Me: I'll just read one chapter before bed
Also me at 3am: well I can't stop NOW 😭
[sticky note]`,
  conversation: `Paper or ebook?
Paper, obviously
Ebook in bed
Pick one. No fence sitting.`,
};

type Item = {
  key: string;
  name: string;
  preview: string;
  status: "uploading" | "done" | "failed";
  photo?: PostPhoto;
  error?: string;
};

type Saved = { notes: string; photos: PostPhoto[]; slides?: string[] };

/** The size of an earlier upload, read in the browser as an upload's is. */
function measure(url: string) {
  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = reject;
    image.src = url;
  });
}

function readSaved(): Saved | null {
  try {
    const raw = sessionStorage.getItem(SAVED);
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
}

export function NotesForm({
  templateId,
  theme,
  sample,
  library,
}: {
  templateId: string;
  theme: SlideTheme;
  sample?: { post: PostData; slide: number };
  library: LibraryPhoto[];
}) {
  const template = latestTemplate(templateId)!;
  const router = useRouter();
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [pending, setPending] = useState<"place" | "hand" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [restored, setRestored] = useState(false);
  const [choosing, setChoosing] = useState(false);
  // The slides of a free template, picked before the notes go into them.
  const [slides, setSlides] = useState<string[]>(template.free?.start ?? []);
  // Uploads from this visit join the earlier ones; deleted ones leave before the page reloads.
  const [uploaded, setUploaded] = useState<LibraryPhoto[]>([]);
  const [deleted, setDeleted] = useState<ReadonlySet<string>>(new Set());
  const files = useRef(new Map<string, File>());
  const input = useRef<HTMLInputElement>(null);

  const takesPhotos = Object.values(template.kinds).some((kind) =>
    Object.values(kind.slots).some((slot) => slot.type === "image"),
  );
  const uploading = items.some((item) => item.status === "uploading");
  const photos = items.flatMap((item) =>
    item.status === "done" && item.photo ? [item.photo] : [],
  );
  const pool = [...uploaded, ...library.filter((l) => !uploaded.some((u) => u.id === l.id))].filter(
    (photo) => !deleted.has(photo.id),
  );
  const added = new Set(
    items.flatMap((item) => [item.key, ...(item.photo ? [item.photo.id] : [])]),
  );
  const room = MAX_PHOTOS - items.length;

  // Restored after mount: session storage does not exist on the server.
  useEffect(() => {
    const saved = readSaved();
    if (saved) {
      setNotes(saved.notes);
      const kinds = saved.slides ?? [];
      if (template.free && kinds.length && kinds.every((kind) => template.kinds[kind])) {
        setSlides(kinds.slice(0, template.free.max));
      }
      setItems(
        saved.photos.map((photo) => ({
          key: photo.id,
          name: photo.name,
          preview: photo.url,
          status: "done",
          photo,
        })),
      );
    }
    setRestored(true);
    // Read once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!restored) return;
    const saved: Saved = { notes, photos, ...(template.free ? { slides } : {}) };
    sessionStorage.setItem(SAVED, JSON.stringify(saved));
    // photos is derived from items; items is the real dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes, items, slides, restored]);

  function update(key: string, patch: Partial<Item>) {
    setItems((all) => all.map((item) => (item.key === key ? { ...item, ...patch } : item)));
  }

  async function upload(key: string, file: File) {
    update(key, { status: "uploading", error: undefined });
    let prepared;
    try {
      prepared = await prepareImage(file);
    } catch {
      update(key, { status: "failed", error: "Could not read this photo. Try a JPEG or PNG." });
      return;
    }
    try {
      const form = new FormData();
      form.set("file", prepared.file);
      form.set("width", String(prepared.width));
      form.set("height", String(prepared.height));
      const result = await uploadPhotoAction(form);
      if (result.ok) {
        files.current.delete(key);
        update(key, { status: "done", photo: result.photo });
        const { id, url, name } = result.photo;
        setUploaded((all) => [{ id, url, name, uses: 0 }, ...all]);
      } else {
        update(key, { status: "failed", error: result.error });
      }
    } catch {
      update(key, { status: "failed", error: "The upload did not finish." });
    }
  }

  async function addFiles(list: FileList | File[]) {
    setNotice(null);
    const images = Array.from(list).filter((file) => file.type.startsWith("image/"));
    const room = MAX_PHOTOS - items.length;
    if (images.length > room) setNotice(`A post holds up to ${MAX_PHOTOS} photos.`);
    const take = images.slice(0, Math.max(0, room));
    const fresh: Item[] = take.map((file) => ({
      key: crypto.randomUUID(),
      name: file.name,
      preview: URL.createObjectURL(file),
      status: "uploading",
    }));
    fresh.forEach((item, i) => files.current.set(item.key, take[i]));
    setItems((all) => [...all, ...fresh]);

    // A few at a time: one connection per photo would queue behind each other anyway.
    let next = 0;
    const worker = async () => {
      while (next < fresh.length) {
        const i = next++;
        await upload(fresh[i].key, take[i]);
      }
    };
    await Promise.all(Array.from({ length: Math.min(AT_ONCE, fresh.length) }, worker));
  }

  async function addFromLibrary(picked: LibraryPhoto[]) {
    setNotice(null);
    const take = picked.filter((photo) => !added.has(photo.id)).slice(0, Math.max(0, room));
    setItems((all) => [
      ...all,
      ...take.map((photo) => ({
        key: photo.id,
        name: photo.name,
        preview: photo.url,
        status: "uploading" as const,
      })),
    ]);
    await Promise.all(
      take.map(async ({ id, url, name }) => {
        try {
          const size = await measure(url);
          update(id, { status: "done", photo: { id, url, name, ...size } });
        } catch {
          update(id, { status: "failed", error: "Could not load this photo." });
        }
      }),
    );
  }

  function forget(photo: LibraryPhoto) {
    setDeleted((all) => new Set(all).add(photo.id));
    setUploaded((all) => all.filter((p) => p.id !== photo.id));
    for (const item of items) {
      if (
        (item.key === photo.id || item.photo?.id === photo.id) &&
        item.preview.startsWith("blob:")
      ) {
        URL.revokeObjectURL(item.preview);
      }
    }
    setItems((all) => all.filter((item) => item.key !== photo.id && item.photo?.id !== photo.id));
  }

  function remove(key: string) {
    const item = items.find((i) => i.key === key);
    if (item?.preview.startsWith("blob:")) URL.revokeObjectURL(item.preview);
    files.current.delete(key);
    setItems((all) => all.filter((i) => i.key !== key));
  }

  async function create(mode: "place" | "hand") {
    setError(null);
    setPending(mode);
    try {
      const result = await createPostAction({
        templateId,
        notes,
        photos,
        mode,
        ...(template.free ? { slides } : {}),
      });
      if (result.ok) {
        sessionStorage.removeItem(SAVED);
        router.push(`/posts/${result.postId}/edit`);
        return;
      }
      setError(result.error);
    } catch {
      setError("That did not finish. Your notes are still here; try again.");
    }
    setPending(null);
  }

  const busy = pending !== null;
  const canPlace = notes.trim().length > 0 && !uploading && !busy;

  return (
    <div
      className={cn(
        "mt-8 grid items-start gap-6",
        template.free ? "lg:grid-cols-[minmax(0,1fr)_340px]" : "lg:grid-cols-[minmax(0,1fr)_300px]",
      )}
    >
      <div className="flex flex-col gap-5">
        <section className="bg-card rounded-2xl border p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-4">
            <Label htmlFor="notes" className="text-base font-semibold">
              Your notes
            </Label>
            {notes.length > MAX_NOTES * 0.9 && (
              <span
                className={cn(
                  "text-xs",
                  notes.length > MAX_NOTES ? "text-destructive" : "text-muted-foreground",
                )}
                data-numeric
              >
                {notes.length.toLocaleString()} / {MAX_NOTES.toLocaleString()}
              </span>
            )}
          </div>
          <Textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={examples[template.id] ?? "Paste your notes here."}
            disabled={busy}
            maxLength={MAX_NOTES}
            className="mt-3 min-h-[20rem] resize-y text-[0.9375rem] leading-relaxed"
          />
        </section>

        {takesPhotos && (
          <section
            className={cn(
              "bg-card rounded-2xl border p-4 transition-colors sm:p-5",
              dragging && "border-ai bg-ai/5",
            )}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              if (!busy) void addFiles(e.dataTransfer.files);
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold">Photos</h2>
              <div className="flex flex-wrap gap-2">
                {pool.length > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setChoosing(true)}
                    disabled={busy}
                  >
                    <Images aria-hidden />
                    Your photos
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => input.current?.click()}
                  disabled={busy || room <= 0}
                >
                  <ImagePlus aria-hidden />
                  Upload
                </Button>
              </div>
              <input
                ref={input}
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => {
                  if (e.target.files) void addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>

            {items.length > 0 ? (
              <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {items.map((item) => (
                  <li key={item.key} className="group relative">
                    <div className="bg-muted relative aspect-[4/5] overflow-hidden rounded-lg border">
                      <Image
                        src={item.preview}
                        alt={item.name}
                        fill
                        unoptimized
                        className={cn("object-cover", item.status !== "done" && "opacity-50")}
                      />
                      {item.status === "uploading" && (
                        <span className="absolute inset-0 grid place-items-center">
                          <Loader2 className="text-foreground size-5 animate-spin" aria-hidden />
                          <span className="sr-only">Uploading</span>
                        </span>
                      )}
                      {item.status === "failed" && files.current.has(item.key) && (
                        <button
                          type="button"
                          onClick={() => void upload(item.key, files.current.get(item.key)!)}
                          className="absolute inset-0 grid place-items-center"
                          aria-label={`Retry ${item.name}`}
                        >
                          <RotateCw className="size-5" aria-hidden />
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(item.key)}
                      disabled={busy}
                      aria-label={`Remove ${item.name}`}
                      className="bg-card shadow-pop absolute -top-2 -right-2 grid size-6 place-items-center rounded-full border opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
                    >
                      <X className="size-3.5" aria-hidden />
                    </button>
                    <p
                      className={cn(
                        "mt-1.5 truncate text-xs",
                        item.status === "failed" ? "text-destructive" : "text-muted-foreground",
                      )}
                      title={item.error ?? item.name}
                    >
                      {item.status === "failed" ? item.error : item.name}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <button
                type="button"
                onClick={() => input.current?.click()}
                disabled={busy}
                className="text-muted-foreground hover:border-foreground/30 hover:text-foreground mt-4 flex w-full flex-col items-center gap-1 rounded-xl border border-dashed px-4 py-8 text-sm transition-colors"
              >
                <span className="font-medium">Drop photos here, or choose them</span>
                <span className="text-xs">Up to {MAX_PHOTOS}</span>
              </button>
            )}
            {notice && <p className="text-tone mt-3 text-sm">{notice}</p>}
            <LibraryDialog
              open={choosing}
              onOpenChange={setChoosing}
              photos={pool}
              added={added}
              room={room}
              onAdd={(picked) => void addFromLibrary(picked)}
              onDeleted={forget}
            />
          </section>
        )}

        <div className="bg-background/90 sticky bottom-0 z-10 -mx-1 border-t px-1 pt-4 pb-4 backdrop-blur sm:pb-2">
          {error && (
            <p role="alert" className="text-destructive mb-3 text-sm text-pretty">
              {error}
            </p>
          )}
          {pending === "place" ? (
            <div className="flex items-center gap-3" role="status">
              <Loader2 className="text-ai size-5 shrink-0 animate-spin" aria-hidden />
              <p className="text-sm font-semibold">Placing your words…</p>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="ai"
                size="lg"
                onClick={() => void create("place")}
                disabled={!canPlace}
              >
                <Sparkles aria-hidden />
                Place my words
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => void create("hand")}
                disabled={busy || uploading}
              >
                {pending === "hand" ? (
                  <Loader2 className="animate-spin" aria-hidden />
                ) : (
                  <PenLine aria-hidden />
                )}
                Fill in by hand
              </Button>
              {uploading && (
                <span className="text-muted-foreground text-sm">Waiting for photos</span>
              )}
            </div>
          )}
        </div>
      </div>

      <aside
        className={cn(
          "bg-card rounded-2xl border p-4 sm:p-5 lg:sticky lg:top-24",
          // The slides are picked before the notes go in, so on a phone they come first.
          template.free && "order-first lg:order-none",
        )}
      >
        {template.free ? (
          <SlideList template={template} theme={theme} kinds={slides} onChange={setSlides} />
        ) : (
          <WhatGoesWhere template={template} theme={theme} sample={sample} />
        )}
      </aside>
    </div>
  );
}

/** A fixed template's slides and what each one holds. */
function WhatGoesWhere({
  template,
  theme,
  sample,
}: {
  template: Template;
  theme: SlideTheme;
  sample?: { post: PostData; slide: number };
}) {
  return (
    <>
      <div className="flex gap-4">
        {sample && (
          <div className="w-24 shrink-0 overflow-hidden rounded-md border">
            <SlideFill
              post={sample.post}
              index={sample.slide}
              theme={theme}
              label={`An example of ${template.name}`}
            />
          </div>
        )}
        <h2 className="font-display min-w-0 text-base">What goes where</h2>
      </div>

      <ol className="mt-5 flex flex-col gap-4 border-t pt-4">
        {template.sequence.map((step) => {
          const kind = template.kinds[step.kind];
          return (
            <li key={step.kind}>
              <p className="text-sm font-semibold">
                {kind.label}
                {step.repeat && (
                  <span className="text-muted-foreground font-normal">
                    {" "}
                    · one per {step.repeat.item}, up to {step.repeat.max}
                  </span>
                )}
              </p>
              <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                {Object.values(kind.slots)
                  .map((slot) => slot.label)
                  .join(", ")}
              </p>
            </li>
          );
        })}
      </ol>
    </>
  );
}
