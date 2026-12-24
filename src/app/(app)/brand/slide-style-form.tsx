"use client";

import { useDeferredValue, useMemo, useState, useTransition } from "react";

import { SlideFill } from "@/components/slides/slide-frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { withDecorationLevel } from "@/slides/post";
import { getTemplate } from "@/slides/registry";
import { templateSamples } from "@/slides/samples";
import {
  colorRoles,
  contrastIssues,
  decorationLevels,
  fontSetOf,
  fontSets,
  type SlideTheme,
  themePresets,
} from "@/slides/theme";
import { type SaveResult, saveSlideStyleAction } from "./actions";
import { Section } from "./section";

type Role = keyof SlideTheme["colors"];

const roles = Object.keys(colorRoles) as Role[];
const isHex = (value: string) => /^#[0-9a-f]{6}$/i.test(value);
const sameColors = (a: SlideTheme["colors"], b: SlideTheme["colors"]) =>
  roles.every((role) => a[role].toLowerCase() === b[role].toLowerCase());

/** Typed without the hash, a code still counts. */
function normalise(value: string) {
  const trimmed = value.trim();
  return /^[0-9a-f]{6}$/i.test(trimmed) ? `#${trimmed}` : trimmed;
}

const sample = templateSamples["book-recap"].post;
const sampleTemplate = getTemplate(sample.template.id, sample.template.version)!;
const previewSlides = [
  { index: 0, label: "The sample cover in your slide style" },
  { index: 1, label: "A sample book slide in your slide style" },
  {
    index: sample.slides.length - 1,
    label: "The sample closing slide, with your name and tagline",
  },
];

export function SlideStyleForm({ initial }: { initial: SlideTheme }) {
  const [theme, setTheme] = useState(initial);
  // The last complete code for each role: while one is half typed, the slides keep this one.
  const [good, setGood] = useState(initial.colors);
  const [status, setStatus] = useState<SaveResult>({ saved: false, error: null });
  const [pending, startTransition] = useTransition();

  function update(next: Partial<SlideTheme>) {
    setTheme((current) => ({ ...current, ...next }));
    if (next.colors) {
      const colors = next.colors;
      setGood((current) => {
        const complete = roles.filter((role) => isHex(colors[role]));
        return { ...current, ...Object.fromEntries(complete.map((r) => [r, colors[r]])) };
      });
    }
    setStatus({ saved: false, error: null });
  }

  function setColor(role: Role, value: string) {
    update({ colors: { ...theme.colors, [role]: normalise(value) } });
  }

  const preview = useMemo<SlideTheme>(() => ({ ...theme, colors: good }), [theme, good]);
  // Dragging a colour picker fires on every step; the slides can lag a frame behind.
  const shown = useDeferredValue(preview);
  const previewPost = useMemo(
    () => withDecorationLevel(sampleTemplate, sample, shown.decoration),
    [shown.decoration],
  );

  const issues = contrastIssues(theme.colors);
  // Only the text colour is marked: it is the one to change, whatever it sits on.
  const flagged = new Set(issues.map(({ text }) => text));

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => setStatus(await saveSlideStyleAction(theme)));
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-5">
        <Section title="On your slides">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="brandName">Name</Label>
              <Input
                id="brandName"
                value={theme.brandName}
                maxLength={60}
                required
                onChange={(e) => update({ brandName: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="tagline">Tagline</Label>
              <Input
                id="tagline"
                value={theme.tagline}
                maxLength={90}
                placeholder="Optional"
                onChange={(e) => update({ tagline: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="handle">Instagram handle</Label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="text-muted-foreground pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm"
                >
                  @
                </span>
                <Input
                  id="handle"
                  value={theme.handle}
                  maxLength={31}
                  placeholder="Optional"
                  spellCheck={false}
                  autoComplete="off"
                  autoCapitalize="none"
                  className="pl-7"
                  onChange={(e) => update({ handle: e.target.value.replace(/^@/, "") })}
                />
              </div>
            </div>
          </div>
        </Section>

        <Section title="Fonts">
          <div className="grid gap-2 sm:grid-cols-3">
            {fontSets.map((set) => {
              const active = fontSetOf(theme.fonts)?.id === set.id;
              return (
                <button
                  key={set.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ fonts: { ...set.fonts } })}
                  className={cn(
                    "hover:bg-accent/50 focus-visible:ring-ring flex min-h-11 cursor-pointer flex-col items-start gap-0.5 rounded-lg border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none",
                    active ? "border-foreground" : "hover:border-muted-foreground/40",
                  )}
                >
                  <span className="text-sm font-medium">{set.label}</span>
                  <span className="text-muted-foreground text-xs text-pretty">
                    {Object.values(set.fonts).join(", ")}
                  </span>
                </button>
              );
            })}
          </div>
        </Section>

        <Section title="Decoration">
          <div className="grid grid-cols-3 gap-2">
            {decorationLevels.map((level) => {
              const active = theme.decoration === level.id;
              return (
                <button
                  key={level.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ decoration: level.id })}
                  className={cn(
                    "hover:bg-accent/50 focus-visible:ring-ring min-h-11 cursor-pointer rounded-lg border p-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                    active ? "border-foreground" : "hover:border-muted-foreground/40",
                  )}
                >
                  {level.label}
                </button>
              );
            })}
          </div>
        </Section>

        <Section title="Start from a palette">
          <div className="grid gap-2 sm:grid-cols-3">
            {themePresets.map((preset) => {
              const active = sameColors(theme.colors, preset.colors);
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ colors: { ...preset.colors } })}
                  className={cn(
                    "hover:bg-accent/50 focus-visible:ring-ring flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none",
                    active ? "border-foreground" : "hover:border-muted-foreground/40",
                  )}
                >
                  <span aria-hidden="true" className="flex shrink-0 -space-x-1.5">
                    {(["page", "primary", "secondary", "accent"] as const).map((role) => (
                      <span
                        key={role}
                        className="ring-card size-5 rounded-full border ring-2"
                        style={{ backgroundColor: preset.colors[role] }}
                      />
                    ))}
                  </span>
                  <span className="text-sm font-medium">{preset.label}</span>
                </button>
              );
            })}
          </div>
        </Section>

        <Section title="Colours">
          <div className="grid gap-4 sm:grid-cols-2">
            {roles.map((role) => {
              const value = theme.colors[role];
              const invalid = !isHex(value);
              return (
                <div key={role} className="grid gap-2">
                  <Label htmlFor={`color-${role}`}>{colorRoles[role]}</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      aria-label={`${colorRoles[role]} colour picker`}
                      value={(invalid ? preview.colors[role] : value).toLowerCase()}
                      onChange={(e) => setColor(role, e.target.value.toUpperCase())}
                      className="size-9 shrink-0 cursor-pointer rounded-lg border bg-transparent p-1"
                    />
                    <Input
                      id={`color-${role}`}
                      spellCheck={false}
                      autoComplete="off"
                      value={value}
                      aria-invalid={invalid || flagged.has(role)}
                      aria-describedby={
                        invalid
                          ? `color-${role}-error`
                          : flagged.has(role)
                            ? "contrastWarning"
                            : undefined
                      }
                      onChange={(e) => setColor(role, e.target.value)}
                    />
                  </div>
                  {invalid && (
                    <p id={`color-${role}-error`} className="text-destructive text-xs">
                      Use a colour code like #4A274F.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          {issues.length > 0 && (
            <div
              id="contrastWarning"
              role="status"
              className="text-destructive grid gap-1 text-xs text-pretty"
            >
              {issues.map(({ text, on }) => (
                <p key={`${text}-${on}`}>
                  {colorRoles[text]} on {colorRoles[on].toLowerCase()} is hard to read.
                </p>
              ))}
            </div>
          )}
        </Section>

        <div className="grid gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={pending}>
              {pending ? "Saving..." : "Save slide style"}
            </Button>
            <span aria-live="polite" className="text-muted-foreground text-sm">
              {status.saved ? "Saved." : ""}
            </span>
            {status.error && (
              <span role="alert" className="text-destructive text-sm">
                {status.error}
              </span>
            )}
          </div>
        </div>
      </div>

      <aside
        // On a phone the strip stays under the app bar while the colours scroll past it; on a wide
        // screen the column stays beside them, below the taller bar.
        className="bg-background sticky top-[calc(3.5rem+1px)] z-20 order-first -mx-4 px-4 py-2 sm:-mx-8 sm:px-8 lg:top-[calc(4rem+1px+1.5rem)] lg:order-none lg:mx-0 lg:self-start lg:bg-transparent lg:p-0"
      >
        <p className="text-muted-foreground legend mb-3 hidden lg:block">Preview</p>
        <div className="grid grid-cols-3 gap-2 lg:grid-cols-2 lg:gap-3">
          {previewSlides.map(({ index, label }, i) => (
            <div
              key={index}
              className={cn(
                "shadow-card overflow-hidden rounded-lg border",
                i === 0 && "lg:col-span-2",
              )}
            >
              <SlideFill post={previewPost} index={index} theme={shown} label={label} />
            </div>
          ))}
        </div>
      </aside>
    </form>
  );
}
