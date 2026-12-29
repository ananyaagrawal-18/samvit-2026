import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, RotateCcw, ChevronRight, ShieldCheck } from 'lucide-react';
import { useEvent } from '../context/EventContext';
import { SamvitLogo } from './SamvitLogo';

export function Navbar({ onRegisterClick, onReplayIntro, onOpenAdmin }) {
  const { config: eventConfig } = useEvent();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = eventConfig.navLinks.map((l) => l.id);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#040709]/88 backdrop-blur-xl border-b border-summit/15 shadow-[0_8px_40px_rgba(0,0,0,0.6)]'
            : 'bg-gradient-to-b from-[#040709]/80 to-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Left: SAMVIT brand mark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('home');
            }}
            className="flex items-center group focus:outline-none"
            aria-label="SAMVIT Home"
          >
            <SamvitLogo
              className="h-8 w-8 transition-transform duration-300 group-hover:scale-105"
              showWordmark
              wordmarkClass="text-lg sm:text-xl"
            />
          </a>

          {/* Center: Clean minimal navigation links (matching reference) */}
          <nav className="hidden lg:flex items-center gap-7">
            {eventConfig.navLinks.map((link) => {
              const isActive = activeId === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo(link.id);
                  }}
                  className={`relative py-1 text-[13px] font-heading font-medium tracking-[0.04em] transition-colors ${
                    isActive ? 'text-summit' : 'text-ice/70 hover:text-ice'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-line"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute left-0 right-0 -bottom-1 h-[2px] rounded-full bg-gradient-to-r from-summit to-cyan-electric shadow-[0_0_8px_rgba(0,229,163,0.8)]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right: Replay Intro + solid glowing Register Now */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onReplayIntro}
              title="Replay cinematic lightning intro"
              aria-label="Replay cinematic lightning intro"
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/12 bg-void/50 text-ice/65 hover:text-summit hover:border-summit/45 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onOpenAdmin}
              title="Admin Dashboard"
              aria-label="Open Admin Dashboard"
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/12 bg-void/50 text-ice/65 hover:text-summit hover:border-summit/45 transition-all"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onRegisterClick}
              className="hidden sm:inline-flex items-center gap-1.5 btn-summit rounded-md px-5 py-2.5 text-[12px] font-heading font-bold tracking-[0.06em]"
            >
              <span>Register Now</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/15 bg-void/70 text-ice hover:border-summit/50 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-4 top-20 z-40 rounded-2xl border border-summit/25 bg-[#060E10]/96 backdrop-blur-2xl p-5 shadow-2xl lg:hidden"
          >
            <nav className="flex flex-col gap-1">
              {eventConfig.navLinks.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo(link.id);
                  }}
                  className={`px-4 py-3 rounded-lg text-sm font-heading font-medium transition-colors ${
                    activeId === link.id
                      ? 'bg-summit/12 text-summit border border-summit/25'
                      : 'text-ice/75 hover:bg-white/5 hover:text-ice'
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="mt-5 pt-5 border-t border-white/10 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onRegisterClick();
                }}
                className="w-full btn-summit rounded-md py-3 text-xs font-heading font-bold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-1.5"
              >
                <span>Register Now</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onReplayIntro();
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-white/15 py-2.5 text-[11px] font-mono uppercase tracking-[0.16em] text-ice/75 hover:text-summit"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Intro</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAdmin();
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-summit/35 bg-summit/10 py-2.5 text-[11px] font-mono uppercase tracking-[0.16em] text-summit"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Panel</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
