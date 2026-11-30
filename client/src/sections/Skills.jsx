import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import SectionHeading from '../components/SectionHeading.jsx';
import { useApi } from '../hooks/useApi.js';
import { fadeUp, viewportOnce } from '../utils/motion.js';

/*
  "A stack chosen for reliability, not novelty." — the stack as a manifest.
  Left: a stack.json code panel. Right: categories; hovering/focusing one
  highlights its block and shows a plain-English line for non-technical
  clients. Data comes from Admin → Skills (grouped by category).
*/
const fallback = {
  Backend: ['PHP', 'Laravel 8–12', 'CodeIgniter', 'Node.js', 'Express.js'],
  Frontend: ['React.js', 'Next.js', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS'],
  Database: ['MongoDB', 'MySQL', 'Redis'],
  'APIs & Integrations': ['REST API', 'WebSockets', 'Payment APIs', 'Shopify APIs', 'Third-party APIs'],
  'DevOps / Cloud': ['Git', 'Linux', 'Railway', 'AWS', 'Deployment', 'Server Management'],
  AI: ['AI API Integration', 'AI Automation', 'AI-powered SaaS', 'LLM-based Applications'],
};

// Plain-English explanation per category (unknown categories fall back to the list)
const PLAIN = {
  Backend: 'The engine room: business logic, auth, payments and queues — the part that must never go down.',
  Frontend: 'Fast, accessible interfaces your users actually enjoy using.',
  Database: 'Data models that stay quick at 10× the rows you have today.',
  'APIs & Integrations': 'Making your tools talk: payment gateways, Shopify, CRMs, webhooks and real-time sockets.',
  'DevOps / Cloud': 'Boring (the good kind) deployments, monitoring, and servers that stay patched.',
  AI: 'LLM features that earn their cost: automation, assistants and smart workflows.',
};

const keyOf = (c) => c.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

export default function Skills() {
  const { data } = useApi('/skills');
  const grouped = useMemo(
    () => (data?.length
      ? data.reduce((acc, s) => { (acc[s.category] ||= []).push(s.name); return acc; }, {})
      : fallback),
    [data]
  );
  const cats = Object.keys(grouped);
  const [active, setActive] = useState(null);
  const current = grouped[active] ? active : cats[0];

  return (
    <section id="skills" className="scroll-mt-20 border-y border-white/5 bg-white/[0.02] py-24">
      <div className="container-x">
        <SectionHeading label="Skills" title="A stack chosen for reliability, not novelty." />

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.pre
            variants={fadeUp} initial="hidden" whileInView="show" viewport={viewportOnce}
            className="code-panel self-start whitespace-pre-wrap break-words p-6"
            aria-label="Technology stack as JSON"
          >
            <code>
              <span className="text-slate-500">{'// stack.json'}</span>{'\n'}
              <span className="text-slate-400">{'{'}</span>{'\n'}
              {cats.map((c, ci) => {
                const on = c === current;
                return (
                  <span
                    key={c}
                    onMouseEnter={() => setActive(c)}
                    className={`-mx-2 block cursor-default rounded px-2 transition-colors ${on ? 'bg-accent/10' : ''}`}
                  >
                    {'  '}<span className={on ? 'text-accent-soft' : 'text-slate-300'}>"{keyOf(c)}"</span>
                    <span className="text-slate-500">: [</span>
                    {grouped[c].map((t, i) => (
                      <span key={t}>
                        <span className={on ? 'text-emerald-400' : 'text-slate-400'}>"{t}"</span>
                        {i < grouped[c].length - 1 && <span className="text-slate-600">, </span>}
                      </span>
                    ))}
                    <span className="text-slate-500">]</span>{ci < cats.length - 1 && <span className="text-slate-600">,</span>}{'\n'}
                  </span>
                );
              })}
              <span className="text-slate-400">{'}'}</span>
            </code>
          </motion.pre>

          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewportOnce} className="flex flex-col gap-2">
            {cats.map((c) => {
              const on = c === current;
              return (
                <button
                  key={c}
                  type="button"
                  onMouseEnter={() => setActive(c)}
                  onFocus={() => setActive(c)}
                  onClick={() => setActive(c)}
                  aria-expanded={on}
                  className={`card px-5 py-4 text-left transition-all ${on ? '!border-accent/40 shadow-glow' : 'hover:!border-white/15'}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-semibold uppercase tracking-widest ${on ? 'text-accent' : 'text-slate-300'}`}>{c}</span>
                    <span className="font-mono text-xs text-slate-500">{grouped[c].length} tools</span>
                  </div>
                  <div className={`grid transition-all duration-300 ${on ? 'mt-3 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                    <div className="overflow-hidden">
                      <p className="text-sm text-slate-400">{PLAIN[c] || grouped[c].join(', ')}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {grouped[c].map((t) => <span key={t} className="chip">{t}</span>)}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
