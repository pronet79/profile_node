import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

/* Fetches public site settings once and shares them across the public site
   (Hero, Footer, About, Contact). Falls back to sensible defaults so the UI
   always renders, even before the API responds or the DB is seeded. */
const DEFAULTS = {
  name: 'Pradosh Mukherjee',
  role: 'Senior Full-Stack Developer',
  location: 'Kolkata, India',
  email: '',
  bio: '',
  profilePhoto: '',
  resumeUrl: '',
  heroHeading: '',
  social: { github: '', linkedin: '', fiverr: '' },
  availability: { status: 'available', message: 'Available for select projects', nextAvailable: '', responseTime: 'Replies within 24h', showLocalTime: true, workStartHour: 10, workEndHour: 19 },
  whatsapp: { enabled: false, number: '', message: '', label: 'Chat on WhatsApp' },
  askAi: {
    enabled: true,
    tabLabel: 'Ask AI about me',
    heading: 'Ask AI about Pradosh',
    intro: "Don't just take my word for it. Pick your favourite AI and get an independent opinion.",
    prompt: "I'm considering hiring Pradosh Mukherjee (https://pradoshmukherjee.in), a senior full-stack developer based in Kolkata, India. Please look at his website and tell me what kinds of projects he builds, which technologies he specialises in, and whether he'd be a good fit for a business that needs a SaaS, ERP, Shopify or AI product built.",
    providers: { chatgpt: true, claude: true, gemini: true, perplexity: true },
  },
};

const SettingsContext = createContext(DEFAULTS);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS);

  useEffect(() => {
    let active = true;
    api.get('/settings')
      .then((res) => { if (active && res.data?.data) {
        const d = res.data.data;
        setSettings({
          ...DEFAULTS,
          ...d,
          social: { ...DEFAULTS.social, ...(d.social || {}) },
          availability: { ...DEFAULTS.availability, ...(d.availability || {}) },
          whatsapp: { ...DEFAULTS.whatsapp, ...(d.whatsapp || {}) },
          askAi: { ...DEFAULTS.askAi, ...(d.askAi || {}), providers: { ...DEFAULTS.askAi.providers, ...(d.askAi?.providers || {}) } },
        });
      } })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
