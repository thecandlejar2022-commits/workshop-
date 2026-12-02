import { Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, LoaderCircle, LockKeyhole } from "lucide-react";
import { adminLogin } from "@backend";
import { Button } from "@/components/ui/button";

export function AdminLogin({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await adminLogin({ data: { password } });
      setPassword("");
      await router.invalidate();
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-width py-16">
      <form className="form-panel max-w-md mx-auto" onSubmit={handleSubmit} noValidate>
        <h2 className="flex items-center gap-2">
          <LockKeyhole size={22} /> Admin Portal
        </h2>
        <p>Sign in to manage workshop registrations and venues.</p>
        {configured ? (
          <>
            <div className="field">
              <label htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "admin-password-error" : undefined}
                autoFocus
              />
              {error && (
                <span className="field-error" id="admin-password-error" role="alert">
                  {error}
                </span>
              )}
            </div>
            <Button
              type="submit"
              variant="candle"
              size="editorial"
              className="w-full mt-5 rounded-full"
              disabled={busy || !password}
            >
              {busy ? (
                <>
                  <LoaderCircle className="animate-spin" /> Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </>
        ) : (
          <div className="demo-note" role="alert">
            Admin access is not configured. Set <code>ADMIN_PASSWORD</code> (at least 8 characters)
            in the server environment or <code>.env</code> file, then restart the server.
          </div>
        )}
        <Button variant="link" className="text-sage-dark px-0 mt-3" asChild>
          <Link to="/">
            <ArrowLeft size={14} /> Back to website
          </Link>
        </Button>
      </form>
    </div>
  );
}
