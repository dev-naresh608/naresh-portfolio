const env = import.meta.env;

// Portfolio content lives in code so it can't drift from an old env value.
// Only the EmailJS keys are read from the environment.
export const siteConfig = Object.freeze({
  site: {
    url: 'https://naresh-portfolio-lime.vercel.app',
    name: 'Naresh Chaudhary',
    role: 'Software Developer',
  },

  contact: {
    email: 'dev.naresh608@gmail.com',
    phone: '+91 7990039450',
    location: 'Ahmedabad, Gujarat, India',
  },

  social: {
    github: 'https://github.com/dev-naresh608',
    linkedin: 'https://www.linkedin.com/in/naresh608',
  },

  projects: {
    supplyNest: {
      repository: 'https://github.com/dev-naresh608/supplyNest',
    },
    novexa: {
      repository: 'https://github.com/dev-naresh608/novexa',
      live: 'https://novexa-indol.vercel.app/',
    },
    edgeSync: {
      repository: 'https://github.com/dev-naresh608/EdgeSync',
    },
  },

  resume: {
    path: '/Naresh_Resume.pdf',
    fileName: 'Naresh_Chaudhary_Resume.pdf',
  },

  emailjs: {
    serviceId: env.VITE_EMAILJS_SERVICE_ID || 'service_u6t9cdx',
    templateId: env.VITE_EMAILJS_TEMPLATE_ID || 'temp_pzs0o23_portfolio',
    publicKey: env.VITE_EMAILJS_PUBLIC_KEY || 'cJxZCC0uYl4qszrSU',
  },
});

export const displayUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
