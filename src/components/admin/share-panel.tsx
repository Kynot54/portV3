"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { shareAction, teaserAction } from "@/app/admin/actions";
import { xLength } from "@/lib/admin/x-length";
import type { Platform } from "@/lib/admin/teaser";

const LIMIT: Record<Platform, number> = { linkedin: 3000, x: 280 };
const NAME: Record<Platform, string> = { linkedin: "LinkedIn", x: "X" };

export type PlatformState =
  { connected: true } | { connected: false; missing: string[] };

function PlatformCard({
  slug,
  platform,
  state,
  teaserReady,
}: {
  slug: string;
  platform: Platform;
  state: PlatformState;
  teaserReady: boolean;
}) {
  const name = NAME[platform];
  const id = `share-${platform}`;
  const [on, setOn] = useState(false);
  const [text, setText] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [msg, setMsg] = useState<{
    ok: boolean;
    text: string;
    url?: string;
  } | null>(null);
  const [drafting, startDraft] = useTransition();
  const [posting, startPost] = useTransition();
  const count = platform === "x" ? xLength(text) : text.length;
  const over = count > LIMIT[platform];

  return (
    <fieldset className="rounded-xl border p-5">
      <legend className="px-1 text-sm font-medium">{name}</legend>
      {!state.connected ? (
        <p className="text-sm text-muted-foreground">
          {name} isn&apos;t connected yet. Add{" "}
          {state.missing.map((v) => (
            <code key={v} className="mr-1 text-foreground">
              {v}
            </code>
          ))}
          in Vercel.
        </p>
      ) : (
        <>
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={on}
              onChange={(e) => setOn(e.target.checked)}
              className="size-4"
            />
            Share on {name}
          </label>
          {on && (
            <div className="mt-3 flex flex-col gap-3">
              <div>
                <Button
                  type="button"
                  variant="outline"
                  disabled={drafting || !teaserReady}
                  focusableWhenDisabled
                  onClick={() =>
                    startDraft(async () => {
                      const r = await teaserAction(slug, platform);
                      if (r.ok) setText(r.text);
                      setMsg(r.ok ? null : { ok: false, text: r.error });
                    })
                  }
                  className="h-11 px-4 text-sm"
                >
                  {drafting ? "Drafting…" : "Draft with Claude"}
                </Button>
              </div>
              <div>
                <label htmlFor={id} className="text-sm font-medium">
                  {name} post
                </label>
                <textarea
                  id={id}
                  rows={platform === "x" ? 4 : 8}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    setConfirming(false);
                  }}
                  aria-describedby={`${id}-count`}
                  aria-invalid={over}
                  className="mt-2 block w-full rounded-md border border-input bg-background px-3 py-2.5 text-base"
                />
                <p
                  id={`${id}-count`}
                  className={`mt-1.5 text-sm ${over ? "text-destructive" : "text-muted-foreground"}`}
                >
                  {count} of {LIMIT[platform]} characters
                  {platform === "x" ? " (a link counts as 23)" : ""}.
                </p>
              </div>
              {!confirming ? (
                <div>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!text.trim() || over}
                    focusableWhenDisabled
                    onClick={() => setConfirming(true)}
                    className="h-11 px-4 text-sm"
                  >
                    Post to {name}
                  </Button>
                </div>
              ) : (
                <div
                  role="group"
                  aria-label={`Confirm posting to ${name}`}
                  className="flex flex-col gap-2"
                >
                  <p className="text-sm">
                    Post this to {name} now?
                    {platform === "x"
                      ? " X charges about $0.20 for a post with a link."
                      : ""}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={posting}
                      focusableWhenDisabled
                      onClick={() =>
                        startPost(async () => {
                          const r = await shareAction(slug, platform, text);
                          setConfirming(false);
                          setMsg(
                            r.ok
                              ? {
                                  ok: true,
                                  text: `Posted to ${name}.`,
                                  url: r.url,
                                }
                              : { ok: false, text: r.error },
                          );
                        })
                      }
                      className="h-11 px-4 text-sm"
                    >
                      {posting ? "Posting…" : "Confirm post"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setConfirming(false)}
                      className="h-11 px-4 text-sm"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
          <div aria-live="polite">
            {msg && (
              <p
                role={msg.ok ? "status" : "alert"}
                className={`mt-3 text-sm ${msg.ok ? "" : "text-destructive"}`}
              >
                {msg.text}{" "}
                {msg.url && (
                  <a href={msg.url} className="link">
                    View the post
                  </a>
                )}
              </p>
            )}
          </div>
        </>
      )}
    </fieldset>
  );
}

export function SharePanel({
  slug,
  url,
  platforms,
  teaserReady,
}: {
  slug: string;
  url: string;
  platforms: Record<Platform, PlatformState>;
  teaserReady: boolean;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-8 flex flex-col gap-6">
      <PlatformCard
        slug={slug}
        platform="linkedin"
        state={platforms.linkedin}
        teaserReady={teaserReady}
      />
      <PlatformCard
        slug={slug}
        platform="x"
        state={platforms.x}
        teaserReady={teaserReady}
      />
      <fieldset className="rounded-xl border p-5">
        <legend className="px-1 text-sm font-medium">Medium</legend>
        <p className="text-sm text-muted-foreground">
          Medium imports the post from its URL, with a canonical link back here.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={async () => {
              await navigator.clipboard.writeText(url);
              setCopied(true);
            }}
            className="h-11 px-4 text-sm"
          >
            Copy post URL
          </Button>
          <a
            href="https://medium.com/p/import"
            target="_blank"
            rel="noopener noreferrer"
            className="link inline-flex min-h-11 items-center text-sm"
          >
            Open Medium&apos;s import
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
        <p role="status" className="mt-2 text-sm">
          {copied ? "Copied." : ""}
        </p>
      </fieldset>
    </div>
  );
}
