import { buttonVariants } from "@/components/ui/button";
import { Missing } from "@/components/admin/missing";
import { adminConfig } from "@/lib/admin/config";
import { signInAction } from "../actions";

export default function SignInPage() {
  const cfg = adminConfig().signIn;
  return (
    <>
      <h1 className="text-hero font-bold tracking-tight">Sign in</h1>
      <p className="mt-4 text-body-fluid text-muted-foreground">
        Only the site owner can sign in.
      </p>
      <div className="mt-8">
        {cfg.ok ? (
          <form action={signInAction}>
            <button
              type="submit"
              className={buttonVariants({
                variant: "outline",
                className: "h-11 px-5 text-sm",
              })}
            >
              Sign in with GitHub
            </button>
          </form>
        ) : (
          <Missing what="Sign-in" vars={cfg.missing} />
        )}
      </div>
    </>
  );
}
