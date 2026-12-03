import { adminConfig } from "@/lib/admin/config";

test("with nothing set, every feature names exactly what it is missing", () => {
  const c = adminConfig({});
  expect(c.publish).toEqual({ ok: false, missing: ["GITHUB_CONTENT_TOKEN"] });
  expect(c.teaser).toEqual({ ok: false, missing: ["ANTHROPIC_API_KEY"] });
  expect(c.linkedin).toEqual({
    ok: false,
    missing: ["LINKEDIN_ACCESS_TOKEN", "LINKEDIN_PERSON_URN"],
  });
  expect(c.x).toEqual({
    ok: false,
    missing: ["X_API_KEY", "X_API_SECRET", "X_ACCESS_TOKEN", "X_ACCESS_SECRET"],
  });
  expect(c.signIn).toEqual({
    ok: false,
    missing: [
      "AUTH_SECRET",
      "AUTH_GITHUB_ID",
      "AUTH_GITHUB_SECRET",
      "ADMIN_GITHUB_LOGIN",
    ],
  });
});

test("one feature configured leaves the others reporting, and values come through", () => {
  const c = adminConfig({
    X_API_KEY: "a",
    X_API_SECRET: "b",
    X_ACCESS_TOKEN: "c",
    X_ACCESS_SECRET: "d",
    LINKEDIN_ACCESS_TOKEN: " ",
  });
  expect(c.x).toEqual({
    ok: true,
    value: { apiKey: "a", apiSecret: "b", accessToken: "c", accessSecret: "d" },
  });
  expect(c.linkedin.ok).toBe(false);
});

test("a person URN without the urn prefix is rejected with the expected shape", () => {
  const c = adminConfig({
    LINKEDIN_ACCESS_TOKEN: "t",
    LINKEDIN_PERSON_URN: "abc123",
  });
  expect(c.linkedin).toEqual({
    ok: false,
    missing: ["LINKEDIN_PERSON_URN (must look like urn:li:person:…)"],
  });
});
