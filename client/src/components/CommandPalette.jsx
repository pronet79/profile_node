import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search, Sparkles, CornerDownLeft, Hash, Copy, SunMoon, FileText, Github, Linkedin, BookOpen, FolderKanban, Briefcase,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { whatsappLink } from '../utils/availability.js';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import { openAskAi } from './AskAiTab.jsx';

/*
  ⌘K / Ctrl+K / "/" command palette. Open it from anywhere with
  openCommandPalette() (used by the navbar button and the hero hint).
*/
export const openCommandPalette = () => window.dispatchEvent(new Event('open-command-palette'));

// Homepage sections, in page order (ids match the <section id> values)
export const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'contact', label: 'Contact' },
];

const WaIcon = ({ className }) => <WhatsAppIcon className={className} />;

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const s = useSettings();
  const { toggle } = useTheme();
  const toast = useToast();

  const goSection = (id) => {
    if (pathname !== '/') {
      navigate(`/#${id}`);
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 450);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const actions = useMemo(() => {
    const list = SECTIONS.map((sec) => ({ group: 'Go to section', label: sec.label, hint: `#${sec.id}`, icon: Hash, run: () => goSection(sec.id) }));
    list.push(
      { group: 'Pages', label: 'All projects', hint: '/projects', icon: FolderKanban, run: () => navigate('/projects') },
      { group: 'Pages', label: 'Blog', hint: '/blog', icon: BookOpen, run: () => navigate('/blog') },
    );
    list.push({ group: 'Actions', label: 'Start a project', hint: 'contact form', icon: Briefcase, run: () => goSection('contact') });
    if (s.askAi?.enabled !== false) list.push({ group: 'Actions', label: 'Ask AI about me', hint: 'ChatGPT · Claude · Gemini', icon: Sparkles, run: openAskAi });
    const wa = whatsappLink(s.whatsapp);
    if (wa) list.push({ group: 'Actions', label: 'Chat on WhatsApp', hint: 'opens WhatsApp', icon: WaIcon, run: () => window.open(wa, '_blank', 'noopener') });
    if (s.email) list.push({ group: 'Actions', label: 'Copy email address', hint: s.email, icon: Copy, run: () => { navigator.clipboard?.writeText(s.email); toast.success('Email copied'); } });
    if (s.resumeUrl) list.push({ group: 'Actions', label: 'Open CV / Resume', hint: 'PDF', icon: FileText, run: () => window.open(s.resumeUrl, '_blank', 'noopener') });
    list.push({ group: 'Actions', label: 'Toggle theme', hint: 'dark / light', icon: SunMoon, run: toggle });
    if (s.social?.github) list.push({ group: 'Elsewhere', label: 'GitHub', hint: 'github.com', icon: Github, run: () => window.open(s.social.github, '_blank', 'noopener') });
    if (s.social?.linkedin) list.push({ group: 'Elsewhere', label: 'LinkedIn', hint: 'linkedin.com', icon: Linkedin, run: () => window.open(s.social.linkedin, '_blank', 'noopener') });
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s, pathname]);

  const filtered = actions.filter((a) => `${a.label} ${a.hint} ${a.group}`.toLowerCase().includes(q.toLowerCase()));

  useEffect(() => {
    const onKey = (e) => {
      const typing = /input|textarea|select/i.test(document.activeElement?.tagName || '');
      if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-command-palette', onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('open-command-palette', onOpen); };
  }, []);

  useEffect(() => { if (open) { setQ(''); setSel(0); setTimeout(() => inputRef.current?.focus(), 30); } }, [open]);
  useEffect(() => setSel(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [sel]);

  const exec = (a) => { setOpen(false); setTimeout(a.run, 60); };
  const onListKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((i) => Math.min(i + 1, filtered.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSel((i) => Math.max(i - 1, 0)); }
    if (e.key === 'Enter' && filtered[sel]) exec(filtered[sel]);
  };

  let lastGroup = null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-start justify-center bg-black/60 px-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onMouseDown={() => setOpen(false)}
        >
          <motion.div
            role="dialog" aria-modal="true" aria-label="Command palette"
            initial={{ y: -12, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            onMouseDown={(e) => e.stopPropagation()}
            className="code-panel w-full max-w-lg overflow-hidden font-sans shadow-glow"
          >
            <div className="flex items-center gap-3 border-b border-white/5 px-4">
              <Search className="h-4 w-4 text-slate-500" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onListKey}
                placeholder="Jump to a section, copy email, WhatsApp…"
                className="h-12 w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
                aria-label="Search commands"
              />
              <span className="kbd">esc</span>
            </div>
            <ul ref={listRef} className="max-h-[50vh] overflow-y-auto p-2" role="listbox">
              {filtered.length === 0 && <li className="px-3 py-6 text-center text-sm text-slate-500">No matches. Try “contact”.</li>}
              {filtered.map((a, i) => {
                const header = a.group !== lastGroup ? a.group : null;
                lastGroup = a.group;
                const Icon = a.icon;
                return (
                  <li key={a.label} role="option" aria-selected={i === sel}>
                    {header && <div className="px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-widest text-slate-600">{header}</div>}
                    <button
                      type="button"
                      onMouseEnter={() => setSel(i)}
                      onClick={() => exec(a)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${i === sel ? 'bg-accent/15 text-white' : 'text-slate-300'}`}
                    >
                      <Icon className={`h-4 w-4 ${i === sel ? 'text-accent-soft' : 'text-slate-500'}`} />
                      <span>{a.label}</span>
                      <span className="ml-auto truncate font-mono text-[11px] text-slate-500">{a.hint}</span>
                      {i === sel && <CornerDownLeft className="h-3.5 w-3.5 text-accent-soft" />}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center gap-3 border-t border-white/5 px-4 py-2 text-[11px] text-slate-500">
              <span className="flex items-center gap-1"><span className="kbd">↑</span><span className="kbd">↓</span> navigate</span>
              <span className="flex items-center gap-1"><span className="kbd">↵</span> open</span>
              <span className="ml-auto flex items-center gap-1"><span className="kbd">⌘</span><span className="kbd">K</span> toggle</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
