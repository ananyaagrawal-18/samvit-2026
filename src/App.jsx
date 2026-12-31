import React, { useState, useCallback, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useEvent } from './context/EventContext';
import { CinematicIntro } from './components/CinematicIntro';
import { FuturisticCursor } from './components/FuturisticCursor';
import { thunderAudio } from './utils/thunderAudio';
import { AmbientUniverse } from './components/AmbientUniverse';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Domains } from './components/Domains';
import { Timeline } from './components/Timeline';
import { Prizes } from './components/Prizes';
import { Sponsors } from './components/Sponsors';
import { GetInvolved } from './components/GetInvolved';
import { Footer } from './components/Footer';
import { RegisterModal } from './components/RegisterModal';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';

function checkIsAdminRoute() {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return path === '/admin' || path.startsWith('/admin/') || hash === '#admin';
}

export default function App() {
  const { config, isAdminAuthenticated, authLoading, recordPartnerClick } = useEvent();

  const [isAdminRoute, setIsAdminRoute] = useState(checkIsAdminRoute);
  const [showIntro, setShowIntro] = useState(() => !checkIsAdminRoute());
  const [introKey, setIntroKey] = useState(0);
  const [introCompletedOnce, setIntroCompletedOnce] = useState(() => checkIsAdminRoute());

  const [registerOpen, setRegisterOpen] = useState(false);
  const [preferredTrack, setPreferredTrack] = useState('');

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(checkIsAdminRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const navigateTo = useCallback((path) => {
    window.history.pushState({}, '', path);
    const admin = path === '/admin';
    setIsAdminRoute(admin);
    if (!admin) {
      setIntroCompletedOnce(true);
      setShowIntro(false);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    setIntroCompletedOnce(true);
  }, []);

  const handleReplayIntro = useCallback(() => {
    // Synchronously unlock Web Audio right inside the user click gesture!
    thunderAudio.setMuted(false);
    thunderAudio.resumeSync();
    window.scrollTo({ top: 0, behavior: 'instant' });
    setIntroKey((k) => k + 1);
    setShowIntro(true);
  }, []);

  const handleRegisterClick = useCallback(
    (trackName = '') => {
      const mode = config.partnerLink?.mode || 'both';
      const partnerUrl = config.partnerLink?.url;
      if (mode === 'direct' && partnerUrl) {
        recordPartnerClick();
        window.open(partnerUrl, '_blank', 'noopener,noreferrer');
        return;
      }
      setPreferredTrack(typeof trackName === 'string' ? trackName : '');
      setRegisterOpen(true);
    },
    [config.partnerLink, recordPartnerClick]
  );

  // Admin Portal Route (/admin)
  if (isAdminRoute) {
    if (authLoading) {
      return (
        <div className="min-h-screen bg-[#040709] text-summit flex items-center justify-center font-mono text-xs uppercase tracking-[0.26em]">
          <FuturisticCursor />
          Verifying Admin Session...
        </div>
      );
    }
    return isAdminAuthenticated ? (
      <>
        <FuturisticCursor />
        <AdminDashboard onBackToSite={() => navigateTo('/')} />
      </>
    ) : (
      <>
        <FuturisticCursor />
        <AdminLogin onBackToSite={() => navigateTo('/')} />
      </>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#040709] text-[#F5F7FF]">
      {/* Custom futuristic electric cursor across intro & site */}
      <FuturisticCursor />
      {/* Persistent cinematic opening sequence (plays once per visit, replayable anytime) */}
      <AnimatePresence mode="wait">
        {showIntro && (
          <CinematicIntro
            key={introKey}
            skipGate={introKey > 0}
            onComplete={handleIntroComplete}
          />
        )}
      </AnimatePresence>

      {/* Deep ambient futuristic digital universe */}
      <AmbientUniverse />

      {/* Main summit experience */}
      <Navbar
        onRegisterClick={() => handleRegisterClick('')}
        onReplayIntro={handleReplayIntro}
        onOpenAdmin={() => navigateTo('/admin')}
      />

      <main className="relative z-10">
        <Hero
          onRegisterClick={() => handleRegisterClick('')}
          introDone={!showIntro || introCompletedOnce}
        />
        <About />
        <Domains onRegisterClick={handleRegisterClick} />
        <Timeline />
        <Prizes onRegisterClick={() => handleRegisterClick('')} />
        <Sponsors />
        <GetInvolved onRegisterClick={() => handleRegisterClick('')} />
      </main>

      <Footer
        onReplayIntro={handleReplayIntro}
        onOpenAdmin={() => navigateTo('/admin')}
      />

      <RegisterModal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        initialTrack={preferredTrack}
      />
    </div>
  );
}
