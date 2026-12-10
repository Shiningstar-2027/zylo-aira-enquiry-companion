import { useState, type ChangeEvent, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";

const EMPTY = { current: "", next: "", confirm: "" };
const field = "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-hidden focus:border-aqua";

export const SettingsDialog = ({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) => {
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof typeof EMPTY) => (e: ChangeEvent<HTMLInputElement>) => setF((v) => ({ ...v, [k]: e.target.value }));
  const close = (o: boolean) => { if (!o) { setF(EMPTY); setErr(""); } onOpenChange(o); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (f.next.length < 8) return setErr("New password must be at least 8 characters.");
    if (f.next !== f.confirm) return setErr("New passwords do not match.");
    if (f.next === f.current) return setErr("New password must be different from the current one");
    setBusy(true); setErr("");
    try {
      const { data: userData } = await supabase.auth.getUser();
      const email = userData.user?.email;
      if (!email) throw new Error("Please sign in again.");
      // The current password must be correct before a new one is accepted.
      const { error: checkError } = await supabase.auth.signInWithPassword({ email, password: f.current });
      if (checkError) throw new Error("Current password is incorrect");
      const { error } = await supabase.auth.updateUser({ password: f.next });
      if (error) throw new Error(error.message);
      toast.success("Password updated");
      close(false);
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Could not update the password.");
    } finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-md rounded-2xl" data-testid="settings-dialog">
        <DialogHeader>
          <p className="eyebrow">Settings</p>
          <DialogTitle className="font-display text-xl">Change owner password</DialogTitle>
          <DialogDescription>Use at least 8 characters. You'll stay signed in on this device.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3" data-testid="change-password-form">
          <input type="password" required aria-label="Current password" placeholder="Current password" value={f.current} onChange={set("current")} className={field} data-testid="current-password-input" />
          <input type="password" required aria-label="New password" placeholder="New password" value={f.next} onChange={set("next")} className={field} data-testid="new-password-input" />
          <input type="password" required aria-label="Confirm new password" placeholder="Confirm new password" value={f.confirm} onChange={set("confirm")} className={field} data-testid="confirm-password-input" />
          {err && <p className="text-sm text-red-600" data-testid="change-password-error">{err}</p>}
          <button disabled={busy} data-testid="change-password-submit-btn"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-aqua py-2.5 text-sm font-semibold text-ink disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} Update password
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
