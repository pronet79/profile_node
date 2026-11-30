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
    Hero → Stats → Services → Projects → Skills → Experience
    → "Have a Project in Mind?" (mid-page CTA) → About → Certifications
    → Testimonials → Contact
  The CTA used to sit directly above Contact, giving two "contact me"
  sections back to back. It now follows the track record, where a convinced
  visitor is most likely to act, and its starting points pre-fill Contact.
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
      <Support />
      <About />
      <Certifications />
      <Testimonials />
      <Contact />
    </>
  );
}
