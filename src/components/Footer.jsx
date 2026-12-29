import React from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Instagram,
  Linkedin,
  Github,
  RotateCcw,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { useEvent } from '../context/EventContext';
import { SamvitLogo } from './SamvitLogo';

function SocialIcon({ name }) {
  if (name === 'Instagram') return <Instagram className="w-4 h-4" />;
  if (name === 'LinkedIn') return <Linkedin className="w-4 h-4" />;
  if (name === 'GitHub') return <Github className="w-4 h-4" />;
  return <ExternalLink className="w-4 h-4" />;
}

export function Footer({ onReplayIntro, onOpenAdmin }) {
  const { config: eventConfig } = useEvent();
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer
      id="contact"
      className="relative bg-[#040709] pt-24 pb-10 overflow-hidden"
    >
      <div className="absolute top-0 inset-x-0 h-[1px] section-seam" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top split: Left "Let's Connect", Right glowing dark architectural map with pin */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pb-12 sm:pb-16 border-b border-white/[0.07]">
          <div className="lg:col-span-6 text-center sm:text-left">
            <div className="inline-flex items-center gap-3 mb-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-summit">
              <span>Contact Us</span>
              <span className="w-8 h-[1px] bg-summit/55" />
            </div>

            <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.02em] text-white">
              Let&apos;s <span className="text-summit-accent">Connect</span>
            </h2>

            <p className="mt-4 text-sm sm:text-base text-ice/62 max-w-md mx-auto sm:mx-0">
              Have questions about tracks, team rules, or sponsorship? We&apos;d love to hear from you.
            </p>

            {/* Clean contact rows */}
            <div className="mt-6 sm:mt-7 flex flex-col sm:flex-row sm:flex-wrap items-center sm:items-start gap-x-7 gap-y-3 text-sm text-ice/75">
              <a
                href={`mailto:${eventConfig.contact.email}`}
                className="inline-flex items-center gap-2.5 hover:text-summit transition-colors"
              >
                <Mail className="w-4 h-4 text-summit shrink-0" />
                <span>{eventConfig.contact.email}</span>
              </a>
              <span className="inline-flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-summit shrink-0" />
                <span>{eventConfig.contact.phone}</span>
              </span>
              <span className="inline-flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-cyan-electric shrink-0" />
                <span>{eventConfig.contact.address}</span>
              </span>
            </div>

            <div className="mt-4 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-ice/48">
              {eventConfig.contact.institution} · {eventConfig.contact.department}
            </div>

            {/* Perfectly aligned Social icon pills + Replay Intro + Admin */}
            <div className="mt-7 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              {eventConfig.contact.socials.map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.name}
                  title={s.name}
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/12 bg-white/[0.03] text-ice/70 hover:text-summit hover:border-summit/55 hover:bg-summit/10 transition-all"
                >
                  <SocialIcon name={s.name} />
                </a>
              ))}

              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.03] px-4 h-10 font-mono text-[11px] uppercase tracking-[0.14em] text-ice/72 hover:border-summit/55 hover:text-summit transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Intro</span>
              </button>

              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-2 rounded-lg border border-summit/30 bg-summit/[0.06] px-4 h-10 font-mono text-[11px] uppercase tracking-[0.14em] text-summit hover:bg-summit/15 transition-all"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            </div>
          </div>

          {/* Right: Glowing stylized dark map silhouette with pulsing location pin (matching reference!) */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-2xl border border-summit/18 bg-[#050C0F] overflow-hidden aspect-[16/8.5] flex items-center justify-center">
              {/* Subtle radial map glow */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 52% 48%, rgba(0,229,163,0.18) 0%, rgba(0,229,255,0.06) 38%, transparent 72%)',
                }}
              />
              {/* Stylized geometric road/contour grid SVG */}
              <svg viewBox="0 0 600 320" className="w-full h-full opacity-75" fill="none" aria-hidden="true">
                <path d="M-10 210 L110 170 L210 205 L330 120 L450 155 L610 90" stroke="rgba(0,229,163,0.2)" strokeWidth="1.2" />
                <path d="M40 330 L145 230 L265 215 L360 160 L495 190 L590 250" stroke="rgba(0,229,255,0.16)" strokeWidth="1" />
                <path d="M90 -10 L160 110 L290 135 L395 60 L515 70 L610 15" stroke="rgba(0,229,163,0.14)" strokeWidth="1" />
                <path d="M180 40 L240 160 L300 280" stroke="rgba(0,229,163,0.12)" strokeWidth="1" strokeDasharray="4 6" />
                <path d="M350 20 L315 155 L410 300" stroke="rgba(0,229,255,0.12)" strokeWidth="1" strokeDasharray="4 6" />
                {/* Stylized glowing polygon territory */}
                <polygon
                  points="180,95 275,68 380,92 430,175 355,242 230,228 165,162"
                  fill="rgba(0,229,163,0.06)"
                  stroke="rgba(0,229,163,0.28)"
                  strokeWidth="1.2"
                />
              </svg>

              {/* Glowing center location pin */}
              <div className="absolute flex flex-col items-center">
                <div className="relative flex items-center justify-center">
                  <span className="absolute w-16 h-16 rounded-full bg-summit/20 animate-ping" />
                  <span className="relative w-12 h-12 rounded-full bg-gradient-to-br from-summit to-cyan-electric flex items-center justify-center shadow-[0_0_30px_rgba(0,229,163,0.75)]">
                    <MapPin className="w-6 h-6 text-[#03120E] stroke-[2.2]" />
                  </span>
                </div>
                <div className="mt-3 max-w-[85%] truncate rounded-full border border-summit/35 bg-[#040709]/85 backdrop-blur-md px-3.5 py-1 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.16em] text-summit text-center">
                  {eventConfig.meta.venue}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar: Logo + quick nav + copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-ice/48">
          <div className="flex items-center gap-6">
            <SamvitLogo className="h-6 w-6" showWordmark wordmarkClass="text-sm" />
            <div className="hidden sm:flex items-center gap-5">
              {eventConfig.navLinks.map((l) => (
                <a
                  key={l.id}
                  href={`#${l.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo(l.id);
                  }}
                  className="hover:text-summit transition-colors"
                >
                  {l.label}
                </a>
              ))}
            </div>
          </div>
          <span className="font-mono text-[10px] sm:text-[11px] text-center md:text-right">{eventConfig.contact.copyright}</span>
        </div>
      </div>
    </footer>
  );
}
