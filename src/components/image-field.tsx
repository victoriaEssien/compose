"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import { useState } from "react";

import { AssetPicker } from "@/components/asset-picker";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { AssetRow } from "@/server/db/schema";

/**
 * An image field that shows the image.
 *
 * Pictures come from the asset library and nowhere else. There used to be a
 * paste-a-URL escape hatch beside it, which put 90 characters of Blob URL in a
 * box where a picture belongs and gave the field a second way to be wrong.
 */
export function ImageField({
  id,
  label,
  hint,
  assets,
  value,
  shape = "square",
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  assets: AssetRow[];
  value: string | null;
  /** A round well for an avatar, a square one for a logo. */
  shape?: "square" | "circle";
  onChange: (value: string | null) => void;
}) {
  const [broken, setBroken] = useState(false);

  const well = cn(
    "bg-muted relative flex size-16 shrink-0 items-center justify-center overflow-hidden border",
    shape === "circle" ? "rounded-full" : "rounded-lg",
  );

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>

      <div className="flex items-center gap-3">
        <div className={well}>
          {value && !broken ? (
            /* Arbitrary Blob URLs at 64px: the optimizer round trip costs more
               than it saves, and it cannot reach a host it does not know. */
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt=""
              onError={() => setBroken(true)}
              onLoad={() => setBroken(false)}
              className="size-full object-contain"
            />
          ) : (
            <ImagePlus
              className={cn("size-5", broken ? "text-destructive" : "text-muted-foreground")}
              aria-hidden="true"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <AssetPicker
            assets={assets}
            onSelect={(asset) => {
              setBroken(false);
              onChange(asset.url);
            }}
            trigger={
              <Button type="button" variant="outline" size="sm" id={id}>
                {value ? "Replace" : "Choose"}
              </Button>
            }
          />
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setBroken(false);
                onChange(null);
              }}
            >
              <Trash2 className="size-3.5" />
              Remove
            </Button>
          )}
        </div>
      </div>

      {broken && value && (
        <p role="status" className="text-destructive text-xs text-pretty">
          That image did not load. It may have been deleted from your assets.
        </p>
      )}

      {hint && !broken && <p className="text-muted-foreground text-xs text-pretty">{hint}</p>}
    </div>
  );
}
