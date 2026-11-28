import { siteConfig } from '../config/site.config';

export const projects = [
  {
    slug: 'supplynest',
    name: 'SupplyNest',
    kind: 'Distribution and inventory management platform',
    resumeTitle: 'Distribution & Inventory Management Platform',
    summary:
      'An inventory system for a distribution business. It keeps track of products, stock levels and every stock movement, and each role (SuperAdmin, Admin, Manager, Staff) only gets the actions it is supposed to have.',
    points: [
      'Built a full-stack MERN application covering product management, inventory operations, stock transactions, authentication and role-based access.',
      'Developed a modular React and TypeScript frontend with reusable components, protected routes and TanStack Query for server state.',
      'Designed REST APIs on Express.js with MongoDB and Mongoose models for auth, products, inventory and stock transactions, with RBAC, request validation and centralized error handling.',
    ],
    stack: ['React', 'TypeScript', 'TanStack Query', 'Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'Zod', 'Cloudinary', 'Winston'],
    links: {
      code: siteConfig.projects.supplyNest.repository,
      caseStudy: '/projects/supplynest',
    },
  },
  {
    slug: 'novexa',
    name: 'Novexa',
    kind: 'Multi-vendor e-commerce and delivery platform',
    resumeTitle: 'Multi-Vendor E-Commerce & Delivery Platform',
    summary:
      'A marketplace with four kinds of users. Customers browse and order, sellers manage their products, drivers handle deliveries and admins look after the platform. Each role gets its own layout and its own protected routes.',
    points: [
      'Built a multi-role application with Customer, Seller, Driver and Admin workflows covering product discovery, cart, checkout and order management.',
      'Developed a reusable React frontend with role-specific layouts and protected routing, connected through Axios to JWT-authenticated REST APIs on Express.js.',
      'Integrated Node.js, Express.js and MongoDB services with Cloudinary-based media workflows.',
    ],
    stack: ['React', 'Axios', 'Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'JWT', 'Cloudinary'],
    links: {
      live: siteConfig.projects.novexa.live,
      code: siteConfig.projects.novexa.repository,
    },
  },
  {
    slug: 'edgesync',
    name: 'EdgeSync',
    kind: 'Distributed content delivery and edge routing system',
    resumeTitle: 'Distributed Content Delivery & Edge Routing System',
    summary:
      'A set of Node.js services that act as edge nodes in different regions. A request is routed to one of them, and if that node fails the router retries or falls back to another. I built it to understand how routing and failure handling work underneath a CDN.',
    points: [
      'Implemented Node.js and Express.js services that route requests across geographically separated edge nodes, with retry and fallback logic and server-to-server authorization.',
    ],
    stack: ['Node.js', 'Express.js', 'JavaScript', 'REST APIs'],
    links: {
      code: siteConfig.projects.edgeSync.repository,
    },
  },
];
