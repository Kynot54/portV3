import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isAdminLogin } from "@/lib/admin/auth-rules";

/**
 * The admin is invisible to anyone but Kyle: every /admin route except the
 * sign-in page answers with the site's 404 unless the session is his. Pages
 * and server actions check again (requireAdmin), so this is the first wall,
 * not the only one.
 */
export const proxy = auth((req) => {
  if (req.nextUrl.pathname === "/admin/sign-in") return NextResponse.next();
  if (isAdminLogin(req.auth?.login)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/_not-found-admin", req.url));
});

export const config = { matcher: ["/admin", "/admin/:path*"] };
