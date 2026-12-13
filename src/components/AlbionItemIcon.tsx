import { useState } from 'react';
import {
  Sword,
  Shield,
  Crown,
  Shirt,
  Footprints,
  Flag,
  Utensils,
  FlaskConical,
  Minus,
} from 'lucide-react';
import { AlbionItem, EquipSlotKey } from '../types/albion';
import { getAlbionIconUrl } from '../lib/albionApi';
import { formatSpellsInline } from '../lib/albionSpells';

interface AlbionItemIconProps {
  slotKey: EquipSlotKey;
  item?: AlbionItem | null;
  disabled?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showTooltip?: boolean;
}

const SIZE_CLASSES = {
  xs: 'w-7 h-7',
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-16 h-16',
};

const ICON_SIZES = {
  xs: 'w-3.5 h-3.5',
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
};

function SlotFallbackIcon({ slotKey, className }: { slotKey: EquipSlotKey; className: string }) {
  switch (slotKey) {
    case 'mainHand':
      return <Sword className={className} />;
    case 'offHand':
      return <Shield className={className} />;
    case 'head':
      return <Crown className={className} />;
    case 'armor':
      return <Shirt className={className} />;
    case 'shoes':
      return <Footprints className={className} />;
    case 'cape':
      return <Flag className={className} />;
    case 'food':
      return <Utensils className={className} />;
    case 'potion':
      return <FlaskConical className={className} />;
  }
}

export function AlbionItemIcon({
  slotKey,
  item,
  disabled = false,
  size = 'sm',
  showTooltip = true,
}: AlbionItemIconProps) {
  const [failed, setFailed] = useState(false);

  if (disabled) {
    return (
      <div
        title={showTooltip ? '2H Weapon (No Off-Hand)' : undefined}
        className={`${SIZE_CLASSES[size]} shrink-0 rounded-md bg-[#12141a] border border-dashed border-[#242936] flex items-center justify-center text-[#3d4454]`}
      >
        <Minus className={ICON_SIZES[size]} />
      </div>
    );
  }

  if (!item) {
    return (
      <div
        title={showTooltip ? `Empty ${slotKey}` : undefined}
        className={`${SIZE_CLASSES[size]} shrink-0 rounded-md bg-[#12141a] border border-[#232836] flex items-center justify-center text-[#3c4353]`}
      >
        <SlotFallbackIcon slotKey={slotKey} className={ICON_SIZES[size]} />
      </div>
    );
  }

  const url = item.isCustom ? '' : getAlbionIconUrl(item.id, 1, size === 'lg' ? 128 : 64);
  const spellText = formatSpellsInline(slotKey, item.spells);
  const tooltipText = `${item.name}${item.tier ? ` (${item.tier})` : ''}${
    spellText ? `\n${spellText}` : ''
  }`;

  if (!url || failed) {
    return (
      <div
        title={showTooltip ? tooltipText : undefined}
        className={`${SIZE_CLASSES[size]} shrink-0 rounded-md bg-[#1c202b] border border-[#2e3546] flex flex-col items-center justify-center text-amber-400/90 px-0.5`}
      >
        <SlotFallbackIcon slotKey={slotKey} className={ICON_SIZES[size]} />
      </div>
    );
  }

  return (
    <div
      title={showTooltip ? tooltipText : undefined}
      className={`${SIZE_CLASSES[size]} shrink-0 rounded-md bg-[#12151c] border border-[#2b3140] overflow-hidden flex items-center justify-center relative`}
    >
      <img
        src={url}
        alt={item.name}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-contain scale-[1.08]"
      />
    </div>
  );
}
