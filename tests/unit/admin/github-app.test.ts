import { generateKeyPairSync, createVerify } from "node:crypto";
import { installationToken } from "@/lib/admin/github-app";

const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
});
const PEM = privateKey.export({ type: "pkcs1", format: "pem" }) as string;
const NOW = Date.parse("2026-12-05T12:00:00Z");

/** A fake GitHub that hands out installation tokens and records each request. */
function fakeGitHub(reply: [number, unknown] = [201, {}]) {
  const calls: { url: string; method?: string; auth: string | null }[] = [];
  let n = 0;
  const fetchFn = (async (url: string, init: RequestInit = {}) => {
    calls.push({
      url,
      method: init.method,
      auth: new Headers(init.headers).get("authorization"),
    });
    n += 1;
    const body =
      reply[0] === 201
        ? {
            token: `ghs_${n}`,
            expires_at: new Date(NOW + 3_600_000).toISOString(),
          }
        : reply[1];
    return new Response(JSON.stringify(body), { status: reply[0] });
  }) as unknown as typeof fetch;
  return { calls, fetchFn };
}

const decode = (part: string) =>
  JSON.parse(Buffer.from(part, "base64url").toString("utf8"));

test("signs an RS256 app JWT and exchanges it for an installation token", async () => {
  const gh = fakeGitHub();
  const token = await installationToken(
    { appId: "123", installationId: "1001", privateKey: PEM },
    gh.fetchFn,
    () => NOW,
  );
  expect(token).toBe("ghs_1");
  expect(gh.calls).toHaveLength(1);
  expect(gh.calls[0].method).toBe("POST");
  expect(gh.calls[0].url).toBe(
    "https://api.github.com/app/installations/1001/access_tokens",
  );

  const jwt = gh.calls[0].auth!.replace(/^Bearer /, "");
  const [h, p, sig] = jwt.split(".");
  expect(decode(h)).toEqual({ alg: "RS256", typ: "JWT" });
  // Backdated a minute for clock drift; GitHub caps the lifetime at 10 minutes.
  expect(decode(p)).toEqual({
    iss: "123",
    iat: NOW / 1000 - 60,
    exp: NOW / 1000 + 540,
  });
  const ok = createVerify("RSA-SHA256")
    .update(`${h}.${p}`)
    .verify(publicKey, Buffer.from(sig, "base64url"));
  expect(ok).toBe(true);
});

test("reuses a token until 5 minutes before it expires, then fetches a new one", async () => {
  const gh = fakeGitHub();
  const creds = { appId: "123", installationId: "1002", privateKey: PEM };
  expect(await installationToken(creds, gh.fetchFn, () => NOW)).toBe("ghs_1");
  expect(
    await installationToken(creds, gh.fetchFn, () => NOW + 54 * 60_000),
  ).toBe("ghs_1");
  expect(gh.calls).toHaveLength(1);
  expect(
    await installationToken(creds, gh.fetchFn, () => NOW + 56 * 60_000),
  ).toBe("ghs_2");
});

test("a refused exchange throws with GitHub's status and message", async () => {
  const gh = fakeGitHub([404, { message: "Not Found" }]);
  await expect(
    installationToken(
      { appId: "123", installationId: "1003", privateKey: PEM },
      gh.fetchFn,
      () => NOW,
    ),
  ).rejects.toThrow("GitHub app token failed (404): Not Found");
});
