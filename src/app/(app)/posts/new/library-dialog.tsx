"use client";

import { useState } from "react";

import { PhotoGrid } from "@/components/photo-grid";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { LibraryPhoto } from "@/types/photo";

/** Earlier uploads, picked in order, for a new post. */
export function LibraryDialog({
  open,
  onOpenChange,
  photos,
  added,
  room,
  onAdd,
  onDeleted,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  photos: LibraryPhoto[];
  /** Ids of photos already in the post. */
  added: ReadonlySet<string>;
  /** How many more the post can hold. */
  room: number;
  onAdd: (photos: LibraryPhoto[]) => void;
  onDeleted: (photo: LibraryPhoto) => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);

  function toggle(photo: LibraryPhoto) {
    setPicked((all) =>
      all.includes(photo.id) ? all.filter((id) => id !== photo.id) : [...all, photo.id],
    );
  }

  function close(next: boolean) {
    if (!next) setPicked([]);
    onOpenChange(next);
  }

  const count = picked.length;

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent
        aria-describedby={undefined}
        className="bg-card flex max-h-[85dvh] flex-col sm:max-w-2xl"
      >
        <DialogHeader>
          <DialogTitle>Your photos</DialogTitle>
        </DialogHeader>

        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 py-1">
          {photos.length > 0 ? (
            <PhotoGrid
              photos={photos}
              mark={(photo) =>
                added.has(photo.id) ? "added" : picked.indexOf(photo.id) + 1 || false
              }
              disabled={(photo) =>
                added.has(photo.id) || (!picked.includes(photo.id) && count >= room)
              }
              onPick={toggle}
              deletable={() => true}
              onDeleted={(photo) => {
                setPicked((all) => all.filter((id) => id !== photo.id));
                onDeleted(photo);
              }}
            />
          ) : (
            <p className="text-muted-foreground text-sm">No photos yet.</p>
          )}
        </div>

        <div className="flex justify-end border-t pt-4">
          <Button
            type="button"
            disabled={count === 0}
            onClick={() => {
              onAdd(picked.flatMap((id) => photos.filter((photo) => photo.id === id)));
              close(false);
            }}
          >
            {count === 0 ? "Add photos" : `Add ${count} ${count === 1 ? "photo" : "photos"}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
