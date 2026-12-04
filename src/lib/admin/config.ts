import type { LinkedInCredentials } from "./linkedin";
import type { XCredentials } from "./x";

type Env = Record<string, string | undefined>;
export type Feature<T> =
  { ok: true; value: T } | { ok: false; missing: string[] };

function need<K extends string>(
  env: Env,
  keys: K[],
): Feature<Record<K, string>> {
  const missing = keys.filter((k) => !env[k]?.trim());
  if (missing.length) return { ok: false, missing };
  return {
    ok: true,
    value: Object.fromEntries(keys.map((k) => [k, env[k]!.trim()])) as Record<
      K,
      string
    >,
  };
}

function map<A, B>(f: Feature<A>, fn: (a: A) => Feature<B>): Feature<B> {
  return f.ok ? fn(f.value) : f;
}

/**
 * Which admin features have their credentials. A missing variable switches
 * off only its own feature; the admin shows the names to add in Vercel.
 */
export function adminConfig(env: Env = process.env) {
  return {
    signIn: map(
      need(env, [
        "AUTH_SECRET",
        "AUTH_GITHUB_ID",
        "AUTH_GITHUB_SECRET",
        "ADMIN_GITHUB_LOGIN",
      ]),
      (v) => ({
        ok: true as const,
        value: { adminLogin: v.ADMIN_GITHUB_LOGIN },
      }),
    ),
    publish: map(need(env, ["GITHUB_CONTENT_TOKEN"]), (v) => ({
      ok: true as const,
      value: { token: v.GITHUB_CONTENT_TOKEN },
    })),
    teaser: map(need(env, ["ANTHROPIC_API_KEY"]), (v) => ({
      ok: true as const,
      value: { apiKey: v.ANTHROPIC_API_KEY },
    })),
    linkedin: map(
      need(env, ["LINKEDIN_ACCESS_TOKEN", "LINKEDIN_PERSON_URN"]),
      (v): Feature<LinkedInCredentials> =>
        v.LINKEDIN_PERSON_URN.startsWith("urn:li:person:")
          ? {
              ok: true,
              value: {
                accessToken: v.LINKEDIN_ACCESS_TOKEN,
                personUrn: v.LINKEDIN_PERSON_URN,
              },
            }
          : {
              ok: false,
              missing: ["LINKEDIN_PERSON_URN (must look like urn:li:person:…)"],
            },
    ),
    x: map(
      need(env, [
        "X_API_KEY",
        "X_API_SECRET",
        "X_ACCESS_TOKEN",
        "X_ACCESS_SECRET",
      ]),
      (v): Feature<XCredentials> => ({
        ok: true,
        value: {
          apiKey: v.X_API_KEY,
          apiSecret: v.X_API_SECRET,
          accessToken: v.X_ACCESS_TOKEN,
          accessSecret: v.X_ACCESS_SECRET,
        },
      }),
    ),
  };
}
