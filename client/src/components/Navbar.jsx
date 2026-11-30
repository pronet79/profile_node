import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Command } from 'lucide-react';
import ThemeToggle from './ThemeToggle.jsx';
import { openCommandPalette } from './CommandPalette.jsx';
import { useSettings } from '../context/SettingsContext.jsx';

// "Home" is the logo; Testimonials stays reachable from the palette (⌘K).
const links = [
  { label: 'About', to: '/#about' },
  { label: 'Services', to: '/#services' },
  { label: 'Projects', to: '/#projects' },
  { label: 'Skills', to: '/#skills' },
  { label: 'Experience', to: '/#experience' },
  { label: 'Blog', to: '/blog' },
  { label: 'Contact', to: '/#contact' },
];

const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'PM';

/*
  Wordmark: name with the role stacked underneath (the presentation style of
  juan-rojas.com), next to a monogram tile in the site's violet. Name and role
  come from Admin → Settings → Profile, so the logo updates with them.
*/
function Logo() {
  const { name, role } = useSettings();
  return (
    <Link to="/" className="group flex items-center gap-3" aria-label={`${name} — ${role}. Home`}>
      <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-sm font-extrabold tracking-tight text-accent ring-1 ring-accent/30 transition-all duration-300 group-hover:bg-accent group-hover:text-white group-hover:shadow-glow">
        {initials(name)}
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-ink-950 bg-emerald-400" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="whitespace-nowrap text-[15px] font-bold tracking-tight text-white">{name || 'Pradosh Mukherjee'}</span>
        <span className="mt-1 whitespace-nowrap text-[10.5px] font-medium text-slate-400 sm:text-[11px] transition-colors group-hover:text-accent-soft">{role || 'Senior Full-Stack Developer'}</span>
      </span>
    </Link>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [location]);

  return (
    <header
      className={`sticky top-0 z-50 transition-all ${
        scrolled ? 'nav-scrolled border-b border-white/5 bg-ink-950/80 backdrop-blur-lg' : 'bg-transparent'
      }`}
    >
      <nav className="container-x flex h-[68px] items-center justify-between gap-4" aria-label="Primary">
        <Logo />

        <div className="hidden items-center xl:flex">
          {links.map((l) => (
            <a key={l.to} href={l.to} className="rounded-lg px-2.5 py-2 text-sm text-slate-300 transition-colors hover:text-white">
              {l.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-2 xl:flex">
          <button type="button" onClick={openCommandPalette} className="btn-ghost h-10 !gap-1 !px-3 text-xs text-slate-400" aria-label="Open command palette" title="Open command palette (⌘K)">
            <Command className="h-3.5 w-3.5" /> K
          </button>
          <ThemeToggle />
          <a href="/#contact" className="btn-primary">Let's Work Together</a>
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <button type="button" onClick={openCommandPalette} className="btn-ghost hidden h-10 w-10 !px-0 sm:inline-flex" aria-label="Open command palette">
            <Command className="h-4 w-4" />
          </button>
          <ThemeToggle />
          <button onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open} className="btn-ghost h-10 w-10 !px-0">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-white/5 bg-ink-900 xl:hidden"
          >
            <div className="container-x flex flex-col gap-1 py-4">
              {links.map((l) => (
                <a key={l.to} href={l.to} className="rounded-lg px-3 py-3 text-sm text-slate-300 hover:bg-white/5 hover:text-white">
                  {l.label}
                </a>
              ))}
              <a href="/#contact" className="btn-primary mt-2">Let's Work Together</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
