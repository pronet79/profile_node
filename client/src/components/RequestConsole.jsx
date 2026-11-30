import { useEffect, useRef, useState } from 'react';
import { Terminal } from 'lucide-react';
import { useSettings } from '../context/SettingsContext.jsx';
import { resolveAvailability, overlapHours, visitorTzLabel, whatsappLink } from '../utils/availability.js';

/*
  Interactive hero terminal — replaces the old decorative "pradosh@dev" card
  (same card, glow and float; now visitors can actually type in it).
  Non-typers get one-click command chips. Every command leads somewhere
  useful (work, stack, contact, WhatsApp) and the status line is live from
  Admin → Settings → Availability.
*/
const SUGGESTIONS = ['whoami', 'stack', 'projects', 'availability', 'hire'];

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export default function RequestConsole() {
  const s = useSettings();
  const [lines, setLines] = useState([]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [hIdx, setHIdx] = useState(-1);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const userTyped = useRef(false);

  const avail = resolveAvailability(s.availability);
  const wa = whatsappLink(s.whatsapp);

  const commands = {
    help: () => [
      ['muted', 'available commands:'],
      ['out', '  whoami        who you are talking to'],
      ['out', '  stack         languages, frameworks, infra'],
      ['out', '  projects      jump to selected work'],
      ['out', '  availability  status + my time vs. yours'],
      ['out', '  email         copy my email'],
      ...(wa ? [['out', '  whatsapp      message me on WhatsApp']] : []),
      ['out', '  hire          open the project brief'],
      ['out', '  clear         clear the screen'],
    ],
    whoami: () => [
      ['key', `name:      ${s.name || 'Pradosh Mukherjee'}`],
      ['key', `role:      ${s.role || 'Senior Full-Stack Developer'}`],
      ['key', `based_in:  ${s.location || 'Kolkata, India'} (works worldwide)`],
      ['key', 'builds:    SaaS · ERP · APIs · real-time · AI'],
      [avail.status === 'available' ? 'ok' : avail.status === 'limited' ? 'warn' : 'err', `● status:  ${avail.message.toLowerCase()}`],
    ],
    stack: () => [
      ['key', 'backend   php · laravel · node · express'],
      ['key', 'frontend  react · next · tailwind'],
      ['key', 'data      mysql · mongodb · redis'],
      ['key', 'infra     linux · aws · railway · ci/cd'],
      ['key', 'ai        llm apis · agents · automation'],
    ],
    projects: () => { setTimeout(() => scrollTo('projects'), 350); return [['ok', '→ opening selected work…']]; },
    work: () => commands.projects(),
    availability: () => {
      const o = overlapHours(avail.start, avail.end);
      return [
        [avail.status === 'available' ? 'ok' : avail.status === 'limited' ? 'warn' : 'err', `● ${avail.message}${avail.next ? ` — ${avail.next}` : ''}`],
        ['key', `kolkata:   ${avail.time} IST (${avail.online ? 'online now' : 'offline'})`],
        ['key', `you:       ${visitorTzLabel()}`],
        [o > 0 ? 'ok' : 'muted', o > 0 ? `✓ ${o}h of shared working time per day` : '~ async-first; early/late calls on request'],
        ['muted', avail.responseTime],
      ];
    },
    email: () => {
      if (!s.email) return [['muted', 'email not configured — try `hire`']];
      navigator.clipboard?.writeText(s.email).catch(() => {});
      return [['ok', `✓ copied ${s.email} to clipboard`]];
    },
    whatsapp: () => {
      if (!wa) return [['muted', 'whatsapp not configured — try `hire`']];
      window.open(wa, '_blank', 'noopener');
      return [['ok', '→ opening WhatsApp…']];
    },
    hire: () => { setTimeout(() => scrollTo('contact'), 350); return [['ok', '→ opening project brief…']]; },
    contact: () => commands.hire(),
    sudo: (args) => (args.join(' ').includes('hire')
      ? [['ok', '[sudo] permission granted. good choice.'], ...commands.hire()]
      : [['err', 'nice try. this incident will be reported.']]),
    ls: () => [['out', 'about/  services/  projects/  skills/  experience/  hire.sh']],
    clear: () => 'CLEAR',
  };

  const run = (raw) => {
    const cmd = raw.trim();
    if (!cmd) return;
    userTyped.current = true;
    const [name, ...args] = cmd.toLowerCase().split(/\s+/);
    const fn = commands[name];
    const result = fn ? fn(args) : [['err', `command not found: ${name}. try \`help\``]];
    setHistory((h) => [cmd, ...h].slice(0, 20));
    setHIdx(-1);
    if (result === 'CLEAR') { setLines([]); return; }
    setLines((l) => [...l, ['prompt', cmd], ...result].slice(-40));
  };

  // Boot screen; re-renders with live settings until the visitor interacts.
  useEffect(() => {
    if (userTyped.current) return;
    setLines([['muted', 'type `help` or tap a command below'], ['prompt', 'whoami'], ...commands.whoami()]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.name, s.role, s.location, avail.status, avail.message]);

  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const onKey = (e) => {
    if (e.key === 'Enter') { run(input); setInput(''); }
    if (e.key === 'ArrowUp') { e.preventDefault(); const i = Math.min(hIdx + 1, history.length - 1); if (history[i]) { setHIdx(i); setInput(history[i]); } }
    if (e.key === 'ArrowDown') { e.preventDefault(); const i = hIdx - 1; setHIdx(i); setInput(i >= 0 ? history[i] : ''); }
  };

  const color = { prompt: 'text-slate-200', out: 'text-slate-400', key: 'text-slate-300', ok: 'text-emerald-400', warn: 'text-amber-400', err: 'text-rose-400', muted: 'text-slate-500' };

  return (
    <div className="code-panel overflow-hidden shadow-glow" onClick={() => inputRef.current?.focus({ preventScroll: true })}>
      <div className="flex items-center gap-2 border-b border-white/5 bg-white/[0.02] px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-red-400/80" />
        <span className="h-3 w-3 rounded-full bg-yellow-400/80" />
        <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
        <span className="ml-3 flex items-center gap-1.5 text-xs text-slate-500">
          <Terminal className="h-3.5 w-3.5" /> guest@pradosh:~
        </span>
        <span className="ml-auto text-[10px] uppercase tracking-widest text-slate-600">interactive</span>
      </div>

      <div ref={bodyRef} className="h-64 space-y-1 overflow-y-auto p-5 sm:h-72" role="log" aria-live="polite">
        {lines.map(([kind, text], i) => (
          <div key={i} className={`whitespace-pre-wrap ${color[kind]}`}>
            {kind === 'prompt' && <span className="text-emerald-400">$ </span>}
            {text}
          </div>
        ))}
        <div className="flex items-center">
          <span className="text-emerald-400">$&nbsp;</span>
          <label htmlFor="console-input" className="sr-only">Terminal command</label>
          <input
            id="console-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            autoComplete="off"
            spellCheck="false"
            className="w-full bg-transparent text-slate-100 caret-accent outline-none placeholder:text-slate-600"
            placeholder="help"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-white/5 px-4 py-3">
        {SUGGESTIONS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={(e) => { e.stopPropagation(); run(c); }}
            className="rounded-md border border-white/10 px-2 py-1 text-[11px] text-slate-400 transition-colors hover:border-accent/50 hover:text-accent-soft"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
