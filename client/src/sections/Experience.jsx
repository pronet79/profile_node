import { useMemo, useRef } from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import { CheckCircle2, MapPin, Sparkles } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import { useApi } from '../hooks/useApi.js';
import { fadeUp, viewportOnce } from '../utils/motion.js';
import { monthYear } from '../utils/format.js';

/*
  "A track record of shipped, maintained software."

  Layout: a sticky "career at a glance" panel on the left, and a timeline on
  the right whose violet line FILLS as you scroll; each role's node lights up
  as the line reaches it. Every number on the left is computed from your
  Admin → Experience entries (years, roles, companies, top technologies), so
  it never goes out of date.
*/

const TYPE_LABEL = { 'full-time': 'Full-time', freelance: 'Freelance', contract: 'Contract', 'part-time': 'Part-time' };

function monthsBetween(a, b) {
  const s = new Date(a);
  const e = b ? new Date(b) : new Date();
  return Math.max(1, (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()) + 1);
}

function duration(m) {
  const y = Math.floor(m / 12);
  const mo = m % 12;
  return [y && `${y} yr${y > 1 ? 's' : ''}`, mo && `${mo} mo${mo > 1 ? 's' : ''}`].filter(Boolean).join(' ');
}

const initials = (s = '') => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

function Summary({ items }) {
  const stats = useMemo(() => {
    const first = items.reduce((min, e) => (new Date(e.startDate) < min ? new Date(e.startDate) : min), new Date());
    const years = Math.max(1, Math.floor(monthsBetween(first) / 12));
    const companies = new Set(items.map((e) => e.company)).size;
    const freq = {};
    items.forEach((e) => (e.technologies || []).forEach((t) => { freq[t] = (freq[t] || 0) + 1; }));
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t]) => t);
    const current = items.find((e) => e.current);
    return { years, roles: items.length, companies, top, current, since: first.getFullYear() };
  }, [items]);

  return (
    <motion.aside
      variants={fadeUp} initial="hidden" whileInView="show" viewport={viewportOnce}
      className="lg:sticky lg:top-28"
    >
      <div className="relative overflow-hidden rounded-3xl border border-accent/20 bg-gradient-to-br from-accent/15 via-ink-900 to-ink-900 p-7">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/25 blur-3xl" />
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Career at a glance</p>

        <div className="mt-4 flex items-end gap-2">
          <span className="bg-gradient-to-br from-white to-accent-soft bg-clip-text text-7xl font-extrabold leading-none tracking-tight text-transparent">
            {stats.years}
          </span>
          <span className="pb-2 text-2xl font-bold text-accent">+</span>
          <span className="pb-2.5 text-sm text-slate-400">years shipping<br />production software</span>
        </div>
        <p className="mt-2 text-xs text-slate-500">Since {stats.since}</p>

        <dl className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
            <dt className="text-[11px] uppercase tracking-wide text-slate-500">Roles</dt>
            <dd className="mt-0.5 text-2xl font-bold text-white">{stats.roles}</dd>
          </div>
          <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
            <dt className="text-[11px] uppercase tracking-wide text-slate-500">Companies</dt>
            <dd className="mt-0.5 text-2xl font-bold text-white">{stats.companies}</dd>
          </div>
        </dl>

        {stats.current && (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-3">
            <span className="relative mt-1.5 flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping2 rounded-full bg-emerald-400" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <div className="text-sm">
              <p className="text-[11px] uppercase tracking-wide text-emerald-400">Currently</p>
              <p className="font-medium text-slate-200">{stats.current.position}</p>
              <p className="text-slate-400">{stats.current.company}</p>
            </div>
          </div>
        )}

        {stats.top.length > 0 && (
          <div className="mt-5">
            <p className="text-[11px] uppercase tracking-wide text-slate-500">Most used in production</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {stats.top.map((t) => <span key={t} className="chip">{t}</span>)}
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  );
}

function Role({ exp }) {
  const months = monthsBetween(exp.startDate, exp.current ? null : exp.endDate);
  const lines = exp.achievements?.length ? exp.achievements : exp.responsibilities || [];
  const startYear = new Date(exp.startDate).getFullYear();

  return (
    <motion.li
      initial={{ opacity: 0, x: 24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, delay: 0.05 }}
      className="group relative pl-12 sm:pl-16"
    >
      {/* node: lights up when it scrolls into view */}
      <motion.span
        initial={{ scale: 0.6, backgroundColor: 'rgba(11,11,20,1)' }}
        whileInView={{ scale: 1, backgroundColor: 'rgba(124,92,255,1)' }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.4 }}
        className={`absolute left-[11px] top-7 h-4 w-4 rounded-full border-2 border-accent sm:left-[19px] ${exp.current ? 'shadow-glow' : ''}`}
        aria-hidden="true"
      />

      <div className="card relative overflow-hidden p-6 transition-all duration-300 group-hover:-translate-y-1 group-hover:border-accent/30 group-hover:shadow-glow sm:p-7">
        {/* big faint year watermark */}
        <span aria-hidden="true" className="pointer-events-none absolute -right-2 -top-5 select-none text-8xl font-extrabold tracking-tighter text-white/[0.03] transition-colors group-hover:text-accent/[0.08]">
          {startYear}
        </span>

        <div className="relative flex flex-wrap items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent/15 text-sm font-bold text-accent ring-1 ring-accent/25">
            {initials(exp.company)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold text-white">{exp.position}</h3>
              {exp.current && <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-400">Now</span>}
            </div>
            <p className="text-sm text-accent-soft">{exp.company}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span>{monthYear(exp.startDate)} — {exp.current ? 'Present' : monthYear(exp.endDate)}</span>
              <span className="text-slate-600">•</span>
              <span>{duration(months)}</span>
              {exp.location && (<><span className="text-slate-600">•</span><span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{exp.location}</span></>)}
              {exp.type && <span className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-slate-400">{TYPE_LABEL[exp.type] || exp.type}</span>}
            </p>
          </div>
        </div>

        {lines.length > 0 && (
          <ul className="relative mt-5 space-y-2.5">
            {lines.map((a, i) => (
              <li key={i} className="flex gap-2.5 text-sm text-slate-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> {a}
              </li>
            ))}
          </ul>
        )}

        {exp.technologies?.length > 0 && (
          <div className="relative mt-5 flex flex-wrap gap-2 border-t border-white/5 pt-4">
            {exp.technologies.map((t) => <span key={t} className="chip">{t}</span>)}
          </div>
        )}
      </div>
    </motion.li>
  );
}

export default function Experience() {
  const { data } = useApi('/experience');
  const items = data || [];
  const listRef = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 60%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });

  if (!items.length) return null;

  return (
    <section id="experience" className="relative scroll-mt-20 overflow-hidden py-24">
      <div className="pointer-events-none absolute left-0 top-1/3 -z-10 h-[420px] w-[420px] rounded-full bg-accent/10 blur-[140px]" />
      <div className="container-x">
        <SectionHeading label="Experience" title="A track record of shipped, maintained software." />

        <div className="mt-12 grid gap-10 lg:grid-cols-[0.8fr_1.4fr]">
          <Summary items={items} />

          <div ref={listRef} className="relative">
            {/* track + scroll-driven fill */}
            <span className="absolute bottom-2 left-[18px] top-2 w-0.5 rounded-full bg-white/10 sm:left-[26px]" aria-hidden="true" />
            <motion.span
              className="absolute left-[18px] top-2 w-0.5 origin-top rounded-full bg-gradient-to-b from-accent-soft via-accent to-accent/40 shadow-glow sm:left-[26px]"
              style={reduce ? { bottom: 8 } : { scaleY: fill, bottom: 8 }}
              aria-hidden="true"
            />
            <ol className="space-y-8">
              {items.map((exp, i) => <Role key={exp._id || i} exp={exp} />)}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
