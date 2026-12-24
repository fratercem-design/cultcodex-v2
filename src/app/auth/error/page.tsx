import Link from "next/link";

interface PageProps {
  searchParams: Promise<{ error?: string }>;
}

const ERROR_MESSAGES: Record<string, string> = {
  Configuration: "Auth configuration error. Contact the admin.",
  AccessDenied: "Access denied. You may not have permission to sign in.",
  Verification: "The verification link has expired or was already used.",
  OAuthSignin: "Error starting OAuth sign-in. Try again.",
  OAuthCallback: "Error during OAuth callback. Try again.",
  OAuthCreateAccount: "Could not create account. Try again.",
  EmailCreateAccount: "Could not create account. Try again.",
  Callback: "Error in auth callback. Try again.",
  OAuthAccountNotLinked: "This email is already linked to another sign-in method.",
  SessionRequired: "You must be signed in to access this page.",
  Default: "An unexpected auth error occurred.",
};

export default async function AuthErrorPage({ searchParams }: PageProps) {
  const { error } = await searchParams;
  const message = ERROR_MESSAGES[error ?? "Default"] ?? ERROR_MESSAGES.Default;

  return (
    <div className="min-h-screen bg-void flex items-center justify-center px-4">
      <div className="space-y-5 max-w-sm">
        <p className="text-xl font-bold text-ink">Auth error</p>
          <p className="font-display text-xl font-bold text-text-primary">
          Sign-in failed
        </p>
        {error && (
          <p className="font-mono text-[12px] text-text-muted uppercase">
            code: {error}
          </p>
        )}
        <p className="text-sm text-text-muted">{message}</p>
        <div className="flex items-center justify-center gap-4 pt-2">
          <Link
            href="/auth/signin"
            className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
          >
            Try again
          </Link>
          <Link
            href="/"
            className="font-mono text-[12px] text-text-muted hover:text-accent-violet-text transition-colors underline underline-offset-4"
          >
            ← Home
          </Link>
        </div>
      </div>
    </div>
  );
}
