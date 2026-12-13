import { useEffect, useState } from 'react';
import { AlbionItem, EquipSlotKey, ItemSpells } from '../types/albion';
import {
  fetchWeaponSpellOptions,
  getLocalSpellOptions,
  ItemSpellOptions,
  SpellOption,
} from '../lib/albionSpells';

interface SpellRowSelectorProps {
  slotKey: EquipSlotKey;
  item: AlbionItem;
  onChange: (field: keyof ItemSpells, value: string) => void;
}

function SpellIconButton({
  option,
  selected,
  onClick,
  size = 'md',
}: {
  option: SpellOption;
  selected: boolean;
  onClick: () => void;
  size?: 'sm' | 'md';
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [option.icon]);

  return (
    <button
      type="button"
      onClick={onClick}
      title={`${option.num} · ${option.name}`}
      className={`relative rounded-md overflow-hidden border transition-all cursor-pointer shrink-0 flex items-center justify-center ${
        size === 'sm' ? 'w-7 h-7' : 'w-8 h-8'
      } ${
        selected
          ? 'border-amber-400 ring-1 ring-amber-400/70 bg-amber-500/20'
          : 'border-[#282f3e] bg-[#11141a] hover:border-[#414c63] opacity-80 hover:opacity-100'
      }`}
    >
      {!imgError && option.icon ? (
        <img
          src={option.icon}
          alt={option.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="text-[11px] font-mono font-semibold text-slate-300">{option.num}</span>
      )}
      {/* Number badge overlaid in corner so both icon and number are always visible */}
      <span
        className={`absolute bottom-0 right-0 px-1 text-[9px] font-mono font-bold leading-[12px] rounded-tl ${
          selected ? 'bg-amber-400 text-[#0f1115]' : 'bg-black/80 text-slate-100'
        }`}
      >
        {option.num}
      </span>
    </button>
  );
}

export function SpellRowSelector({ slotKey, item, onChange }: SpellRowSelectorProps) {
  const [options, setOptions] = useState<ItemSpellOptions>(() =>
    getLocalSpellOptions(slotKey, item)
  );

  useEffect(() => {
    const local = getLocalSpellOptions(slotKey, item);
    setOptions(local);

    if (slotKey === 'mainHand' && !item.isCustom) {
      let cancelled = false;
      fetchWeaponSpellOptions(item).then((live) => {
        if (!cancelled) setOptions(live);
      });
      return () => {
        cancelled = true;
      };
    }
  }, [slotKey, item.id, item.isCustom]);

  const activeKeyLabel =
    slotKey === 'head' ? 'D' : slotKey === 'armor' ? 'R' : slotKey === 'shoes' ? 'F' : 'A';

  const renderGroup = (
    prefix: string,
    list: SpellOption[] | undefined,
    field: keyof ItemSpells,
    currentVal?: string
  ) => {
    if (!list || list.length === 0) return null;
    return (
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] font-mono font-semibold text-slate-400 w-3 shrink-0">
          {prefix}
        </span>
        <div className="flex items-center gap-1">
          {list.map((opt) => {
            const selected = currentVal === opt.num;
            return (
              <SpellIconButton
                key={opt.num}
                option={opt}
                selected={selected}
                onClick={() => onChange(field, selected ? '' : opt.num)}
              />
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 px-1 pt-1">
      {slotKey === 'mainHand' ? (
        <>
          {renderGroup('Q', options.q, 'q', item.spells?.q)}
          {renderGroup('W', options.w, 'w', item.spells?.w)}
          {renderGroup('P', options.passive, 'passive', item.spells?.passive)}
        </>
      ) : (
        <>
          {renderGroup(activeKeyLabel, options.active, 'active', item.spells?.active)}
          {renderGroup('P', options.passive, 'passive', item.spells?.passive)}
        </>
      )}
    </div>
  );
}

/**
 * Compact read-only spell icon + number chips for BuildInspectModal.
 */
export function SelectedSpellBadges({
  slotKey,
  item,
  large = false,
}: {
  slotKey: EquipSlotKey;
  item: AlbionItem;
  large?: boolean;
}) {
  const [options, setOptions] = useState<ItemSpellOptions>(() =>
    getLocalSpellOptions(slotKey, item)
  );
  const [failedIcons, setFailedIcons] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setFailedIcons({});
    setOptions(getLocalSpellOptions(slotKey, item));
    if (slotKey === 'mainHand' && !item.isCustom) {
      let cancelled = false;
      fetchWeaponSpellOptions(item).then((live) => {
        if (!cancelled) setOptions(live);
      });
      return () => {
        cancelled = true;
      };
    }
  }, [slotKey, item.id, item.isCustom]);

  if (!item.spells) return null;

  const entries: { label: string; num: string; opt?: SpellOption }[] = [];
  if (slotKey === 'mainHand') {
    if (item.spells.q) {
      entries.push({
        label: 'Q',
        num: item.spells.q,
        opt: options.q?.find((o) => o.num === item.spells?.q),
      });
    }
    if (item.spells.w) {
      entries.push({
        label: 'W',
        num: item.spells.w,
        opt: options.w?.find((o) => o.num === item.spells?.w),
      });
    }
    if (item.spells.passive) {
      entries.push({
        label: 'P',
        num: item.spells.passive,
        opt: options.passive.find((o) => o.num === item.spells?.passive),
      });
    }
  } else {
    const keyLabel = slotKey === 'head' ? 'D' : slotKey === 'armor' ? 'R' : 'F';
    if (item.spells.active) {
      entries.push({
        label: keyLabel,
        num: item.spells.active,
        opt: options.active?.find((o) => o.num === item.spells?.active),
      });
    }
    if (item.spells.passive) {
      entries.push({
        label: 'P',
        num: item.spells.passive,
        opt: options.passive.find((o) => o.num === item.spells?.passive),
      });
    }
  }

  if (entries.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center ${large ? 'gap-2 mt-2' : 'gap-1.5 mt-1'}`}>
      {entries.map(({ label, num, opt }) => {
        const key = `${label}-${num}`;
        const iconUrl = opt?.icon || '';
        const showIcon = Boolean(iconUrl) && !failedIcons[key];
        return (
          <div
            key={key}
            title={opt ? `${label}${num} · ${opt.name}` : `${label}${num}`}
            className={`inline-flex items-center rounded-md bg-[#1a1f29] border border-[#2a3140] font-mono text-slate-100 ${
              large ? 'gap-1.5 px-2 py-1 text-xs' : 'gap-1 px-1.5 py-0.5 text-[10px]'
            }`}
          >
            {showIcon && (
              <img
                src={iconUrl}
                alt={opt?.name || key}
                referrerPolicy="no-referrer"
                onError={() => setFailedIcons((prev) => ({ ...prev, [key]: true }))}
                className={`${large ? 'w-6 h-6' : 'w-4 h-4'} rounded-sm object-cover shrink-0`}
              />
            )}
            <span>
              {label}
              {num}
            </span>
          </div>
        );
      })}
    </div>
  );
}
