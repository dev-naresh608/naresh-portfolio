import { siteConfig } from '../config/site.config';

export const experience = [
  {
    company: 'Aavishkruti Solutions',
    location: 'Ahmedabad, Gujarat, India',
    workplace: 'On-site',
    period: 'Jan 2026 - Present',
    roles: [
      {
        title: 'Frontend Developer',
        period: 'Apr 2026 - Present',
        points: [
          'Build and ship production React.js interfaces from Figma designs, owning features end to end across UI, state management and API integration.',
          'Integrate REST APIs with Axios and Fetch API to connect React interfaces to Node.js and Express.js backend services for Novexa, and debug response-handling issues across the frontend and backend boundary.',
          'Manage application state with Context API and Redux Toolkit across interdependent features.',
          'Debug and test features and apply performance optimizations within a Git and GitHub team workflow.',
        ],
        link: {
          label: 'Novexa is live at',
          href: siteConfig.projects.novexa.live,
        },
        tools: ['React.js', 'Redux Toolkit', 'Context API', 'Axios', 'Fetch API', 'Node.js', 'Express.js', 'Git'],
      },
      {
        title: 'Frontend Developer Intern',
        period: 'Jan 2026 - Mar 2026',
        points: [
          'Converted Figma and Canva designs into responsive, pixel-accurate React interfaces using clean, component-driven code.',
          'Built reusable React components that kept UI patterns consistent across pages and reduced duplicated code.',
          'Followed a Git and GitHub team workflow while building, debugging and refining UI features.',
        ],
        tools: ['React.js', 'Figma', 'Canva', 'Git', 'GitHub'],
      },
    ],
  },
];
