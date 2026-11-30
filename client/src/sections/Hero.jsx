import { motion } from 'framer-motion';
import { Github, Linkedin, Mail, Briefcase, ArrowRight, Command } from 'lucide-react';
import { fadeUp, stagger } from '../utils/motion.js';
import { useSettings } from '../context/SettingsContext.jsx';
import AvailabilityBadge from '../components/AvailabilityBadge.jsx';
import RequestConsole from '../components/RequestConsole.jsx';
import { openCommandPalette } from '../components/CommandPalette.jsx';

export default function Hero() {
  const { social, email, heroHeading, heroSubheading } = useSettings();
  const socials = [
    { href: social?.github, label: 'GitHub', Icon: Github },
    { href: social?.linkedin, label: 'LinkedIn', Icon: Linkedin },
    { href: social?.fiverr, label: 'Fiverr', Icon: Briefcase },
    { href: email ? `mailto:${email}` : '', label: 'Email', Icon: Mail },
  ].filter((s) => s.href);

  return (
    <section id="home" className="relative overflow-hidden pt-16 pb-20 sm:pt-24">
      <div className="container-x grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.div variants={stagger} initial="hidden" animate="show">
          {/* Dynamic — driven by Admin → Settings → Availability */}
          <motion.div variants={fadeUp}>
            <AvailabilityBadge className="mb-5" />
          </motion.div>
          <motion.h1 variants={fadeUp} className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            {heroHeading ? (
              heroHeading
            ) : (
              <>
                Senior Full-Stack Developer Turning Complex Business Problems Into{' '}
                <span className="bg-gradient-to-r from-accent to-accent-soft bg-clip-text text-transparent">
                  Production-Ready Software.
                </span>
              </>
            )}
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-6 max-w-xl text-lg text-slate-400">
            {heroSubheading ||
              '10+ years of experience building scalable SaaS platforms, ERP systems, APIs, real-time applications and AI-powered solutions using Laravel, PHP, Node.js and React.'}
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#projects" className="btn-primary">
              View My Work <ArrowRight className="h-4 w-4" />
            </a>
            <a href="#contact" className="btn-ghost">Let's Work Together</a>
            <button type="button" onClick={openCommandPalette} className="ml-1 hidden items-center gap-1.5 text-xs text-slate-500 transition-colors hover:text-slate-300 md:flex">
              or press <span className="kbd"><Command className="h-3 w-3" /></span><span className="kbd">K</span>
            </button>
          </motion.div>

          {socials.length > 0 && (
            <motion.div variants={fadeUp} className="mt-8 flex items-center gap-4 text-slate-400">
              {socials.map(({ href, label, Icon }) => (
                <a key={label} href={href} target={href.startsWith('mailto') ? undefined : '_blank'} rel="noreferrer" aria-label={label} className="transition-colors hover:text-white">
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </motion.div>
          )}
        </motion.div>

        {/* Interactive terminal (new) inside the original floating, glowing card */}
        <motion.div
          initial={{ opacity: 0, y: 30, rotateX: 8 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="animate-float"
        >
          <RequestConsole />
        </motion.div>
      </div>
    </section>
  );
}
