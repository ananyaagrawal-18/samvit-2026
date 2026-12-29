import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { eventConfig as defaultEventConfig } from '../config/eventConfig';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

function cloneDefaultConfig() {
  return JSON.parse(JSON.stringify(defaultEventConfig));
}

function mergeConfig(saved) {
  const base = cloneDefaultConfig();
  if (!saved || typeof saved !== 'object') return base;
  return {
    ...base,
    ...saved,
    brand: { ...base.brand, ...(saved.brand || {}) },
    meta: { ...base.meta, ...(saved.meta || {}) },
    partnerLink: { ...base.partnerLink, ...(saved.partnerLink || {}) },
    about: {
      ...base.about,
      ...(saved.about || {}),
      stats: Array.isArray(saved.about?.stats) ? saved.about.stats : base.about.stats,
    },
    timeline: Array.isArray(saved.timeline) ? saved.timeline : base.timeline,
    prizes: {
      ...base.prizes,
      ...(saved.prizes || {}),
      items: Array.isArray(saved.prizes?.items) ? saved.prizes.items : base.prizes.items,
    },
    contact: {
      ...base.contact,
      ...(saved.contact || {}),
      socials: Array.isArray(saved.contact?.socials) ? saved.contact.socials : base.contact.socials,
    },
    sponsors: { ...base.sponsors, ...(saved.sponsors || {}) },
  };
}

function mapRowToTeam(row) {
  return {
    id: row.id,
    teamName: row.team_name,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone || '',
    institution: row.institution || '',
    teamSize: Number(row.team_size) || 2,
    track: row.track,
    status: row.status || 'Pending',
    createdAt: row.created_at,
    isSample: false,
  };
}

const EventContext = createContext(null);

export function EventProvider({ children }) {
  const [config, setConfig] = useState(cloneDefaultConfig);
  const [registrations, setRegistrations] = useState([]);
  const [partnerClicks, setPartnerClicks] = useState(0);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [syncError, setSyncError] = useState('');

  // Load public site settings from Supabase
  const loadPublicSettings = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('site_settings')
      .select('config')
      .eq('id', 1)
      .maybeSingle();
    if (!error && data?.config && Object.keys(data.config).length > 0) {
      setConfig(mergeConfig(data.config));
    }
  }, []);

  // Load admin-only registrations & click analytics
  const loadAdminData = useCallback(async () => {
    if (!supabase) return;
    const [teamsRes, clicksRes] = await Promise.all([
      supabase.from('registrations').select('*').order('created_at', { ascending: false }),
      supabase.from('partner_click_events').select('id', { count: 'exact', head: true }),
    ]);
    if (!teamsRes.error && Array.isArray(teamsRes.data)) {
      setRegistrations(teamsRes.data.map(mapRowToTeam));
    }
    if (!clicksRes.error && typeof clicksRes.count === 'number') {
      setPartnerClicks(clicksRes.count);
    }
  }, []);

  // Verify whether current signed-in session belongs to samvit_admins
  const checkAdminSession = useCallback(
    async (session) => {
      if (!supabase || !session?.user) {
        setIsAdminAuthenticated(false);
        setAdminEmail('');
        setRegistrations([]);
        setPartnerClicks(0);
        setAuthLoading(false);
        return false;
      }
      const { data, error } = await supabase
        .from('samvit_admins')
        .select('user_id')
        .eq('user_id', session.user.id)
        .maybeSingle();

      if (!error && data?.user_id) {
        setIsAdminAuthenticated(true);
        setAdminEmail(session.user.email || '');
        await loadAdminData();
        setAuthLoading(false);
        return true;
      }
      setIsAdminAuthenticated(false);
      setAdminEmail('');
      setAuthLoading(false);
      return false;
    },
    [loadAdminData]
  );

  // Initial load + auth listener + Realtime subscriptions
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return undefined;
    }

    loadPublicSettings();

    supabase.auth.getSession().then(({ data: { session } }) => {
      checkAdminSession(session);
    });

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      checkAdminSession(session);
    });

    // Live Realtime channel for public site_settings
    const settingsChannel = supabase
      .channel('samvit-site-settings')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'site_settings', filter: 'id=eq.1' },
        (payload) => {
          if (payload.new?.config && Object.keys(payload.new.config).length > 0) {
            setConfig(mergeConfig(payload.new.config));
          } else {
            setConfig(cloneDefaultConfig());
          }
        }
      )
      .subscribe();

    return () => {
      authSub?.subscription?.unsubscribe();
      supabase.removeChannel(settingsChannel);
    };
  }, [loadPublicSettings, checkAdminSession]);

  // Realtime updates for admin-only tables when signed in
  useEffect(() => {
    if (!supabase || !isAdminAuthenticated) return undefined;

    const adminChannel = supabase
      .channel('samvit-admin-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'registrations' },
        () => {
          loadAdminData();
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'partner_click_events' },
        () => {
          setPartnerClicks((prev) => prev + 1);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(adminChannel);
    };
  }, [isAdminAuthenticated, loadAdminData]);

  // Save config to Supabase (admin-only via RLS)
  const updateConfig = useCallback(async (updater) => {
    setSyncError('');
    let nextConfig;
    setConfig((prev) => {
      nextConfig = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      return nextConfig;
    });

    if (!supabase) return { ok: true };

    const payload = {
      id: 1,
      config: {
        brand: nextConfig.brand,
        meta: nextConfig.meta,
        partnerLink: nextConfig.partnerLink,
        about: nextConfig.about,
        timeline: nextConfig.timeline,
        prizes: nextConfig.prizes,
        contact: nextConfig.contact,
        sponsors: nextConfig.sponsors,
      },
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('site_settings').upsert(payload, { onConflict: 'id' });
    if (error) {
      setSyncError(error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }, []);

  const updateTimeline = useCallback(
    async (nextTimeline) => {
      return updateConfig((prev) => ({
        ...prev,
        timeline: nextTimeline,
      }));
    },
    [updateConfig]
  );

  const resetConfig = useCallback(async () => {
    const fresh = cloneDefaultConfig();
    setConfig(fresh);
    if (!supabase) return { ok: true };
    const { error } = await supabase
      .from('site_settings')
      .upsert({ id: 1, config: {}, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (error) {
      setSyncError(error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }, []);

  // Public registration insert (RLS forces status = 'Pending')
  const addRegistration = useCallback(
    async (entry) => {
      const idNum = 1000 + Math.floor(Math.random() * 9000);
      const id = `SMV-${idNum}-${Date.now().toString(36).slice(-3).toUpperCase()}`;
      const row = {
        id,
        team_name: entry.teamName?.trim() || 'Untitled Team',
        full_name: entry.fullName?.trim() || 'Anonymous',
        email: entry.email?.trim() || '',
        phone: entry.phone?.trim() || '',
        institution: entry.institution?.trim() || '',
        team_size: Math.min(6, Math.max(1, Number(entry.teamSize) || 2)),
        track: entry.track || config.domains[0].title,
        status: 'Pending',
      };

      const optimistic = mapRowToTeam({ ...row, created_at: new Date().toISOString() });

      if (supabase) {
        const { error } = await supabase.from('registrations').insert(row);
        if (error) {
          throw new Error(error.message);
        }
        if (isAdminAuthenticated) {
          setRegistrations((prev) => [optimistic, ...prev.filter((t) => t.id !== optimistic.id)]);
        }
      } else {
        setRegistrations((prev) => [optimistic, ...prev]);
      }

      return optimistic;
    },
    [config.domains, isAdminAuthenticated]
  );

  const updateRegistrationStatus = useCallback(async (id, status) => {
    setRegistrations((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    if (!supabase) return { ok: true };
    const { error } = await supabase.from('registrations').update({ status }).eq('id', id);
    if (error) {
      setSyncError(error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }, []);

  const deleteRegistration = useCallback(async (id) => {
    setRegistrations((prev) => prev.filter((t) => t.id !== id));
    if (!supabase) return { ok: true };
    const { error } = await supabase.from('registrations').delete().eq('id', id);
    if (error) {
      setSyncError(error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }, []);

  const recordPartnerClick = useCallback(async () => {
    const targetUrl = config.partnerLink?.url || '';
    if (!supabase) {
      setPartnerClicks((prev) => prev + 1);
      return;
    }
    await supabase.from('partner_click_events').insert({ target_url: targetUrl.slice(0, 500) });
  }, [config.partnerLink?.url]);

  const loginAdmin = useCallback(
    async (email, password) => {
      if (!supabase) {
        return { ok: false, error: 'Supabase environment variables are not configured.' };
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error || !data?.session) {
        return { ok: false, error: error?.message || 'Invalid admin email or password.' };
      }
      const isAdmin = await checkAdminSession(data.session);
      if (!isAdmin) {
        await supabase.auth.signOut();
        return { ok: false, error: 'This account does not have SAMVIT admin privileges.' };
      }
      return { ok: true };
    },
    [checkAdminSession]
  );

  const logoutAdmin = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setIsAdminAuthenticated(false);
    setAdminEmail('');
    setRegistrations([]);
    setPartnerClicks(0);
  }, []);

  const value = {
    config,
    registrations,
    partnerClicks,
    isAdminAuthenticated,
    adminEmail,
    authLoading,
    syncError,
    isCloudConnected: isSupabaseConfigured,
    updateConfig,
    updateTimeline,
    resetConfig,
    addRegistration,
    updateRegistrationStatus,
    deleteRegistration,
    recordPartnerClick,
    refreshAdminData: loadAdminData,
    loginAdmin,
    logoutAdmin,
  };

  return <EventContext.Provider value={value}>{children}</EventContext.Provider>;
}

export function useEvent() {
  const ctx = useContext(EventContext);
  if (!ctx) throw new Error('useEvent must be used inside EventProvider');
  return ctx;
}
