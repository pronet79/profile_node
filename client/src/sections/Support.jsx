import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Rocket, Wrench, LifeBuoy, Clock } from 'lucide-react';
import { useSettings } from '../context/SettingsContext.jsx';
import { fadeUp, viewportOnce } from '../utils/motion.js';
import { resolveAvailability, whatsappLink } from '../utils/availability.js';
import WhatsAppIcon from '../components/WhatsAppIcon.jsx';

/*
  "Have a Project in Mind?" — mid-page call to action.

  Design: a card with a slowly rotating violet gradient border, a dotted grid
  and a glow. Instead of a second generic "contact me" block (Contact already
  does that), it offers three starting points. Clicking one scrolls to the
  Contact form and PRE-FILLS it (project type + an opening line), so the
  visitor starts halfway done.

  Heading/text: Admin → Settings → "Have a Project in Mind?" CTA.
  Status line: Admin → Settings → Availability. WhatsApp: Admin → Settings → WhatsApp.
*/

export const prefillBrief = (detail) => {
  window.dispatchEvent(new CustomEvent('prefill-brief', { detail }));
  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const STARTS = [
  {
    icon: Rocket,
    title: 'Build something new',
    text: 'A SaaS, ERP, Shopify app or AI product — from idea to launch.',
    prefill: { projectType: 'SaaS', message: "I'd like to build a new product: " },
  },
  {
    icon: Wrench,
    title: 'Fix or speed up an app',
    text: 'Slow, buggy or half-finished? I audit it, then stabilise it.',
    prefill: { projectType: 'Other', message: 'I have an existing app that needs fixing / speeding up: ' },
  },
  {
    icon: LifeBuoy,
    title: 'Ongoing support',
    text: 'A senior developer on call for features, maintenance and upgrades.',
    prefill: { projectType: 'Other', timeline: 'Ongoing / retainer', message: "I'm looking for ongoing development support for: " },
  },
];

export default function Support() {
  const s = useSettings();
  const reduce = useReducedMotion();
  const heading = s.projectCtaHeading || 'Have a Project in Mind?';
  const text = s.projectCtaText || "Tell me what you're building and I'll reply within 24 hours with questions, a rough approach and an honest answer on whether I'm the right fit.";
  const a = resolveAvailability(s.availability);
  const wa = whatsappLink(s.whatsapp);

  return (
    <section id="start-project" className="scroll-mt-20 py-24">
      <div className="container-x">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewportOnce} className="relative rounded-[28px] bg-gradient-to-br from-accent/40 via-white/10 to-accent/20 p-[1.5px] shadow-glow">
          {/* rotating gradient border */}
          <div className="absolute inset-0 overflow-hidden rounded-[28px]" aria-hidden="true">
            <motion.div
              className="absolute left-1/2 top-1/2 h-[200%] w-[200%] -translate-x-1/2 -translate-y-1/2"
              style={{ background: 'conic-gradient(from 0deg, transparent 0deg, #7c5cff 50deg, #c4b5ff 90deg, #7c5cff 130deg, transparent 180deg, transparent 360deg)' }}
              animate={reduce ? undefined : { rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            />
          </div>

          <div className="relative overflow-hidden rounded-[26.5px] bg-ink-900">
            {/* dotted grid + glow */}
            <div
              className="pointer-events-none absolute inset-0 opacity-40"
              style={{ backgroundImage: 'radial-gradient(rgba(157,134,255,0.25) 1px, transparent 1px)', backgroundSize: '22px 22px', maskImage: 'radial-gradient(ellipse at top left, black 30%, transparent 75%)' }}
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-accent/25 blur-[100px]" aria-hidden="true" />

            <div className="relative grid gap-10 p-8 sm:p-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
              <div>
                <span className={`chip gap-2 ${a.style.ring}`}>
                  <span className={`h-2 w-2 rounded-full ${a.style.dot}`} /> {a.message}{a.next ? ` · ${a.next}` : ''}
                </span>
                <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                  {heading.replace(/\?$/, '')}
                  {heading.endsWith('?') && <span className="text-accent">?</span>}
                </h2>
                <p className="mt-4 max-w-lg text-slate-400">{text}</p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a href="#contact" className="btn-primary">Start a Project <ArrowRight className="h-4 w-4" /></a>
                  {wa && (
                    <a href={wa} target="_blank" rel="noopener noreferrer" className="btn border border-[#25D366]/40 bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366] hover:text-white">
                      <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                    </a>
                  )}
                </div>
                <p className="mt-5 flex items-center gap-2 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-accent" /> {a.responseTime} · Free first call · NDA on request
                </p>
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">Pick a starting point</p>
                <ul className="space-y-3">
                  {STARTS.map(({ icon: Icon, title, text: t, prefill }, i) => (
                    <motion.li
                      key={title}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.1 + i * 0.1 }}
                    >
                      <button
                        type="button"
                        onClick={() => prefillBrief(prefill)}
                        className="group flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:bg-accent/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent transition-colors group-hover:bg-accent group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold text-white">{title}</span>
                          <span className="block text-sm text-slate-400">{t}</span>
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-500 transition-all group-hover:translate-x-1 group-hover:text-accent" />
                      </button>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
