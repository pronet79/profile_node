import { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { useApi } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import Loader from '../../components/Loader.jsx';
import ImageUpload from '../../components/admin/ImageUpload.jsx';
import FileUpload from '../../components/admin/FileUpload.jsx';

function pathGet(obj, path) {
  return path.split('.').reduce((o, k) => (o ? o[k] : undefined), obj);
}

/* Defined at module scope (NOT inside the component) so its identity is stable
   across re-renders. If it were declared inside AdminSettings, every keystroke
   would recreate it, remounting the input and stealing focus after one char. */
function Field({ label, path, textarea, form, set }) {
  const value = pathGet(form, path) || '';
  return (
    <div>
      <label className="label">{label}</label>
      {textarea ? (
        <textarea rows={3} className="input" value={value} onChange={(e) => set(path, e.target.value)} />
      ) : (
        <input className="input" value={value} onChange={(e) => set(path, e.target.value)} />
      )}
    </div>
  );
}

/* Repeatable editor for the animated stat counters. Module scope keeps input
   focus stable across re-renders (same reason as Field above). */
function StatsEditor({ stats, onChange }) {
  const update = (i, key, val) => {
    const next = stats.map((s, idx) => (idx === i ? { ...s, [key]: val } : s));
    onChange(next);
  };
  const add = () => onChange([...stats, { value: '', suffix: '+', label: '' }]);
  const remove = (i) => onChange(stats.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-3">
      {stats.map((s, i) => (
        <div key={i} className="grid grid-cols-[70px_60px_1fr_auto] items-end gap-2">
          <div>
            <label className="label">Value</label>
            <input className="input" value={s.value || ''} onChange={(e) => update(i, 'value', e.target.value)} placeholder="10" />
          </div>
          <div>
            <label className="label">Suffix</label>
            <input className="input" value={s.suffix || ''} onChange={(e) => update(i, 'suffix', e.target.value)} placeholder="+" />
          </div>
          <div>
            <label className="label">Label</label>
            <input className="input" value={s.label || ''} onChange={(e) => update(i, 'label', e.target.value)} placeholder="Years Experience" />
          </div>
          <button type="button" onClick={() => remove(i)} className="btn-ghost h-10 !px-3 text-xs text-red-400">Remove</button>
        </div>
      ))}
      {stats.length < 4 && (
        <button type="button" onClick={add} className="btn-ghost h-9 !px-3 text-xs">+ Add stat</button>
      )}
      <p className="text-xs text-slate-500">Numeric values animate (count-up). Up to 4 shown on the site.</p>
    </div>
  );
}

const STATUS_OPTIONS = [
  ['available', 'Available (green, pulsing)'],
  ['limited', 'Limited availability (amber)'],
  ['booked', 'Fully booked (red)'],
  ['unavailable', 'Not taking projects (grey)'],
];
const STATUS_DEFAULT_MSG = {
  available: 'Available for select projects',
  limited: 'Limited availability — 1 slot left',
  booked: 'Fully booked',
  unavailable: 'Not taking new projects',
};

export default function AdminSettings() {
  const { data, loading } = useApi('/settings');
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (data) setForm(data); }, [data]);
  if (loading || !form) return <Loader />;

  const set = (path, value) => {
    setForm((prev) => {
      const next = structuredClone(prev);
      const keys = path.split('.');
      let obj = next;
      for (let i = 0; i < keys.length - 1; i++) obj = (obj[keys[i]] ||= {});
      obj[keys[keys.length - 1]] = value;
      return next;
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/settings', form);
      toast.success('Settings saved');
    } catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold">Settings</h1>
      <div className="mt-6 space-y-8">
        <section className="card p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-accent">Profile</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" path="name" form={form} set={set} />
            <Field label="Role" path="role" form={form} set={set} />
            <Field label="Email" path="email" form={form} set={set} />
            <Field label="Location" path="location" form={form} set={set} />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Profile photo</label>
              <ImageUpload value={form.profilePhoto} onChange={(v) => set('profilePhoto', v)} previewClass="h-20 w-20" />
            </div>
            <div>
              <label className="label">Resume / CV (PDF, stored on your server)</label>
              <FileUpload value={form.resumeUrl} onChange={(v) => set('resumeUrl', v)} />
            </div>
          </div>
          <div className="mt-4"><Field label="Bio" path="bio" textarea form={form} set={set} /></div>
        </section>

        <section className="card p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-accent">Hero & Social</h2>
          <Field label="Hero heading" path="heroHeading" textarea form={form} set={set} />
          <div className="mt-4"><Field label="Hero sub-heading" path="heroSubheading" textarea form={form} set={set} /></div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field label="GitHub" path="social.github" form={form} set={set} />
            <Field label="LinkedIn" path="social.linkedin" form={form} set={set} />
            <Field label="Fiverr" path="social.fiverr" form={form} set={set} />
          </div>
        </section>

        <section className="card p-6">
          <h2 className="mb-1 text-sm font-semibold uppercase tracking-widest text-accent">Availability badge (hero)</h2>
          <p className="mb-4 text-xs text-slate-500">Controls the status chip at the top of the homepage, the terminal's status line and the Contact section.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Status</label>
              <select
                className="input"
                value={form.availability?.status || 'available'}
                onChange={(e) => {
                  const st = e.target.value;
                  set('availability.status', st);
                  // Pre-fill a matching message if the current one is still a default
                  const cur = form.availability?.message || '';
                  if (!cur || Object.values(STATUS_DEFAULT_MSG).includes(cur)) set('availability.message', STATUS_DEFAULT_MSG[st]);
                }}
              >
                {STATUS_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <Field label="Badge text" path="availability.message" form={form} set={set} />
            <Field label="Next opening (shown when booked / not taking)" path="availability.nextAvailable" form={form} set={set} />
            <Field label="Response time (shown outside working hours)" path="availability.responseTime" form={form} set={set} />
            <div>
              <label className="label">Working hours start (IST, 0–23)</label>
              <input type="number" min={0} max={23} className="input" value={form.availability?.workStartHour ?? 10} onChange={(e) => set('availability.workStartHour', Number(e.target.value))} />
            </div>
            <div>
              <label className="label">Working hours end (IST, 1–24)</label>
              <input type="number" min={1} max={24} className="input" value={form.availability?.workEndHour ?? 19} onChange={(e) => set('availability.workEndHour', Number(e.target.value))} />
            </div>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-slate-400">
            <input type="checkbox" className="accent-accent" checked={form.availability?.showLocalTime !== false} onChange={(e) => set('availability.showLocalTime', e.target.checked)} />
            Show live Kolkata clock and "online now" chip
          </label>
        </section>

        <section className="card p-6">
          <h2 className="mb-1 text-sm font-semibold uppercase tracking-widest text-accent">Ask AI about me (right-side tab)</h2>
          <p className="mb-4 text-xs text-slate-500">A tab on the right edge of every public page. It opens a panel that sends the question below to ChatGPT, Claude, Gemini or Perplexity. Clicks appear under Admin → Analytics.</p>
          <label className="mb-4 flex items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" className="accent-accent" checked={form.askAi?.enabled !== false} onChange={(e) => set('askAi.enabled', e.target.checked)} />
            Show the "Ask AI" tab
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tab text (max 30 characters)" path="askAi.tabLabel" form={form} set={set} />
            <Field label="Panel heading" path="askAi.heading" form={form} set={set} />
          </div>
          <div className="mt-4"><Field label="Intro line" path="askAi.intro" form={form} set={set} /></div>
          <div className="mt-4">
            <label className="label">The question sent to the AI</label>
            <textarea rows={5} className="input" value={form.askAi?.prompt || ''} onChange={(e) => set('askAi.prompt', e.target.value)} />
            <p className="mt-1 text-xs text-slate-500">
              Include your website address so the AI knows where to look. {String(form.askAi?.prompt || '').length} / 1200 characters.
            </p>
          </div>
          <div className="mt-4">
            <span className="label">Assistants to show</span>
            <div className="flex flex-wrap gap-4">
              {[['chatgpt', 'ChatGPT'], ['claude', 'Claude'], ['gemini', 'Gemini (Google AI Mode)'], ['perplexity', 'Perplexity']].map(([id, name]) => (
                <label key={id} className="flex items-center gap-2 text-sm text-slate-300">
                  <input type="checkbox" className="accent-accent" checked={form.askAi?.providers?.[id] !== false} onChange={(e) => set(`askAi.providers.${id}`, e.target.checked)} />
                  {name}
                </label>
              ))}
            </div>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="mb-1 text-sm font-semibold uppercase tracking-widest text-accent">WhatsApp</h2>
          <p className="mb-4 text-xs text-slate-500">Floating WhatsApp button (bottom-right), WhatsApp button in Contact, and the ⌘K / terminal "whatsapp" command.</p>
          <label className="mb-4 flex items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" className="accent-accent" checked={!!form.whatsapp?.enabled} onChange={(e) => set('whatsapp.enabled', e.target.checked)} />
            Show WhatsApp button
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">WhatsApp number (with country code)</label>
              <input className="input" placeholder="91 98765 43210" value={form.whatsapp?.number || ''} onChange={(e) => set('whatsapp.number', e.target.value)} />
              <p className="mt-1 text-xs text-slate-500">Spaces, + and dashes are removed automatically.</p>
            </div>
            <Field label="Button label" path="whatsapp.label" form={form} set={set} />
          </div>
          <div className="mt-4"><Field label="Pre-filled message" path="whatsapp.message" textarea form={form} set={set} /></div>
          {form.whatsapp?.enabled && String(form.whatsapp?.number || '').replace(/\D/g, '').length < 8 && (
            <p className="mt-2 text-xs text-amber-400">Add a valid number — the button stays hidden until one is set.</p>
          )}
        </section>

        <section className="card p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-accent">About Section</h2>
          <Field label="About heading" path="aboutHeading" form={form} set={set} />
          <div className="mt-4"><Field label="Paragraph 1 (also used as Bio)" path="bio" textarea form={form} set={set} /></div>
          <div className="mt-4"><Field label="Paragraph 2" path="aboutParagraph2" textarea form={form} set={set} /></div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Specialization" path="specialization" form={form} set={set} />
            <Field label="Experience (e.g. 10+ Years)" path="yearsExperience" form={form} set={set} />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Development philosophy" path="philosophy" textarea form={form} set={set} />
            <Field label="Technical strengths" path="strengths" textarea form={form} set={set} />
          </div>
        </section>

        <section className="card p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-accent">Stats (animated counters)</h2>
          <StatsEditor stats={form.stats || []} onChange={(next) => set('stats', next)} />
        </section>

        <section className="card p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-accent">“Have a Project in Mind?” CTA</h2>
          <Field label="Heading" path="projectCtaHeading" form={form} set={set} />
          <div className="mt-4"><Field label="Text" path="projectCtaText" textarea form={form} set={set} /></div>
        </section>

        <section className="card p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-accent">SEO & Analytics</h2>
          <div className="grid gap-4">
            <Field label="Default SEO title" path="seo.defaultTitle" form={form} set={set} />
            <Field label="Default SEO description" path="seo.defaultDescription" textarea form={form} set={set} />
            <Field label="Analytics ID" path="analyticsId" form={form} set={set} />
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-slate-400">
            <input type="checkbox" className="accent-accent" checked={!!form.donationEnabled} onChange={(e) => set('donationEnabled', e.target.checked)} />
            Enable donations / support section
          </label>
        </section>

        <button onClick={save} disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save Settings'}</button>
      </div>
    </div>
  );
}
