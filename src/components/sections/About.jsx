import { Link } from 'react-router-dom';
import { m } from 'motion/react';
import { Section } from '../common/Section';
import { ScrubText } from '../common/ScrubText';
import { revealFrom } from '../../lib/motion';

const lead =
  'Pages slow down, requests fail, and things that worked on a laptop break after deploy. That gap between “it’s built” and “it works reliably” is where I like to work.';

export const About = () => (
  <Section id="about" title="About" ghost="Story">
    <div className="max-w-[44rem]">
      <ScrubText text={lead} className="font-serif text-[1.65rem] leading-snug text-ink sm:text-[2.1rem] sm:leading-[1.25]" />

      <div className="mt-12 grid gap-6 text-[17px] leading-relaxed text-ink-soft">
        <m.p {...revealFrom('right', 0)}>
          At Aavishkruti Solutions in Ahmedabad I build React interfaces that stay fast under real usage, using lazy
          loading, code splitting, clean state management with Redux Toolkit and Context API, and proper error
          handling when an API call goes wrong. I joined as an intern in January 2026 and have been a full-time
          Frontend Developer since April.
        </m.p>
        <m.p {...revealFrom('right', 0.05)}>
          On the side I build full stack systems with Node.js, Express.js, MongoDB and PostgreSQL. In EdgeSync I worked
          on the retry and fallback logic that keeps the system serving requests when a node goes down. In SupplyNest I
          designed the REST APIs with authentication, role-based access, request validation and one central error
          handler.
        </m.p>
        <m.p {...revealFrom('right', 0.1)}>
          I studied Information Technology at VGEC, Ahmedabad, from 2022 to 2026. SupplyNest also has a{' '}
          <Link className="link text-ink" to="/projects/supplynest">
            longer write-up
          </Link>{' '}
          on how its backend is put together.
        </m.p>
      </div>
    </div>
  </Section>
);
