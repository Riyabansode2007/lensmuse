import { useCallback, useEffect, useRef, useState } from 'react';
import { ThemeProvider } from './context/ThemeContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Toast from './components/Toast.jsx';
import HomePage from './pages/HomePage.jsx';
import StudioPage from './pages/StudioPage.jsx';
import TrendsPage from './pages/TrendsPage.jsx';
import AboutPage from './pages/AboutPage.jsx';

const VALID_PAGES = new Set(['home', 'studio', 'trends', 'about']);

function getInitialPage() {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  return VALID_PAGES.has(hash) ? hash : 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState(getInitialPage);
  const [pendingPresetId, setPendingPresetId] = useState(null);
  const [pendingSampleId, setPendingSampleId] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const navigate = useCallback((page) => {
    const next = VALID_PAGES.has(page) ? page : 'home';
    setActivePage(next);
    window.history.replaceState(null, '', next === 'home' ? '#home' : `#${next}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
      if (VALID_PAGES.has(hash)) setActivePage(hash);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3600);
  }, []);

  const handleTryPreset = useCallback(
    (presetId) => {
      setPendingPresetId(presetId);
      navigate('studio');
    },
    [navigate]
  );

  const handleOpenSample = useCallback(
    (sampleId) => {
      setPendingSampleId(sampleId);
      navigate('studio');
    },
    [navigate]
  );

  const clearInitialPreset = useCallback(() => {
    setPendingPresetId(null);
  }, []);

  const clearInitialSample = useCallback(() => {
    setPendingSampleId(null);
  }, []);

  return (
    <ThemeProvider>
      <div className="flex min-h-screen flex-col bg-canvas text-ink">
        <Navbar activePage={activePage} onNavigate={navigate} />

        <main className="flex-1">
          {activePage === 'home' && (
            <HomePage
              onNavigate={navigate}
              onTryPreset={handleTryPreset}
              onOpenSample={handleOpenSample}
            />
          )}
          {activePage === 'studio' && (
            <StudioPage
              initialPresetId={pendingPresetId}
              initialSampleId={pendingSampleId}
              onClearInitialPreset={clearInitialPreset}
              onClearInitialSample={clearInitialSample}
              onNotify={showToast}
            />
          )}
          {activePage === 'trends' && <TrendsPage onTryPreset={handleTryPreset} />}
          {activePage === 'about' && <AboutPage onNavigate={navigate} />}
        </main>

        <Footer onNavigate={navigate} />

        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </ThemeProvider>
  );
}
