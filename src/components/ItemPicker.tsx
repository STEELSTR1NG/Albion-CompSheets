import { useEffect, useState } from 'react';
import { Search, X, PenLine } from 'lucide-react';
import { AlbionItem, EquipSlotKey } from '../types/albion';
import { CatalogItem, searchAlbionItems } from '../lib/albionApi';
import { AlbionItemIcon } from './AlbionItemIcon';

interface ItemPickerProps {
  slotKey: EquipSlotKey;
  label: string;
  value: AlbionItem | null | undefined;
  disabled?: boolean;
  onChange: (item: AlbionItem | null, meta?: { twoHanded?: boolean }) => void;
}

export function ItemPicker({ slotKey, label, value, disabled = false, onChange }: ItemPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [customMode, setCustomMode] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customTier, setCustomTier] = useState('');

  useEffect(() => {
    if (!open || customMode) return;
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      const list = await searchAlbionItems(query, slotKey);
      if (!cancelled) {
        setResults(list);
        setLoading(false);
      }
    }, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, query, slotKey, customMode]);

  const handleSelect = (item: CatalogItem) => {
    const isConsumable = slotKey === 'food' || slotKey === 'potion';
    onChange(
      {
        id: item.id,
        name: item.name,
        ...(isConsumable && item.tier ? { tier: item.tier } : {}),
      },
      { twoHanded: item.twoHanded }
    );
    setOpen(false);
    setQuery('');
  };

  const handleApplyCustom = () => {
    const trimmed = customName.trim();
    if (!trimmed) return;
    onChange({
      id: `CUSTOM:${trimmed}`,
      name: trimmed,
      ...(customTier.trim() ? { tier: customTier.trim() } : {}),
      isCustom: true,
    });
    setOpen(false);
    setCustomMode(false);
    setCustomName('');
    setCustomTier('');
  };

  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] font-medium text-slate-400">{label}</span>
        {value && !disabled && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-[11px] text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center gap-2.5 p-2 rounded-lg border text-left transition-colors ${
          disabled
            ? 'bg-[#111318] border-[#1f232e] text-slate-600 cursor-not-allowed'
            : open
            ? 'bg-[#1f2430] border-amber-500/50 text-white cursor-pointer'
            : 'bg-[#12151c] border-[#262c3a] hover:border-[#363f52] text-slate-200 cursor-pointer'
        }`}
      >
        <AlbionItemIcon slotKey={slotKey} item={value} disabled={disabled} size="sm" showTooltip={false} />
        <div className="min-w-0 flex-1">
          <div className="text-xs font-medium truncate">
            {disabled ? 'Disabled (2H Weapon)' : value ? value.name : `Select ${label}...`}
          </div>
          {!disabled && value && (
            <div className="text-[10px] text-slate-400 truncate font-mono">
              {value.isCustom ? 'Custom entry' : value.id}
              {value.tier ? ` · ${value.tier}` : ''}
            </div>
          )}
        </div>
      </button>

      {open && !disabled && (
        <div className="absolute z-50 left-0 right-0 mt-1.5 rounded-xl bg-[#181b22] border border-[#303849] shadow-2xl overflow-hidden">
          <div className="p-2 border-b border-[#252b38] flex items-center gap-1.5">
            {!customMode ? (
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${label.toLowerCase()} (OpenAlbion)...`}
                  className="w-full pl-8 pr-2 py-1.5 rounded-md bg-[#0f1115] border border-[#2a3140] text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60"
                />
              </div>
            ) : (
              <span className="text-xs font-medium text-amber-400 flex-1 px-1">Manual Custom Item</span>
            )}
            <button
              type="button"
              onClick={() => setCustomMode((c) => !c)}
              title={customMode ? 'Switch to search' : 'Enter custom item name'}
              className="px-2 py-1.5 rounded-md bg-[#222733] hover:bg-[#2c3342] text-[11px] text-slate-300 flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PenLine className="w-3 h-3" />
              {customMode ? 'Search' : 'Custom'}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#222733] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {customMode ? (
            <div className="p-3 space-y-2.5">
              <input
                type="text"
                autoFocus
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleApplyCustom()}
                placeholder="Item name (e.g. 8.1 Royal Hood or swap)"
                className="w-full px-2.5 py-1.5 rounded-md bg-[#0f1115] border border-[#2a3140] text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60"
              />
              <input
                type="text"
                value={customTier}
                onChange={(e) => setCustomTier(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleApplyCustom()}
                placeholder="Optional tier note (e.g. 8.1 / 6.3)"
                className="w-full px-2.5 py-1.5 rounded-md bg-[#0f1115] border border-[#2a3140] text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60"
              />
              <button
                type="button"
                onClick={handleApplyCustom}
                className="w-full py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-[#0f1115] text-xs font-semibold transition-colors cursor-pointer"
              >
                Use Custom Item
              </button>
            </div>
          ) : (
            <div className="max-h-56 overflow-y-auto divide-y divide-[#222733]">
              {loading && (
                <div className="px-3 py-4 text-center text-xs text-slate-400">
                  Searching OpenAlbion catalog...
                </div>
              )}
              {!loading && results.length === 0 && (
                <div className="px-3 py-4 text-center space-y-2">
                  <p className="text-xs text-slate-400">No items matched "{query}".</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomName(query);
                      setCustomMode(true);
                    }}
                    className="text-xs text-amber-400 hover:underline cursor-pointer"
                  >
                    Use "{query}" as custom item
                  </button>
                </div>
              )}
              {!loading &&
                results.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 hover:bg-[#222733] text-left transition-colors cursor-pointer"
                  >
                    <AlbionItemIcon slotKey={slotKey} item={item} size="xs" showTooltip={false} />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-slate-100 truncate">{item.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono truncate">{item.id}</div>
                    </div>
                    {item.twoHanded && (
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">2H</span>
                    )}
                  </button>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
