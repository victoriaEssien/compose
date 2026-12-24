"use client";

import { ArrowRight, Check as CheckIcon, Copy, ImagePlus, RotateCcw, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { findSlide } from "@/placement/note";
import type { PlacementNote, SlideRef } from "@/placement/schema";
import type { Check, SlideReport } from "@/slides/checks";
import type {
  ImageSlotDef,
  ImageValue,
  PostData,
  SlideData,
  Template,
  TextSlotDef,
} from "@/slides/contract";
import {
  photosOnSlides,
  setDecoration,
  setNudge,
  setOption,
  setSlot,
  setVariant,
} from "@/slides/edit";
import type { LibraryPhoto, PostPhoto } from "@/types/photo";
import { PhotoPicker } from "./photo-picker";

export type Apply = (change: (doc: PostData) => PostData, key?: string) => void;

function Segmented({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            aria-pressed={choice.id === value}
            onClick={() => onChange(choice.id)}
            className="aria-pressed:bg-foreground aria-pressed:text-background hover:bg-accent focus-visible:ring-ring rounded-md border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none aria-pressed:border-transparent"
          >
            {choice.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function TextField({
  id,
  def,
  value,
  selected,
  report,
  onChange,
  onFocus,
}: {
  id: string;
  def: TextSlotDef;
  value: string;
  selected: boolean;
  report?: SlideReport;
  onChange: (value: string) => void;
  onFocus: () => void;
}) {
  const overflow = report?.overflow.includes(id);
  const small = !overflow && report?.small.includes(id);
  return (
    <div
      className={cn(
        "rounded-xl border p-3 transition-colors",
        selected ? "border-ai ring-ai/20 ring-2" : "border-border",
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={`slot-${id}`} className="text-sm font-semibold">
          {def.label}
        </label>
        {!def.required && <span className="text-muted-foreground text-xs">Optional</span>}
      </div>
      <Textarea
        id={`slot-${id}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onKeyDown={(e) => {
          if (!def.multiline && e.key === "Enter") e.preventDefault();
        }}
        placeholder={def.hint}
        rows={def.multiline ? 3 : 1}
        className="mt-2 [field-sizing:content] min-h-0 resize-none text-[0.9375rem] leading-relaxed"
      />
      {overflow ? (
        <p className="text-destructive mt-1.5 text-xs">Doesn’t fit.</p>
      ) : small ? (
        <p className="text-tone mt-1.5 text-xs">Small on a phone.</p>
      ) : null}
    </div>
  );
}

function ImageField({
  id,
  def,
  value,
  selected,
  report,
  onChoose,
  onFocusPoint,
  onRemove,
}: {
  id: string;
  def: ImageSlotDef;
  value?: ImageValue;
  selected: boolean;
  report?: SlideReport;
  onChoose: () => void;
  onFocusPoint: (focus: { x: number; y: number }) => void;
  onRemove: () => void;
}) {
  const focus = value?.focus ?? { x: 0.5, y: 0.5 };
  return (
    <div
      className={cn(
        "rounded-xl border p-3 transition-colors",
        selected ? "border-ai ring-ai/20 ring-2" : "border-border",
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold">{def.label}</p>
        {!def.required && <span className="text-muted-foreground text-xs">Optional</span>}
      </div>
      {value ? (
        <>
          <div className="mt-2.5 flex justify-center rounded-lg bg-[var(--color-muted)] p-2">
            <button
              type="button"
              className="relative block cursor-crosshair"
              aria-label="Choose the point that stays in frame"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                onFocusPoint({
                  x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
                  y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
                });
              }}
            >
              {/* Plain img: the click maps onto its own natural shape, which a sized Image would not keep. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={value.src} alt="" className="block max-h-52 w-auto max-w-full rounded-sm" />
              <span
                className="border-ai pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-white/70 shadow"
                style={{ left: `${focus.x * 100}%`, top: `${focus.y * 100}%` }}
              />
            </button>
          </div>
          <p className="text-muted-foreground mt-2 text-xs">Tap the photo to reframe.</p>
          {report?.lowRes.includes(id) && (
            <p className="text-tone mt-1 text-xs">May look soft. Use a larger photo.</p>
          )}
          <div className="mt-2.5 flex gap-2">
            <Button id={`slot-${id}`} variant="outline" size="sm" onClick={onChoose}>
              <ImagePlus aria-hidden />
              Change
            </Button>
            <Button variant="ghost" size="sm" onClick={onRemove}>
              <X aria-hidden />
              Remove
            </Button>
          </div>
        </>
      ) : (
        <button
          id={`slot-${id}`}
          type="button"
          onClick={onChoose}
          className="text-muted-foreground hover:text-foreground hover:border-foreground/40 mt-2.5 flex w-full flex-col items-center gap-1 rounded-lg border border-dashed py-6 text-sm transition-colors"
        >
          <ImagePlus className="size-5" aria-hidden />
          <span className="font-medium">Add a photo</span>
          <span className="text-xs">{def.hint}</span>
        </button>
      )}
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-7 shrink-0 px-2"
      onClick={() => {
        void navigator.clipboard.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
    >
      {done ? <CheckIcon aria-hidden /> : <Copy aria-hidden />}
      {done ? "Copied" : "Copy"}
    </Button>
  );
}

/** Goes to the slide a note item is about, numbered as the post is now. */
function SlideLink({
  doc,
  at,
  current,
  onGo,
}: {
  doc: PostData;
  at: SlideRef | null;
  current: number;
  onGo: (index: number) => void;
}) {
  const target = findSlide(doc, at);
  if (target === null) return null;
  if (target === current) {
    return <span className="text-muted-foreground shrink-0 py-1 text-xs">This slide</span>;
  }
  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-7 shrink-0 gap-1 px-2"
      onClick={() => onGo(target)}
      data-numeric
    >
      Slide {target + 1}
      <ArrowRight aria-hidden />
    </Button>
  );
}

export function Panel({
  template,
  doc,
  index,
  slot,
  focusNonce,
  report,
  checks,
  placement,
  notes,
  postId,
  photos,
  library,
  tab,
  onTab,
  onSelectSlot,
  onSelectSlide,
  onPhotos,
  apply,
}: {
  template: Template;
  doc: PostData;
  index: number;
  slot: string | null;
  /** Changes when a slot is picked on the slide, so its field takes focus. */
  focusNonce: number;
  report?: SlideReport;
  checks: Check[];
  placement: PlacementNote | null;
  notes: string;
  postId: string;
  photos: PostPhoto[];
  library: LibraryPhoto[];
  tab: string;
  onTab: (tab: string) => void;
  onSelectSlot: (slot: string | null) => void;
  onSelectSlide: (index: number) => void;
  onPhotos: (photos: PostPhoto[]) => void;
  apply: Apply;
}) {
  const slide: SlideData = doc.slides[index];
  const kind = template.kinds[slide.kind];
  const [picking, setPicking] = useState<string | null>(null);

  useEffect(() => {
    if (!focusNonce || !slot) return;
    document.getElementById(`slot-${slot}`)?.focus();
    // Only a pick on the slide moves focus, not every change of selection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusNonce]);

  const textKey = (id: string) => `text:${index}:${id}`;
  const nudgeable = Object.entries(kind.slots).filter(([, def]) => def.nudge);
  const left = placement?.leftovers ?? [];
  const pickingDef = picking ? kind.slots[picking] : undefined;
  const pickingValue = picking ? slide.slots[picking] : undefined;

  return (
    <Tabs value={tab} onValueChange={onTab} className="gap-0">
      <div className="bg-card sticky top-0 z-10 border-b px-4 pt-3 lg:static">
        <TabsList variant="line" className="h-10 w-full justify-start gap-4">
          <TabsTrigger value="content" className="flex-none px-0">
            Content
          </TabsTrigger>
          <TabsTrigger value="design" className="flex-none px-0">
            Design
          </TabsTrigger>
          <TabsTrigger value="notes" className="flex-none px-0">
            From your notes
            {left.length > 0 && (
              <span className="bg-tone-surface text-tone rounded-full px-1.5 text-[0.6875rem] font-semibold">
                {left.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="content" className="flex flex-col gap-3 p-4">
        {checks.length > 0 && (
          <ul className="border-tone-border bg-tone-surface rounded-xl border p-3 text-sm">
            {checks.map((check, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => onSelectSlot(check.slot)}
                  className="text-tone flex w-full items-start gap-2 py-0.5 text-left hover:underline"
                >
                  <span className="bg-tone-dot mt-1.5 size-1.5 shrink-0 rounded-full" aria-hidden />
                  {check.text}
                </button>
              </li>
            ))}
          </ul>
        )}
        {Object.entries(kind.slots).map(([id, def]) => {
          const value = slide.slots[id];
          return def.type === "text" ? (
            <TextField
              key={id}
              id={id}
              def={def}
              value={typeof value === "string" ? value : ""}
              selected={slot === id}
              report={report}
              onFocus={() => onSelectSlot(id)}
              onChange={(text) => apply((d) => setSlot(template, d, index, id, text), textKey(id))}
            />
          ) : (
            <ImageField
              key={id}
              id={id}
              def={def}
              value={typeof value === "object" ? value : undefined}
              selected={slot === id}
              report={report}
              onChoose={() => {
                onSelectSlot(id);
                setPicking(id);
              }}
              onRemove={() => apply((d) => setSlot(template, d, index, id, null))}
              onFocusPoint={(focus) =>
                apply((d) => {
                  const current = d.slides[index].slots[id];
                  return typeof current === "object"
                    ? setSlot(template, d, index, id, { ...current, focus })
                    : d;
                }, `focus:${index}:${id}`)
              }
            />
          );
        })}
      </TabsContent>

      <TabsContent value="design" className="flex flex-col gap-6 p-4">
        {kind.variants.length > 1 && (
          <Segmented
            label="Layout"
            choices={kind.variants}
            value={slide.variant}
            onChange={(v) => apply((d) => setVariant(template, d, index, v))}
          />
        )}
        {Object.entries(kind.options ?? {}).map(([id, option]) => (
          <Segmented
            key={id}
            label={option.label}
            choices={option.choices}
            value={slide.options[id] ?? option.default}
            onChange={(c) => apply((d) => setOption(template, d, index, id, c))}
          />
        ))}
        {kind.decorations.length > 0 && (
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Decorations</legend>
            <div className="flex flex-col gap-1">
              {kind.decorations.map((decoration) => (
                <label
                  key={decoration.id}
                  className="hover:bg-accent flex cursor-pointer items-center gap-2.5 rounded-md px-1.5 py-1.5 text-sm"
                >
                  <input
                    type="checkbox"
                    className="accent-foreground size-4"
                    checked={!slide.hidden.includes(decoration.id)}
                    onChange={(e) =>
                      apply((d) =>
                        setDecoration(template, d, index, decoration.id, e.target.checked),
                      )
                    }
                  />
                  {decoration.label}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {nudgeable.length > 0 && (
          <fieldset className="flex flex-col gap-4">
            <legend className="mb-2 text-sm font-semibold">Position</legend>
            {nudgeable.map(([id, def]) => {
              const nudge = slide.nudges[id] ?? { x: 0, y: 0, rotate: 0 };
              const set = (patch: Partial<typeof nudge>) =>
                apply(
                  (d) => setNudge(template, d, index, id, { ...nudge, ...patch }),
                  `nudge:${index}:${id}`,
                );
              const range = (
                name: string,
                key: "x" | "y" | "rotate",
                limit: number,
                unit: string,
              ) => (
                <label className="grid grid-cols-[5.5rem_1fr_2.75rem] items-center gap-2 text-xs">
                  <span className="text-muted-foreground">{name}</span>
                  <input
                    type="range"
                    min={-limit}
                    max={limit}
                    value={nudge[key]}
                    onChange={(e) => set({ [key]: Number(e.target.value) })}
                    className="accent-foreground"
                  />
                  <span className="text-right" data-numeric>
                    {nudge[key]}
                    {unit}
                  </span>
                </label>
              );
              return (
                <div key={id} className="rounded-xl border p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-sm font-medium">{def.label}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2"
                      onClick={() =>
                        apply((d) => setNudge(template, d, index, id, { x: 0, y: 0, rotate: 0 }))
                      }
                      disabled={!nudge.x && !nudge.y && !nudge.rotate}
                    >
                      <RotateCcw aria-hidden />
                      Reset
                    </Button>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {range("Across", "x", def.nudge!.move, "px")}
                    {range("Up and down", "y", def.nudge!.move, "px")}
                    {def.nudge!.rotate > 0 && range("Turn", "rotate", def.nudge!.rotate, "°")}
                  </div>
                </div>
              );
            })}
          </fieldset>
        )}
        {kind.variants.length < 2 &&
          !kind.options &&
          !kind.decorations.length &&
          !nudgeable.length && (
            <p className="text-muted-foreground text-sm">This slide has no design choices.</p>
          )}
      </TabsContent>

      <TabsContent value="notes" className="flex flex-col gap-5 p-4 text-sm">
        {placement && placement.mismatches.length > 0 && (
          <section className="border-tone-border bg-tone-surface text-tone rounded-xl border p-3">
            <ul className="flex flex-col gap-1.5">
              {placement.mismatches.map((m, i) => (
                <li key={i} className="flex items-start justify-between gap-2">
                  <p className="py-1 text-pretty">{m.text}</p>
                  <SlideLink doc={doc} at={m.at} current={index} onGo={onSelectSlide} />
                </li>
              ))}
            </ul>
          </section>
        )}
        {placement && (
          <section>
            <h3 className="font-semibold">Not placed</h3>
            {left.length ? (
              <>
                <ul className="mt-2.5 flex flex-col gap-2">
                  {left.map((item, i) => (
                    <li key={i} className="rounded-lg border p-2.5">
                      <p className="whitespace-pre-wrap">{item.text}</p>
                      <div className="mt-1.5 -mb-1 flex items-center justify-end gap-1">
                        <SlideLink doc={doc} at={item.at} current={index} onGo={onSelectSlide} />
                        <CopyButton text={item.text} />
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-muted-foreground mt-1">Everything was placed.</p>
            )}
          </section>
        )}
        {placement && placement.instructions.length > 0 && (
          <section>
            <h3 className="font-semibold">Notes to Compose</h3>
            <ul className="mt-2 flex flex-col gap-2">
              {placement.instructions.map((instruction, i) => (
                <li key={i} className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium">{instruction.quote}</p>
                    <p className="text-muted-foreground mt-0.5 text-pretty">{instruction.effect}</p>
                  </div>
                  <SlideLink doc={doc} at={instruction.at} current={index} onGo={onSelectSlide} />
                </li>
              ))}
            </ul>
          </section>
        )}
        {placement && placement.unusedPhotos.length > 0 && (
          <section>
            <h3 className="font-semibold">Photos not used</h3>
            <p className="text-muted-foreground mt-1">{placement.unusedPhotos.join(", ")}</p>
          </section>
        )}
        {placement && placement.rejected.length > 0 && (
          <p className="text-muted-foreground text-pretty">
            {placement.rejected.length === 1
              ? "1 piece left out: not word for word."
              : `${placement.rejected.length} pieces left out: not word for word.`}
          </p>
        )}
        {notes && (
          <section>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Your notes</h3>
              <CopyButton text={notes} />
            </div>
            <p className="bg-muted mt-2 max-h-80 overflow-y-auto rounded-lg p-3 leading-relaxed whitespace-pre-wrap">
              {notes}
            </p>
          </section>
        )}
      </TabsContent>

      {pickingDef && picking && (
        <PhotoPicker
          open
          onOpenChange={(open) => !open && setPicking(null)}
          postId={postId}
          slotLabel={pickingDef.label}
          current={typeof pickingValue === "object" ? pickingValue.src : undefined}
          photos={photos}
          library={library}
          onSlides={photosOnSlides(doc)}
          onPhotos={onPhotos}
          onPick={(url) => {
            const id = picking;
            apply((d) => setSlot(template, d, index, id, { src: url }));
            setPicking(null);
          }}
        />
      )}
    </Tabs>
  );
}
