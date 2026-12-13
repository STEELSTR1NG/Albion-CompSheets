import { useState } from 'react';
import { X, LogOut } from 'lucide-react';
import { SlotDoc } from '../types/albion';

interface WithdrawModalProps {
  slot: SlotDoc | null;
  isAdmin: boolean;
  hasLocalToken: boolean;
  onClose: () => void;
  onConfirm: (pin?: string) => Promise<void>;
}

export function WithdrawModal({
  slot,
  isAdmin,
  hasLocalToken,
  onClose,
  onConfirm,
}: WithdrawModalProps) {
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!slot || !slot.player) return null;

  const needsPin = !isAdmin && !hasLocalToken;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (needsPin && !pin.trim()) {
      setError('Enter the 4-digit PIN you set when signing up.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onConfirm(pin.trim() || undefined);
      setPin('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not withdraw from slot.');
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
        className="w-full max-w-sm rounded-xl bg-[#181b22] border border-[#2c3342] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#252b38] flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">
            {isAdmin ? 'Remove Player' : 'Withdraw from Slot'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#242a36] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-sm text-slate-300">
            {isAdmin
              ? `Remove ${slot.player.ign} from ${slot.partyLabel} (${slot.buildName})?`
              : `Release ${slot.partyLabel} (${slot.buildName}) claimed by ${slot.player.ign}?`}
          </p>

          {error && (
            <div className="px-3 py-2 rounded-lg bg-red-500/12 border border-red-500/30 text-xs text-red-300">
              {error}
            </div>
          )}

          {needsPin && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                4-Digit Edit PIN
              </label>
              <input
                type="password"
                inputMode="numeric"
                autoFocus
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="Enter PIN"
                className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm font-mono tracking-widest text-white focus:outline-none focus:border-amber-500/60"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-red-500 text-white hover:bg-red-400 disabled:opacity-50 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              {submitting ? 'Removing...' : isAdmin ? 'Remove Player' : 'Withdraw'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
