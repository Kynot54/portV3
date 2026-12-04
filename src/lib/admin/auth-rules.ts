/** The one GitHub account allowed into the admin (ADMIN_GITHUB_LOGIN). */
export function isAdminLogin(
  login: string | null | undefined,
  env: Record<string, string | undefined> = process.env,
): boolean {
  const admin = env.ADMIN_GITHUB_LOGIN?.trim().toLowerCase();
  return !!admin && login?.trim().toLowerCase() === admin;
}
