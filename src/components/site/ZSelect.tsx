import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const THEMES = {
  dark: {
    trigger: "h-auto rounded-xl border-white/10 bg-white/[0.04] px-4 py-3 text-white data-[placeholder]:text-slate-500 focus:ring-0 focus-visible:ring-0 focus:border-aqua data-[state=open]:border-aqua [&>svg]:text-aqua [&>svg]:opacity-100",
    content: "z-[60] rounded-xl border-white/10 bg-ink text-white shadow-2xl",
    item: "rounded-lg py-2.5 pl-3 text-slate-200 focus:bg-aqua/15 focus:text-white data-[state=checked]:text-aqua cursor-pointer",
  },
  light: {
    trigger: "h-auto rounded-lg border-slate-200 bg-white px-3 py-2 text-ink focus:ring-0 focus-visible:ring-0 focus:border-aqua data-[state=open]:border-aqua [&>svg]:text-aqua [&>svg]:opacity-100",
    content: "z-[60] rounded-xl border-slate-200 bg-white text-ink shadow-xl",
    item: "rounded-lg py-2 pl-3 focus:bg-aqua/10 focus:text-ink data-[state=checked]:font-semibold cursor-pointer",
  },
};

type ZSelectProps = {
  value: string; onChange: (value: string) => void; options: string[];
  placeholder?: string; theme?: "dark" | "light"; testid: string;
};

export const ZSelect = ({ value, onChange, options, placeholder, theme = "dark", testid }: ZSelectProps) => {
  const t = THEMES[theme];
  return (
    <Select {...(value ? { value } : {})} onValueChange={onChange} key={value ? "set" : "empty"}>
      <SelectTrigger className={t.trigger} data-testid={testid}><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent className={t.content}>
        {options.map((o) => (
          <SelectItem key={o} value={o} className={t.item} data-testid={`${testid}-option-${slug(o)}`}>{o}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
