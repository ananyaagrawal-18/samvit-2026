import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Link2,
  SlidersHorizontal,
  CalendarClock,
  ExternalLink,
  LogOut,
  Search,
  Download,
  Trash2,
  Plus,
  ArrowUp,
  ArrowDown,
  Save,
  RotateCcw,
  CheckCircle2,
  MousePointerClick,
  UserCheck,
  Clock,
  Menu,
  X,
  Handshake,
} from 'lucide-react';
import { useEvent } from '../context/EventContext';
import { SamvitLogo } from './SamvitLogo';

const NAV_ITEMS = [
  { id: 'teams', label: 'Registered Teams', icon: Users },
  { id: 'partner', label: 'Partner Payment Link', icon: Link2 },
  { id: 'sponsors', label: 'Sponsors Editor', icon: Handshake },
  { id: 'content', label: 'Site Content', icon: SlidersHorizontal },
  { id: 'timeline', label: 'Timeline Editor', icon: CalendarClock },
];

function normalizeSponsorsList(sponsorsConfig) {
  if (!sponsorsConfig) return [];
  if (Array.isArray(sponsorsConfig.list)) return sponsorsConfig.list;
  const title = (sponsorsConfig.titleTier || []).map((s) => ({
    name: s.name || '',
    subtitle: s.subtitle || '',
    tier: 'Title Partner',
    website: s.website || '',
    logoUrl: s.logoUrl || '',
  }));
  const gold = (sponsorsConfig.goldTier || []).map((s) => ({
    name: s.name || '',
    subtitle: s.subtitle || '',
    tier: 'Gold Partner',
    website: s.website || '',
    logoUrl: s.logoUrl || '',
  }));
  const eco = (sponsorsConfig.ecosystemTier || []).map((s) => ({
    name: s.name || '',
    subtitle: s.subtitle || '',
    tier: 'Ecosystem Partner',
    website: s.website || '',
    logoUrl: s.logoUrl || '',
  }));
  return [...title, ...gold, ...eco];
}

const STATUS_STYLES = {
  Approved: 'border-summit/45 bg-summit/12 text-summit',
  Pending: 'border-amber-400/45 bg-amber-400/12 text-amber-300',
  Waitlisted: 'border-cyan-electric/45 bg-cyan-electric/12 text-cyan-electric',
};

export function AdminDashboard({ onBackToSite }) {
  const {
    config,
    registrations,
    partnerClicks,
    updateConfig,
    updateTimeline,
    resetConfig,
    addRegistration,
    updateRegistrationStatus,
    deleteRegistration,
    logoutAdmin,
  } = useEvent();

  const [tab, setTab] = useState('teams');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Teams filter state
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('ALL');
  const [showAddTeam, setShowAddTeam] = useState(false);
  const [newTeam, setNewTeam] = useState({
    teamName: '',
    fullName: '',
    email: '',
    phone: '',
    institution: '',
    teamSize: 3,
    track: config.domains[0].title,
    status: 'Pending',
  });

  // Editable Partner Link draft
  const [partnerDraft, setPartnerDraft] = useState(config.partnerLink);
  useEffect(() => {
    setPartnerDraft(config.partnerLink);
  }, [config.partnerLink]);

  // Editable Site Content draft
  const [contentDraft, setContentDraft] = useState({
    meta: config.meta,
    tagline: config.brand.tagline,
    heroSupport: config.brand.heroSupport,
    stats: config.about.stats,
    totalPool: config.prizes.totalPool,
    prizeItems: config.prizes.items,
    contact: config.contact,
  });
  useEffect(() => {
    setContentDraft({
      meta: config.meta,
      tagline: config.brand.tagline,
      heroSupport: config.brand.heroSupport,
      stats: config.about.stats,
      totalPool: config.prizes.totalPool,
      prizeItems: config.prizes.items,
      contact: config.contact,
    });
  }, [config]);

  // Editable Timeline draft
  const [timelineDraft, setTimelineDraft] = useState(config.timeline);
  useEffect(() => {
    setTimelineDraft(config.timeline);
  }, [config.timeline]);

  // Editable Sponsors draft
  const [sponsorsDraft, setSponsorsDraft] = useState(() => normalizeSponsorsList(config.sponsors));
  useEffect(() => {
    setSponsorsDraft(normalizeSponsorsList(config.sponsors));
  }, [config.sponsors]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 3000);
  };

  // Filtered teams
  const filteredTeams = useMemo(() => {
    return registrations.filter((t) => {
      const matchDomain = domainFilter === 'ALL' || t.track === domainFilter;
      const q = search.trim().toLowerCase();
      const matchQuery =
        !q ||
        t.teamName.toLowerCase().includes(q) ||
        t.fullName.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.institution.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q);
      return matchDomain && matchQuery;
    });
  }, [registrations, domainFilter, search]);

  const totalParticipants = useMemo(
    () => registrations.reduce((sum, t) => sum + (Number(t.teamSize) || 1), 0),
    [registrations]
  );
  const approvedCount = useMemo(
    () => registrations.filter((t) => t.status === 'Approved').length,
    [registrations]
  );
  const pendingCount = useMemo(
    () => registrations.filter((t) => t.status === 'Pending').length,
    [registrations]
  );

  // CSV export
  const exportCsv = () => {
    const headers = [
      'ID',
      'Team Name',
      'Lead Name',
      'Email',
      'Phone',
      'Institution',
      'Team Size',
      'Domain',
      'Status',
      'Registered At',
    ];
    const rows = registrations.map((t) => [
      t.id,
      t.teamName,
      t.fullName,
      t.email,
      t.phone || '',
      t.institution,
      t.teamSize,
      t.track,
      t.status,
      t.createdAt,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'samvit-2026-registrations.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported registrations CSV!');
  };

  const handleAddTeam = async (e) => {
    e.preventDefault();
    try {
      await addRegistration(newTeam);
      setShowAddTeam(false);
      setNewTeam({
        teamName: '',
        fullName: '',
        email: '',
        phone: '',
        institution: '',
        teamSize: 3,
        track: config.domains[0].title,
        status: 'Pending',
      });
      showToast('Team saved to Supabase database!');
    } catch (err) {
      showToast(`Error: ${err?.message || 'Could not add team'}`);
    }
  };

  const savePartnerLink = async (e) => {
    e.preventDefault();
    let cleanUrl = partnerDraft.url.trim();
    if (cleanUrl && !/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = `https://${cleanUrl}`;
    }
    const updated = { ...partnerDraft, url: cleanUrl || 'https://www.google.com' };
    setPartnerDraft(updated);
    const res = await updateConfig((prev) => ({
      ...prev,
      partnerLink: updated,
    }));
    showToast(res?.ok === false ? `Error: ${res.error}` : 'Partner link saved & live on main site!');
  };

  const saveContent = async (e) => {
    e.preventDefault();
    const res = await updateConfig((prev) => ({
      ...prev,
      meta: contentDraft.meta,
      brand: {
        ...prev.brand,
        tagline: contentDraft.tagline,
        heroSupport: contentDraft.heroSupport,
      },
      about: {
        ...prev.about,
        stats: contentDraft.stats,
      },
      prizes: {
        ...prev.prizes,
        totalPool: contentDraft.totalPool,
        items: contentDraft.prizeItems,
      },
      contact: contentDraft.contact,
    }));
    showToast(res?.ok === false ? `Error: ${res.error}` : 'Site content saved & synced live!');
  };

  const moveTimelineItem = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= timelineDraft.length) return;
    const copy = [...timelineDraft];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const renumbered = copy.map((item, i) => ({
      ...item,
      phase: String(i + 1).padStart(2, '0'),
    }));
    setTimelineDraft(renumbered);
  };

  const updateTimelineField = (index, field, val) => {
    setTimelineDraft((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: val } : item))
    );
  };

  const addTimelineItem = () => {
    const nextNum = String(timelineDraft.length + 1).padStart(2, '0');
    setTimelineDraft((prev) => [
      ...prev,
      {
        phase: nextNum,
        title: 'New Milestone',
        date: '[DD MONTH 2026]',
        time: '[12:00 PM IST]',
        tag: 'DAY 02',
        description: 'Describe what happens during this milestone.',
      },
    ]);
  };

  const removeTimelineItem = (index) => {
    const copy = timelineDraft
      .filter((_, i) => i !== index)
      .map((item, i) => ({ ...item, phase: String(i + 1).padStart(2, '0') }));
    setTimelineDraft(copy);
  };

  const saveTimeline = async () => {
    const res = await updateTimeline(timelineDraft);
    showToast(res?.ok === false ? `Error: ${res.error}` : 'Timeline saved & live on main site!');
  };

  const updateSponsorField = (index, field, val) => {
    setSponsorsDraft((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: val } : item))
    );
  };

  const addSponsorItem = () => {
    setSponsorsDraft((prev) => [
      ...prev,
      {
        name: 'NEW SPONSOR',
        subtitle: 'Partner Tagline',
        tier: 'Gold Partner',
        website: '',
        logoUrl: '',
      },
    ]);
  };

  const removeSponsorItem = (index) => {
    setSponsorsDraft((prev) => prev.filter((_, i) => i !== index));
  };

  const moveSponsorItem = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= sponsorsDraft.length) return;
    const copy = [...sponsorsDraft];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setSponsorsDraft(copy);
  };

  const saveSponsors = async () => {
    const res = await updateConfig((prev) => ({
      ...prev,
      sponsors: {
        ...prev.sponsors,
        list: sponsorsDraft,
      },
    }));
    showToast(res?.ok === false ? `Error: ${res.error}` : 'Sponsors saved & live on main site!');
  };

  const handleResetAll = async () => {
    const res = await resetConfig();
    showToast(res?.ok === false ? `Error: ${res.error}` : 'Site settings reset to defaults!');
  };

  const inputCls =
    'w-full rounded-xl border border-white/12 bg-void/80 px-3.5 py-2.5 text-sm text-ice placeholder:text-ice/30 focus:outline-none focus:border-summit/70 transition-colors';
  const labelCls = 'block font-mono text-[10px] uppercase tracking-[0.18em] text-ice/55 mb-1.5';

  return (
    <div className="min-h-screen bg-[#040709] text-ice flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 border-r border-white/[0.08] bg-[#060C0E] flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-20 px-6 flex items-center justify-between border-b border-white/[0.07]">
          <SamvitLogo className="h-8 w-8" showWordmark wordmarkClass="text-base" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-ice/60 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 pt-5 pb-2 font-mono text-[9px] uppercase tracking-[0.26em] text-summit/75">
          Admin Console
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-heading font-medium transition-all ${
                  active
                    ? 'bg-summit/14 text-summit border border-summit/30'
                    : 'text-ice/65 hover:text-ice hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/[0.07] space-y-2">
          <button
            type="button"
            onClick={onBackToSite}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-summit/35 bg-summit/10 py-2.5 text-xs font-heading font-semibold text-summit hover:bg-summit/20 transition-colors"
          >
            <span>Open Main Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 py-2 text-xs font-mono uppercase tracking-[0.14em] text-ice/60 hover:text-rose-300 hover:border-rose-400/40 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-20 border-b border-white/[0.07] bg-[#040709]/88 backdrop-blur-xl px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-ice"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <h1 className="font-display font-bold text-lg sm:text-xl text-white">
                {NAV_ITEMS.find((n) => n.id === tab)?.label}
              </h1>
              <div className="flex items-center gap-2 font-mono text-[10px] text-summit">
                <span className="w-1.5 h-1.5 rounded-full bg-summit animate-pulse" />
                <span>Live Sync Enabled · Supabase Realtime Cloud</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleResetAll}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/12 px-3.5 py-2 text-[11px] font-mono uppercase tracking-[0.12em] text-ice/65 hover:text-white hover:border-white/30 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="btn-summit rounded-lg px-4 py-2 text-xs font-heading font-bold inline-flex items-center gap-1.5"
            >
              <span className="hidden sm:inline">View Live Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Body */}
        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">
          {/* Persistent Quick KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="rounded-2xl summit-panel p-5">
              <div className="flex items-center justify-between text-ice/55 text-xs font-mono uppercase tracking-[0.14em]">
                <span>Registered Teams</span>
                <Users className="w-4 h-4 text-summit" />
              </div>
              <div className="mt-2 font-display font-bold text-3xl text-white">
                {registrations.length}
              </div>
            </div>
            <div className="rounded-2xl summit-panel p-5">
              <div className="flex items-center justify-between text-ice/55 text-xs font-mono uppercase tracking-[0.14em]">
                <span>Total Builders</span>
                <UserCheck className="w-4 h-4 text-cyan-electric" />
              </div>
              <div className="mt-2 font-display font-bold text-3xl text-white">
                {totalParticipants}
              </div>
            </div>
            <div className="rounded-2xl summit-panel p-5">
              <div className="flex items-center justify-between text-ice/55 text-xs font-mono uppercase tracking-[0.14em]">
                <span>Approved / Pending</span>
                <Clock className="w-4 h-4 text-amber-300" />
              </div>
              <div className="mt-2 font-display font-bold text-3xl text-white">
                <span className="text-summit">{approvedCount}</span>
                <span className="text-ice/30 mx-1">/</span>
                <span className="text-amber-300">{pendingCount}</span>
              </div>
            </div>
            <div className="rounded-2xl summit-panel p-5">
              <div className="flex items-center justify-between text-ice/55 text-xs font-mono uppercase tracking-[0.14em]">
                <span>Partner Link Clicks</span>
                <MousePointerClick className="w-4 h-4 text-summit" />
              </div>
              <div className="mt-2 font-display font-bold text-3xl text-summit">
                {partnerClicks}
              </div>
            </div>
          </div>

          {/* === TAB 1: REGISTERED TEAMS === */}
          {tab === 'teams' && (
            <div className="rounded-2xl summit-panel p-5 sm:p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div className="flex flex-wrap items-center gap-3 flex-1">
                  <div className="relative flex-1 min-w-[200px] max-w-sm">
                    <Search className="w-4 h-4 text-ice/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search team, lead, email, college..."
                      className={`${inputCls} pl-10`}
                    />
                  </div>
                  <select
                    value={domainFilter}
                    onChange={(e) => setDomainFilter(e.target.value)}
                    className={`${inputCls} w-auto bg-[#060C0E]`}
                  >
                    <option value="ALL">All Domains</option>
                    {config.domains.map((d) => (
                      <option key={d.id} value={d.title}>
                        {d.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowAddTeam((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-summit/45 bg-summit/12 px-4 py-2.5 text-xs font-heading font-semibold text-summit hover:bg-summit/20 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Team</span>
                  </button>
                  <button
                    type="button"
                    onClick={exportCsv}
                    className="btn-summit rounded-xl px-4 py-2.5 text-xs font-heading font-bold inline-flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {/* Inline Add Team Form */}
              <AnimatePresence>
                {showAddTeam && (
                  <motion.form
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    onSubmit={handleAddTeam}
                    className="mb-6 overflow-hidden"
                  >
                    <div className="rounded-xl border border-summit/25 bg-void/65 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <input
                        required
                        placeholder="Team Name"
                        value={newTeam.teamName}
                        onChange={(e) => setNewTeam({ ...newTeam, teamName: e.target.value })}
                        className={inputCls}
                      />
                      <input
                        required
                        placeholder="Team Lead Name"
                        value={newTeam.fullName}
                        onChange={(e) => setNewTeam({ ...newTeam, fullName: e.target.value })}
                        className={inputCls}
                      />
                      <input
                        required
                        type="email"
                        placeholder="Lead Email"
                        value={newTeam.email}
                        onChange={(e) => setNewTeam({ ...newTeam, email: e.target.value })}
                        className={inputCls}
                      />
                      <input
                        placeholder="Phone"
                        value={newTeam.phone}
                        onChange={(e) => setNewTeam({ ...newTeam, phone: e.target.value })}
                        className={inputCls}
                      />
                      <input
                        required
                        placeholder="College / Organization"
                        value={newTeam.institution}
                        onChange={(e) => setNewTeam({ ...newTeam, institution: e.target.value })}
                        className={inputCls}
                      />
                      <select
                        value={newTeam.track}
                        onChange={(e) => setNewTeam({ ...newTeam, track: e.target.value })}
                        className={`${inputCls} bg-[#060C0E]`}
                      >
                        {config.domains.map((d) => (
                          <option key={d.id} value={d.title}>
                            {d.title}
                          </option>
                        ))}
                      </select>
                      <select
                        value={newTeam.teamSize}
                        onChange={(e) => setNewTeam({ ...newTeam, teamSize: Number(e.target.value) })}
                        className={`${inputCls} bg-[#060C0E]`}
                      >
                        {[2, 3, 4].map((n) => (
                          <option key={n} value={n}>
                            {n} Members
                          </option>
                        ))}
                      </select>
                      <button type="submit" className="btn-summit rounded-xl py-2.5 text-xs font-heading font-bold">
                        Save Team
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Teams table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="border-b border-white/10 font-mono text-[10px] uppercase tracking-[0.18em] text-ice/50">
                      <th className="py-3 pr-4">ID</th>
                      <th className="py-3 pr-4">Team &amp; Lead</th>
                      <th className="py-3 pr-4">Contact</th>
                      <th className="py-3 pr-4">Domain</th>
                      <th className="py-3 pr-4">Size</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-sm">
                    {filteredTeams.map((team) => (
                      <tr key={team.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-4 pr-4 font-mono text-xs text-summit">
                          {team.id}
                          {team.isSample && (
                            <span className="block text-[9px] text-ice/40">SAMPLE</span>
                          )}
                        </td>
                        <td className="py-4 pr-4">
                          <div className="font-heading font-semibold text-white">
                            {team.teamName}
                          </div>
                          <div className="text-xs text-ice/55">
                            {team.fullName} · {team.institution}
                          </div>
                        </td>
                        <td className="py-4 pr-4 text-xs text-ice/68">
                          <div>{team.email}</div>
                          {team.phone && <div className="text-ice/45">{team.phone}</div>}
                        </td>
                        <td className="py-4 pr-4">
                          <span className="inline-block rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-ice/80">
                            {team.track}
                          </span>
                        </td>
                        <td className="py-4 pr-4 font-mono text-xs text-ice/80">
                          {team.teamSize}
                        </td>
                        <td className="py-4 pr-4">
                          <select
                            value={team.status}
                            onChange={(e) => updateRegistrationStatus(team.id, e.target.value)}
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-mono bg-transparent focus:outline-none cursor-pointer ${
                              STATUS_STYLES[team.status] || STATUS_STYLES.Pending
                            }`}
                          >
                            <option value="Pending" className="bg-[#060C0E] text-amber-300">
                              Pending
                            </option>
                            <option value="Approved" className="bg-[#060C0E] text-summit">
                              Approved
                            </option>
                            <option value="Waitlisted" className="bg-[#060C0E] text-cyan-electric">
                              Waitlisted
                            </option>
                          </select>
                        </td>
                        <td className="py-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              deleteRegistration(team.id);
                              showToast(`Removed ${team.teamName}`);
                            }}
                            aria-label={`Delete ${team.teamName}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-white/10 text-ice/45 hover:text-rose-300 hover:border-rose-400/40 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredTeams.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-sm text-ice/45">
                          No registered teams match your search.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-[11px] font-mono text-ice/40">
                Connected live to Supabase Postgres (RLS protected). Every new registration on the main website appears here in real time across all devices.
              </p>
            </div>
          )}

          {/* === TAB 2: PROMOTIONAL PARTNER & PAYMENT LINK === */}
          {tab === 'partner' && (
            <form onSubmit={savePartnerLink} className="rounded-2xl summit-panel p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display font-bold text-xl text-white">
                  Promotional Partner &amp; Payment Anchor Link
                </h2>
                <p className="mt-1.5 text-sm text-ice/62">
                  Currently pointing to a Google placeholder URL. Once your promotional partner confirms their payment &amp; registration link, paste it here and hit Save — the main website anchor updates instantly.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className={labelCls}>Partner Payment / Registration URL</label>
                  <div className="flex gap-2.5">
                    <input
                      type="text"
                      required
                      value={partnerDraft.url}
                      onChange={(e) => setPartnerDraft({ ...partnerDraft, url: e.target.value })}
                      placeholder="https://www.google.com"
                      className={inputCls}
                    />
                    <a
                      href={partnerDraft.url || 'https://www.google.com'}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-summit/45 bg-summit/10 px-4 text-xs font-mono text-summit hover:bg-summit/20 transition-colors"
                    >
                      <span>Test</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Partner Name (Display Label)</label>
                  <input
                    type="text"
                    value={partnerDraft.partnerName}
                    onChange={(e) => setPartnerDraft({ ...partnerDraft, partnerName: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Anchor Button Label</label>
                  <input
                    type="text"
                    value={partnerDraft.buttonLabel}
                    onChange={(e) => setPartnerDraft({ ...partnerDraft, buttonLabel: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelCls}>Helper Note Shown to Participants</label>
                  <textarea
                    rows={2}
                    value={partnerDraft.helperText}
                    onChange={(e) => setPartnerDraft({ ...partnerDraft, helperText: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Registration Mode Selector */}
              <div>
                <label className={labelCls}>Main Website Registration Mode</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-2">
                  {[
                    {
                      id: 'both',
                      title: 'Both (Recommended)',
                      desc: 'Tracks team details in Admin AND shows the Partner Payment link anchor.',
                    },
                    {
                      id: 'direct',
                      title: 'Direct Partner Link Only',
                      desc: 'Clicking Register Now jumps straight to the Partner Payment URL.',
                    },
                    {
                      id: 'form',
                      title: 'Built-in Tracker Form Only',
                      desc: 'Hides external link until your promotional partner is confirmed.',
                    },
                  ].map((mode) => {
                    const selected = partnerDraft.mode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setPartnerDraft({ ...partnerDraft, mode: mode.id })}
                        className={`text-left rounded-xl border p-4 transition-all ${
                          selected
                            ? 'border-summit bg-summit/12'
                            : 'border-white/10 bg-void/50 hover:border-white/25'
                        }`}
                      >
                        <div className={`font-heading font-semibold text-sm ${selected ? 'text-summit' : 'text-white'}`}>
                          {mode.title}
                        </div>
                        <p className="mt-1 text-xs text-ice/58 leading-relaxed">{mode.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs font-mono text-ice/55">
                  Tracked clicks on anchor so far:{' '}
                  <span className="text-summit font-bold">{partnerClicks}</span>
                </div>
                <button
                  type="submit"
                  className="btn-summit rounded-xl px-6 py-3 text-xs sm:text-sm font-heading font-bold inline-flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Save &amp; Update Live Anchor</span>
                </button>
              </div>
            </form>
          )}

          {/* === TAB 3: SPONSORS EDITOR === */}
          {tab === 'sponsors' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-xl text-white">
                    Live Sponsors &amp; Partners Editor
                  </h2>
                  <p className="text-sm text-ice/60 mt-1">
                    Add, edit, reorder, or remove sponsors with name, tier, subtitle, website link, and optional logo image URL. Changes sync live to the main website.
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={addSponsorItem}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-summit/45 bg-summit/12 px-4 py-2.5 text-xs font-heading font-semibold text-summit hover:bg-summit/20 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Sponsor</span>
                  </button>
                  <button
                    type="button"
                    onClick={saveSponsors}
                    className="btn-summit rounded-xl px-5 py-2.5 text-xs font-heading font-bold inline-flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Sponsors</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {sponsorsDraft.map((item, idx) => (
                  <div
                    key={`sponsor-${idx}`}
                    className="rounded-2xl summit-panel p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs uppercase tracking-[0.2em] text-summit">
                        Sponsor {String(idx + 1).padStart(2, '0')} · {item.tier || 'Partner'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveSponsorItem(idx, -1)}
                          disabled={idx === 0}
                          className="w-8 h-8 rounded-lg border border-white/12 flex items-center justify-center text-ice/65 hover:text-summit hover:border-summit/45 disabled:opacity-30"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSponsorItem(idx, 1)}
                          disabled={idx === sponsorsDraft.length - 1}
                          className="w-8 h-8 rounded-lg border border-white/12 flex items-center justify-center text-ice/65 hover:text-summit hover:border-summit/45 disabled:opacity-30"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSponsorItem(idx)}
                          className="w-8 h-8 rounded-lg border border-white/12 flex items-center justify-center text-ice/50 hover:text-rose-300 hover:border-rose-400/40"
                          title="Delete sponsor"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      <div>
                        <label className={labelCls}>Sponsor Name</label>
                        <input
                          value={item.name}
                          onChange={(e) => updateSponsorField(idx, 'name', e.target.value)}
                          placeholder="Acme Cloud"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Tier</label>
                        <select
                          value={item.tier || 'Gold Partner'}
                          onChange={(e) => updateSponsorField(idx, 'tier', e.target.value)}
                          className={`${inputCls} bg-[#060C0E]`}
                        >
                          <option value="Title Partner">Title Partner</option>
                          <option value="Gold Partner">Gold Partner</option>
                          <option value="Silver Partner">Silver Partner</option>
                          <option value="Ecosystem Partner">Ecosystem Partner</option>
                          <option value="Community Partner">Community Partner</option>
                          <option value="Promotional Partner">Promotional Partner</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Subtitle / Role</label>
                        <input
                          value={item.subtitle}
                          onChange={(e) => updateSponsorField(idx, 'subtitle', e.target.value)}
                          placeholder="Official Cloud Partner"
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-2 lg:col-span-1">
                        <label className={labelCls}>Website URL (Optional)</label>
                        <input
                          value={item.website || ''}
                          onChange={(e) => updateSponsorField(idx, 'website', e.target.value)}
                          placeholder="https://sponsor.com"
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Logo Image URL (Optional)</label>
                        <input
                          value={item.logoUrl || ''}
                          onChange={(e) => updateSponsorField(idx, 'logoUrl', e.target.value)}
                          placeholder="https://.../logo.png (leave blank for icon)"
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>
                ))}
                {sponsorsDraft.length === 0 && (
                  <div className="rounded-2xl summit-panel p-10 text-center text-sm text-ice/50">
                    No sponsors added yet. Click &quot;Add Sponsor&quot; above to add one!
                  </div>
                )}
              </div>
            </div>
          )}

          {/* === TAB 4: SITE CONTENT EDITOR === */}
          {tab === 'content' && (
            <form onSubmit={saveContent} className="space-y-6">
              {/* Event Details */}
              <div className="rounded-2xl summit-panel p-6 sm:p-8 space-y-5">
                <h2 className="font-display font-bold text-lg text-white">Event Details &amp; Hero Copy</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className={labelCls}>Event Date</label>
                    <input
                      value={contentDraft.meta.date}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          meta: { ...contentDraft.meta, date: e.target.value },
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Venue</label>
                    <input
                      value={contentDraft.meta.venue}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          meta: { ...contentDraft.meta, venue: e.target.value },
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Registration Status Badge</label>
                    <select
                      value={contentDraft.meta.registrationStatus}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          meta: { ...contentDraft.meta, registrationStatus: e.target.value },
                        })
                      }
                      className={`${inputCls} bg-[#060C0E]`}
                    >
                      <option value="REGISTRATIONS OPEN">REGISTRATIONS OPEN</option>
                      <option value="CLOSING SOON">CLOSING SOON</option>
                      <option value="REGISTRATIONS CLOSED">REGISTRATIONS CLOSED</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Duration</label>
                    <input
                      value={contentDraft.meta.duration}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          meta: { ...contentDraft.meta, duration: e.target.value },
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Team Size</label>
                    <input
                      value={contentDraft.meta.teamSize}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          meta: { ...contentDraft.meta, teamSize: e.target.value },
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Registration Fee</label>
                    <input
                      value={contentDraft.meta.registrationFee || '₹250 / TEAM'}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          meta: { ...contentDraft.meta, registrationFee: e.target.value },
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Deadline</label>
                    <input
                      value={contentDraft.meta.registrationDeadline}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          meta: { ...contentDraft.meta, registrationDeadline: e.target.value },
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div className="md:col-span-2 lg:col-span-3">
                    <label className={labelCls}>Hero Supporting Text</label>
                    <textarea
                      rows={2}
                      value={contentDraft.heroSupport}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, heroSupport: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              {/* Prizes Editor */}
              <div className="rounded-2xl summit-panel p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-display font-bold text-lg text-white">Prizes &amp; Rewards</h2>
                  <div className="w-48">
                    <label className={labelCls}>Total Prize Pool</label>
                    <input
                      value={contentDraft.totalPool}
                      onChange={(e) =>
                        setContentDraft({ ...contentDraft, totalPool: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {contentDraft.prizeItems.map((p, idx) => (
                    <div key={p.id}>
                      <label className={labelCls}>{p.place}</label>
                      <input
                        value={p.amount}
                        onChange={(e) => {
                          const next = contentDraft.prizeItems.map((item, i) =>
                            i === idx ? { ...item, amount: e.target.value } : item
                          );
                          setContentDraft({ ...contentDraft, prizeItems: next });
                        }}
                        className={inputCls}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Contact Info Editor */}
              <div className="rounded-2xl summit-panel p-6 sm:p-8 space-y-5">
                <h2 className="font-display font-bold text-lg text-white">Contact &amp; Institution</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Institution Name</label>
                    <input
                      value={contentDraft.contact.institution}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          contact: { ...contentDraft.contact, institution: e.target.value },
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Contact Email</label>
                    <input
                      value={contentDraft.contact.email}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          contact: { ...contentDraft.contact, email: e.target.value },
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Phone</label>
                    <input
                      value={contentDraft.contact.phone}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          contact: { ...contentDraft.contact, phone: e.target.value },
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Address</label>
                    <input
                      value={contentDraft.contact.address}
                      onChange={(e) =>
                        setContentDraft({
                          ...contentDraft,
                          contact: { ...contentDraft.contact, address: e.target.value },
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="btn-summit rounded-xl px-7 py-3.5 text-sm font-heading font-bold inline-flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Save All Content Changes</span>
                </button>
              </div>
            </form>
          )}

          {/* === TAB 4: LIVE TIMELINE EDITOR === */}
          {tab === 'timeline' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-xl text-white">
                    Live Event Timeline Editor
                  </h2>
                  <p className="text-sm text-ice/60 mt-1">
                    Add, remove, reorder, or edit schedule phases. Clicking Save immediately updates the main website timeline.
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={addTimelineItem}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-summit/45 bg-summit/12 px-4 py-2.5 text-xs font-heading font-semibold text-summit hover:bg-summit/20 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Phase</span>
                  </button>
                  <button
                    type="button"
                    onClick={saveTimeline}
                    className="btn-summit rounded-xl px-5 py-2.5 text-xs font-heading font-bold inline-flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Timeline</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {timelineDraft.map((item, idx) => (
                  <div
                    key={`${item.phase}-${idx}`}
                    className="rounded-2xl summit-panel p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs uppercase tracking-[0.2em] text-summit">
                        Phase {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveTimelineItem(idx, -1)}
                          disabled={idx === 0}
                          className="w-8 h-8 rounded-lg border border-white/12 flex items-center justify-center text-ice/65 hover:text-summit hover:border-summit/45 disabled:opacity-30"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveTimelineItem(idx, 1)}
                          disabled={idx === timelineDraft.length - 1}
                          className="w-8 h-8 rounded-lg border border-white/12 flex items-center justify-center text-ice/65 hover:text-summit hover:border-summit/45 disabled:opacity-30"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeTimelineItem(idx)}
                          className="w-8 h-8 rounded-lg border border-white/12 flex items-center justify-center text-ice/50 hover:text-rose-300 hover:border-rose-400/40"
                          title="Delete phase"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                      <div>
                        <label className={labelCls}>Title</label>
                        <input
                          value={item.title}
                          onChange={(e) => updateTimelineField(idx, 'title', e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Date</label>
                        <input
                          value={item.date}
                          onChange={(e) => updateTimelineField(idx, 'date', e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Time</label>
                        <input
                          value={item.time}
                          onChange={(e) => updateTimelineField(idx, 'time', e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Day / Tag</label>
                        <input
                          value={item.tag}
                          onChange={(e) => updateTimelineField(idx, 'tag', e.target.value)}
                          placeholder="PRE-EVENT / DAY 01 / DAY 02"
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-2 lg:col-span-4">
                        <label className={labelCls}>Description</label>
                        <input
                          value={item.description}
                          onChange={(e) => updateTimelineField(idx, 'description', e.target.value)}
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Live Saved Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-[90] inline-flex items-center gap-2.5 rounded-xl border border-summit/50 bg-[#061513]/95 backdrop-blur-xl px-5 py-3 text-xs font-mono text-summit shadow-[0_12px_40px_rgba(0,0,0,0.6),0_0_24px_rgba(0,229,163,0.25)]"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
