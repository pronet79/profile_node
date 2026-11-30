import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Github, ExternalLink, ArrowUpRight } from 'lucide-react';
import { fadeUp } from '../utils/motion.js';
import { resolveTiers } from './ArchitectureDiagram.jsx';

/*
  Project card: cursor-following violet spotlight (CSS variables, no React
  re-render), result metric up top, and a one-line architecture strip
  (e.g. React → Laravel → MySQL) built from the same data as the big diagram.
*/
function onSpot(e) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
}

export default function ProjectCard({ project, index }) {
  const tiers = resolveTiers(project);

  return (
    <motion.article
      variants={fadeUp}
      whileHover={{ y: -6 }}
      onMouseMove={onSpot}
      className="card group relative flex flex-col overflow-hidden"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: 'radial-gradient(420px circle at var(--x) var(--y), rgba(124,92,255,0.14), transparent 45%)' }}
      />
      <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-ink-700 to-ink-800">
        {project.coverImage ? (
          <img
            src={project.coverImage}
            alt={project.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center p-6 text-center text-2xl font-bold text-white/20">{project.title}</div>
        )}
        <span className="absolute left-3 top-3 chip !bg-ink-900/80">{project.category}</span>
        {index !== undefined && (
          <span className="absolute right-3 top-3 font-mono text-[11px] text-white/50">{String(index + 1).padStart(2, '0')}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {project.results && <p className="mb-2 text-xs font-medium text-emerald-400">↳ {project.results}</p>}
        <h3 className="text-lg font-semibold text-white">{project.title}</h3>
        <p className="mt-2 flex-1 text-sm text-slate-400">{project.shortDescription}</p>

        {tiers && (
          <p className="mt-4 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-slate-500" aria-label="Architecture">
            {tiers.map((t, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {i > 0 && <span className="text-accent">→</span>}
                <span className={i === 0 ? 'text-accent-soft' : ''}>{t[0]}</span>
              </span>
            ))}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {(project.technologies || []).slice(0, 4).map((t) => <span key={t} className="chip">{t}</span>)}
        </div>
        <div className="relative z-20 mt-5 flex items-center gap-3 border-t border-white/5 pt-4 text-sm">
          <Link to={`/projects/${project.slug}`} className="flex items-center gap-1 font-medium text-accent hover:text-accent-soft">
            Case Study <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
          <span className="ml-auto flex gap-2">
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noreferrer" aria-label={`${project.title} on GitHub`} className="text-slate-400 hover:text-white"><Github className="h-4 w-4" /></a>
            )}
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`${project.title} live demo`} className="text-slate-400 hover:text-white"><ExternalLink className="h-4 w-4" /></a>
            )}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
