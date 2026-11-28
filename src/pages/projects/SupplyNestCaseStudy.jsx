import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { m, useScroll, useTransform } from 'motion/react';
import { siteConfig } from '../../config/site.config';
import { EASE, enterWhen, reveal, revealFrom } from '../../lib/motion';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { useIntroDone } from '../../lib/intro';
import { useLiteMotion } from '../../lib/useLiteMotion';
import { useParallax } from '../../lib/useParallax';
import { GithubIcon } from '../../components/common/Icons';
import { SplitText } from '../../components/common/SplitText';
import { Stagger, StaggerItem } from '../../components/common/Reveal';

const repo = siteConfig.projects.supplyNest.repository;

// Each block slides in from its side; the heading rises word by word.
const Block = ({ title, side = 'left', children }) => (
  <m.section {...revealFrom(side, 0, 70)} className="mt-16">
    <SplitText as="h2" text={title} className="font-serif text-[1.75rem] font-semibold tracking-tight text-ink" />
    <div className="mt-4">{children}</div>
  </m.section>
);

const stepVariants = {
  hidden: { opacity: 0, x: -40 },
  show: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE } },
};

const numberVariants = {
  hidden: { scale: 0 },
  show: { scale: 1, transition: { type: 'spring', stiffness: 380, damping: 18 } },
};

const Code = ({ children }) => <code className="font-mono text-[15px] text-ink">{children}</code>;

const requestSteps = [
  'Helmet sets the security headers and the rate limiter checks how many requests the client has made.',
  'The JWT is read from an HTTP-only cookie and verified.',
  'RBAC middleware checks whether the user’s role is allowed to call this route.',
  'Zod validates the body, URL params and query string. Anything malformed gets a 400 here.',
  'The controller hands the work to the module’s service.',
  'The service reads or writes MongoDB through Mongoose.',
];

const roles = [
  { role: 'SuperAdmin', products: 'Full control', stock: 'Full control', users: 'Manage all roles' },
  { role: 'Admin', products: 'Create, edit, delete', stock: 'Record, approve', users: 'Manage staff' },
  { role: 'Manager', products: 'Create, edit', stock: 'Record, approve', users: 'Read only' },
  { role: 'Staff', products: 'Read only', stock: 'Record transfers', users: 'No access' },
];

const schemas = [
  { name: 'User', fields: 'name, email, passwordHash, role, status, createdAt' },
  { name: 'Product', fields: 'sku, title, categoryId, price, quantity, imageUrl' },
  { name: 'Transaction', fields: 'productId, userId, type (IN / OUT), delta, timestamp' },
];

const endpoints = [
  { method: 'POST', path: '/api/v1/auth/login', note: 'Log in and set the session cookie' },
  { method: 'GET', path: '/api/v1/products', note: 'Paginated product list' },
  { method: 'POST', path: '/api/v1/products', note: 'Create a product (Admin, Manager)' },
  { method: 'POST', path: '/api/v1/stock/transactions', note: 'Record a stock movement' },
];

const moduleTree = `src/modules/
├── auth/           registration, login, cookies, password hashing
├── users/          profiles and role assignment
├── products/       catalog, categories, Cloudinary uploads
├── inventory/      stock counts per branch, reorder alerts
└── transactions/   stock movement ledger (IN and OUT)`;

const stack = 'React, TypeScript, TanStack Query, Node.js, Express.js, MongoDB, Mongoose, Zod, Cloudinary, Winston';

export const SupplyNestCaseStudy = () => {
  useDocumentTitle('SupplyNest case study | Naresh Chaudhary');
  const play = useIntroDone();
  const lite = useLiteMotion();

  // Header parallax: the title drifts up and fades, a big outlined "01" sinks slower behind it.
  const headerRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: headerRef, offset: ['start start', 'end start'] });
  const titleY = useTransform(scrollYProgress, [0, 1], lite ? [0, 0] : [0, -70]);
  const titleOpacity = useTransform(scrollYProgress, [0, 1], lite ? [1, 1] : [1, 0.3]);
  const ghostY = useParallax(headerRef, -40, 160, { offset: ['start start', 'end start'] });

  return (
    <article className="relative isolate overflow-clip">
      <m.span
        aria-hidden="true"
        style={{ y: ghostY }}
        className="pointer-events-none absolute right-[4%] top-24 -z-10 hidden select-none font-serif text-[18rem] font-semibold leading-none tracking-[-0.05em] text-transparent [-webkit-text-stroke:1px_var(--ghost-stroke)] lg:block"
      >
        01
      </m.span>
      <div className="container-page py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <m.div {...enterWhen(play, 0)}>
          <Link to="/#projects" className="link text-[15px] text-ink-soft">
            Back to projects
          </Link>
        </m.div>

        <header ref={headerRef} className="mt-12 border-b border-line pb-10">
          <m.div style={{ y: titleY, opacity: titleOpacity }}>
            <m.p {...enterWhen(play, 0.05)} className="text-sm text-ink-muted">
              Case study
            </m.p>
            <SplitText
              as="h1"
              onMount
              play={play}
              delay={0.1}
              text="SupplyNest"
              className="mt-3 font-serif text-5xl font-semibold tracking-[-0.02em] text-ink sm:text-7xl"
            />
            <SplitText
              as="p"
              onMount
              play={play}
              delay={0.3}
              stagger={0.03}
              text="How the backend of an inventory system is put together"
              className="mt-4 text-xl leading-snug text-ink-soft sm:text-2xl"
            />
          </m.div>
          <m.div {...enterWhen(play, 0.6)} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a className="btn btn-primary" href={repo} target="_blank" rel="noopener noreferrer">
              <GithubIcon className="h-4 w-4" />
              Source code
            </a>
            <p className="font-mono text-[13px] leading-relaxed text-ink-muted">{stack}</p>
          </m.div>
        </header>

        <div className="text-[17px] leading-relaxed text-ink-soft">
          <Block side="left" title="What it is">
            <p>
              SupplyNest (also called Invora Platform) is an inventory and distribution system. It tracks products, how
              much stock each branch holds, and every movement of stock in or out. Different people in the business get
              different permissions, from a SuperAdmin who can do everything down to Staff who can only record
              transfers.
            </p>
            <p className="mt-4">
              The frontend is React and TypeScript with TanStack Query for server state. Most of this write-up is about
              the Node.js and Express backend, because that&apos;s where the interesting decisions were.
            </p>
          </Block>

          <Block side="right" title="Problems it had to handle">
            <ul className="bullets">
              <li>
                <span className="text-ink">Permissions.</span> A staff account shouldn&apos;t be able to change stock
                counts or delete products just because the endpoint exists.
              </li>
              <li>
                <span className="text-ink">Untracked changes.</span> If stock changes without a record, nobody can
                explain later why the numbers are off.
              </li>
              <li>
                <span className="text-ink">Bad input.</span> A malformed request body should never reach the database.
              </li>
              <li>
                <span className="text-ink">Token theft.</span> Keeping the JWT in localStorage would expose it to any XSS
                bug on the page.
              </li>
            </ul>
          </Block>

          <Block side="left" title="How a request moves through the backend">
            <Stagger as="ol" stagger={0.12} delay={0.2} className="space-y-3">
              {requestSteps.map((step, i) => (
                <m.li key={step} variants={stepVariants} className="flex gap-4">
                  <m.span
                    variants={numberVariants}
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-card font-mono text-xs text-ink"
                  >
                    {i + 1}
                  </m.span>
                  <span>{step}</span>
                </m.li>
              ))}
            </Stagger>
          </Block>

          <Block side="right" title="How the code is organised">
            <p>
              Each domain lives in its own folder with its routes, controller, service and validation schemas. Adding a
              permission check or a new rule to one module doesn&apos;t mean touching the others.
            </p>
            <pre className="mt-5 overflow-x-auto rounded-lg border border-line bg-card px-5 py-4 font-mono text-[13px] leading-relaxed text-ink">
              {moduleTree}
            </pre>
          </Block>

          <Block side="left" title="Login and sessions">
            <p>
              Passwords are hashed with bcrypt. After a successful login the server issues a JWT, but it never goes to
              localStorage. It travels only in an <Code>HTTP-only</Code>, <Code>SameSite=Strict</Code> cookie, so page
              scripts can&apos;t read it.
            </p>
          </Block>

          <Block side="right" title="Roles and permissions">
            <div className="overflow-x-auto rounded-lg border border-line bg-card">
              <table className="w-full min-w-[34rem] text-left text-[15px]">
                <thead className="border-b border-line text-sm text-ink-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">Role</th>
                    <th scope="col" className="px-4 py-3 font-medium">Products</th>
                    <th scope="col" className="px-4 py-3 font-medium">Stock movements</th>
                    <th scope="col" className="px-4 py-3 font-medium">Users</th>
                  </tr>
                </thead>
                <Stagger as="tbody" stagger={0.1} delay={0.2} className="divide-y divide-line">
                  {roles.map((row) => (
                    <StaggerItem as="tr" key={row.role} className="transition-colors hover:bg-paper/70">
                      <th scope="row" className="px-4 py-3 font-medium text-ink">{row.role}</th>
                      <td className="px-4 py-3">{row.products}</td>
                      <td className="px-4 py-3">{row.stock}</td>
                      <td className="px-4 py-3">{row.users}</td>
                    </StaggerItem>
                  ))}
                </Stagger>
              </table>
            </div>
          </Block>

          <Block side="left" title="Stock movements">
            <p>
              Every change to inventory, whether it&apos;s a restock, a dispatch or a return, writes a transaction record
              with the product SKU, the quantity before and after, the user who made the change and a timestamp.
              Records are never edited afterwards, so the history always adds up to the current count.
            </p>
          </Block>

          <Block side="right" title="Data model">
            <dl className="divide-y divide-line border-y border-line">
              {schemas.map((schema) => (
                <div key={schema.name} className="grid gap-1 py-3.5 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6">
                  <dt className="font-medium text-ink">{schema.name}</dt>
                  <dd className="font-mono text-[14px] text-ink-soft">{schema.fields}</dd>
                </div>
              ))}
            </dl>
          </Block>

          <Block side="left" title="API">
            <ul className="divide-y divide-line border-y border-line">
              {endpoints.map((ep) => (
                <li
                  key={`${ep.method} ${ep.path}`}
                  className="grid gap-1 py-3.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-6"
                >
                  <code className="font-mono text-[14px] text-ink">
                    <span className="mr-2 font-medium text-accent">{ep.method}</span>
                    {ep.path}
                  </code>
                  <span className="text-[15px]">{ep.note}</span>
                </li>
              ))}
            </ul>
          </Block>

          <Block side="right" title="Errors and logging">
            <p>
              Validation failures come back as a standard 400 response, and every other error goes through one central
              error handler instead of being handled differently in each route. Winston writes JSON logs with timestamps
              and request context into <Code>error.log</Code> and <Code>combined.log</Code>.
            </p>
          </Block>

          <Block side="left" title="Trade-offs">
            <p>
              <span className="text-ink">A modular monolith instead of microservices.</span> One deployable app with
              strict folders per domain keeps the code boundaries clean without the network calls and deployment work
              that separate services would add at this size.
            </p>
            <p className="mt-4">
              <span className="text-ink">MongoDB instead of SQL.</span> Document schemas were quicker to change while
              the model was still moving, and Mongoose schema validation covers the constraints a relational database
              would normally enforce, where they matter.
            </p>
          </Block>

          <Block side="right" title="What I learned, and what's next">
            <p>
              Splitting the backend by domain early made it easy to add permission checks and validation later without
              rewriting routes. Next I&apos;d like to add Redis caching for product queries and WebSocket notifications
              when stock drops below a threshold.
            </p>
          </Block>
        </div>

        <m.div {...reveal()} className="mt-20 flex flex-wrap items-center gap-3 border-t border-line pt-8">
          <a className="btn btn-primary" href={repo} target="_blank" rel="noopener noreferrer">
            <GithubIcon className="h-4 w-4" />
            View the source code
          </a>
          <Link className="btn btn-secondary" to="/#projects">
            Back to the portfolio
          </Link>
        </m.div>
      </div>
      </div>
    </article>
  );
};
