import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { CONTENT_TYPES, SheetDoc } from '../types/albion';

interface EventEditorModalProps {
  open: boolean;
  sheet: SheetDoc;
  onClose: () => void;
  onSave: (updates: {
    title: string;
    contentType: string;
    massTimeUtc: string;
    location: string;
    minIp: string;
    regearPolicy: string;
    voiceChannel: string;
  }) => Promise<void>;
}

function isoToUtcInput(iso: string): string {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '';
  return new Date(ms).toISOString().slice(0, 16);
}

function utcInputToIso(val: string): string {
  if (!val) return '';
  const iso = val.endsWith('Z') ? val : `${val}:00Z`;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? '' : new Date(ms).toISOString();
}

export function EventEditorModal({ open, sheet, onClose, onSave }: EventEditorModalProps) {
  const [title, setTitle] = useState(sheet.title);
  const [contentType, setContentType] = useState(sheet.contentType);
  const [massUtcInput, setMassUtcInput] = useState(isoToUtcInput(sheet.massTimeUtc));
  const [noSpecificTime, setNoSpecificTime] = useState(!sheet.massTimeUtc);
  const [location, setLocation] = useState(sheet.location);
  const [minIp, setMinIp] = useState(sheet.minIp);
  const [regearPolicy, setRegearPolicy] = useState(sheet.regearPolicy);
  const [voiceChannel, setVoiceChannel] = useState(sheet.voiceChannel);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(sheet.title);
    setContentType(sheet.contentType);
    setMassUtcInput(isoToUtcInput(sheet.massTimeUtc));
    setNoSpecificTime(!sheet.massTimeUtc);
    setLocation(sheet.location);
    setMinIp(sheet.minIp);
    setRegearPolicy(sheet.regearPolicy);
    setVoiceChannel(sheet.voiceChannel);
  }, [open, sheet]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        title: title.trim() || 'Untitled Comp',
        contentType: contentType.trim() || 'Roads Brawl',
        massTimeUtc: noSpecificTime ? '' : utcInputToIso(massUtcInput),
        location: location.trim(),
        minIp: minIp.trim(),
        regearPolicy: regearPolicy.trim(),
        voiceChannel: voiceChannel.trim(),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl bg-[#181b22] border border-[#2c3342] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#252b38] flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Edit Event Details</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#242a36] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">Event Title</label>
              <input
                type="text"
                required
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Prime Time Castle Timer"
                className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm text-white focus:outline-none focus:border-amber-500/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Content Type</label>
              <select
                value={CONTENT_TYPES.includes(contentType) ? contentType : '__custom'}
                onChange={(e) => {
                  if (e.target.value !== '__custom') setContentType(e.target.value);
                }}
                className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm text-white focus:outline-none focus:border-amber-500/60"
              >
                {CONTENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="text-xs font-medium text-slate-300">
                  Mass Time (UTC / In-Game)
                </label>
                <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer select-none whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={noSpecificTime}
                    onChange={(e) => {
                      setNoSpecificTime(e.target.checked);
                      if (e.target.checked) setMassUtcInput('');
                    }}
                    className="rounded border-[#343c4e] bg-[#11141a] accent-amber-500"
                  />
                  No specific time
                </label>
              </div>
              <input
                type="datetime-local"
                disabled={noSpecificTime}
                value={noSpecificTime ? '' : massUtcInput}
                onChange={(e) => {
                  setMassUtcInput(e.target.value);
                  if (e.target.value) setNoSpecificTime(false);
                }}
                className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm font-mono text-white disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus:border-amber-500/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Mass Location</label>
              <input
                type="text"
                maxLength={120}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Brecilien / Fort Sterling Portal"
                className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm text-white focus:outline-none focus:border-amber-500/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Voice Channel Info
              </label>
              <input
                type="text"
                maxLength={120}
                value={voiceChannel}
                onChange={(e) => setVoiceChannel(e.target.value)}
                placeholder="Main Comms — Party 1"
                className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm text-white focus:outline-none focus:border-amber-500/60"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Minimum IP / Gear Tier
              </label>
              <input
                type="text"
                maxLength={60}
                value={minIp}
                onChange={(e) => setMinIp(e.target.value)}
                placeholder="e.g. 1350 IP / T8 Equiv"
                className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm font-mono text-white focus:outline-none focus:border-amber-500/60"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">Regear Policy</label>
              <textarea
                rows={2}
                maxLength={240}
                value={regearPolicy}
                onChange={(e) => setRegearPolicy(e.target.value)}
                placeholder="e.g. T7 equiv regear (cape & food excluded). Overcharge mandatory."
                className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm text-white focus:outline-none focus:border-amber-500/60 resize-none"
              />
            </div>
          </div>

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
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 text-[#0f1115] hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
