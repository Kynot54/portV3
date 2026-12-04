import { createHmac, randomBytes } from "node:crypto";

export type XCredentials = {
  apiKey: string;
  apiSecret: string;
  accessToken: string;
  accessSecret: string;
};

export type ShareResult =
  { ok: true; url: string } | { ok: false; error: string };

// A local stub in tests; ignored in production.
const TWEETS = () =>
  `${(process.env.VERCEL_ENV !== "production" && process.env.ADMIN_X_API) || "https://api.x.com"}/2/tweets`;

/** RFC 3986 percent-encoding, as OAuth 1.0a requires. */
const enc = (s: string) =>
  encodeURIComponent(s).replace(
    /[!'()*]/g,
    (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase(),
  );

/** HMAC-SHA1 signature over the method, URL and sorted, encoded parameters. */
export function oauthSignature(
  method: string,
  url: string,
  params: Record<string, string>,
  consumerSecret: string,
  tokenSecret: string,
): string {
  const paramString = Object.entries(params)
    .map(([k, v]) => [enc(k), enc(v)])
    .sort(([a, x], [b, y]) => (a < b ? -1 : a > b ? 1 : x < y ? -1 : 1))
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
  const base = [method.toUpperCase(), enc(url), enc(paramString)].join("&");
  return createHmac("sha1", `${enc(consumerSecret)}&${enc(tokenSecret)}`)
    .update(base)
    .digest("base64");
}

/**
 * The Authorization header for a user-context request. A JSON body is not
 * part of the signature, so only the oauth_* fields are signed.
 */
export function oauthHeader(
  method: string,
  url: string,
  c: XCredentials,
  fixed: { nonce?: string; timestamp?: string } = {},
): string {
  const oauth: Record<string, string> = {
    oauth_consumer_key: c.apiKey,
    oauth_nonce: fixed.nonce ?? randomBytes(16).toString("hex"),
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: fixed.timestamp ?? String(Math.floor(Date.now() / 1000)),
    oauth_token: c.accessToken,
    oauth_version: "1.0",
  };
  oauth.oauth_signature = oauthSignature(
    method,
    url,
    oauth,
    c.apiSecret,
    c.accessSecret,
  );
  return (
    "OAuth " +
    Object.entries(oauth)
      .map(([k, v]) => `${enc(k)}="${enc(v)}"`)
      .join(", ")
  );
}

/** Posts once. Never retries: each post costs money (see the design doc). */
export async function postToX(
  text: string,
  c: XCredentials,
  fetchFn: typeof fetch = fetch,
): Promise<ShareResult> {
  const res = await fetchFn(TWEETS(), {
    method: "POST",
    headers: {
      authorization: oauthHeader("POST", TWEETS(), c),
      "content-type": "application/json",
    },
    body: JSON.stringify({ text }),
  });
  const json = (await res.json().catch(() => ({}))) as {
    data?: { id?: string };
    detail?: string;
    title?: string;
  };
  if (res.ok && json.data?.id)
    return { ok: true, url: `https://x.com/i/web/status/${json.data.id}` };
  return {
    ok: false,
    error: `X refused the post (${res.status}): ${json.detail ?? json.title ?? res.statusText}`,
  };
}
