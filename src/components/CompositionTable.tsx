import { useState } from 'react';
import {
  UserPlus,
  LogOut,
  Pencil,
  Copy,
  Trash2,
  ArrowUp,
  ArrowDown,
  GripVertical,
  ChevronDown,
  ChevronUp,
  Lock,
  Plus,
} from 'lucide-react';
import { EQUIP_SLOTS, ROLE_META, SlotDoc } from '../types/albion';
import { AlbionItemIcon } from './AlbionItemIcon';

interface CompositionTableProps {
  slots: SlotDoc[];
  sheetMinIp: string;
  isAdmin: boolean;
  isLocked: boolean;
  hasLocalClaimToken: (slotId: string) => boolean;
  onInspect: (slot: SlotDoc) => void;
  onSignUp: (slot: SlotDoc) => void;
  onWithdraw: (slot: SlotDoc) => void;
  onAdminAssign: (slot: SlotDoc) => void;
  onEditBuild: (slot: SlotDoc) => void;
  onDuplicate: (slot: SlotDoc) => void;
  onDelete: (slot: SlotDoc) => void;
  onMove: (slotId: string, direction: 'up' | 'down') => void;
  onDragReorder: (fromIndex: number, toIndex: number) => void;
  onAddSlot: () => void;
}

export function CompositionTable({
  slots,
  sheetMinIp,
  isAdmin,
  isLocked,
  hasLocalClaimToken,
  onInspect,
  onSignUp,
  onWithdraw,
  onAdminAssign,
  onEditBuild,
  onDuplicate,
  onDelete,
  onMove,
  onDragReorder,
  onAddSlot,
}: CompositionTableProps) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [expandedMobile, setExpandedMobile] = useState<Record<string, boolean>>({});

  const toggleMobile = (id: string) => {
    setExpandedMobile((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (slots.length === 0) {
    return (
      <div className="rounded-xl bg-[#181b22] border border-[#262b38] py-16 px-6 text-center">
        <p className="text-base font-medium text-slate-200">No slots in this composition yet</p>
        <p className="text-sm text-slate-400 mt-1">
          {isAdmin
            ? 'Add your first role slot or load a starter template to populate the roster.'
            : 'The shotcaller has not added any slots to this roster yet.'}
        </p>
        {isAdmin && (
          <button
            type="button"
            onClick={onAddSlot}
            className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 text-[#0f1115] hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add First Slot
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-[#181b22] border border-[#262b38] overflow-hidden">
      {/* Desktop Spreadsheet Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#14171e] border-b border-[#252b38] text-[11px] font-medium text-slate-400">
              <th className="py-2.5 pl-4 pr-2 w-[88px] whitespace-nowrap">Slot</th>
              <th className="py-2.5 px-3 min-w-[205px]">Role &amp; Build</th>
              <th className="py-2.5 px-3 whitespace-nowrap">Loadout (8 Slots)</th>
              <th className="py-2.5 px-3 min-w-[200px]">Abilities / Notes</th>
              <th className="py-2.5 px-3 w-[95px] whitespace-nowrap text-right">Min IP</th>
              <th className="py-2.5 px-3 min-w-[195px]">Assigned Player</th>
              {isAdmin && (
                <th className="py-2.5 pl-2 pr-4 w-[138px] text-right whitespace-nowrap">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222733]">
            {slots.map((slot, idx) => {
              const meta = ROLE_META[slot.role];
              const isLocalOwner = hasLocalClaimToken(slot.id);
              const isDragTarget = dragOverIdx === idx && dragIdx !== null && dragIdx !== idx;

              return (
                <tr
                  key={slot.id}
                  draggable={isAdmin}
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => {
                    if (!isAdmin) return;
                    e.preventDefault();
                    setDragOverIdx(idx);
                  }}
                  onDragLeave={() => setDragOverIdx(null)}
                  onDrop={() => {
                    if (isAdmin && dragIdx !== null && dragIdx !== idx) {
                      onDragReorder(dragIdx, idx);
                    }
                    setDragIdx(null);
                    setDragOverIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragIdx(null);
                    setDragOverIdx(null);
                  }}
                  className={`transition-colors ${meta.rowTint} ${
                    dragIdx === idx ? 'opacity-50' : ''
                  } ${isDragTarget ? 'outline-1 outline-amber-500/70 bg-amber-500/[0.06]' : ''}`}
                >
                  {/* Slot # */}
                  <td className="py-2 pl-3 pr-2 align-middle whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      {isAdmin && (
                        <span
                          className="text-slate-600 hover:text-slate-300 cursor-grab active:cursor-grabbing"
                          title="Drag to reorder"
                        >
                          <GripVertical className="w-3.5 h-3.5" />
                        </span>
                      )}
                      <span
                        className="w-1.5 h-6 rounded-sm shrink-0"
                        style={{ backgroundColor: meta.color }}
                        title={meta.label}
                      />
                      <span className="font-mono text-xs font-semibold tabular-nums text-slate-200">
                        {slot.partyLabel}
                      </span>
                    </div>
                  </td>

                  {/* Role & Build Name */}
                  <td
                    className="py-2 px-3 align-middle cursor-pointer group"
                    onClick={() => onInspect(slot)}
                  >
                    <div className={`text-[11px] font-medium leading-tight ${meta.badgeText}`}>
                      {meta.label}
                    </div>
                    <div className="text-sm font-medium text-slate-100 group-hover:text-amber-300 transition-colors truncate max-w-[235px]">
                      {slot.buildName}
                    </div>
                  </td>

                  {/* 8-Slot Build Preview */}
                  <td
                    className="py-2 px-3 align-middle cursor-pointer"
                    onClick={() => onInspect(slot)}
                  >
                    <div className="flex items-center gap-1">
                      {EQUIP_SLOTS.map(({ key }) => (
                        <AlbionItemIcon
                          key={key}
                          slotKey={key}
                          item={slot.items?.[key]}
                          disabled={key === 'offHand' && slot.isTwoHanded}
                          size="sm"
                        />
                      ))}
                    </div>
                  </td>

                  {/* Abilities / Caller Notes */}
                  <td
                    className="py-2 px-3 align-middle cursor-pointer"
                    onClick={() => onInspect(slot)}
                  >
                    <p className="text-xs text-slate-300 line-clamp-2 leading-snug max-w-[280px]">
                      {slot.notes || <span className="text-slate-600">—</span>}
                    </p>
                  </td>

                  {/* Min IP */}
                  <td className="py-2 px-3 align-middle text-right whitespace-nowrap">
                    <span className="font-mono text-xs tabular-nums text-slate-200">
                      {slot.minIp || (
                        <span className="text-slate-500">{sheetMinIp ? sheetMinIp.split(' ')[0] : '—'}</span>
                      )}
                    </span>
                  </td>

                  {/* Assigned Player */}
                  <td className="py-2 px-3 align-middle">
                    {slot.player ? (
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-sm font-semibold text-white truncate">
                              {slot.player.ign}
                            </span>
                            {slot.player.discord && (
                              <span className="text-[11px] font-mono text-slate-400 truncate">
                                @{slot.player.discord}
                              </span>
                            )}
                          </div>
                          {slot.player.note && (
                            <div className="text-[11px] text-slate-400 truncate max-w-[180px]">
                              {slot.player.note}
                            </div>
                          )}
                        </div>
                        {(isAdmin || isLocalOwner || slot.player.pinHash) && (
                          <button
                            type="button"
                            onClick={() => onWithdraw(slot)}
                            title={isAdmin ? 'Remove player' : 'Withdraw from slot'}
                            className="p-1.5 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-500/12 transition-colors shrink-0 cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isLocked && !isAdmin}
                          onClick={() => (isLocked && isAdmin ? onAdminAssign(slot) : onSignUp(slot))}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-amber-500/14 text-amber-300 border border-amber-500/35 hover:bg-amber-500 hover:text-[#0f1115] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {isLocked && !isAdmin ? (
                            <>
                              <Lock className="w-3 h-3" />
                              Locked
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-3 h-3" />
                              Sign Up
                            </>
                          )}
                        </button>
                        {isAdmin && !isLocked && (
                          <button
                            type="button"
                            onClick={() => onAdminAssign(slot)}
                            title="Manually assign a player"
                            className="px-2 py-1.5 rounded-md text-[11px] text-slate-400 hover:text-white hover:bg-[#242a36] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Assign
                          </button>
                        )}
                      </div>
                    )}
                  </td>

                  {/* Creator Actions */}
                  {isAdmin && (
                    <td className="py-2 pl-2 pr-3 align-middle text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onEditBuild(slot)}
                          title="Edit build"
                          className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#262d3b] transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicate(slot)}
                          title="Duplicate slot"
                          className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#262d3b] transition-colors cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => onMove(slot.id, 'up')}
                          title="Move up"
                          className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#262d3b] disabled:opacity-25 transition-colors cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === slots.length - 1}
                          onClick={() => onMove(slot.id, 'down')}
                          title="Move down"
                          className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#262d3b] disabled:opacity-25 transition-colors cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(slot)}
                          title="Delete slot"
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-500/12 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="lg:hidden divide-y divide-[#222733]">
        {slots.map((slot, idx) => {
          const meta = ROLE_META[slot.role];
          const isOpen = Boolean(expandedMobile[slot.id]);
          const isLocalOwner = hasLocalClaimToken(slot.id);

          return (
            <div key={slot.id} className={`p-3.5 space-y-3 ${meta.rowTint}`}>
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onInspect(slot)}
                  className="flex items-start gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                >
                  <span
                    className="w-1.5 h-10 rounded-sm shrink-0 mt-0.5"
                    style={{ backgroundColor: meta.color }}
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-mono font-semibold text-slate-200">{slot.partyLabel}</span>
                      <span className="text-slate-600">·</span>
                      <span className={`font-medium ${meta.badgeText}`}>{meta.shortLabel}</span>
                      {(slot.minIp || sheetMinIp) && (
                        <>
                          <span className="text-slate-600">·</span>
                          <span className="font-mono text-slate-400">
                            {slot.minIp || sheetMinIp.split(' ')[0]}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="text-sm font-semibold text-white truncate mt-0.5">
                      {slot.buildName}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => toggleMobile(slot.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#222733] cursor-pointer shrink-0"
                  aria-label="Toggle slot actions"
                >
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>

              {/* 4x2 Loadout Grid (full 8-slot build visible with no horizontal scroll) */}
              <div
                className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 cursor-pointer"
                onClick={() => onInspect(slot)}
              >
                {EQUIP_SLOTS.map(({ key, label }) => {
                  const isDisabled = key === 'offHand' && slot.isTwoHanded;
                  const item = isDisabled ? null : slot.items?.[key];
                  return (
                    <div
                      key={key}
                      className="flex flex-col items-center gap-0.5 p-1.5 rounded-lg bg-[#12151c]/80 border border-[#232836]"
                    >
                      <AlbionItemIcon
                        slotKey={key}
                        item={item}
                        disabled={isDisabled}
                        size="md"
                        showTooltip={false}
                      />
                      <span className="text-[10px] text-slate-400 truncate max-w-full leading-tight">
                        {isDisabled ? '2H' : item ? item.name.split(' ')[0] : label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {slot.notes && !isOpen && (
                <p
                  onClick={() => onInspect(slot)}
                  className="text-xs text-slate-400 line-clamp-2 leading-snug cursor-pointer px-0.5"
                >
                  {slot.notes}
                </p>
              )}

              {isOpen && (
                <div className="space-y-2.5 pt-1 text-xs text-slate-300">
                  {slot.notes && (
                    <p className="p-2.5 rounded-lg bg-[#12151c] border border-[#232836] leading-relaxed">
                      {slot.notes}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onInspect(slot)}
                      className="px-3 py-2 rounded-lg bg-[#222733] text-slate-100 font-medium cursor-pointer"
                    >
                      {isAdmin ? 'Edit Build' : 'Inspect Full Build'}
                    </button>
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => onDuplicate(slot)}
                          className="px-3 py-2 rounded-lg bg-[#222733] text-slate-200 cursor-pointer"
                        >
                          Duplicate
                        </button>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => onMove(slot.id, 'up')}
                          className="p-2 rounded-lg bg-[#222733] text-slate-200 disabled:opacity-30 cursor-pointer"
                          aria-label="Move up"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === slots.length - 1}
                          onClick={() => onMove(slot.id, 'down')}
                          className="p-2 rounded-lg bg-[#222733] text-slate-200 disabled:opacity-30 cursor-pointer"
                          aria-label="Move down"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(slot)}
                          className="p-2 rounded-lg bg-red-500/15 text-red-300 cursor-pointer"
                          aria-label="Delete slot"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Player row */}
              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#222733]">
                {slot.player ? (
                  <>
                    <div className="min-w-0">
                      <span className="text-sm font-semibold text-white">{slot.player.ign}</span>
                      {slot.player.discord && (
                        <span className="text-xs font-mono text-slate-400 ml-1.5">
                          @{slot.player.discord}
                        </span>
                      )}
                      {slot.player.note && (
                        <div className="text-[11px] text-slate-400 truncate">{slot.player.note}</div>
                      )}
                    </div>
                    {(isAdmin || isLocalOwner || slot.player.pinHash) && (
                      <button
                        type="button"
                        onClick={() => onWithdraw(slot)}
                        className="px-3 py-2 rounded-lg text-xs font-medium bg-red-500/12 text-red-300 border border-red-500/25 cursor-pointer shrink-0 min-h-[38px]"
                      >
                        {isAdmin ? 'Remove' : 'Withdraw'}
                      </button>
                    )}
                  </>
                ) : (
                  <div className="flex items-center gap-2 w-full">
                    <button
                      type="button"
                      disabled={isLocked && !isAdmin}
                      onClick={() => (isLocked && isAdmin ? onAdminAssign(slot) : onSignUp(slot))}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 min-h-[42px] rounded-lg text-xs font-semibold bg-amber-500/14 text-amber-300 border border-amber-500/35 hover:bg-amber-500 hover:text-[#0f1115] disabled:opacity-40 cursor-pointer"
                    >
                      {isLocked && !isAdmin ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          Signups Locked
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          Sign Up for {slot.partyLabel}
                        </>
                      )}
                    </button>
                    {isAdmin && !isLocked && (
                      <button
                        type="button"
                        onClick={() => onAdminAssign(slot)}
                        className="px-3 py-2.5 min-h-[42px] rounded-lg text-xs font-medium bg-[#222733] text-slate-200 border border-[#2f3748] shrink-0 cursor-pointer"
                      >
                        Assign
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
