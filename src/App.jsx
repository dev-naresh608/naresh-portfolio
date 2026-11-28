import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, LazyMotion, MotionConfig, m } from 'motion/react';
import { Layout } from './components/layout/Layout';
import { ScrollToTop } from './components/common/ScrollToTop';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { scrollToTarget, startSmoothScroll } from './lib/smoothScroll';
import { useThemeVersion } from './lib/theme';

const SupplyNestCaseStudy = lazy(() =>
  import('./pages/projects/SupplyNestCaseStudy').then((mod) => ({ default: mod.SupplyNestCaseStudy })),
);
const Resume = lazy(() => import('./pages/Resume').then((mod) => ({ default: mod.Resume })));

const loadMotionFeatures = () => import('./lib/motionFeatures').then((mod) => mod.default);

const LoadingFallback = () => <div className="min-h-[60vh]" aria-busy="true" />;

const CURTAIN_EASE = [0.76, 0, 0.24, 1];

// While the curtain covers the screen, jump the new page to the top
// (unless the link points at a section, which ScrollToTop handles).
const resetScroll = () => {
  if (window.location.hash) return;
  scrollToTarget(0, { immediate: true });
  // Safety net for the next two frames, in case anything restores an older position.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (!window.location.hash && window.scrollY > 0) scrollToTarget(0, { immediate: true });
    }),
  );
};

const AnimatedRoutes = () => {
  const location = useLocation();
  const themeVersion = useThemeVersion();

  return (
    <AnimatePresence mode="wait" initial={false} onExitComplete={resetScroll}>
      <m.div key={location.pathname} data-page={location.pathname}>
        {/* Page change: a dark curtain rises over the old page, then lifts off the new one. */}
        <m.div
          aria-hidden="true"
          className="page-curtain pointer-events-none fixed inset-0 z-[60] origin-bottom bg-ink"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 0 }}
          exit={{ scaleY: 1, transition: { duration: 0.5, ease: CURTAIN_EASE } }}
        />
        <m.div
          aria-hidden="true"
          className="page-curtain pointer-events-none fixed inset-0 z-[60] origin-top bg-ink"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0, transition: { duration: 0.6, ease: CURTAIN_EASE, delay: 0.05 } }}
          exit={{ scaleY: 0, transition: { duration: 0 } }}
        />

        {/* data-ripple: the Water UI bends this content like water on a tap. */}
        <div data-ripple="">
          <Suspense fallback={<LoadingFallback />}>
            <Routes location={location}>
              <Route path="/" element={<Home key={themeVersion} />} />
              <Route path="/resume" element={<Resume />} />
              <Route path="/projects/supplynest" element={<SupplyNestCaseStudy />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </div>
      </m.div>
    </AnimatePresence>
  );
};

export default function App() {
  useEffect(() => startSmoothScroll(), []);

  return (
    <LazyMotion features={loadMotionFeatures}>
      <MotionConfig reducedMotion="user">
        <Router>
          <ScrollToTop />
          <Layout>
            <AnimatedRoutes />
          </Layout>
        </Router>
      </MotionConfig>
    </LazyMotion>
  );
}
