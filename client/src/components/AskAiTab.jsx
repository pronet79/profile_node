import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Sparkles, X, ExternalLink, MessageSquare, Search, Gem, Bot } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext.jsx';
import { api } from '../services/api.js';

/*
  "Ask AI about me" — a vertical tab fixed to the right edge of the page.
  Clicking it slides out a panel that opens ChatGPT, Claude, Gemini or
  Perplexity in a new tab with your question already typed in. The question
  itself is not shown in the panel — it is only sent to the chosen AI.

  Everything is controlled from Admin → Settings → "Ask AI about me"
  (on/off, tab label, heading, intro, the question, which assistants show).

  Gemini's own app can't receive a pre-filled question, so — like most
  sites with this feature — the Gemini button opens Google's AI Mode
  (powered by Gemini) with the question typed in.

  Logos: to show official logos, put image files in client/public/ai-logos/
  named chatgpt.svg, claude.svg, gemini.svg, perplexity.svg (download them
  from each company's press/brand page). Until then a neutral icon is shown.

  Open it from anywhere: window.dispatchEvent(new Event('open-ask-ai'))
*/
export const openAskAi = () => window.dispatchEvent(new Event('open-ask-ai'));

const PROVIDERS = [
  { id: 'chatgpt', name: 'ChatGPT', note: 'by OpenAI', color: '#10a37f', Icon: MessageSquare, url: (q) => `https://chatgpt.com/?q=${q}` },
  { id: 'claude', name: 'Claude', note: 'by Anthropic', color: '#d97757', Icon: Bot, url: (q) => `https://claude.ai/new?q=${q}` },
  { id: 'gemini', name: 'Gemini', note: 'via Google AI Mode', color: '#4f86f7', Icon: Gem, url: (q) => `https://www.google.com/search?udm=50&q=${q}` },
  { id: 'perplexity', name: 'Perplexity', note: 'searches & cites', color: '#20808d', Icon: Search, url: (q) => `https://www.perplexity.ai/search?q=${q}` },
];

const track = (name) => {
  try {
    api.post('/analytics/track', { type: 'event', name: `ask_ai:${name}`, path: window.location.pathname }).catch(() => {});
  } catch { /* never block the click */ }
};

function ProviderLogo({ p }) {
  const [failed, setFailed] = useState(false);
  const { Icon } = p;
  if (failed) {
    return (
      <span className="grid h-11 w-11 place-items-center rounded-xl text-white" style={{ background: p.color }}>
        <Icon className="h-5 w-5" />
      </span>
    );
  }
  return (
    <span className="grid h-11 w-11 place-items-center overflow-hidden rounded-xl bg-white">
      <img src={`/ai-logos/${p.id}.svg`} alt="" className="h-7 w-7 object-contain" onError={() => setFailed(true)} />
    </span>
  );
}

export default function AskAiTab() {
  const { askAi } = useSettings();
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const closeRef = useRef(null);
  const tabRef = useRef(null);
  const { pathname } = useLocation();

  const cfg = askAi || {};
  const enabled = cfg.enabled !== false;
  const providers = PROVIDERS.filter((p) => cfg.providers?.[p.id] !== false);
  const prompt = (cfg.prompt || '').trim();

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener('open-ask-ai', onOpen);
    return () => window.removeEventListener('open-ask-ai', onOpen);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    track('open');
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => closeRef.current?.focus(), 80);
    return () => { window.removeEventListener('keydown', onKey); clearTimeout(t); tabRef.current?.focus({ preventScroll: true }); };
  }, [open]);

  if (!enabled || !providers.length || prompt.length < 20) return null;

  const q = encodeURIComponent(prompt);

  return (
    <>
      {/* ---------- the right-edge tab ---------- */}
      <motion.button
        ref={tabRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={cfg.tabLabel || 'Ask AI about me'}
        initial={{ x: 60 }}
        animate={{ x: open ? 60 : 0 }}
        whileHover={reduce ? undefined : { x: -4 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        className="no-print group fixed right-0 top-1/2 z-[70] -translate-y-1/2 overflow-hidden rounded-l-xl bg-gradient-to-b from-accent to-accent-soft py-4 pl-2.5 pr-2 text-white shadow-glow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:py-5 sm:pl-3"
      >
        {!reduce && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-full h-full animate-[askShine_3.5s_ease-in-out_infinite] bg-gradient-to-b from-transparent via-white/35 to-transparent"
          />
        )}
        <span className="relative flex flex-col items-center gap-2">
          <Sparkles className="h-4 w-4 shrink-0 transition-transform group-hover:rotate-12" />
          <span className="text-[12px] font-semibold tracking-wide sm:text-[13px]" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
            {cfg.tabLabel || 'Ask AI about me'}
          </span>
        </span>
      </motion.button>

      {/* ---------- slide-out panel ---------- */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="ask-ai-overlay"
              className="fixed inset-0 z-[84] bg-black/50 backdrop-blur-[2px]"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              key="ask-ai-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="ask-ai-title"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 34 }}
              className="fixed right-0 top-0 z-[85] flex h-full w-full max-w-[400px] flex-col border-l border-white/10 bg-ink-900 shadow-2xl"
            >
              <div className="relative overflow-hidden border-b border-white/5 px-6 pb-6 pt-6">
                <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/25 blur-3xl" />
                <div className="relative flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-accent-soft">
                      <Sparkles className="h-3 w-3" /> Independent opinion
                    </span>
                    <h2 id="ask-ai-title" className="mt-3 text-2xl font-bold text-white">{cfg.heading || 'Ask AI about Pradosh'}</h2>
                    {cfg.intro && <p className="mt-2 text-sm text-slate-400">{cfg.intro}</p>}
                  </div>
                  <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 text-slate-400 transition-colors hover:border-white/25 hover:text-white">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Choose an assistant</p>
                <ul className="mt-3 grid grid-cols-2 gap-3">
                  {providers.map((p, i) => (
                    <motion.li key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.05 }}>
                      <a
                        href={p.url(q)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => track(p.id)}
                        className="group flex h-full flex-col items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:bg-accent/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                        aria-label={`Ask ${p.name} about me (opens in a new tab)`}
                      >
                        <ProviderLogo p={p} />
                        <span>
                          <span className="flex items-center gap-1.5 font-semibold text-white">
                            {p.name} <ExternalLink className="h-3 w-3 text-slate-500 transition-colors group-hover:text-accent-soft" />
                          </span>
                          <span className="text-[11px] text-slate-500">{p.note}</span>
                        </span>
                      </a>
                    </motion.li>
                  ))}
                </ul>

              </div>

              <p className="border-t border-white/5 px-6 py-4 text-[11px] leading-relaxed text-slate-500">
                Opens in a new tab with a question about my work already typed in. Answers are written by the AI you choose, not by me, and may contain mistakes.
              </p>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
