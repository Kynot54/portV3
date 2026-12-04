import { notFound } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { isAdminLogin } from "./auth-rules";

/** For admin pages: the 404 contract again, behind the proxy. */
export async function requireAdmin(): Promise<string> {
  // Request time only: Auth.js re-signs the session token (random values).
  await connection();
  const session = await auth();
  if (!isAdminLogin(session?.login)) notFound();
  return session!.login!;
}

/** For server actions, which are reachable by POST without the page. */
export async function assertAdmin(): Promise<void> {
  const session = await auth();
  if (!isAdminLogin(session?.login)) throw new Error("Not signed in.");
}
