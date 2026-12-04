import { isAdminLogin } from "@/lib/admin/auth-rules";

test("only the configured GitHub login is an admin, case-insensitively", () => {
  const env = { ADMIN_GITHUB_LOGIN: "Kynot54" };
  expect(isAdminLogin("kynot54", env)).toBe(true);
  expect(isAdminLogin("Kynot54", env)).toBe(true);
  expect(isAdminLogin("someone-else", env)).toBe(false);
  expect(isAdminLogin(undefined, env)).toBe(false);
});

test("with no admin configured, nobody is an admin", () => {
  expect(isAdminLogin("Kynot54", {})).toBe(false);
  expect(isAdminLogin("", { ADMIN_GITHUB_LOGIN: "" })).toBe(false);
});
