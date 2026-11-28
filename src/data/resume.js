// Web version of the downloadable resume (public/Naresh_Resume.pdf).
// Keep the two in sync when the PDF changes.
import { siteConfig, displayUrl } from '../config/site.config';
import { experience } from './experience';
import { projects } from './projects';
import { education } from './education';

export const resume = {
  name: siteConfig.site.name,
  headline: 'Software Developer',
  location: siteConfig.contact.location,
  phone: siteConfig.contact.phone,
  email: siteConfig.contact.email,
  links: [
    { label: displayUrl(siteConfig.social.linkedin), href: siteConfig.social.linkedin },
    { label: displayUrl(siteConfig.social.github), href: siteConfig.social.github },
    { label: displayUrl(siteConfig.site.url), href: siteConfig.site.url },
  ],

  summary:
    'Software Developer with 1 year of professional experience building web applications end to end with React.js, TypeScript, Node.js, Express.js and MongoDB. Designs REST APIs with authentication, role-based access control, request validation and centralized error handling, and tests with Vitest, Jest and React Testing Library. Built EdgeSync, a distributed content delivery system with request routing, retry and fallback logic.',

  skills: [
    { label: 'Languages', items: 'JavaScript (ES6+), TypeScript, HTML5, CSS3' },
    { label: 'Backend', items: 'Node.js, Express.js, REST API Design, Request Validation, Centralized Error Handling, Modular Architecture' },
    { label: 'Databases', items: 'MongoDB, Mongoose, MySQL' },
    { label: 'Frontend', items: 'React.js, React Hooks, React Router, Redux Toolkit, Context API, TanStack Query, Axios, Fetch API, Tailwind CSS' },
    { label: 'Authentication & Security', items: 'JWT Authentication, Role-Based Access Control (RBAC), Server-to-Server Authorization' },
    { label: 'Distributed Systems', items: 'Request Routing, Retry and Fallback Logic, Edge Nodes' },
    { label: 'Testing & Quality', items: 'Vitest, Jest, React Testing Library, Performance Optimization, Accessibility (a11y)' },
    { label: 'Tools', items: 'Git, GitHub, Vite, npm, Postman, Cloudinary' },
  ],

  experience,
  projects,
  education,

  // Worded exactly as on the PDF.
  certifications: [
    'Microsoft Azure AI Fundamentals Internship (May 2025 - Jun 2025): Azure Cognitive Services',
    'IBM SkillsBuild AI Internship (Jul 2025): machine learning, data preprocessing, model development',
    'Smart India Hackathon 2024: team participant',
  ],
};
