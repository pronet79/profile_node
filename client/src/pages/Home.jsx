import Seo from '../components/Seo.jsx';
import Hero from '../sections/Hero.jsx';
import Stats from '../sections/Stats.jsx';
import About from '../sections/About.jsx';
import Services from '../sections/Services.jsx';
import Skills from '../sections/Skills.jsx';
import Projects from '../sections/Projects.jsx';
import Experience from '../sections/Experience.jsx';
import Certifications from '../sections/Certifications.jsx';
import Testimonials from '../sections/Testimonials.jsx';
import Support from '../sections/Support.jsx';
import Contact from '../sections/Contact.jsx';

const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Pradosh Mukherjee',
  jobTitle: 'Senior Full-Stack Developer',
  url: 'https://pradoshmukherjee.in/',
  address: { '@type': 'PostalAddress', addressLocality: 'Kolkata', addressCountry: 'IN' },
  knowsAbout: ['Laravel', 'PHP', 'Node.js', 'React', 'MongoDB', 'SaaS', 'AI'],
};

/*
  Order (client's reading path):
    Hero → Stats → Services → Projects (flagship + grid) → Skills → Experience
    → About → Certifications → Testimonials → Support CTA → Contact
  Services sits directly after the stats: a visitor first learns WHAT you
  build, then sees the proof (Projects), then HOW (Skills) and the track
  record (Experience). FeaturedProject now renders inside Projects.
*/
export default function Home() {
  return (
    <>
      <Seo jsonLd={personSchema} />
      <Hero />
      <Stats />
      <Services />
      <Projects />
      <Skills />
      <Experience />
      <About />
      <Certifications />
      <Testimonials />
      <Support />
      <Contact />
    </>
  );
}
