import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { Cursor } from './Cursor';
import { Intro } from './Intro';

export const Layout = ({ children }) => (
  <div className="flex min-h-screen flex-col">
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-sm focus:text-paper"
    >
      Skip to content
    </a>
    <Navbar />
    <main id="main" className="flex-1">
      {children}
    </main>
    <Footer />
    <Cursor />
    <Intro />
  </div>
);
