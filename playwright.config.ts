import { generateKeyPairSync } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
/** Signs the e2e admin session cookie (tests/e2e/admin.spec.ts). Test-only. */
export const ADMIN_TEST_SECRET =
  "e2e-only-secret-not-used-anywhere-else-0123456789";

/** A throwaway GitHub App key for e2e; the stub accepts any signed JWT. */
const ADMIN_TEST_APP_KEY = generateKeyPairSync("rsa", { modulusLength: 2048 })
  .privateKey.export({ type: "pkcs1", format: "pem" })
  .toString();

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  webServer: [
    {
      // GitHub, Claude, LinkedIn and X stand-ins for the admin (admin.spec).
      command: "node tests/e2e/admin-stub/server.mjs",
      url: "http://localhost:3199/health",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `npm run build && npm run start -- -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      // Sample posts on, so the Blog exists in e2e (production hides it until a real post).
      env: {
        BLOG_SAMPLES: "1",
        // The media sample project (test builds only, never production).
        WORK_SAMPLES: "1",
        // Contact: Cloudflare's always-pass test site key, a placeholder Cal link
        // (served by stubs in contact.spec), and no real sends.
        NEXT_PUBLIC_TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
        NEXT_PUBLIC_CAL_LINK: "test/30min",
        CONTACT_FAKE_SEND: "1",
        // Services on, with a placeholder consultation link (stubbed like Cal above).
        SERVICES_ENABLED: "true",
        NEXT_PUBLIC_CAL_CONSULT_LINK: "test/consultation",
        // Admin: a test-only session secret and the stub APIs (admin.spec).
        AUTH_SECRET: ADMIN_TEST_SECRET,
        AUTH_TRUST_HOST: "true",
        AUTH_GITHUB_ID: "test",
        AUTH_GITHUB_SECRET: "test",
        ADMIN_GITHUB_LOGIN: "test-admin",
        GITHUB_APP_ID: "1",
        GITHUB_APP_INSTALLATION_ID: "1",
        GITHUB_APP_PRIVATE_KEY: ADMIN_TEST_APP_KEY,
        ADMIN_GITHUB_API: "http://localhost:3199/gh",
        ANTHROPIC_API_KEY: "test",
        ANTHROPIC_BASE_URL: "http://localhost:3199/anthropic",
        LINKEDIN_ACCESS_TOKEN: "test",
        LINKEDIN_PERSON_URN: "urn:li:person:test",
        // Long past, so the expired-token note always shows (admin.spec).
        LINKEDIN_TOKEN_EXPIRES: "2020-01-01",
        ADMIN_LINKEDIN_API: "http://localhost:3199/li",
        X_API_KEY: "test",
        X_API_SECRET: "test",
        X_ACCESS_TOKEN: "test",
        X_ACCESS_SECRET: "test",
        ADMIN_X_API: "http://localhost:3199/x",
      },
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ],
  projects: [
    {
      name: "mobile",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 375, height: 667 },
      },
    },
    {
      name: "tablet",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 768, height: 1024 },
      },
    },
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "webkit-desktop",
      use: {
        ...devices["Desktop Safari"],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "firefox-desktop",
      use: {
        ...devices["Desktop Firefox"],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
});
