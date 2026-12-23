"use client";

import { Check, Loader2, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { deleteAssetAction } from "@/app/(app)/assets/actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

type GridPhoto = { id: string; url: string; name: string; uses?: number };

/** What a tile shows: its place in the picks, picked, already in the post, or nothing. */
export type PhotoMark = number | boolean | "added";

const DELETE_FAILED = "That photo did not delete. Try again.";

/**
 * Photos to pick from. Tiles that `deletable` allows get a delete button: the file leaves Blob
 * and every post that used it (removeAsset).
 */
export function PhotoGrid<P extends GridPhoto>({
  photos,
  mark,
  disabled,
  onPick,
  deletable,
  onDeleted,
}: {
  photos: P[];
  mark?: (photo: P) => PhotoMark;
  disabled?: (photo: P) => boolean;
  onPick: (photo: P) => void;
  deletable?: (photo: P) => boolean;
  onDeleted?: (photo: P) => void;
}) {
  const [confirming, setConfirming] = useState<P | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [gone, setGone] = useState<ReadonlySet<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  async function remove(photo: P) {
    setError(null);
    setDeleting(photo.id);
    const result = await deleteAssetAction(photo.id).catch(() => null);
    setDeleting(null);
    if (!result?.ok) {
      setError(result?.error ?? DELETE_FAILED);
      return;
    }
    setGone((all) => new Set(all).add(photo.id));
    onDeleted?.(photo);
  }

  const uses = confirming?.uses ?? 0;

  return (
    <>
      <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        {photos
          .filter((photo) => !gone.has(photo.id))
          .map((photo) => {
            const m = mark?.(photo) ?? false;
            const busy = deleting === photo.id;
            const off = busy || (disabled?.(photo) ?? false);
            return (
              <li key={photo.id} className="group relative">
                <button
                  type="button"
                  onClick={() => onPick(photo)}
                  disabled={off}
                  aria-label={photo.name}
                  aria-pressed={m === "added" ? undefined : m !== false}
                  className="bg-muted focus-visible:ring-ring enabled:hover:ring-foreground/40 aria-pressed:ring-ai relative block aspect-[4/5] w-full overflow-hidden rounded-md ring-1 ring-transparent transition-all focus-visible:ring-2 focus-visible:outline-none disabled:cursor-default aria-pressed:ring-2"
                >
                  <Image
                    src={photo.url}
                    alt=""
                    fill
                    sizes="160px"
                    className={cn("object-cover transition-opacity", off && "opacity-45")}
                  />
                  {typeof m === "number" && (
                    <span
                      className="bg-ai text-ai-foreground absolute top-1.5 left-1.5 grid size-6 place-items-center rounded-full text-xs font-semibold"
                      data-numeric
                    >
                      {m}
                    </span>
                  )}
                  {m === "added" && (
                    <span className="bg-foreground text-background absolute top-1.5 left-1.5 grid size-6 place-items-center rounded-full">
                      <Check className="size-3.5" aria-hidden />
                      <span className="sr-only">Added</span>
                    </span>
                  )}
                  {busy && (
                    <span className="absolute inset-0 grid place-items-center">
                      <Loader2 className="size-5 animate-spin" aria-hidden />
                      <span className="sr-only">Deleting</span>
                    </span>
                  )}
                </button>
                {deletable?.(photo) && !busy && (
                  <button
                    type="button"
                    onClick={() => setConfirming(photo)}
                    aria-label={`Delete ${photo.name}`}
                    className="bg-card shadow-pop hover:text-destructive absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full border opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
                  >
                    <Trash2 className="size-3.5" aria-hidden />
                  </button>
                )}
              </li>
            );
          })}
      </ul>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}

      <AlertDialog open={confirming !== null} onOpenChange={(open) => !open && setConfirming(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            {confirming && (
              <div className="bg-muted relative mb-2 aspect-[4/5] w-20 overflow-hidden rounded-md border">
                <Image src={confirming.url} alt="" fill sizes="80px" className="object-cover" />
              </div>
            )}
            <AlertDialogTitle>Delete this photo?</AlertDialogTitle>
            <AlertDialogDescription>
              {uses > 0 &&
                `${uses === 1 ? "A post uses it" : `${uses} posts use it`} and will lose it. `}
              This can’t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={() => confirming && void remove(confirming)}>
              Delete photo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
