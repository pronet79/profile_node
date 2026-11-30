import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useVelocity, useSpring, useTransform } from 'framer-motion';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { whatsappLink } from '../utils/availability.js';

/*
  Floating "WhatsApp me" button, bottom-right.
  Motion:
    1. A gentle idle bob (up/down) so it's noticeable without being noisy.
    2. While the page scrolls it drifts against the scroll direction
       (scroll down → lifts up, scroll up → dips) and springs back when
       scrolling stops — the "moves up and down as the page scrolls" effect.
  Hidden until the visitor scrolls a little, so it never covers the hero.
  Shown only when WhatsApp is enabled + a number is set in Admin → Settings.
  Reduced-motion users get a static button.
*/
export default function WhatsAppFloat() {
  const { whatsapp } = useSettings();
  const reduce = useReducedMotion();
  const href = whatsappLink(whatsapp);

  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const drift = useTransform(velocity, [-2500, 0, 2500], [18, 0, -18], { clamp: true });
  const y = useSpring(drift, { stiffness: 260, damping: 16, mass: 0.6 });

  const [visible, setVisible] = useState(false);
  const [tip, setTip] = useState(false);
  const tipShown = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      const v = window.scrollY > 240;
      setVisible(v);
      // Show the label once, briefly, the first time the button appears
      if (v && !tipShown.current) {
        tipShown.current = true;
        setTip(true);
        setTimeout(() => setTip(false), 3500);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!href) return null;
  const label = whatsapp.label || 'Chat on WhatsApp';

  return (
    <motion.div
      className="no-print fixed bottom-5 right-5 z-[65] sm:bottom-7 sm:right-7"
      initial={false}
      animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.6, pointerEvents: visible ? 'auto' : 'none' }}
      transition={{ duration: 0.25 }}
      style={reduce ? undefined : { y }}
    >
      <div className={`group relative flex items-center ${reduce ? '' : 'animate-bob'}`}>
        <span
          className={`pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full border border-white/10 bg-ink-900/95 px-3 py-1.5 text-xs font-medium text-slate-200 shadow-card transition-all duration-300 sm:block ${
            tip ? 'translate-x-0 opacity-100' : 'translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
          }`}
        >
          {label}
        </span>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-6px_rgba(37,211,102,0.6)] transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
        >
          {!reduce && <span className="absolute inset-0 animate-ping2 rounded-full bg-[#25D366]" aria-hidden="true" />}
          <WhatsAppIcon className="relative h-7 w-7" />
        </a>
      </div>
    </motion.div>
  );
}
