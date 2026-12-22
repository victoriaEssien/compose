"use client";

import { ImagePlus, Loader2 } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { prepareImage } from "@/lib/resize-image";
import type { PostPhoto } from "@/types/photo";
import { addPhotoAction } from "./actions";

export type LibraryPhoto = { id: string; url: string; name: string };

function Grid({
  photos,
  current,
  onPick,
}: {
  photos: { id: string; url: string; name: string }[];
  current?: string;
  onPick: (url: string) => void;
}) {
  return (
    <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
      {photos.map((photo) => (
        <li key={photo.id}>
          <button
            type="button"
            onClick={() => onPick(photo.url)}
            aria-label={photo.name}
            aria-pressed={photo.url === current}
            className="bg-muted focus-visible:ring-ring hover:ring-foreground/40 aria-pressed:ring-ai relative block aspect-[4/5] w-full overflow-hidden rounded-md ring-1 ring-transparent transition-all focus-visible:ring-2 focus-visible:outline-none aria-pressed:ring-2"
          >
            <Image src={photo.url} alt="" fill sizes="140px" className="object-cover" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Choose a photo for a slot: this post's photos first, then earlier uploads, or a new one. */
export function PhotoPicker({
  open,
  onOpenChange,
  postId,
  slotLabel,
  current,
  photos,
  library,
  onPhotos,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  postId: string;
  slotLabel: string;
  current?: string;
  photos: PostPhoto[];
  library: LibraryPhoto[];
  onPhotos: (photos: PostPhoto[]) => void;
  onPick: (url: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setError(null);
    setUploading(true);
    try {
      const prepared = await prepareImage(file);
      const form = new FormData();
      form.set("file", prepared.file);
      form.set("width", String(prepared.width));
      form.set("height", String(prepared.height));
      const result = await addPhotoAction(postId, form);
      if (result.ok) {
        onPhotos(result.photos);
        onPick(result.photo.url);
      } else setError(result.error);
    } catch {
      setError("That photo could not be uploaded. Try a JPEG or PNG.");
    }
    setUploading(false);
  }

  const library_ = library.filter((l) => !photos.some((p) => p.url === l.url));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card max-h-[85dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{slotLabel}</DialogTitle>
          <DialogDescription>Choose a photo, or upload a new one.</DialogDescription>
        </DialogHeader>

        <div>
          <Button
            variant="outline"
            onClick={() => input.current?.click()}
            disabled={uploading}
            className="w-full"
          >
            {uploading ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <ImagePlus aria-hidden />
            )}
            {uploading ? "Uploading" : "Upload a photo"}
          </Button>
          <input
            ref={input}
            type="file"
            accept="image/*"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
              e.target.value = "";
            }}
          />
          {error && (
            <p role="alert" className="text-destructive mt-2 text-sm">
              {error}
            </p>
          )}
        </div>

        {photos.length > 0 && (
          <section>
            <h3 className="mb-2.5 text-sm font-semibold">This post</h3>
            <Grid photos={photos} current={current} onPick={onPick} />
          </section>
        )}
        {library_.length > 0 && (
          <section>
            <h3 className="mb-2.5 text-sm font-semibold">Earlier uploads</h3>
            <Grid photos={library_} current={current} onPick={onPick} />
          </section>
        )}
        {photos.length === 0 && library_.length === 0 && (
          <p className="text-muted-foreground text-sm">No photos yet. Upload one to use it here.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
