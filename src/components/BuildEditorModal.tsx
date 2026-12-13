import { useState, useEffect } from 'react';
import { X, Save, Plus } from 'lucide-react';
import {
  AlbionItem,
  BuildAlternatives,
  BuildItems,
  EQUIP_SLOTS,
  EquipSlotKey,
  ItemSpells,
  ROLE_META,
  ROLE_ORDER,
  RoleKey,
  SlotDoc,
} from '../types/albion';
import { SPELL_CAPABLE_SLOTS } from '../lib/albionSpells';
import { ItemPicker } from './ItemPicker';
import { SpellRowSelector } from './SpellRowSelector';
import { AlbionItemIcon } from './AlbionItemIcon';

interface BuildEditorModalProps {
  open: boolean;
  editingSlot: SlotDoc | null;
  defaultPartyLabel: string;
  onClose: () => void;
  onSave: (data: {
    partyLabel: string;
    role: RoleKey;
    buildName: string;
    notes: string;
    minIp: string;
    isTwoHanded: boolean;
    items: BuildItems;
    alternatives?: BuildAlternatives | null;
  }) => Promise<void>;
}

export function BuildEditorModal({
  open,
  editingSlot,
  defaultPartyLabel,
  onClose,
  onSave,
}: BuildEditorModalProps) {
  const [partyLabel, setPartyLabel] = useState(defaultPartyLabel);
  const [role, setRole] = useState<RoleKey>('melee');
  const [buildName, setBuildName] = useState('');
  const [notes, setNotes] = useState('');
  const [minIp, setMinIp] = useState('');
  const [isTwoHanded, setIsTwoHanded] = useState(true);
  const [items, setItems] = useState<BuildItems>({});
  const [alternatives, setAlternatives] = useState<BuildAlternatives>({});
  const [addingAltSlot, setAddingAltSlot] = useState<EquipSlotKey | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingSlot) {
      setPartyLabel(editingSlot.partyLabel);
      setRole(editingSlot.role);
      setBuildName(editingSlot.buildName);
      setNotes(editingSlot.notes);
      setMinIp(editingSlot.minIp);
      setIsTwoHanded(editingSlot.isTwoHanded);
      setItems(editingSlot.items || {});
      setAlternatives(editingSlot.alternatives || {});
    } else {
      setPartyLabel(defaultPartyLabel);
      setRole('melee');
      setBuildName('');
      setNotes('');
      setMinIp('');
      setIsTwoHanded(true);
      setItems({});
      setAlternatives({});
    }
    setAddingAltSlot(null);
    setError('');
  }, [open, editingSlot, defaultPartyLabel]);

  if (!open) return null;

  const handleItemChange = (
    slotKey: EquipSlotKey,
    item: AlbionItem | null,
    meta?: { twoHanded?: boolean }
  ) => {
    setItems((prev) => {
      const prevSpells = prev[slotKey]?.spells;
      const mergedItem = item && prevSpells && !item.spells ? { ...item, spells: prevSpells } : item;
      const next = { ...prev, [slotKey]: mergedItem };
      if (slotKey === 'mainHand' && meta?.twoHanded !== undefined) {
        setIsTwoHanded(meta.twoHanded);
        if (meta.twoHanded) next.offHand = null;
      }
      if (slotKey === 'mainHand' && item && !buildName.trim()) {
        setBuildName(item.name);
      }
      return next;
    });
  };

  const handleSpellChange = (
    slotKey: EquipSlotKey,
    field: keyof ItemSpells,
    value: string
  ) => {
    setItems((prev) => {
      const current = prev[slotKey];
      if (!current) return prev;
      const nextSpells: ItemSpells = { ...(current.spells || {}) };
      if (value) {
        nextSpells[field] = value;
      } else {
        delete nextSpells[field];
      }
      return {
        ...prev,
        [slotKey]: {
          ...current,
          spells: Object.keys(nextSpells).length > 0 ? nextSpells : undefined,
        },
      };
    });
  };

  const handleAddAlternative = (slotKey: EquipSlotKey, item: AlbionItem | null) => {
    if (!item) return;
    setAlternatives((prev) => {
      const current = prev[slotKey] || [];
      if (current.length >= 6) return prev;
      if (current.some((a) => a.id === item.id && a.name === item.name)) return prev;
      return { ...prev, [slotKey]: [...current, { id: item.id, name: item.name, ...(item.tier ? { tier: item.tier } : {}), ...(item.isCustom ? { isCustom: true } : {}) }] };
    });
    setAddingAltSlot(null);
  };

  const handleRemoveAlternative = (slotKey: EquipSlotKey, idx: number) => {
    setAlternatives((prev) => {
      const current = prev[slotKey] || [];
      const nextList = current.filter((_, i) => i !== idx);
      const next = { ...prev };
      if (nextList.length > 0) {
        next[slotKey] = nextList;
      } else {
        delete next[slotKey];
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buildName.trim()) {
      setError('Please enter a build name.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        partyLabel: partyLabel.trim() || defaultPartyLabel,
        role,
        buildName: buildName.trim(),
        notes: notes.trim(),
        minIp: minIp.trim(),
        isTwoHanded,
        items: isTwoHanded ? { ...items, offHand: null } : items,
        alternatives: Object.keys(alternatives).length > 0 ? alternatives : null,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save slot.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-t-2xl sm:rounded-xl bg-[#181b22] border border-[#2c3342] border-b-0 sm:border-b shadow-2xl overflow-hidden max-h-[94vh] sm:max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#252b38] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-semibold text-white truncate">
              {editingSlot ? `Edit Slot ${editingSlot.partyLabel}` : 'Add Roster Slot'}
            </h2>
            <p className="text-xs text-slate-400 truncate">
              Search OpenAlbion items or use Custom to enter gear manually.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#242a36] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-4 sm:p-5 space-y-5 flex-1">
          {error && (
            <div className="px-3 py-2 rounded-lg bg-red-500/12 border border-red-500/30 text-xs text-red-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">Slot #</label>
              <input
                type="text"
                maxLength={16}
                value={partyLabel}
                onChange={(e) => setPartyLabel(e.target.value)}
                placeholder="P1-1"
                className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm font-mono text-white focus:outline-none focus:border-amber-500/60"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-300 mb-1">Role Category</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as RoleKey)}
                className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm text-white focus:outline-none focus:border-amber-500/60"
              >
                {ROLE_ORDER.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_META[r].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-5">
              <label className="block text-xs font-medium text-slate-300 mb-1">Build Name</label>
              <input
                type="text"
                maxLength={100}
                required
                value={buildName}
                onChange={(e) => setBuildName(e.target.value)}
                placeholder="e.g. Main Engage — Heavy Mace"
                className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">Min IP</label>
              <input
                type="text"
                maxLength={40}
                value={minIp}
                onChange={(e) => setMinIp(e.target.value)}
                placeholder="1400+"
                className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60"
              />
            </div>
          </div>

          {/* 2H toggle */}
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isTwoHanded}
              onChange={(e) => {
                setIsTwoHanded(e.target.checked);
                if (e.target.checked) setItems((p) => ({ ...p, offHand: null }));
              }}
              className="rounded border-[#343c4e] bg-[#11141a] accent-amber-500"
            />
            Two-handed weapon (disables Off-Hand slot)
          </label>

          {/* 8 Albion Equipment Slots + Spell Icons + Alternative Gear */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {EQUIP_SLOTS.map(({ key, label }) => {
              const item = items[key];
              const showSpells = SPELL_CAPABLE_SLOTS.has(key) && Boolean(item);
              const slotAlts = alternatives[key] || [];
              const isAltAdding = addingAltSlot === key;
              const isOffHandDisabled = key === 'offHand' && isTwoHanded;

              return (
                <div key={key} className="space-y-1.5">
                  <ItemPicker
                    slotKey={key}
                    label={label}
                    value={item}
                    disabled={isOffHandDisabled}
                    onChange={(nextItem, meta) => handleItemChange(key, nextItem, meta)}
                  />

                  {showSpells && item && (
                    <SpellRowSelector
                      slotKey={key}
                      item={item}
                      onChange={(field, val) => handleSpellChange(key, field, val)}
                    />
                  )}

                  {/* Alternatives / Swaps */}
                  {!isOffHandDisabled && (slotAlts.length > 0 || item) && (
                    <div className="space-y-1.5 pt-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {slotAlts.map((alt, idx) => (
                          <span
                            key={`${alt.id}-${idx}`}
                            className="inline-flex items-center gap-1.5 pl-1 pr-1.5 py-0.5 rounded-md bg-[#12151c] border border-[#2a3140] text-[11px] text-slate-200 max-w-full"
                          >
                            <AlbionItemIcon
                              slotKey={key}
                              item={alt}
                              size="xs"
                              showTooltip={false}
                            />
                            <span className="truncate max-w-[120px]">{alt.name}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveAlternative(key, idx)}
                              aria-label={`Remove alternative ${alt.name}`}
                              className="text-slate-500 hover:text-red-400 cursor-pointer shrink-0"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}

                        {slotAlts.length < 6 && (
                          <button
                            type="button"
                            onClick={() => setAddingAltSlot(isAltAdding ? null : key)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-400 hover:text-amber-300 bg-[#12151c] border border-dashed border-[#2f3748] hover:border-amber-500/50 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            {isAltAdding ? 'Cancel' : 'Alt'}
                          </button>
                        )}
                      </div>

                      {isAltAdding && (
                        <div className="p-2 rounded-lg bg-[#11141a] border border-amber-500/35">
                          <ItemPicker
                            slotKey={key}
                            label={`Alternative ${label}`}
                            value={null}
                            onChange={(nextAlt) => handleAddAlternative(key, nextAlt)}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Caller Notes */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Required Abilities / Caller Notes
            </label>
            <textarea
              rows={2}
              maxLength={300}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. W3 Purifying Smoke, Cleric Robe on R, bring Knight Armor swap."
              className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60 resize-none"
            />
          </div>

          <div className="pt-2 border-t border-[#252b38] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 text-[#0f1115] hover:bg-amber-400 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : editingSlot ? 'Save Changes' : 'Add Slot'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
