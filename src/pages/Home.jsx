import { Hero } from '../components/sections/Hero';
import { ScrollBand } from '../components/sections/ScrollBand';
import { About } from '../components/sections/About';
import { Experience } from '../components/sections/Experience';
import { Projects } from '../components/sections/Projects';
import { Skills } from '../components/sections/Skills';
import { Education } from '../components/sections/Education';
import { Contact } from '../components/sections/Contact';

export const Home = () => (
  <>
    <Hero />
    <ScrollBand />
    <About />
    <Experience />
    <Projects />
    <Skills />
    <Education />
    <Contact />
  </>
);
