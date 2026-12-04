import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { isAdminLogin } from "@/lib/admin/auth-rules";

declare module "next-auth" {
  interface Session {
    login?: string;
  }
}

/**
 * GitHub sign-in for the admin. Only ADMIN_GITHUB_LOGIN gets a session; the
 * session lives in an encrypted cookie (no database). Env: AUTH_SECRET,
 * AUTH_GITHUB_ID, AUTH_GITHUB_SECRET, ADMIN_GITHUB_LOGIN.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/admin/sign-in", error: "/admin/sign-in" },
  callbacks: {
    signIn: ({ profile }) => isAdminLogin(profile?.login as string | undefined),
    jwt: ({ token, profile }) => {
      if (profile?.login) token.login = profile.login as string;
      return token;
    },
    session: ({ session, token }) => {
      session.login = token.login as string | undefined;
      return session;
    },
  },
});
