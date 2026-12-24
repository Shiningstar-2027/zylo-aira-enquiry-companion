import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/site/Logo";

export const Route = createFileRoute("/reset-password")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Choose a new password — Zylo AI Lab" },
      { name: "description", content: "Choose a new password for the Zylo AI Lab owner dashboard." },
      { property: "og:title", content: "Choose a new password — Zylo AI Lab" },
      { property: "og:description", content: "Choose a new password for the Zylo AI Lab owner dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

const field = "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-hidden placeholder:text-slate-500 focus:border-aqua";

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setErr("Use at least 8 characters.");
    if (password !== confirm) return setErr("Passwords do not match.");
    setBusy(true); setErr("");
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      setBusy(false);
      return setErr("This reset link has expired. Request a new one from the sign-in page.");
    }
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setErr(error.message);
    void navigate({ to: "/admin", replace: true });
  };

  return (
    <div className="grain relative grid min-h-screen place-items-center bg-ink px-5 py-10">
      <div className="grid-lines pointer-events-none absolute inset-0" />
      <form onSubmit={submit} className="reveal relative w-full max-w-sm rounded-2xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xl">
        <Link to="/"><Logo /></Link>
        <p className="eyebrow mt-10">Owner Dashboard</p>
        <h1 className="mt-2 text-2xl font-semibold text-white">Choose a new password</h1>
        <div className="mt-8 space-y-4">
          <input type="password" required autoComplete="new-password" aria-label="New password" placeholder="New password (8+ characters)" value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
          <input type="password" required autoComplete="new-password" aria-label="Confirm new password" placeholder="Confirm new password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={field} />
        </div>
        {err && <p className="mt-4 text-sm text-red-400">{err}</p>}
        <button disabled={busy} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-aqua py-3 font-semibold text-ink disabled:opacity-60">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Save password
        </button>
        <Link to="/auth" className="mt-6 block text-sm text-slate-300 hover:text-aqua">Back to sign in</Link>
      </form>
    </div>
  );
}
