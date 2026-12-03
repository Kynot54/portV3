import { oauthSignature, oauthHeader, postToX } from "@/lib/admin/x";

// X's documented example ("Creating a signature").
const EXAMPLE = {
  method: "POST",
  url: "https://api.twitter.com/1.1/statuses/update.json",
  params: {
    include_entities: "true",
    status: "Hello Ladies + Gentlemen, a signed OAuth request!",
    oauth_consumer_key: "xvz1evFS4wEEPTGEFPHBog",
    oauth_nonce: "kYjzVBB8Y0ZFabxSWbWovY3uYSQ2pTgmZeNu2VS4cg",
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: "1318622958",
    oauth_token: "370773112-GmHxMAgYyLbNEtIKZeRNFsMKPR9EyMZeS9weJAEb",
    oauth_version: "1.0",
  },
  consumerSecret: "kAcSOqF21Fu85e7zjz7ZN2U4ZRhfV3WpwPAoE3Z7kBw",
  tokenSecret: "LswwdoUaIvS8ltyTt5jkRh4J50vUPVVHtR2YPi5kE",
};

test("the signature matches X's published example", () => {
  expect(
    oauthSignature(
      EXAMPLE.method,
      EXAMPLE.url,
      EXAMPLE.params,
      EXAMPLE.consumerSecret,
      EXAMPLE.tokenSecret,
    ),
  ).toBe("hCtSmYh+iHYCEqBWrE7C7hYmtUk=");
});

const creds = {
  apiKey: "ck",
  apiSecret: "cs",
  accessToken: "at",
  accessSecret: "as",
};

test("the header carries every oauth field, percent-encoded", () => {
  const h = oauthHeader("POST", "https://api.x.com/2/tweets", creds, {
    nonce: "n/1",
    timestamp: "100",
  });
  expect(h).toMatch(/^OAuth /);
  for (const k of [
    'oauth_consumer_key="ck"',
    'oauth_nonce="n%2F1"',
    'oauth_signature_method="HMAC-SHA1"',
    'oauth_timestamp="100"',
    'oauth_token="at"',
    'oauth_version="1.0"',
    "oauth_signature=",
  ])
    expect(h).toContain(k);
});

test("postToX sends the text as JSON and returns the post URL", async () => {
  const calls: [string, RequestInit][] = [];
  const fetchFn = async (url: string, init: RequestInit) => {
    calls.push([url, init]);
    return new Response(JSON.stringify({ data: { id: "123", text: "hi" } }), {
      status: 201,
    });
  };
  const r = await postToX("hi", creds, fetchFn as typeof fetch);
  expect(r).toEqual({ ok: true, url: "https://x.com/i/web/status/123" });
  const [url, init] = calls[0];
  expect(url).toBe("https://api.x.com/2/tweets");
  expect(init.method).toBe("POST");
  expect(JSON.parse(init.body as string)).toEqual({ text: "hi" });
  const headers = new Headers(init.headers);
  expect(headers.get("content-type")).toBe("application/json");
  expect(headers.get("authorization")).toMatch(/^OAuth /);
});

test("an X error comes back in plain words, not thrown", async () => {
  const fetchFn = async () =>
    new Response(
      JSON.stringify({ title: "Forbidden", detail: "You are not permitted." }),
      { status: 403 },
    );
  const r = await postToX("hi", creds, fetchFn as unknown as typeof fetch);
  expect(r).toEqual({
    ok: false,
    error: "X refused the post (403): You are not permitted.",
  });
});
