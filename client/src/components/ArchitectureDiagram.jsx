import { Fragment } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/*
  Live system diagram: tiers connected by animated data packets.

  Where the tiers come from (first match wins):
    1. project.architectureFlow  (Admin → Projects → "Architecture flow")
         "Next.js storefront -> Laravel API -> MySQL + Redis -> AWS S3"
         `->` or `→` separates tiers, `+` puts nodes side by side.
    2. project.architecture, if it is written with arrows.
    3. Auto-built from project.technologies (client → server → data → cloud),
       so every project gets a diagram even before you write a flow.
*/
export function parseFlow(text = '') {
  if (!/->|→/.test(text || '')) return null;
  const tiers = text
    .split(/\s*(?:->|→)\s*/)
    .map((tier) => tier.split(/\s*\+\s*/).map((n) => n.trim()).filter(Boolean))
    .filter((t) => t.length);
  return tiers.length >= 2 ? tiers : null;
}

const TIERS = [
  ['Client', /react|next|vue|angular|svelte|html|css|tailwind|javascript|typescript|liquid|flutter|react native|mobile|jquery|bootstrap/i],
  ['Server', /laravel|php|node|express|nest|codeigniter|django|flask|python|java|spring|\.net|go\b|graphql|rest|websocket|socket|api/i],
  ['Data', /mysql|mongo|postgres|redis|sqlite|maria|elastic|firebase|supabase|dynamo/i],
  ['Cloud', /aws|s3|railway|vercel|docker|kubernetes|nginx|linux|gcp|azure|digitalocean|cloudinary|razorpay|stripe|shopify|openai|llm/i],
];

export function tiersFromTech(technologies = []) {
  const buckets = TIERS.map(() => []);
  for (const t of technologies) {
    const i = TIERS.findIndex(([, re]) => re.test(t));
    if (i >= 0 && buckets[i].length < 3) buckets[i].push(t);
  }
  const tiers = buckets.filter((b) => b.length);
  return tiers.length >= 2 ? tiers : null;
}

export function resolveTiers(project = {}) {
  return parseFlow(project.architectureFlow) || parseFlow(project.architecture) || tiersFromTech(project.technologies);
}

function Connector({ index }) {
  const reduce = useReducedMotion();
  return (
    <div className="relative flex h-8 shrink-0 items-center justify-center sm:h-auto sm:w-12 lg:w-16" aria-hidden="true">
      <span className="h-full w-px bg-gradient-to-b from-accent/50 to-accent/10 sm:h-px sm:w-full sm:bg-gradient-to-r" />
      {!reduce && (
        <>
          <motion.span
            className="absolute hidden h-2 w-2 rounded-full bg-accent shadow-glow sm:block"
            animate={{ left: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: index * 0.35, ease: 'easeInOut' }}
          />
          <motion.span
            className="absolute h-2 w-2 rounded-full bg-accent shadow-glow sm:hidden"
            animate={{ top: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: index * 0.35, ease: 'easeInOut' }}
          />
        </>
      )}
    </div>
  );
}

export default function ArchitectureDiagram({ project, tiers: given, className = '', compact = false }) {
  const tiers = given || resolveTiers(project);
  if (!tiers) return null;

  return (
    <figure className={`rounded-2xl border border-white/5 bg-ink-900/70 ${compact ? 'p-4' : 'p-5 sm:p-6'} ${className}`}>
      <figcaption className="mb-4 flex items-center justify-between text-[11px] font-semibold uppercase tracking-widest text-slate-500">
        <span>System architecture</span>
        <span className="flex items-center gap-1.5 normal-case tracking-normal text-emerald-400">
          <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-emerald-400" /> live data flow
        </span>
      </figcaption>
      <div className="flex flex-col items-stretch sm:flex-row sm:items-center">
        {tiers.map((tier, i) => (
          <Fragment key={i}>
            {i > 0 && <Connector index={i} />}
            <div className="flex flex-1 flex-row gap-2 sm:flex-col">
              {tier.map((node) => (
                <div
                  key={node}
                  className={`flex-1 rounded-lg border px-3 py-2.5 text-center font-mono text-xs ${
                    i === 0 ? 'border-accent/40 bg-accent/10 text-accent-soft' : 'border-white/10 bg-white/[0.03] text-slate-300'
                  }`}
                >
                  {node}
                </div>
              ))}
            </div>
          </Fragment>
        ))}
      </div>
    </figure>
  );
}
