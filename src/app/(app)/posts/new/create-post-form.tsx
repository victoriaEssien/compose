"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { exampleContent, postTypeLabels, postTypes, toneLabels, tonePresets } from "@/types/post";
import type { PostTypeRequest } from "@/types/post";

/** The stages the stream reports, in the order they happen. */
const stageCopy = {
  analyze: "Reading what you wrote",
  structure: "Finding the hook and the shape",
  plan: "Choosing a layout for every slide",
  save: "Saving the draft",
} as const;

type Stage = keyof typeof stageCopy;

const stageOrder = Object.keys(stageCopy) as Stage[];

// The same bounds generatePostInputSchema enforces, shown before you hit Generate.
const minContent = 20;
const maxContent = 6000;

export function CreatePostForm() {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [context, setContext] = useState("");
  const [postType, setPostType] = useState<PostTypeRequest>("auto");
  const [tone, setTone] = useState<keyof typeof toneLabels>("brand");
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const abort = useRef<AbortController | null>(null);

  const pending = stage !== null;
  const length = content.trim().length;
  const tooShort = length < minContent;
  const tooLong = length > maxContent;

  function cancel() {
    abort.current?.abort();
    abort.current = null;
    setStage(null);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (tooShort) {
      setError("A couple more sentences and Compose has enough to work with.");
      return;
    }

    if (tooLong) {
      setError(`That is ${length - maxContent} characters over. Trim it down to ${maxContent}.`);
      return;
    }

    const controller = new AbortController();
    abort.current = controller;
    setStage("analyze");

    try {
      const response = await fetch("/api/posts/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          content: content.trim(),
          context: context.trim() || null,
          postType,
          tone: tone === "brand" ? null : tone,
        }),
      });

      if (!response.body) {
        setError("Generation failed. Check your connection and try again.");
        setStage(null);
        return;
      }

      // Newline-delimited JSON: one event per stage, then the outcome.
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";

      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line);

          if ("stage" in event) setStage(event.stage);
          else if (event.ok) {
            router.push(`/posts/${event.postId}`);
            return;
          } else {
            setError(event.error);
            setStage(null);
            return;
          }
        }
      }

      setStage(null);
    } catch (failure) {
      // An abort is the user cancelling, which cancel() has already handled.
      if (!(failure instanceof DOMException && failure.name === "AbortError")) {
        setError("Generation failed. Check your connection and try again.");
        setStage(null);
      }
    }
  }

  /*
   * While it runs, the composer is replaced rather than disabled in place. The
   * wait is twenty seconds, and a greyed-out form full of your own text is a
   * worse thing to look at than the work being done.
   */
  if (pending && stage) {
    const current = stageOrder.indexOf(stage);

    return (
      <div className="bg-card shadow-card rounded-xl border p-6 sm:p-8">
        <ol className="grid gap-3.5">
          {stageOrder.map((step, at) => {
            const state = at < current ? "done" : at === current ? "now" : "next";

            return (
              <li
                key={step}
                className={cn(
                  "flex items-center gap-3 text-sm transition-colors",
                  state === "next" ? "text-muted-foreground/45" : "text-foreground",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    state === "done" && "bg-foreground",
                    state === "now" && "bg-tone animate-pulse",
                    state === "next" && "bg-muted-foreground/35",
                  )}
                />
                {stageCopy[step]}
              </li>
            );
          })}
        </ol>

        <p aria-live="polite" className="sr-only">
          {stageCopy[stage]}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4 border-t pt-5">
          <Button type="button" variant="outline" size="sm" onClick={cancel}>
            Cancel
          </Button>
          <p className="text-muted-foreground text-xs text-pretty">
            About twenty seconds. The draft saves itself, so you can close this tab.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      {/*
        One surface, divided by hairlines: the thing you are writing, the aside,
        then the controls. Three bordered boxes stacked down a page made the one
        field that matters look like the least important of the three.
      */}
      <div className="bg-card shadow-card focus-within:border-muted-foreground/40 overflow-hidden rounded-xl border transition-colors">
        <div className="relative">
          <Label htmlFor="content" className="sr-only">
            What do you want to talk about?
          </Label>
          <Textarea
            id="content"
            rows={9}
            autoFocus
            placeholder="Paste anything you wrote. A debugging story, a project update, three things you learned. Rough is fine."
            value={content}
            onChange={(event) => setContent(event.target.value)}
            aria-invalid={tooLong || undefined}
            aria-describedby="contentCount"
            required
            className="min-h-52 resize-none rounded-none border-0 bg-transparent p-5 text-base leading-relaxed shadow-none focus-visible:ring-0 sm:p-6 md:text-base"
          />
          {content.length === 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="absolute right-5 bottom-5 sm:right-6 sm:bottom-6"
              onClick={() => setContent(exampleContent)}
            >
              Try an example
            </Button>
          )}
        </div>

        <div className="border-t">
          <Label htmlFor="context" className="sr-only">
            Anything else it should know?
          </Label>
          <Textarea
            id="context"
            rows={2}
            placeholder="Anything else it should know? Who it is for, what to emphasise. Optional."
            value={context}
            onChange={(event) => setContext(event.target.value)}
            className="min-h-14 resize-none rounded-none border-0 bg-transparent px-5 py-4 text-sm shadow-none focus-visible:ring-0 sm:px-6"
          />
        </div>

        <div className="bg-surface flex flex-wrap items-center gap-2 border-t px-4 py-3 sm:px-5">
          <Label htmlFor="postType" className="sr-only">
            Post type
          </Label>
          <Select value={postType} onValueChange={(value) => setPostType(value as PostTypeRequest)}>
            <SelectTrigger id="postType" size="sm" className="w-auto min-w-32 bg-transparent">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(["auto", ...postTypes] as const).map((value) => (
                <SelectItem key={value} value={value}>
                  {postTypeLabels[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Label htmlFor="tone" className="sr-only">
            Tone
          </Label>
          <Select
            value={tone}
            onValueChange={(value) => setTone(value as keyof typeof toneLabels)}
          >
            <SelectTrigger id="tone" size="sm" className="w-auto min-w-32 bg-transparent">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(["brand", ...tonePresets] as const).map((value) => (
                <SelectItem key={value} value={value}>
                  {toneLabels[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <span
            id="contentCount"
            data-numeric
            className={cn(
              "ml-auto text-xs tabular-nums",
              tooLong ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {tooLong ? `${length - maxContent} over` : `${length} / ${maxContent}`}
          </span>

          <Button type="submit" disabled={tooShort || tooLong}>
            Generate
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-destructive mt-4 text-sm">
          {error}
        </p>
      )}
    </form>
  );
}
