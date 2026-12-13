import { useState, useEffect } from 'react';
import { X, UserPlus } from 'lucide-react';
import { ROLE_META, SlotDoc } from '../types/albion';

interface SignUpModalProps {
  slot: SlotDoc | null;
  mode: 'signup' | 'admin-assign';
  onClose: () => void;
  onSubmit: (data: { ign: string; discord: string; note: string; pin: string }) => Promise<void>;
}

export function SignUpModal({ slot, mode, onClose, onSubmit }: SignUpModalProps) {
  const [ign, setIgn] = useState('');
  const [discord, setDiscord] = useState('');
  const [note, setNote] = useState('');
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slot) return;
    const savedIgn = localStorage.getItem('albion_last_ign') || '';
    const savedDiscord = localStorage.getItem('albion_last_discord') || '';
    setIgn(mode === 'admin-assign' ? slot.player?.ign || '' : savedIgn);
    setDiscord(mode === 'admin-assign' ? slot.player?.discord || '' : savedDiscord);
    setNote(mode === 'admin-assign' ? slot.player?.note || '' : '');
    setPin('');
    setError('');
  }, [slot, mode]);

  if (!slot) return null;
  const meta = ROLE_META[slot.role];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanIgn = ign.trim();
    if (!cleanIgn) {
      setError('In-Game Name (IGN) is required.');
      return;
    }
    if (mode === 'signup' && pin && !/^\d{4}$/.test(pin)) {
      setError('Edit PIN must be exactly 4 digits (or leave blank).');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onSubmit({
        ign: cleanIgn,
        discord: discord.trim(),
        note: note.trim(),
        pin: pin.trim(),
      });
      if (mode === 'signup') {
        localStorage.setItem('albion_last_ign', cleanIgn);
        if (discord.trim()) localStorage.setItem('albion_last_discord', discord.trim());
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not claim this slot.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-[#181b22] border border-[#2c3342] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#252b38] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono font-semibold text-slate-200">{slot.partyLabel}</span>
              <span className="text-slate-600">·</span>
              <span className={meta.badgeText}>{meta.label}</span>
            </div>
            <h2 className="text-lg font-semibold text-white mt-0.5 truncate">
              {mode === 'admin-assign' ? 'Assign Player' : 'Sign Up for Slot'}
            </h2>
            <p className="text-xs text-slate-400 truncate">{slot.buildName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#242a36] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="px-3 py-2 rounded-lg bg-red-500/12 border border-red-500/30 text-xs text-red-300">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              In-Game Name (IGN) <span className="text-amber-400">*</span>
            </label>
            <input
              type="text"
              autoFocus
              required
              maxLength={40}
              value={ign}
              onChange={(e) => setIgn(e.target.value)}
              placeholder="Your Albion character name"
              className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Discord Handle <span className="text-slate-500">(optional)</span>
            </label>
            <input
              type="text"
              maxLength={50}
              value={discord}
              onChange={(e) => setDiscord(e.target.value)}
              placeholder="e.g. username"
              className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Player Note <span className="text-slate-500">(optional)</span>
            </label>
            <input
              type="text"
              maxLength={160}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. 100/100 spec, bringing 8.1"
              className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60"
            />
          </div>

          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                4-Digit Withdraw PIN <span className="text-slate-500">(optional)</span>
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="e.g. 1234"
                className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm font-mono tracking-widest text-white placeholder:text-slate-500 placeholder:tracking-normal focus:outline-none focus:border-amber-500/60"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                You can always withdraw from this browser. Adding a PIN lets you withdraw from another device too.
              </p>
            </div>
          )}

          <div className="pt-2 border-t border-[#252b38] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 text-[#0f1115] hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              {submitting
                ? 'Saving...'
                : mode === 'admin-assign'
                ? 'Assign Player'
                : 'Claim Slot'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
