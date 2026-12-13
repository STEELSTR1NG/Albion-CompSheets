import { X, Pencil, UserPlus, LogOut, ShieldAlert } from 'lucide-react';
import { EQUIP_SLOTS, ROLE_META, SlotDoc } from '../types/albion';
import { AlbionItemIcon } from './AlbionItemIcon';
import { SelectedSpellBadges } from './SpellRowSelector';

interface BuildInspectModalProps {
  slot: SlotDoc | null;
  sheetMinIp: string;
  isAdmin: boolean;
  isLocked: boolean;
  canWithdrawLocal: boolean;
  onClose: () => void;
  onSignUp: (slot: SlotDoc) => void;
  onWithdraw: (slot: SlotDoc) => void;
  onEditBuild: (slot: SlotDoc) => void;
}

export function BuildInspectModal({
  slot,
  sheetMinIp,
  isAdmin,
  isLocked,
  canWithdrawLocal,
  onClose,
  onSignUp,
  onWithdraw,
  onEditBuild,
}: BuildInspectModalProps) {
  if (!slot) return null;
  const meta = ROLE_META[slot.role];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-t-2xl sm:rounded-2xl bg-[#181b22] border border-[#2c3342] border-b-0 sm:border-b shadow-2xl overflow-hidden max-h-[92vh] sm:max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[#252b38] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
              <span className="font-mono font-semibold text-slate-200">{slot.partyLabel}</span>
              <span className="text-slate-600">·</span>
              <span className={`font-medium ${meta.badgeText}`}>{meta.label}</span>
              <span className="text-slate-600">·</span>
              <span className="font-mono text-slate-400">
                {slot.minIp || sheetMinIp || 'Standard IP'}
              </span>
            </div>
            <h2 className="text-xl sm:text-3xl font-semibold text-white mt-1 truncate">
              {slot.buildName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#242a36] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 sm:space-y-6">
          {/* 8-Slot Equipment Grid */}
          <div>
            <h3 className="text-xs font-medium text-slate-400 mb-3.5">
              Required Loadout (8 Slots)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {EQUIP_SLOTS.map(({ key, label }) => {
                const disabled = key === 'offHand' && slot.isTwoHanded;
                const item = disabled ? null : slot.items?.[key];
                const alts = disabled ? [] : slot.alternatives?.[key] || [];
                return (
                  <div
                    key={key}
                    className={`p-3.5 rounded-xl border space-y-2.5 ${
                      disabled
                        ? 'bg-[#12141a] border-[#1f2430] opacity-60'
                        : 'bg-[#12151c] border-[#252b38]'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <AlbionItemIcon
                        slotKey={key}
                        item={item}
                        disabled={disabled}
                        size="lg"
                        showTooltip={false}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs text-slate-400">{label}</div>
                        <div className="text-base font-semibold text-slate-100 truncate">
                          {disabled ? '2H Weapon (None)' : item ? item.name : 'Flexible / Open'}
                        </div>
                        {!disabled && item && (item.tier || item.isCustom) && (
                          <div className="text-xs font-mono text-amber-400/90 truncate mt-0.5">
                            {item.tier || 'Custom item'}
                          </div>
                        )}
                        {!disabled && item && item.spells && (
                          <SelectedSpellBadges slotKey={key} item={item} large />
                        )}
                      </div>
                    </div>

                    {alts.length > 0 && (
                      <div className="pt-2 border-t border-[#222733] flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-medium text-slate-400 mr-1">
                          Alt:
                        </span>
                        {alts.map((alt, idx) => (
                          <span
                            key={`${alt.id}-${idx}`}
                            className="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-md bg-[#181b22] border border-[#2c3342] text-xs text-slate-200"
                          >
                            <AlbionItemIcon
                              slotKey={key}
                              item={alt}
                              size="xs"
                              showTooltip={false}
                            />
                            <span className="truncate max-w-[140px]">{alt.name}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Caller Notes */}
          <div className="p-4 rounded-xl bg-[#12151c] border border-[#252b38]">
            <div className="text-xs font-medium text-slate-400 mb-1.5">
              Required Abilities &amp; Caller Notes
            </div>
            <p className="text-sm sm:text-[15px] text-slate-200 leading-relaxed whitespace-pre-wrap">
              {slot.notes || 'No extra ability notes specified. Check with your shotcaller if unsure.'}
            </p>
          </div>

          {/* Assigned Player */}
          <div className="p-3.5 rounded-lg bg-[#12151c] border border-[#252b38] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="text-xs text-slate-400 mb-0.5">Assigned Player</div>
              {slot.player ? (
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white">{slot.player.ign}</span>
                    {slot.player.discord && (
                      <span className="text-xs font-mono text-slate-400">
                        @{slot.player.discord}
                      </span>
                    )}
                  </div>
                  {slot.player.note && (
                    <div className="text-xs text-slate-400 mt-1">{slot.player.note}</div>
                  )}
                </div>
              ) : (
                <div className="text-sm text-slate-400">Open slot — ready to claim</div>
              )}
            </div>

            {slot.player ? (
              <div className="flex items-center gap-2">
                {(isAdmin || canWithdrawLocal || slot.player.pinHash) && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onWithdraw(slot);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-red-500/12 text-red-300 border border-red-500/30 hover:bg-red-500/20 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    {isAdmin ? 'Remove Player' : 'Withdraw'}
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                disabled={isLocked && !isAdmin}
                onClick={() => {
                  onClose();
                  onSignUp(slot);
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 text-[#0f1115] hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
              >
                {isLocked && !isAdmin ? (
                  <>
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Locked
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3.5 h-3.5" />
                    Sign Up for Slot
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#252b38] bg-[#14171e] flex items-center justify-between">
          <span className="text-xs text-slate-500">Icons via Albion Online Render Service</span>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditBuild(slot);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#222733] text-slate-200 hover:bg-[#2c3342] transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit Build
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
