import { useEffect, useState } from 'react';
import { X, Save, Download, Trash2, Layers } from 'lucide-react';
import { TemplateDoc } from '../types/albion';

interface TemplatesModalProps {
  open: boolean;
  templates: TemplateDoc[];
  loading: boolean;
  onClose: () => void;
  onLoadTemplate: (tpl: TemplateDoc) => Promise<void>;
  onSaveTemplate: (name: string, description: string) => Promise<void>;
  onDeleteTemplate: (id: string) => Promise<void>;
}

export function TemplatesModal({
  open,
  templates,
  loading,
  onClose,
  onLoadTemplate,
  onSaveTemplate,
  onDeleteTemplate,
}: TemplatesModalProps) {
  const [tab, setTab] = useState<'load' | 'save'>('load');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmTpl, setConfirmTpl] = useState<TemplateDoc | null>(null);

  useEffect(() => {
    if (open) {
      setConfirmTpl(null);
      setName('');
      setDescription('');
    }
  }, [open]);

  if (!open) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSaveTemplate(name.trim(), description.trim());
      setName('');
      setDescription('');
      setTab('load');
    } finally {
      setSaving(false);
    }
  };

  const handleApply = async (tpl: TemplateDoc) => {
    setBusyId(tpl.id);
    try {
      await onLoadTemplate(tpl);
      setConfirmTpl(null);
      onClose();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl bg-[#181b22] border border-[#2c3342] shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#252b38] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-white">Composition Templates</h2>
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#11141a] border border-[#262c3a]">
              <button
                type="button"
                onClick={() => setTab('load')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  tab === 'load' ? 'bg-[#232938] text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Load Template
              </button>
              <button
                type="button"
                onClick={() => setTab('save')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  tab === 'save' ? 'bg-[#232938] text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Save Current
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#242a36] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          {tab === 'save' ? (
            <form onSubmit={handleSave} className="space-y-4">
              <p className="text-xs text-slate-400">
                Save your current roster build slots (without player signups) as a reusable template for future masses.
              </p>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Template Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. 14-Man Outpost Brawl v2"
                  className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm text-white focus:outline-none focus:border-amber-500/60"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Description <span className="text-slate-500">(optional)</span>
                </label>
                <textarea
                  rows={2}
                  maxLength={240}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="When to run this comp, key swaps, or caller notes."
                  className="w-full px-3 py-2 rounded-lg bg-[#11141a] border border-[#2a3140] text-sm text-white focus:outline-none focus:border-amber-500/60 resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTab('load')}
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
                  {saving ? 'Saving...' : 'Save Template'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              {loading && (
                <div className="py-8 text-center text-sm text-slate-400">Loading templates...</div>
              )}

              {!loading && templates.length === 0 && (
                <div className="py-8 text-center text-sm text-slate-400">No templates found.</div>
              )}

              {!loading &&
                templates.map((tpl) => {
                  const isConfirming = confirmTpl?.id === tpl.id;
                  return (
                    <div
                      key={tpl.id}
                      className="p-4 rounded-xl bg-[#12151c] border border-[#262c3a] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <span className="text-amber-400 font-medium">{tpl.contentType}</span>
                          <span>·</span>
                          <span className="font-mono tabular-nums">{tpl.slots.length} slots</span>
                          <span>·</span>
                          <span>{tpl.isBuiltIn ? 'Starter' : 'Saved'}</span>
                        </div>
                        <h3 className="text-sm font-semibold text-white mt-0.5 truncate">
                          {tpl.name}
                        </h3>
                        {tpl.description && (
                          <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                            {tpl.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {!tpl.isBuiltIn && (
                          <button
                            type="button"
                            onClick={() => onDeleteTemplate(tpl.id)}
                            title="Delete saved template"
                            className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}

                        {isConfirming ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setConfirmTpl(null)}
                              className="px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={busyId === tpl.id}
                              onClick={() => handleApply(tpl)}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 text-[#0f1115] hover:bg-amber-400 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                            >
                              {busyId === tpl.id ? 'Replacing...' : 'Confirm Replace'}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmTpl(tpl)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#222733] hover:bg-[#2c3342] text-slate-100 border border-[#303849] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Load into Sheet
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

              {confirmTpl && (
                <div className="flex items-center gap-2 text-xs text-amber-300/90 px-1 pt-1">
                  <Layers className="w-3.5 h-3.5 shrink-0" />
                  <span>Loading a template replaces the current slot list and clears existing signups.</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
