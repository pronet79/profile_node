import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import Loader from '../components/Loader.jsx';
import FeaturedProject from './FeaturedProject.jsx';
import { useApi } from '../hooks/useApi.js';
import { stagger, viewportOnce } from '../utils/motion.js';

/*
  Work section: flagship case study on top, then the grid.
  The flagship is the project marked "Featured" in the admin; if none is
  marked, the first project (by admin order) is used so the section never
  looks empty.
*/
export default function Projects() {
  const { data, loading } = useApi('/projects');
  const all = data || [];
  const flagship = all.find((p) => p.featured) || all[0];
  const rest = all.filter((p) => p !== flagship).slice(0, 6);

  return (
    <section id="projects" className="scroll-mt-20 py-24">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading label="Selected Work" title="Projects built to ship and scale." />
          <Link to="/projects" className="btn-ghost">View All Projects <ArrowRight className="h-4 w-4" /></Link>
        </div>

        {loading ? (
          <Loader />
        ) : (
          <>
            <FeaturedProject project={flagship} />
            {rest.length > 0 && (
              <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={viewportOnce} className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((p, i) => <ProjectCard key={p._id} project={p} index={i} />)}
              </motion.div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
