import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  Plus,
  Copy,
  Check,
  Share2,
  KeyRound,
  Layers,
  Search,
  MessageSquare,
  ArrowLeft,
  AlertCircle,
  Settings,
  FileText,
  Sun,
  Moon,
} from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeView } from './components/HomeView';
import { EventHeader } from './components/EventHeader';
import { CompositionTable } from './components/CompositionTable';
import { BuildInspectModal } from './components/BuildInspectModal';
import { BuildEditorModal } from './components/BuildEditorModal';
import { EventEditorModal } from './components/EventEditorModal';
import { SignUpModal } from './components/SignUpModal';
import { WithdrawModal } from './components/WithdrawModal';
import { TemplatesModal } from './components/TemplatesModal';
import { DiscordSyncModal } from './components/DiscordSyncModal';
import { TermsOfServiceModal } from './components/TermsOfServiceModal';
import {
  DiscordWebhookConfig,
  getDiscordWebhookConfig,
  saveDiscordWebhookConfig,
  syncDiscordWebhook,
} from './lib/discordWebhook';
import { testConnection } from './lib/firebase';
import {
  addSlot,
  adminAssignPlayer,
  applyTemplateToSheet,
  claimSlotAtomic,
  createSheetFromTemplate,
  deleteCustomTemplate,
  deleteSlot,
  loadAllTemplates,
  reorderSlots,
  saveAsTemplate,
  subscribeSheet,
  subscribeSlots,
  updateSheetFields,
  updateSlotBuild,
  withdrawSlotAtomic,
} from './lib/sheetService';
import {
  generateId,
  getAdminKeyFromStorage,
  getClaimToken,
  getRecentSheets,
  RecentSheetEntry,
  removeClaimToken,
  removeRecentSheet,
  saveRecentSheet,
  setClaimToken,
  sha256Hex,
} from './lib/crypto';
import { formatDiscordMarkdown } from './lib/discordExport';
import {
  BuildAlternatives,
  BuildItems,
  ROLE_META,
  ROLE_ORDER,
  RoleKey,
  SheetDoc,
  SlotDoc,
  TemplateDoc,
} from './types/albion';

type FilterMode = 'all' | 'open' | RoleKey;

function parseLocation(): { sheetId: string | null; adminKey: string | null } {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
  const params = new URLSearchParams(window.location.search);
  const adminKey = params.get('admin');
  if (!path || path.includes('/')) {
    return { sheetId: null, adminKey: null };
  }
  return { sheetId: path, adminKey };
}

function nextPartyLabel(slots: SlotDoc[]): string {
  const count = slots.length + 1;
  return `P1-${count}`;
}

function MainApp() {
  const [route, setRoute] = useState(parseLocation);
  const [recentSheets, setRecentSheets] = useState<RecentSheetEntry[]>(getRecentSheets);
  const [creatingId, setCreatingId] = useState<string | null>(null);

  // Sheet state
  const [sheet, setSheet] = useState<SheetDoc | null>(null);
  const [slots, setSlots] = useState<SlotDoc[]>([]);
  const [loadingSheet, setLoadingSheet] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Filters
  const [filter, setFilter] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [inspectSlot, setInspectSlot] = useState<SlotDoc | null>(null);
  const [buildEditorOpen, setBuildEditorOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<SlotDoc | null>(null);
  const [eventEditorOpen, setEventEditorOpen] = useState(false);
  const [signUpSlot, setSignUpSlot] = useState<SlotDoc | null>(null);
  const [signUpMode, setSignUpMode] = useState<'signup' | 'admin-assign'>('signup');
  const [withdrawSlot, setWithdrawSlot] = useState<SlotDoc | null>(null);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [templates, setTemplates] = useState<TemplateDoc[]>([]);
  const [templatesLoading, setTemplatesLoading] = useState(false);
  const [discordSyncOpen, setDiscordSyncOpen] = useState(false);
  const [discordConfig, setDiscordConfig] = useState<DiscordWebhookConfig | null>(null);
  const lastDiscordSigRef = useRef<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tosOpen, setTosOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('albion_compsheet_theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const settingsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    try {
      localStorage.setItem('albion_compsheet_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    if (!settingsOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [settingsOpen]);

  // Toast / Copy feedback
  const [toast, setToast] = useState<{ text: string; kind: 'ok' | 'err' } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const showToast = useCallback((text: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ text, kind });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  }, []);

  const copyText = useCallback(
    async (text: string, key: string, message: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedKey(key);
        showToast(message);
        setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
      } catch {
        showToast('Clipboard copy blocked — please copy from the address bar.', 'err');
      }
    },
    [showToast]
  );

  // Startup Firestore connection check
  useEffect(() => {
    testConnection();
  }, []);

  // Browser history sync
  useEffect(() => {
    const onPop = () => setRoute(parseLocation());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((path: string) => {
    window.history.pushState({}, '', path);
    setRoute(parseLocation());
  }, []);

  // Real-time Firestore subscriptions for active sheet
  useEffect(() => {
    if (!route.sheetId) {
      setSheet(null);
      setSlots([]);
      setSheetError(null);
      setIsAdmin(false);
      return;
    }

    const sheetId = route.sheetId;
    setLoadingSheet(true);
    setSheetError(null);

    const unsubSheet = subscribeSheet(
      sheetId,
      (data) => {
        setSheet(data);
        setLoadingSheet(false);
        if (!data) {
          setSheetError('Composition sheet not found. Check the link and try again.');
        }
      },
      (err) => {
        setSheetError(err.message);
        setLoadingSheet(false);
      }
    );

    const unsubSlots = subscribeSlots(
      sheetId,
      (list) => setSlots(list),
      (err) => console.error('Slot sync error:', err)
    );

    return () => {
      unsubSheet();
      unsubSlots();
    };
  }, [route.sheetId]);

  // Verify adminKey hash and record recent sheet
  useEffect(() => {
    if (!sheet) return;
    let cancelled = false;

    const verify = async () => {
      const key = route.adminKey;
      let verified = false;
      if (key) {
        const digest = await sha256Hex(key);
        verified = digest === sheet.adminKeyHash;
      }
      if (!cancelled) {
        setIsAdmin(verified);
        saveRecentSheet({
          id: sheet.id,
          title: sheet.title,
          contentType: sheet.contentType,
          massTimeUtc: sheet.massTimeUtc,
          adminKey: verified && key ? key : undefined,
          visitedAt: new Date().toISOString(),
        });
        setRecentSheets(getRecentSheets());
      }
    };

    verify();
    return () => {
      cancelled = true;
    };
  }, [sheet, route.adminKey]);

  const activeAdminKey = useMemo(() => {
    if (!route.sheetId) return null;
    if (isAdmin && route.adminKey) return route.adminKey;
    return getAdminKeyFromStorage(route.sheetId);
  }, [route.sheetId, route.adminKey, isAdmin]);

  // Load saved Discord webhook config for this sheet (admin browser only)
  useEffect(() => {
    if (!route.sheetId) {
      setDiscordConfig(null);
      lastDiscordSigRef.current = null;
      return;
    }
    setDiscordConfig(getDiscordWebhookConfig(route.sheetId));
    lastDiscordSigRef.current = null;
  }, [route.sheetId]);

  const handleCreateSheet = async (template?: TemplateDoc) => {
    const marker = template ? template.id : 'blank';
    setCreatingId(marker);
    try {
      const { sheetId, adminKey, sheet: created } = await createSheetFromTemplate(template);
      saveRecentSheet({
        id: sheetId,
        title: created.title,
        contentType: created.contentType,
        massTimeUtc: created.massTimeUtc,
        adminKey,
        visitedAt: new Date().toISOString(),
      });
      setRecentSheets(getRecentSheets());
      navigate(`/${sheetId}?admin=${encodeURIComponent(adminKey)}`);
      showToast('Composition sheet created. Share the Player Link with your guild!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create sheet.', 'err');
    } finally {
      setCreatingId(null);
    }
  };

  const handleOpenTemplates = async () => {
    setTemplatesOpen(true);
    setTemplatesLoading(true);
    try {
      const list = await loadAllTemplates();
      setTemplates(list);
    } finally {
      setTemplatesLoading(false);
    }
  };

  const filteredSlots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return slots.filter((slot) => {
      if (filter === 'open' && slot.player) return false;
      if (filter !== 'all' && filter !== 'open' && slot.role !== filter) return false;
      if (!q) return true;
      return (
        slot.buildName.toLowerCase().includes(q) ||
        slot.partyLabel.toLowerCase().includes(q) ||
        slot.notes.toLowerCase().includes(q) ||
        ROLE_META[slot.role].label.toLowerCase().includes(q) ||
        (slot.player?.ign && slot.player.ign.toLowerCase().includes(q))
      );
    });
  }, [slots, filter, searchQuery]);

  const handleSaveBuild = async (data: {
    partyLabel: string;
    role: RoleKey;
    buildName: string;
    notes: string;
    minIp: string;
    isTwoHanded: boolean;
    items: BuildItems;
    alternatives?: BuildAlternatives | null;
  }) => {
    if (!sheet) return;
    if (editingSlot) {
      await updateSlotBuild(sheet.id, editingSlot.id, data);
      showToast(`Updated ${data.partyLabel}.`);
    } else {
      await addSlot(sheet.id, {
        ...data,
        order: slots.length,
      });
      showToast(`Added ${data.partyLabel} (${data.buildName}).`);
    }
  };

  const handleDuplicate = async (slot: SlotDoc) => {
    if (!sheet) return;
    try {
      await addSlot(sheet.id, {
        order: slots.length,
        partyLabel: nextPartyLabel(slots),
        role: slot.role,
        buildName: slot.buildName,
        notes: slot.notes,
        minIp: slot.minIp,
        isTwoHanded: slot.isTwoHanded,
        items: slot.items,
        alternatives: slot.alternatives ?? null,
      });
      showToast(`Duplicated ${slot.buildName}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to duplicate slot.', 'err');
    }
  };

  const handleDeleteSlot = async (slot: SlotDoc) => {
    if (!sheet) return;
    try {
      await deleteSlot(sheet.id, slot.id);
      showToast(`Deleted ${slot.partyLabel}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete slot.', 'err');
    }
  };

  const handleMove = async (slotId: string, direction: 'up' | 'down') => {
    if (!sheet) return;
    const idx = slots.findIndex((s) => s.id === slotId);
    if (idx === -1) return;
    const target = direction === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= slots.length) return;
    const next = [...slots];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setSlots(next);
    await reorderSlots(sheet.id, next);
  };

  const handleDragReorder = async (fromIndex: number, toIndex: number) => {
    if (!sheet || filter !== 'all' || searchQuery.trim()) {
      showToast('Clear filters before drag-reordering rows.', 'err');
      return;
    }
    const next = [...slots];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    setSlots(next);
    await reorderSlots(sheet.id, next);
  };

  const handleSignUpSubmit = async (payload: {
    ign: string;
    discord: string;
    note: string;
    pin: string;
  }) => {
    if (!sheet || !signUpSlot) return;
    if (signUpMode === 'admin-assign') {
      await adminAssignPlayer(sheet.id, signUpSlot.id, payload.ign, payload.discord, payload.note);
      showToast(`Assigned ${payload.ign} to ${signUpSlot.partyLabel}.`);
    } else {
      const claimToken = generateId(20);
      await claimSlotAtomic(sheet.id, signUpSlot.id, {
        ...payload,
        claimToken,
      });
      setClaimToken(sheet.id, signUpSlot.id, claimToken);
      showToast(`Signed up for ${signUpSlot.partyLabel} as ${payload.ign}.`);
    }
  };

  const handleWithdrawConfirm = async (pin?: string) => {
    if (!sheet || !withdrawSlot) return;
    const localToken = getClaimToken(sheet.id, withdrawSlot.id);
    await withdrawSlotAtomic(sheet.id, withdrawSlot.id, {
      isAdmin,
      claimToken: localToken,
      pin,
    });
    if (localToken) removeClaimToken(sheet.id, withdrawSlot.id);
    showToast(isAdmin ? 'Player removed from slot.' : 'You withdrew from the slot.');
  };

  const playerShareUrl = sheet ? `${window.location.origin}/${sheet.id}` : '';
  const adminShareUrl =
    sheet && activeAdminKey
      ? `${window.location.origin}/${sheet.id}?admin=${encodeURIComponent(activeAdminKey)}`
      : '';

  // Auto-update posted Discord webhook embed when sheet/slots change (debounced)
  const discordContentSig = useMemo(() => {
    if (!sheet) return '';
    return JSON.stringify({
      t: sheet.title,
      c: sheet.contentType,
      m: sheet.massTimeUtc,
      l: sheet.location,
      i: sheet.minIp,
      r: sheet.regearPolicy,
      v: sheet.voiceChannel,
      k: sheet.isLocked,
      s: slots.map((sl) => ({
        id: sl.id,
        o: sl.order,
        p: sl.partyLabel,
        r: sl.role,
        b: sl.buildName,
        i: sl.minIp,
        ign: sl.player?.ign || '',
        d: sl.player?.discord || '',
      })),
    });
  }, [sheet, slots]);

  useEffect(() => {
    if (
      !sheet ||
      !isAdmin ||
      !discordConfig?.autoSync ||
      !discordConfig.webhookUrl ||
      !discordConfig.messageId ||
      !discordContentSig
    ) {
      return;
    }

    // Seed signature on first load so we don't fire a redundant Discord PATCH on page open
    if (lastDiscordSigRef.current === null) {
      lastDiscordSigRef.current = discordContentSig;
      return;
    }
    if (lastDiscordSigRef.current === discordContentSig) return;

    const timer = setTimeout(async () => {
      try {
        lastDiscordSigRef.current = discordContentSig;
        const result = await syncDiscordWebhook({
          webhookUrl: discordConfig.webhookUrl,
          messageId: discordConfig.messageId,
          sheet,
          slots,
          shareUrl: playerShareUrl,
        });
        const nextConfig: DiscordWebhookConfig = {
          ...discordConfig,
          messageId: result.messageId || discordConfig.messageId,
          lastSyncedAt: new Date().toISOString(),
        };
        saveDiscordWebhookConfig(sheet.id, nextConfig);
        setDiscordConfig(nextConfig);
      } catch {
        // Silent background retry on next change; admin can inspect errors in Discord Sync modal
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [discordContentSig, discordConfig, isAdmin, playerShareUrl, sheet, slots]);

  return (
    <div className="min-h-screen bg-[#0f1115] text-[#e6e8ee] flex flex-col">
      {/* Top Bar — 3-Zone Contract */}
      <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 border-b border-[#222733] bg-[#0f1115]/95 backdrop-blur-sm flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="font-display text-lg font-bold tracking-tight text-white hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Albion CompSheet
        </button>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          {sheet && (
            <button
              type="button"
              onClick={() => navigate('/')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Templates
            </button>
          )}
          {sheet && (
            <button
              type="button"
              onClick={() => copyText(playerShareUrl, 'nav-share', 'Player signup link copied!')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Share Link
            </button>
          )}
          {sheet && (
            <button
              type="button"
              onClick={() =>
                copyText(
                  formatDiscordMarkdown(sheet, slots, playerShareUrl),
                  'nav-discord',
                  'Copied Discord markdown!'
                )
              }
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Discord Export
            </button>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="relative" ref={settingsRef}>
            <button
              type="button"
              onClick={() => setSettingsOpen((o) => !o)}
              aria-label="Settings"
              aria-expanded={settingsOpen}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#1f2430] border border-transparent hover:border-[#2c3342] transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>

            {settingsOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-xl bg-[#181b22] border border-[#2c3342] shadow-2xl py-1.5 z-50 divide-y divide-[#222733]">
                <button
                  type="button"
                  role="switch"
                  aria-checked={theme === 'light'}
                  onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-medium text-slate-200 hover:bg-[#222733] flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    {theme === 'light' ? (
                      <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    ) : (
                      <Moon className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                    )}
                    <span>{theme === 'light' ? 'Light Mode' : 'Dark Mode'}</span>
                  </span>
                  <span
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                      theme === 'light' ? 'bg-amber-500' : 'bg-[#2e3545]'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                        theme === 'light' ? 'translate-x-[18px]' : 'translate-x-[3px]'
                      }`}
                    />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSettingsOpen(false);
                    setTosOpen(true);
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-medium text-slate-200 hover:bg-[#222733] hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  Terms of Service
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleCreateSheet(undefined)}
            disabled={creatingId !== null}
            className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-amber-500 text-[#0f1115] hover:bg-amber-400 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {creatingId === 'blank' ? 'Creating...' : 'New Comp'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className={`flex-1 ${sheet && route.sheetId ? 'pb-20 lg:pb-0' : ''}`}>
        {!route.sheetId ? (
          <HomeView
            recentSheets={recentSheets}
            creatingId={creatingId}
            onCreateBlank={() => handleCreateSheet(undefined)}
            onCreateFromTemplate={(tpl) => handleCreateSheet(tpl)}
            onOpenSheet={(entry, asAdmin) =>
              navigate(
                asAdmin && entry.adminKey
                  ? `/${entry.id}?admin=${encodeURIComponent(entry.adminKey)}`
                  : `/${entry.id}`
              )
            }
            onRemoveRecent={(id) => {
              removeRecentSheet(id);
              setRecentSheets(getRecentSheets());
            }}
          />
        ) : loadingSheet ? (
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-4">
            <div className="h-44 rounded-xl bg-[#181b22] border border-[#262b38] animate-pulse" />
            <div className="h-12 rounded-xl bg-[#181b22] border border-[#262b38] animate-pulse" />
            <div className="h-96 rounded-xl bg-[#181b22] border border-[#262b38] animate-pulse" />
          </div>
        ) : sheetError || !sheet ? (
          <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
            <div className="w-11 h-11 rounded-xl bg-red-500/12 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto">
              <AlertCircle className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-semibold text-white">Sheet Unavailable</h1>
            <p className="text-sm text-slate-400">{sheetError || 'Sheet not found.'}</p>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#222733] text-white hover:bg-[#2c3342] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </button>
          </div>
        ) : (
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-4">
            {/* Event Header */}
            <EventHeader
              sheet={sheet}
              slots={slots}
              isAdmin={isAdmin}
              onEditHeader={() => setEventEditorOpen(true)}
              onToggleLock={async () => {
                await updateSheetFields(sheet.id, { isLocked: !sheet.isLocked });
                showToast(sheet.isLocked ? 'Signups unlocked.' : 'Signups locked.');
              }}
            />

            {/* Workspace Toolbar */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              {/* Role Filter Tabs + Search */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 p-1 rounded-lg bg-[#181b22] border border-[#262b38] overflow-x-auto max-w-full">
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      filter === 'all'
                        ? 'bg-[#282f3e] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    All ({slots.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter('open')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      filter === 'open'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Open ({slots.filter((s) => !s.player).length})
                  </button>
                  {ROLE_ORDER.map((r) => {
                    const count = slots.filter((s) => s.role === r).length;
                    if (count === 0) return null;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setFilter(r)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          filter === r
                            ? 'bg-[#282f3e] text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {ROLE_META[r].shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="relative w-full sm:w-auto">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter build or IGN..."
                    className="w-full sm:w-52 pl-8 pr-3 py-2 sm:py-1.5 rounded-lg bg-[#181b22] border border-[#262b38] text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              {/* Action Buttons (desktop — mobile uses bottom bar) */}
              <div className="hidden lg:flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    copyText(playerShareUrl, 'share', 'Player signup link copied to clipboard!')
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#181b22] border border-[#2a3140] text-slate-200 hover:bg-[#222733] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedKey === 'share' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Share2 className="w-3.5 h-3.5" />
                  )}
                  Copy Player Link
                </button>

                {isAdmin && adminShareUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        adminShareUrl,
                        'admin',
                        'Admin link copied! Keep this secret for shotcallers.'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#181b22] border border-amber-500/35 text-amber-300 hover:bg-amber-500/12 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedKey === 'admin' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <KeyRound className="w-3.5 h-3.5" />
                    )}
                    Copy Admin Link
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      formatDiscordMarkdown(sheet, slots, playerShareUrl),
                      'discord',
                      'Discord markdown copied! Paste straight into your channel.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#181b22] border border-[#2a3140] text-slate-200 hover:bg-[#222733] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedKey === 'discord' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <MessageSquare className="w-3.5 h-3.5" />
                  )}
                  Copy for Discord
                </button>

                {isAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={() => setDiscordSyncOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-indigo-500/15 border border-indigo-400/35 text-indigo-200 hover:bg-indigo-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          discordConfig?.messageId && discordConfig?.autoSync
                            ? 'bg-emerald-400'
                            : 'bg-indigo-300/60'
                        }`}
                      />
                      Discord Live
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenTemplates}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#181b22] border border-[#2a3140] text-slate-200 hover:bg-[#222733] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      Templates
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSlot(null);
                        setBuildEditorOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-500 text-[#0f1115] hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Row
                    </button>
                  </>
                )}
              </div>

              {/* Admin secret link shortcut on mobile */}
              {isAdmin && adminShareUrl && (
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      adminShareUrl,
                      'admin',
                      'Admin link copied! Keep this secret for shotcallers.'
                    )
                  }
                  className="lg:hidden inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#181b22] border border-amber-500/35 text-amber-300 hover:bg-amber-500/12 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedKey === 'admin' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <KeyRound className="w-3.5 h-3.5" />
                  )}
                  Copy Secret Admin Link
                </button>
              )}
            </div>

            {/* Spreadsheet Table */}
            <CompositionTable
              slots={filteredSlots}
              sheetMinIp={sheet.minIp}
              isAdmin={isAdmin}
              isLocked={sheet.isLocked}
              hasLocalClaimToken={(slotId) => Boolean(getClaimToken(sheet.id, slotId))}
              onInspect={(slot) => {
                if (isAdmin) {
                  setEditingSlot(slot);
                  setBuildEditorOpen(true);
                } else {
                  setInspectSlot(slot);
                }
              }}
              onSignUp={(slot) => {
                setSignUpMode('signup');
                setSignUpSlot(slot);
              }}
              onWithdraw={(slot) => setWithdrawSlot(slot)}
              onAdminAssign={(slot) => {
                setSignUpMode('admin-assign');
                setSignUpSlot(slot);
              }}
              onEditBuild={(slot) => {
                setEditingSlot(slot);
                setBuildEditorOpen(true);
              }}
              onDuplicate={handleDuplicate}
              onDelete={handleDeleteSlot}
              onMove={handleMove}
              onDragReorder={handleDragReorder}
              onAddSlot={() => {
                setEditingSlot(null);
                setBuildEditorOpen(true);
              }}
            />

            {/* Subtle footer hint */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1 px-1">
              <span>
                {isAdmin
                  ? 'Click any build row to edit its gear, spells, and notes.'
                  : 'Click any build row to inspect full item names, spells, and caller instructions.'}
              </span>
              <span className="font-mono">
                {slots.filter((s) => !s.player).length} open · {slots.filter((s) => !!s.player).length} filled
              </span>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      <BuildInspectModal
        slot={inspectSlot}
        sheetMinIp={sheet?.minIp || ''}
        isAdmin={isAdmin}
        isLocked={sheet?.isLocked || false}
        canWithdrawLocal={
          Boolean(inspectSlot && sheet && getClaimToken(sheet.id, inspectSlot.id))
        }
        onClose={() => setInspectSlot(null)}
        onSignUp={(slot) => {
          setSignUpMode('signup');
          setSignUpSlot(slot);
        }}
        onWithdraw={(slot) => setWithdrawSlot(slot)}
        onEditBuild={(slot) => {
          setEditingSlot(slot);
          setBuildEditorOpen(true);
        }}
      />

      <BuildEditorModal
        open={buildEditorOpen}
        editingSlot={editingSlot}
        defaultPartyLabel={nextPartyLabel(slots)}
        onClose={() => setBuildEditorOpen(false)}
        onSave={handleSaveBuild}
      />

      {sheet && (
        <EventEditorModal
          open={eventEditorOpen}
          sheet={sheet}
          onClose={() => setEventEditorOpen(false)}
          onSave={async (updates) => {
            await updateSheetFields(sheet.id, updates);
            showToast('Event details saved.');
          }}
        />
      )}

      <SignUpModal
        slot={signUpSlot}
        mode={signUpMode}
        onClose={() => setSignUpSlot(null)}
        onSubmit={handleSignUpSubmit}
      />

      <WithdrawModal
        slot={withdrawSlot}
        isAdmin={isAdmin}
        hasLocalToken={Boolean(withdrawSlot && sheet && getClaimToken(sheet.id, withdrawSlot.id))}
        onClose={() => setWithdrawSlot(null)}
        onConfirm={handleWithdrawConfirm}
      />

      <TemplatesModal
        open={templatesOpen}
        templates={templates}
        loading={templatesLoading}
        onClose={() => setTemplatesOpen(false)}
        onLoadTemplate={async (tpl) => {
          if (!sheet) return;
          await applyTemplateToSheet(sheet.id, slots, tpl);
          showToast(`Loaded template "${tpl.name}".`);
        }}
        onSaveTemplate={async (name, description) => {
          if (!sheet) return;
          const saved = await saveAsTemplate(sheet, slots, name, description);
          setTemplates((prev) => [...prev, saved]);
          showToast(`Saved template "${saved.name}".`);
        }}
        onDeleteTemplate={async (id) => {
          await deleteCustomTemplate(id);
          setTemplates((prev) => prev.filter((t) => t.id !== id));
          showToast('Deleted template.');
        }}
      />

      {/* Mobile Bottom Action Bar */}
      {sheet && route.sheetId && (
        <nav
          aria-label="Mobile actions"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#12151c]/95 backdrop-blur-md border-t border-[#262b38] px-2 py-2 flex items-center justify-around gap-1"
        >
          <button
            type="button"
            onClick={() => copyText(playerShareUrl, 'mob-share', 'Player signup link copied!')}
            className="flex-1 flex flex-col items-center gap-1 py-1.5 rounded-lg text-[10px] font-medium text-slate-300 active:bg-[#222733] cursor-pointer"
          >
            {copiedKey === 'mob-share' ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
            <span>Share</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (isAdmin) {
                setDiscordSyncOpen(true);
              } else {
                copyText(
                  formatDiscordMarkdown(sheet, slots, playerShareUrl),
                  'mob-discord',
                  'Copied Discord markdown!'
                );
              }
            }}
            className="flex-1 flex flex-col items-center gap-1 py-1.5 rounded-lg text-[10px] font-medium text-slate-300 active:bg-[#222733] cursor-pointer relative"
          >
            {copiedKey === 'mob-discord' ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <MessageSquare className="w-4 h-4" />
            )}
            <span>{isAdmin ? 'Discord Live' : 'Discord'}</span>
            {isAdmin && discordConfig?.messageId && discordConfig?.autoSync && (
              <span className="absolute top-1.5 right-3 w-1.5 h-1.5 rounded-full bg-emerald-400" />
            )}
          </button>

          {isAdmin && (
            <>
              <button
                type="button"
                onClick={handleOpenTemplates}
                className="flex-1 flex flex-col items-center gap-1 py-1.5 rounded-lg text-[10px] font-medium text-slate-300 active:bg-[#222733] cursor-pointer"
              >
                <Layers className="w-4 h-4" />
                <span>Templates</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingSlot(null);
                  setBuildEditorOpen(true);
                }}
                className="flex-1 flex flex-col items-center gap-1 py-1.5 rounded-lg text-[10px] font-semibold text-[#0f1115] bg-amber-500 active:bg-amber-400 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Row</span>
              </button>
            </>
          )}
        </nav>
      )}

      {sheet && isAdmin && (
        <DiscordSyncModal
          open={discordSyncOpen}
          sheet={sheet}
          slots={slots}
          shareUrl={playerShareUrl}
          config={discordConfig}
          onConfigChange={(next) => {
            setDiscordConfig(next);
            if (next?.messageId) {
              lastDiscordSigRef.current = discordContentSig;
            }
          }}
          onClose={() => setDiscordSyncOpen(false)}
          onNotify={showToast}
        />
      )}

      <TermsOfServiceModal open={tosOpen} onClose={() => setTosOpen(false)} />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-5 left-4 right-4 lg:left-auto lg:right-5 z-50 px-4 py-2.5 rounded-lg border shadow-xl text-xs font-medium flex items-center gap-2 transition-all bg-[#181b22] border-[#323a4b] text-slate-100">
          {toast.kind === 'ok' ? (
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <Copy className="w-4 h-4 text-red-400 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
