import { sign } from "node:crypto";
import { githubApi } from "./github";

export type GitHubAppCredentials = {
  appId: string;
  installationId: string;
  privateKey: string;
};

const b64 = (v: unknown) =>
  Buffer.from(JSON.stringify(v)).toString("base64url");

/** A 9-minute app JWT, backdated a minute for clock drift (GitHub's max is 10). */
function appJwt(appId: string, privateKey: string, nowMs: number) {
  const now = Math.floor(nowMs / 1000);
  const body = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: appId, iat: now - 60, exp: now + 540 })}`;
  const sig = sign("RSA-SHA256", Buffer.from(body), privateKey);
  return `${body}.${sig.toString("base64url")}`;
}

/** Refresh this long before GitHub's expiry, so a publish never holds a dying token. */
const MARGIN_MS = 5 * 60_000;
const cache = new Map<string, { token: string; expiresAt: number }>();

/**
 * A one-hour installation token for the GitHub App, cached per installation
 * until 5 minutes before it expires. Replaces a hand-renewed personal token.
 */
export async function installationToken(
  creds: GitHubAppCredentials,
  fetchFn: typeof fetch = fetch,
  now: () => number = Date.now,
): Promise<string> {
  const key = `${creds.appId}:${creds.installationId}`;
  const hit = cache.get(key);
  if (hit && hit.expiresAt - MARGIN_MS > now()) return hit.token;

  const res = await fetchFn(
    `${githubApi()}/app/installations/${creds.installationId}/access_tokens`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${appJwt(creds.appId, creds.privateKey, now())}`,
        accept: "application/vnd.github+json",
        "x-github-api-version": "2022-11-28",
      },
    },
  );
  const json = (await res.json().catch(() => ({}))) as {
    token?: string;
    expires_at?: string;
    message?: string;
  };
  if (res.status !== 201 || !json.token)
    throw new Error(
      `GitHub app token failed (${res.status}): ${json.message ?? "no message"}`,
    );
  cache.set(key, {
    token: json.token,
    expiresAt: Date.parse(json.expires_at ?? "") || now() + 3_600_000,
  });
  return json.token;
}
