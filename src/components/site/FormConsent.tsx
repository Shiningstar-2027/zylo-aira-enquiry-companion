import { Link } from "@tanstack/react-router";

export const FormConsent = ({ dark = false }: { dark?: boolean }) => (
  <p className={`col-span-full text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`} data-testid="form-consent-notice">
    By submitting, you agree to our{" "}
    <Link to="/privacy-policy" className="underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2">Privacy Policy</Link>
    {" "}and{" "}
    <Link to="/terms-and-conditions" className="underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2">Terms &amp; Conditions</Link>.
  </p>
);