"use client";

import { ImagePlus, Loader2 } from "lucide-react";
import { useRef, useState } from "react";

import { PhotoGrid } from "@/components/photo-grid";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { prepareImage } from "@/lib/resize-image";
import type { LibraryPhoto, PostPhoto } from "@/types/photo";
import { addPhotoAction } from "./actions";

/**
 * Choose a photo for a slot: this post's photos first, then earlier uploads, or a new one. Earlier
 * uploads can be deleted unless they are on this post's slides.
 */
export function PhotoPicker({
  open,
  onOpenChange,
  postId,
  slotLabel,
  current,
  photos,
  library,
  onSlides,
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
  /** Every photo on this post's slides right now. */
  onSlides: ReadonlySet<string>;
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
            <PhotoGrid
              photos={photos}
              mark={(photo) => photo.url === current}
              onPick={(photo) => onPick(photo.url)}
            />
          </section>
        )}
        {library_.length > 0 && (
          <section>
            <h3 className="mb-2.5 text-sm font-semibold">Earlier uploads</h3>
            <PhotoGrid
              photos={library_}
              mark={(photo) => photo.url === current}
              onPick={(photo) => onPick(photo.url)}
              deletable={(photo) => !onSlides.has(photo.url)}
            />
          </section>
        )}
        {photos.length === 0 && library_.length === 0 && (
          <p className="text-muted-foreground text-sm">No photos yet.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
