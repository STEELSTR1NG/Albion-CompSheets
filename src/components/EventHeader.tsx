import { useEffect, useState } from 'react';
import {
  Clock,
  MapPin,
  ShieldCheck,
  Headphones,
  Lock,
  Unlock,
  Pencil,
  Swords,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { ROLE_META, ROLE_ORDER, SheetDoc, SlotDoc } from '../types/albion';

interface EventHeaderProps {
  sheet: SheetDoc;
  slots: SlotDoc[];
  isAdmin: boolean;
  onEditHeader: () => void;
  onToggleLock: () => void;
}

function formatCountdown(targetIso: string, nowMs: number): { label: string; urgency: 'soon' | 'live' | 'normal' } {
  const target = Date.parse(targetIso);
  if (Number.isNaN(target)) return { label: 'Time TBD', urgency: 'normal' };
  const diff = target - nowMs;
  if (diff <= 0) {
    const agoMin = Math.floor(Math.abs(diff) / 60000);
    if (agoMin < 90) return { label: `Live · +${agoMin}m`, urgency: 'live' };
    return { label: 'Event ended', urgency: 'normal' };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');

  if (days > 0) {
    return { label: `${days}d ${hours}h ${pad(minutes)}m`, urgency: 'normal' };
  }
  if (hours > 0) {
    return { label: `${hours}h ${pad(minutes)}m ${pad(seconds)}s`, urgency: hours < 1 ? 'soon' : 'normal' };
  }
  return { label: `${pad(minutes)}m ${pad(seconds)}s`, urgency: 'soon' };
}

export function EventHeader({ sheet, slots, isAdmin, onEditHeader, onToggleLock }: EventHeaderProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const totalSlots = slots.length;
  const filledSlots = slots.filter((s) => !!s.player).length;
  const fillPct = totalSlots > 0 ? Math.round((filledSlots / totalSlots) * 100) : 0;

  const targetMs = Date.parse(sheet.massTimeUtc);
  const hasValidTime = !Number.isNaN(targetMs);
  const utcFormatted = hasValidTime
    ? new Date(targetMs).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
    : 'TBD';
  const localFormatted = hasValidTime
    ? new Intl.DateTimeFormat(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short',
      }).format(new Date(targetMs))
    : 'TBD';

  const countdown = formatCountdown(sheet.massTimeUtc, nowMs);

  const roleStats = ROLE_ORDER.map((role) => {
    const ofRole = slots.filter((s) => s.role === role);
    const filled = ofRole.filter((s) => !!s.player).length;
    return { role, total: ofRole.length, filled };
  }).filter((r) => r.total > 0);

  return (
    <section className="rounded-xl bg-[#181b22] border border-[#262b38] overflow-hidden">
      <div className="p-4 sm:p-6">
        {/* Top Row: Title + Actions */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3.5 sm:gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-amber-400 font-medium">
                <Swords className="w-3.5 h-3.5" />
                {sheet.contentType}
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>{isAdmin ? 'Creator Mode' : 'Player Signup'}</span>
              {sheet.isLocked && (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
                    <Lock className="w-3 h-3" />
                    Signups locked
                  </span>
                </>
              )}
            </div>
            <h1 className="text-xl sm:text-3xl font-semibold tracking-tight text-white truncate">
              {sheet.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Live Countdown readout */}
            <div className="px-3 py-2 rounded-lg bg-[#11141a] border border-[#262c3a] flex items-center gap-2.5 flex-1 sm:flex-initial justify-between sm:justify-start">
              <Clock
                className={`w-4 h-4 shrink-0 ${
                  countdown.urgency === 'live'
                    ? 'text-emerald-400'
                    : countdown.urgency === 'soon'
                    ? 'text-amber-400'
                    : 'text-slate-400'
                }`}
              />
              <div className="text-right">
                <div className="font-mono text-sm font-semibold tabular-nums text-white leading-none">
                  {countdown.label}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 leading-none">
                  {hasValidTime ? utcFormatted : 'No mass time'}
                </div>
              </div>
            </div>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={onToggleLock}
                  className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    sheet.isLocked
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
                      : 'bg-[#1f242f] border-[#2e3545] text-slate-200 hover:bg-[#272d3a]'
                  }`}
                >
                  {sheet.isLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{sheet.isLocked ? 'Unlock Signups' : 'Lock Signups'}</span>
                  <span className="sm:hidden">{sheet.isLocked ? 'Unlock' : 'Lock'}</span>
                </button>
                <button
                  type="button"
                  onClick={onEditHeader}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-medium bg-[#1f242f] border border-[#2e3545] text-slate-200 hover:bg-[#272d3a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Edit Event</span>
                  <span className="sm:hidden">Edit</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile Details Toggle */}
        <button
          type="button"
          onClick={() => setMobileDetailsOpen((o) => !o)}
          className="mt-3 pt-2.5 border-t border-[#232836] w-full flex md:hidden items-center justify-between text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
        >
          <span className="truncate">
            {mobileDetailsOpen
              ? 'Hide Event Details'
              : `${sheet.location || 'Location TBD'} · ${sheet.minIp || 'Open IP'}`}
          </span>
          {mobileDetailsOpen ? (
            <ChevronUp className="w-4 h-4 shrink-0 ml-2" />
          ) : (
            <ChevronDown className="w-4 h-4 shrink-0 ml-2" />
          )}
        </button>

        {/* Metadata Grid */}
        <div
          className={`mt-4 pt-4 border-t border-[#232836] grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm ${
            mobileDetailsOpen ? 'grid' : 'hidden md:grid'
          }`}
        >
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>Mass Time (Local &amp; UTC)</span>
            </div>
            <div className="text-slate-100 font-medium truncate">
              {hasValidTime ? localFormatted : 'No specific time'}
            </div>
            <div className="font-mono text-xs text-slate-400 tabular-nums">
              {hasValidTime ? utcFormatted : 'TBD'}
            </div>
          </div>

          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>Mass Location</span>
            </div>
            <div className="text-slate-100 font-medium truncate">{sheet.location || 'TBD'}</div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 truncate">
              <Headphones className="w-3 h-3 text-slate-500 shrink-0" />
              <span className="truncate">{sheet.voiceChannel || 'Comms TBD'}</span>
            </div>
          </div>

          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>Minimum IP / Tier</span>
            </div>
            <div className="font-mono text-slate-100 font-medium truncate tabular-nums">
              {sheet.minIp || 'Open IP'}
            </div>
          </div>

          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <RotateCcw className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>Regear Policy</span>
            </div>
            <div className="text-slate-200 text-xs leading-relaxed line-clamp-2">
              {sheet.regearPolicy || 'No regear specified'}
            </div>
          </div>
        </div>
      </div>

      {/* Roster Progress Strip */}
      <div className="px-4 sm:px-6 py-3 sm:py-3.5 bg-[#14171e] border-t border-[#232836] flex flex-col md:flex-row md:items-center gap-2.5 md:gap-5">
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-sm font-semibold tabular-nums text-white whitespace-nowrap">
            {filledSlots} / {totalSlots} Slots Filled
          </span>
          <span className="font-mono text-xs tabular-nums text-slate-400">({fillPct}%)</span>
        </div>

        {/* Multi-segment role progress bar */}
        <div className="flex-1 h-2 rounded-full bg-[#0f1115] overflow-hidden flex min-w-[140px]">
          {roleStats.map(({ role, filled }) => {
            if (filled === 0 || totalSlots === 0) return null;
            const widthPct = (filled / totalSlots) * 100;
            return (
              <div
                key={role}
                style={{ width: `${widthPct}%`, backgroundColor: ROLE_META[role].color }}
                className="h-full transition-all duration-300"
                title={`${ROLE_META[role].label}: ${filled}`}
              />
            );
          })}
        </div>

        {/* Role Breakdown (unboxed text) */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs shrink-0">
          {roleStats.map(({ role, filled, total }) => (
            <span key={role} className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span
                className="w-2 h-2 rounded-sm shrink-0"
                style={{ backgroundColor: ROLE_META[role].color }}
              />
              <span className="text-slate-400">{ROLE_META[role].shortLabel}</span>
              <span className="font-mono tabular-nums text-slate-100 font-medium">
                {filled}/{total}
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
