import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2, Lock, MailCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/site/Logo";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Owner sign in — Zylo AI Lab" },
      { name: "description", content: "Sign in to the Zylo AI Lab owner dashboard." },
      { property: "og:title", content: "Owner sign in — Zylo AI Lab" },
      { property: "og:description", content: "Sign in to the Zylo AI Lab owner dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signin" | "setup" | "forgot";
const field = "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-hidden placeholder:text-slate-500 focus:border-aqua";

const COPY: Record<Mode, { title: string; hint: string; button: string }> = {
  signin: { title: "Sign in", hint: "", button: "Sign in" },
  setup: {
    title: "Set up owner access",
    hint: "First visit after the move? Enter the owner email and choose a new password. We'll email a link to confirm it's you.",
    button: "Send confirmation link",
  },
  forgot: { title: "Reset password", hint: "We'll email you a link to choose a new password.", button: "Send reset link" },
};

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [sent, setSent] = useState("");

  // Already signed in (for example after the email confirmation link): go straight to the dashboard.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  const switchMode = (m: Mode) => { setMode(m); setErr(""); setSent(""); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr(""); setSent("");
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw new Error(error.message === "Invalid login credentials" ? "Invalid email or password" : error.message);
        void navigate({ to: "/admin", replace: true });
      } else if (mode === "setup") {
        if (password.length < 8) throw new Error("Use at least 8 characters for the password.");
        const { error } = await supabase.auth.signUp({
          email, password, options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (error) throw new Error(error.message);
        setSent(`Check ${email} for a confirmation link. If this email already has access, use "Forgot password" instead.`);
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw new Error(error.message);
        setSent(`If ${email} has access, a reset link is on its way.`);
      }
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  };

  const copy = COPY[mode];
  return (
    <div className="grain relative grid min-h-screen place-items-center bg-ink px-5 py-10" data-testid="admin-login-page">
      <div className="grid-lines pointer-events-none absolute inset-0" />
      <form onSubmit={submit} className="reveal relative w-full max-w-sm rounded-2xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xl" data-testid="admin-login-form">
        <Link to="/"><Logo /></Link>
        <p className="eyebrow mt-10">Owner Dashboard</p>
        <h1 className="mt-2 text-2xl font-semibold text-white">{copy.title}</h1>
        {copy.hint && <p className="mt-3 text-sm text-slate-300">{copy.hint}</p>}
        <div className="mt-8 space-y-4">
          <input type="email" required autoComplete="email" aria-label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} data-testid="admin-login-email-input" />
          {mode !== "forgot" && (
            <input type="password" required autoComplete={mode === "setup" ? "new-password" : "current-password"}
              aria-label={mode === "setup" ? "New password" : "Password"} placeholder={mode === "setup" ? "New password (8+ characters)" : "Password"}
              value={password} onChange={(e) => setPassword(e.target.value)} className={field} data-testid="admin-login-password-input" />
          )}
        </div>
        {err && <p className="mt-4 text-sm text-red-400" data-testid="admin-login-error">{err}</p>}
        {sent && (
          <p className="mt-4 flex gap-2 rounded-xl border border-aqua/40 bg-aqua/10 p-3 text-sm text-slate-100" data-testid="admin-login-sent">
            <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-aqua" />{sent}
          </p>
        )}
        <button disabled={busy} data-testid="admin-login-submit-btn"
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-aqua py-3 font-semibold text-ink transition-transform duration-200 hover:-translate-y-0.5 disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />} {copy.button}
        </button>
        <div className="mt-6 flex flex-col gap-2 text-sm text-slate-300">
          {mode !== "signin" && <button type="button" onClick={() => switchMode("signin")} className="text-left hover:text-aqua">Back to sign in</button>}
          {mode !== "setup" && <button type="button" onClick={() => switchMode("setup")} className="text-left hover:text-aqua">First time here? Set up owner access</button>}
          {mode !== "forgot" && <button type="button" onClick={() => switchMode("forgot")} className="text-left hover:text-aqua">Forgot password?</button>}
        </div>
      </form>
    </div>
  );
}
