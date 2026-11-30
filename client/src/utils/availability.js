/*
  Availability + time-zone helpers. Everything is driven by
  Admin → Settings → Availability and computed in the visitor's browser.
*/
export const HOME_TZ = 'Asia/Kolkata';
const HOME_OFFSET_MIN = 330; // IST = UTC+5:30, no DST

export const STATUS = {
  available: { dot: 'bg-emerald-400', text: 'text-emerald-400', ring: 'border-emerald-400/30', label: 'Available' },
  limited: { dot: 'bg-amber-400', text: 'text-amber-400', ring: 'border-amber-400/30', label: 'Limited availability' },
  booked: { dot: 'bg-rose-400', text: 'text-rose-400', ring: 'border-rose-400/30', label: 'Fully booked' },
  unavailable: { dot: 'bg-slate-500', text: 'text-slate-400', ring: 'border-white/10', label: 'Not taking projects' },
};

export function homeTime(date = new Date()) {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: HOME_TZ }).format(date);
}

function homeHour(date = new Date()) {
  return Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: HOME_TZ }).format(date));
}

/* Resolves the settings object into everything the UI needs. */
export function resolveAvailability(a = {}, date = new Date()) {
  const status = STATUS[a.status] ? a.status : 'available';
  const start = Number.isFinite(a.workStartHour) ? a.workStartHour : 10;
  const end = Number.isFinite(a.workEndHour) ? a.workEndHour : 19;
  const h = homeHour(date);
  const online = h >= start && h < end;
  const message = a.message || (status === 'available' ? 'Available for select projects' : STATUS[status].label);
  const next = (status === 'booked' || status === 'unavailable') && a.nextAvailable ? `Next opening: ${a.nextAvailable}` : '';
  return {
    status,
    style: STATUS[status],
    message,
    next,
    responseTime: a.responseTime || 'Replies within 24h',
    showLocalTime: a.showLocalTime !== false,
    online,
    time: homeTime(date),
    start,
    end,
  };
}

export function visitorTzLabel() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop().replace(/_/g, ' ');
  } catch {
    return 'your city';
  }
}

/* Hours per weekday where the configured IST window overlaps a visitor's 9–18 local. */
export function overlapHours(start = 10, end = 19, date = new Date()) {
  const diffH = (HOME_OFFSET_MIN + date.getTimezoneOffset()) / 60;
  const s = start - diffH;
  const e = end - diffH;
  return Math.round(Math.max(0, Math.min(e, 18) - Math.max(s, 9)) * 2) / 2;
}

/* wa.me link from settings.whatsapp, or '' when disabled/not configured. */
export function whatsappLink(w, extra = '') {
  if (!w?.enabled) return '';
  const num = String(w.number || '').replace(/\D/g, '');
  if (num.length < 8) return '';
  const text = [w.message, extra].filter(Boolean).join('\n\n');
  return `https://wa.me/${num}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}
