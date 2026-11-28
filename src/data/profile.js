import { siteConfig } from '../config/site.config';

export const profile = {
  name: siteConfig.site.name,
  role: siteConfig.site.role,
  location: siteConfig.contact.location,
  email: siteConfig.contact.email,
  phone: siteConfig.contact.phone,
  github: siteConfig.social.github,
  linkedin: siteConfig.social.linkedin,
  resumeUrl: siteConfig.resume.path,
  resumeFileName: siteConfig.resume.fileName,
  photo: '/naresh-chaudhary.jpg',
};

export const navLinks = [
  { name: 'About', href: '#about' },
  { name: 'Experience', href: '#experience' },
  { name: 'Projects', href: '#projects' },
  { name: 'Skills', href: '#skills' },
  { name: 'Education', href: '#education' },
  { name: 'Contact', href: '#contact' },
];
