import { VALUES } from "@/lib/content";
import aboutImage from "@/assets/about-studio.jpeg.asset.json";


export const About = () => (
  <section id="about" className="bg-ink py-24 text-white lg:py-32" data-testid="about-section">
    <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <p className="eyebrow">About Zylo AI Lab</p>
        <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Custom engineering meets plug-and-play AI.</h2>
        <p className="mt-6 leading-relaxed text-slate-300" data-testid="about-copy">
          Zylo AI Lab is a Bengaluru-based AI product and digital transformation studio empowering ambitious and growing businesses
          worldwide. We combine custom engineering with plug-and-play AI solutions. From high-converting web and mobile applications
          to AI-generated creatives, 24/7 voice and chat agents, and intelligent workflow automation, we help businesses attract
          customers, convert leads faster, and scale efficiently.
        </p>
        <div className="mt-10 space-y-4">
          {VALUES.map((v, i) => (
            <div key={v.title} className="flex gap-5 rounded-xl border border-white/10 p-5" data-testid={`core-value-${i}`}>
              <span className="font-mono text-sm text-aqua">0{i + 1}</span>
              <div>
                <h3 className="text-lg font-semibold">{v.title}</h3>
                <p className="mt-1 text-sm text-slate-400">{v.copy}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="relative lg:col-span-6">
        <img src={aboutImage.url} alt="Zylo AI Lab studio in Bengaluru" width={1264} height={848} loading="lazy" decoding="async" className="h-full min-h-[320px] w-full rounded-2xl border border-white/10 object-cover" />
        <div className="absolute bottom-5 left-5 rounded-xl border border-white/15 bg-ink/80 px-4 py-3 backdrop-blur-xl">
          <p className="font-mono text-[11px] uppercase tracking-widest text-aqua">Based in</p>
          <p className="font-display text-lg">Bengaluru, India</p>
        </div>
      </div>
    </div>
  </section>
);
