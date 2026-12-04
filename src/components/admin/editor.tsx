"use client";

import {
  useActionState,
  useState,
  useTransition,
  type ReactElement,
} from "react";
import { Button } from "@/components/ui/button";
import { slugify } from "@/lib/admin/slug";
import {
  publishAction,
  previewAction,
  type PublishState,
} from "@/app/admin/actions";
import { DESCRIPTION_MAX, DESCRIPTION_MIN } from "@/lib/description-limits";

export type EditorInitial = {
  title: string;
  summary: string;
  description: string;
  tags: string;
  body: string;
  /** Set when editing: the slug and date stay as published. */
  slug?: string;
  date?: string;
};

const field =
  "mt-2 block w-full rounded-md border border-input bg-background px-3 py-2.5 text-base text-foreground placeholder:text-muted-foreground";

export function Editor({
  initial,
  siteUrl,
}: {
  initial: EditorInitial;
  siteUrl: string;
}) {
  const editing = !!initial.slug;
  const [title, setTitle] = useState(initial.title);
  const [slugEdit, setSlugEdit] = useState<string | null>(null);
  const [description, setDescription] = useState(initial.description);
  const [body, setBody] = useState(initial.body);
  const [mode, setMode] = useState<"write" | "preview">("write");
  const [preview, setPreview] = useState<ReactElement | string | null>(null);
  const [previewing, startPreview] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [state, publish, publishing] = useActionState<PublishState, FormData>(
    publishAction,
    { error: null },
  );

  const slug = initial.slug ?? slugEdit ?? slugify(title);
  const descLen = description.trim().length;
  const descBad =
    descLen > 0 && (descLen < DESCRIPTION_MIN || descLen > DESCRIPTION_MAX);

  function showPreview() {
    setMode("preview");
    startPreview(async () => {
      const r = await previewAction(body);
      setPreview(r.ok ? r.node : r.error);
    });
  }

  return (
    <form action={publish} className="mt-8 flex flex-col gap-6">
      {editing && (
        <>
          <input type="hidden" name="editing" value="1" />
          <input type="hidden" name="date" value={initial.date} />
        </>
      )}
      <input type="hidden" name="slug" value={slug} />
      <div>
        <label htmlFor="post-title" className="text-sm font-medium">
          Title
        </label>
        <input
          id="post-title"
          name="title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={field}
        />
      </div>
      <div>
        <label htmlFor="post-slug" className="text-sm font-medium">
          Slug
        </label>
        <input
          id="post-slug"
          value={slug}
          readOnly={editing}
          aria-describedby="post-slug-help"
          onChange={(e) =>
            setSlugEdit(
              e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
            )
          }
          className={field}
        />
        <p id="post-slug-help" className="mt-1.5 text-sm text-muted-foreground">
          {editing
            ? "Fixed once published."
            : "From the title; editable until the first publish."}{" "}
          {siteUrl}/blog/{slug || "…"}
        </p>
      </div>
      <div>
        <label htmlFor="post-summary" className="text-sm font-medium">
          Summary
        </label>
        <input
          id="post-summary"
          name="summary"
          required
          defaultValue={initial.summary}
          className={field}
        />
      </div>
      <div>
        <label htmlFor="post-description" className="text-sm font-medium">
          Description (optional)
        </label>
        <textarea
          id="post-description"
          name="description"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-describedby="post-description-help"
          aria-invalid={descBad}
          className={field}
        />
        <p
          id="post-description-help"
          className={`mt-1.5 text-sm ${descBad ? "text-destructive" : "text-muted-foreground"}`}
        >
          For search and link previews: {DESCRIPTION_MIN}–{DESCRIPTION_MAX}{" "}
          characters, now {descLen}. Leave empty to build one from the summary.
        </p>
      </div>
      <div>
        <label htmlFor="post-tags" className="text-sm font-medium">
          Tags
        </label>
        <input
          id="post-tags"
          name="tags"
          defaultValue={initial.tags}
          aria-describedby="post-tags-help"
          className={field}
        />
        <p id="post-tags-help" className="mt-1.5 text-sm text-muted-foreground">
          Comma-separated, such as ai, engineering.
        </p>
      </div>
      <div>
        <div className="flex items-center justify-between gap-3">
          <span id="post-body-label" className="text-sm font-medium">
            Body (MDX)
          </span>
          <div role="group" aria-label="Body view" className="flex gap-1">
            <Button
              type="button"
              variant="ghost"
              aria-pressed={mode === "write"}
              onClick={() => setMode("write")}
              className="h-11 px-3 text-sm aria-pressed:bg-muted aria-pressed:font-semibold aria-pressed:text-foreground"
            >
              Write
            </Button>
            <Button
              type="button"
              variant="ghost"
              aria-pressed={mode === "preview"}
              onClick={showPreview}
              className="h-11 px-3 text-sm aria-pressed:bg-muted aria-pressed:font-semibold aria-pressed:text-foreground"
            >
              Preview
            </Button>
          </div>
        </div>
        <textarea
          name="body"
          aria-labelledby="post-body-label"
          required
          value={body}
          onChange={(e) => setBody(e.target.value)}
          hidden={mode !== "write"}
          className={`${field} min-h-[60vh] resize-y font-mono text-sm`}
        />
        {mode === "preview" && (
          <div
            aria-live="polite"
            aria-busy={previewing}
            className="mt-2 min-h-[30vh] rounded-md border p-4 text-pretty"
          >
            {previewing ? (
              <p className="text-muted-foreground">Rendering…</p>
            ) : typeof preview === "string" ? (
              <p role="alert" className="text-destructive">
                {preview}
              </p>
            ) : (
              preview
            )}
          </div>
        )}
      </div>
      <div className="flex flex-col items-start gap-3">
        {!confirming ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => setConfirming(true)}
            className="h-11 px-5 text-sm"
          >
            {editing ? "Publish changes" : "Publish"}
          </Button>
        ) : (
          <div
            role="group"
            aria-label="Confirm publishing"
            className="flex flex-col gap-3"
          >
            <p className="text-sm">
              Publish to{" "}
              <strong>
                {siteUrl}/blog/{slug}
              </strong>
              ? It opens a PR that merges itself once checks pass.
            </p>
            <div className="flex gap-2">
              <Button
                type="submit"
                variant="outline"
                disabled={publishing}
                focusableWhenDisabled
                className="h-11 px-5 text-sm"
              >
                {publishing ? "Publishing…" : "Confirm publish"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setConfirming(false)}
                className="h-11 px-5 text-sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
        {state.error && (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}
