import { generateKeyPairSync } from "node:crypto";
import { adminConfig } from "@/lib/admin/config";

const PEM = generateKeyPairSync("rsa", {
  modulusLength: 2048,
}).privateKey.export({ type: "pkcs1", format: "pem" }) as string;

test("with nothing set, every feature names exactly what it is missing", () => {
  const c = adminConfig({});
  expect(c.publish).toEqual({
    ok: false,
    missing: [
      "GITHUB_APP_ID",
      "GITHUB_APP_INSTALLATION_ID",
      "GITHUB_APP_PRIVATE_KEY",
    ],
  });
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

test("publishing takes the GitHub App's IDs and whole private key", () => {
  const c = adminConfig({
    GITHUB_APP_ID: " 123 ",
    GITHUB_APP_INSTALLATION_ID: "456",
    GITHUB_APP_PRIVATE_KEY: PEM,
  });
  expect(c.publish).toEqual({
    ok: true,
    value: { appId: "123", installationId: "456", privateKey: PEM.trim() },
  });
});

test("a private key pasted with literal \\n escapes is turned back into lines", () => {
  const c = adminConfig({
    GITHUB_APP_ID: "123",
    GITHUB_APP_INSTALLATION_ID: "456",
    GITHUB_APP_PRIVATE_KEY: PEM.trim().replace(/\n/g, "\\n"),
  });
  expect(c.publish.ok && c.publish.value.privateKey).toBe(PEM.trim());
});

test("a non-numeric ID or an unreadable key is named, not accepted", () => {
  const c = adminConfig({
    GITHUB_APP_ID: "Iv23abc",
    GITHUB_APP_INSTALLATION_ID: "456",
    GITHUB_APP_PRIVATE_KEY: "-----BEGIN RSA PRIVATE KEY-----\nnope",
  });
  expect(c.publish).toEqual({
    ok: false,
    missing: [
      "GITHUB_APP_ID (must be the App ID, a number; not the Client ID)",
      "GITHUB_APP_PRIVATE_KEY (must be the whole .pem file)",
    ],
  });
});
