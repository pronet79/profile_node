import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { MapPin, CheckCircle2, Send, Copy, Check, Mail } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import WhatsAppIcon from '../components/WhatsAppIcon.jsx';
import { api } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { fadeUp, viewportOnce } from '../utils/motion.js';
import { resolveAvailability, overlapHours, visitorTzLabel, whatsappLink } from '../utils/availability.js';

/*
  "Let's build something serious." — project brief builder.
  The form compiles live into the request it is about to send, so clients see
  exactly what they're sharing. Same POST /api/contact contract as before;
  the new `timeline` choice is folded into `message`, so the server and the
  Admin → Messages screen need no change.
*/
const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Valid email required'),
  company: z.string().optional(),
  projectType: z.enum(['SaaS', 'ERP', 'Shopify', 'AI', 'API', 'Website', 'Mobile', 'Other']),
  budget: z.string().optional(),
  timeline: z.string().optional(),
  message: z.string().min(10, 'Please describe your project'),
  website_hp: z.string().optional(),
});

const projectTypes = ['SaaS', 'ERP', 'Shopify', 'AI', 'API', 'Website', 'Mobile', 'Other'];
const budgets = ['Under ₹25K', '₹25K–₹50K', '₹50K–₹1L', '₹1L–₹3L', '₹3L+'];
const timelines = ['ASAP', '1–2 months', '3–6 months', 'Ongoing / retainer', 'Just exploring'];

const STEPS = [
  ['01', 'You send the brief', 'Takes two minutes. No call needed yet.'],
  ['02', 'I reply within 24h', 'With questions, a rough approach and whether I’m the right fit.'],
  ['03', 'Scope & quote', 'A fixed-scope proposal or a monthly retainer — your call.'],
  ['04', 'Build in the open', 'Weekly demos, a shared board, and code you own from day one.'],
];

function Preview({ values }) {
  const body = {
    name: values.name || '…',
    email: values.email || '…',
    ...(values.company ? { company: values.company } : {}),
    type: values.projectType,
    ...(values.budget ? { budget: values.budget } : {}),
    ...(values.timeline ? { timeline: values.timeline } : {}),
    brief: values.message ? `${values.message.slice(0, 70)}${values.message.length > 70 ? '…' : ''}` : '…',
  };
  return (
    <pre className="code-panel mt-8 overflow-x-auto p-5 text-[12px]" aria-hidden="true">
      <span className="method-post">POST</span> <span className="text-slate-300">/hire</span>{'\n'}
      <span className="text-slate-500">content-type: application/json</span>{'\n\n'}
      <span className="text-slate-400">{'{'}</span>{'\n'}
      {Object.entries(body).map(([k, v], i, arr) => (
        <span key={k}>
          {'  '}<span className="text-accent-soft">"{k}"</span><span className="text-slate-500">: </span>
          <span className={v === '…' ? 'text-slate-600' : 'text-emerald-400'}>"{v}"</span>
          {i < arr.length - 1 ? <span className="text-slate-600">,</span> : null}{'\n'}
        </span>
      ))}
      <span className="text-slate-400">{'}'}</span>
    </pre>
  );
}

function Pills({ name, options, register, tone = 'accent' }) {
  const on = tone === 'accent'
    ? 'peer-checked:border-accent peer-checked:bg-accent/15 peer-checked:text-accent-soft peer-focus-visible:ring-accent'
    : 'peer-checked:border-emerald-400 peer-checked:bg-emerald-400/10 peer-checked:text-emerald-400 peer-focus-visible:ring-emerald-400';
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((t) => (
        <label key={t} className="cursor-pointer">
          <input type="radio" value={t} className="peer sr-only" {...register(name)} />
          <span className={`inline-block rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-400 transition-colors hover:border-white/25 peer-focus-visible:ring-2 ${on}`}>
            {t}
          </span>
        </label>
      ))}
    </div>
  );
}

export default function Contact() {
  const toast = useToast();
  const { email, location, availability, whatsapp } = useSettings();
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const { register, handleSubmit, reset, watch, setValue, setFocus, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { projectType: 'SaaS' },
  });
  const values = watch();

  // "Have a Project in Mind?" starting points pre-fill the brief.
  useEffect(() => {
    const onPrefill = (e) => {
      const d = e.detail || {};
      setSent(false);
      if (d.projectType) setValue('projectType', d.projectType);
      if (d.timeline) setValue('timeline', d.timeline);
      if (d.message) setValue('message', d.message);
      setTimeout(() => setFocus('message'), 700);
    };
    window.addEventListener('prefill-brief', onPrefill);
    return () => window.removeEventListener('prefill-brief', onPrefill);
  }, [setValue, setFocus]);
  const a = resolveAvailability(availability);
  const overlap = overlapHours(a.start, a.end);
  const wa = whatsappLink(whatsapp);

  const onSubmit = async ({ timeline, ...rest }) => {
    try {
      const message = timeline ? `${rest.message}\n\nTimeline: ${timeline}` : rest.message;
      await api.post('/contact', { ...rest, message });
      setSent(true);
      reset();
      toast.success("Brief received. I'll reply within 24 hours.");
    } catch (e) {
      toast.error(e.message || 'Could not send message');
    }
  };

  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
  };

  return (
    <section id="contact" className="scroll-mt-20 border-t border-white/5 bg-white/[0.02] py-24">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading
              label="Contact"
              title="Let’s build something serious."
              subtitle="Tell me what you’re building. You’ll hear back from me directly — not an account manager."
            />

            <div className="mt-8 flex flex-wrap gap-2 text-sm">
              <span className={`chip gap-2 ${a.style.ring}`}>
                <span className={`h-2 w-2 rounded-full ${a.style.dot}`} /> {a.message}{a.next ? ` · ${a.next}` : ''}
              </span>
              <span className="chip gap-1.5"><MapPin className="h-3.5 w-3.5 text-accent" /> {location || 'Kolkata, India'}</span>
              <span className="chip">{overlap > 0 ? `${overlap}h overlap with ${visitorTzLabel()}` : 'Async-friendly across time zones'}</span>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              {email && (
                <button type="button" onClick={copyEmail} className="btn-ghost !text-xs">
                  {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied!' : email}
                </button>
              )}
              {email && (
                <a href={`mailto:${email}`} className="btn-ghost !px-3" aria-label="Send an email"><Mail className="h-4 w-4" /></a>
              )}
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn inline-flex border border-[#25D366]/40 bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366] hover:text-white">
                  <WhatsAppIcon className="h-4 w-4" /> {whatsapp.label || 'Chat on WhatsApp'}
                </a>
              )}
            </div>

            <div className="hidden lg:block"><Preview values={values} /></div>
          </div>

          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewportOnce}>
            <div className="card p-6 sm:p-8">
              {sent ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
                  <p className="mt-4 font-mono text-sm text-emerald-400">201 Created</p>
                  <h3 className="mt-2 text-xl font-semibold text-white">Brief received</h3>
                  <p className="mt-2 text-slate-400">I’ll review it and reply within 24 hours.</p>
                  <button onClick={() => setSent(false)} className="btn-ghost mt-6">Send another</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="c-name">Name *</label>
                      <input id="c-name" className="input" autoComplete="name" {...register('name')} />
                      {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
                    </div>
                    <div>
                      <label className="label" htmlFor="c-email">Email *</label>
                      <input id="c-email" type="email" autoComplete="email" className="input" {...register('email')} />
                      {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
                    </div>
                    <div>
                      <label className="label" htmlFor="c-company">Company</label>
                      <input id="c-company" className="input" autoComplete="organization" {...register('company')} />
                    </div>
                    <div>
                      <label className="label" htmlFor="c-budget">Budget</label>
                      <select id="c-budget" className="input" {...register('budget')}>
                        <option value="">Select a range</option>
                        {budgets.map((b) => <option key={b} value={b}>{b}</option>)}
                      </select>
                    </div>
                  </div>

                  <fieldset>
                    <legend className="label">What are we building?</legend>
                    <Pills name="projectType" options={projectTypes} register={register} />
                  </fieldset>

                  <fieldset>
                    <legend className="label">Timeline</legend>
                    <Pills name="timeline" options={timelines} register={register} tone="green" />
                  </fieldset>

                  <div>
                    <label className="label" htmlFor="c-message">The brief *</label>
                    <textarea id="c-message" rows={5} className="input" placeholder="What's the problem, who's it for, and what does success look like?" {...register('message')} />
                    {errors.message && <p className="mt-1 text-xs text-red-400">{errors.message.message}</p>}
                  </div>
                  <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" {...register('website_hp')} />
                  <button type="submit" disabled={isSubmitting} className="btn-primary w-full !py-3">
                    <Send className="h-4 w-4" /> {isSubmitting ? 'Sending…' : 'Send the brief'}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>

        {/* How it works */}
        <ol className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-white/5 bg-white/5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([n, t, d]) => (
            <li key={n} className="process-cell p-6">
              <span className="font-mono text-xs text-accent">{n}</span>
              <h3 className="mt-3 text-lg font-semibold">{t}</h3>
              <p className="mt-1.5 text-sm text-slate-400">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
