import { Instagram, Facebook, Youtube, Linkedin } from "lucide-react";

const LINKS = [
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/zylo_ai_lab/", Icon: Instagram },
  { id: "facebook", label: "Facebook", href: "https://www.facebook.com/profile.php?id=61597173026518", Icon: Facebook },
  { id: "youtube", label: "YouTube", href: "https://www.youtube.com/channel/UCLY086pBwvsSh2BUB5lfWwQ", Icon: Youtube },
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/company/zylo-ai-lab", Icon: Linkedin },
];

export const SocialLinks = ({ prefix, small = false }: { prefix: string; small?: boolean }) => (
  <div className={`flex items-center ${small ? "gap-1 sm:gap-1.5" : "gap-2"}`} data-testid={`${prefix}-social-links`}>
    {LINKS.map(({ id, label, href, Icon }) => (
      <a key={id} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Zylo AI Lab on ${label}`} title={label}
        data-testid={`${prefix}-social-${id}`}
        className={`grid ${small ? "h-7 w-7 sm:h-8 sm:w-8" : "h-9 w-9"} place-items-center rounded-full border border-white/15 text-slate-300 transition-colors duration-200 hover:border-aqua hover:text-aqua`}>
        <Icon className={small ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </a>
    ))}
  </div>
);
