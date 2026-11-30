import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Github, ExternalLink, ArrowRight, Star } from 'lucide-react';
import { fadeUp, viewportOnce } from '../utils/motion.js';
import ArchitectureDiagram from '../components/ArchitectureDiagram.jsx';

/*
  Flagship case study, rendered INSIDE the Projects section (receives the
  project as a prop). Framed as Problem → What I built → Outcome, with the
  live architecture diagram underneath.
*/
export default function FeaturedProject({ project }) {
  if (!project) return null;

  const steps = [
    ['01', 'Problem', project.problem],
    ['02', 'What I built', project.solution],
    ['03', 'Outcome', project.results],
  ].filter(([, , v]) => v);

  return (
    <motion.article
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      className="card mt-12 overflow-hidden border-accent/20 shadow-glow"
    >
      <div className="grid lg:grid-cols-2">
        <div className="group relative min-h-[280px] overflow-hidden bg-gradient-to-br from-accent/25 to-ink-800">
          {project.coverImage ? (
            <img src={project.coverImage} alt={project.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          ) : (
            <div className="grid h-full place-items-center p-8 text-center text-4xl font-bold text-white/20">{project.title}</div>
          )}
          <span className="absolute left-4 top-4 chip !bg-ink-900/80"><Star className="mr-1 h-3 w-3 text-accent" /> Flagship Project</span>
        </div>

        <div className="p-8 lg:p-10">
          <p className="section-label">{project.category}</p>
          <h3 className="mt-2 text-3xl font-bold text-white">{project.title}</h3>
          <p className="mt-4 text-slate-300">{project.overview || project.shortDescription}</p>

          {steps.length > 0 && (
            <ol className="mt-7 space-y-4">
              {steps.map(([n, k, v]) => (
                <li key={k} className="grid grid-cols-[2.25rem_1fr] gap-3">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent/15 font-mono text-[11px] font-bold text-accent">{n}</span>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-accent">{k}</div>
                    <p className={`mt-1 text-sm ${k === 'Outcome' ? 'font-semibold text-emerald-400' : 'text-slate-400'}`}>{v}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            {(project.technologies || []).map((t) => <span key={t} className="chip">{t}</span>)}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={`/projects/${project.slug}`} className="btn-primary">View Case Study <ArrowRight className="h-4 w-4" /></Link>
            {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" className="btn-ghost">View Live <ExternalLink className="h-4 w-4" /></a>}
            {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" className="btn-ghost"><Github className="h-4 w-4" /> GitHub</a>}
          </div>
        </div>
      </div>

      <div className="border-t border-white/5 p-5 sm:p-8">
        <ArchitectureDiagram project={project} />
      </div>
    </motion.article>
  );
}
