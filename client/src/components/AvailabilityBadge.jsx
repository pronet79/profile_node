import { useEffect, useState } from 'react';
import { useSettings } from '../context/SettingsContext.jsx';
import { resolveAvailability } from '../utils/availability.js';

/*
  Dynamic replacement for the hard-coded "Available for select projects" chip.
  Status, message, next opening date, response time and working hours all come
  from Admin → Settings → Availability. The Kolkata clock ticks live and the
  "online now" state flips automatically at the configured hours.
*/
export default function AvailabilityBadge({ className = '' }) {
  const { availability } = useSettings();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const a = resolveAvailability(availability, now);
  const pulsing = a.status === 'available' || a.status === 'limited';

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className={`chip gap-2 ${a.style.ring}`} role="status">
        <span className="relative flex h-2 w-2">
          {pulsing && <span className={`absolute inline-flex h-full w-full animate-ping2 rounded-full ${a.style.dot}`} />}
          <span className={`relative inline-flex h-2 w-2 rounded-full ${a.style.dot}`} />
        </span>
        {a.message}
        {a.next && <span className="text-slate-500">· {a.next}</span>}
      </span>
      {a.showLocalTime && (
        <span className="chip gap-1.5 font-mono text-[11px]" title={`Working hours ${a.start}:00–${a.end}:00 IST`}>
          Kolkata {a.time} IST
          <span className="text-slate-500">·</span>
          <span className={a.online ? 'text-emerald-400' : 'text-slate-400'}>{a.online ? 'online now' : a.responseTime.toLowerCase()}</span>
        </span>
      )}
    </div>
  );
}
