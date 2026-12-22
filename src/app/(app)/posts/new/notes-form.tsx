"use client";

import { ImagePlus, Loader2, PenLine, RotateCw, Sparkles, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { SlideFill } from "@/components/slides/slide-frame";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { prepareImage } from "@/lib/resize-image";
import { cn } from "@/lib/utils";
import type { PostData } from "@/slides/contract";
import { latestTemplate } from "@/slides/registry";
import type { SlideTheme } from "@/slides/theme";
import type { PostPhoto } from "@/types/photo";
import { createPostAction, uploadPhotoAction } from "./actions";

const MAX_PHOTOS = 24;
const MAX_NOTES = 20_000;
const AT_ONCE = 3;
// Kept for the session, so a refresh or a trip back to the templates loses nothing.
const SAVED = "compose:new-post";

/** Made-up notes in the shape each template expects, as a hint of what to paste. */
const examples: Record<string, string> = {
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
};

type Item = {
  key: string;
  name: string;
  preview: string;
  status: "uploading" | "done" | "failed";
  photo?: PostPhoto;
  error?: string;
};

type Saved = { notes: string; photos: PostPhoto[] };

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
}: {
  templateId: string;
  theme: SlideTheme;
  sample?: { post: PostData; slide: number };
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
  const files = useRef(new Map<string, File>());
  const input = useRef<HTMLInputElement>(null);

  const takesPhotos = Object.values(template.kinds).some((kind) =>
    Object.values(kind.slots).some((slot) => slot.type === "image"),
  );
  const uploading = items.some((item) => item.status === "uploading");
  const photos = items.flatMap((item) =>
    item.status === "done" && item.photo ? [item.photo] : [],
  );

  // Restored after mount: session storage does not exist on the server.
  useEffect(() => {
    const saved = readSaved();
    if (saved) {
      setNotes(saved.notes);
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
  }, []);

  useEffect(() => {
    if (!restored) return;
    sessionStorage.setItem(SAVED, JSON.stringify({ notes, photos } satisfies Saved));
    // photos is derived from items; items is the real dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes, items, restored]);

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
      const result = await createPostAction({ templateId, notes, photos, mode });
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
    <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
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
              <div>
                <h2 className="text-base font-semibold">Photos</h2>
                <p className="text-muted-foreground mt-1 text-sm text-pretty">
                  Covers and photos for the slides. Compose looks at each one to match it to the
                  right slide.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => input.current?.click()}
                disabled={busy || items.length >= MAX_PHOTOS}
              >
                <ImagePlus aria-hidden />
                Add photos
              </Button>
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
                <span className="text-xs">Up to {MAX_PHOTOS}. Large photos are resized first.</span>
              </button>
            )}
            {notice && <p className="text-tone mt-3 text-sm">{notice}</p>}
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
              <p className="text-sm text-pretty">
                <span className="font-semibold">Placing your words.</span>{" "}
                <span className="text-muted-foreground">
                  Every line is checked against your notes before you see it, so this can take a
                  minute.
                </span>
              </p>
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
                <span className="text-muted-foreground text-sm">Waiting for photos to upload</span>
              )}
            </div>
          )}
        </div>
      </div>

      <aside className="bg-card rounded-2xl border p-4 sm:p-5 lg:sticky lg:top-24">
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
          <div className="min-w-0">
            <h2 className="font-display text-base">What goes where</h2>
            <p className="text-muted-foreground mt-1 text-sm text-pretty">
              Compose reads your notes and fills these in. Anything that does not fit is listed for
              you, never dropped.
            </p>
          </div>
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

        <p className="bg-muted text-muted-foreground mt-5 rounded-lg px-3 py-2.5 text-sm leading-relaxed text-pretty">
          Notes to Compose, like <span className="text-foreground font-medium">[thin book]</span> or{" "}
          <span className="text-foreground font-medium">(side by side)</span>, are followed and
          never put on a slide.
        </p>
      </aside>
    </div>
  );
}
