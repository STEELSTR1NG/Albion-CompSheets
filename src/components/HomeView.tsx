import { Plus, Swords, Users, ArrowRight, Trash2, KeyRound, Clock } from 'lucide-react';
import { BUILT_IN_TEMPLATES } from '../lib/templates';
import { RecentSheetEntry } from '../lib/crypto';
import { TemplateDoc } from '../types/albion';

interface HomeViewProps {
  recentSheets: RecentSheetEntry[];
  creatingId: string | null;
  onCreateBlank: () => void;
  onCreateFromTemplate: (tpl: TemplateDoc) => void;
  onOpenSheet: (entry: RecentSheetEntry, asAdmin: boolean) => void;
  onRemoveRecent: (id: string) => void;
}

export function HomeView({
  recentSheets,
  creatingId,
  onCreateBlank,
  onCreateFromTemplate,
  onOpenSheet,
  onRemoveRecent,
}: HomeViewProps) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-12">
      {/* Hero */}
      <div className="space-y-4 max-w-2xl">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-amber-400">
          <Swords className="w-4 h-4" />
          Albion Online Roster Tool
        </div>
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.1]">
          Custom Albion Comp &amp; Sign-up Sheets.
        </h1>
        <p className="text-base text-slate-400 leading-relaxed">
          Create your own team comps for the content you want to run! Share a single sign-up link with zero login required.
        </p>
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={creatingId !== null}
            onClick={onCreateBlank}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-amber-500 text-[#0f1115] hover:bg-amber-400 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            {creatingId === 'blank' ? 'Creating Sheet...' : 'Create Blank Sheet'}
          </button>
        </div>
      </div>

      {/* Starter Templates */}
      <section className="space-y-4">
        <div className="flex items-end justify-between border-b border-[#232836] pb-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Starter Templates</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Launch a live shareable comp pre-loaded with authentic mid-scale builds and abilities.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {BUILT_IN_TEMPLATES.map((tpl) => {
            const busy = creatingId === tpl.id;
            return (
              <div
                key={tpl.id}
                className="rounded-xl bg-[#181b22] border border-[#262b38] hover:border-[#384155] p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="text-amber-400 font-medium">{tpl.contentType}</span>
                    <span>·</span>
                    <span className="font-mono tabular-nums inline-flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {tpl.slots.length} players
                    </span>
                    <span>·</span>
                    <span className="font-mono">{tpl.minIp}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white">{tpl.name}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{tpl.description}</p>
                </div>

                <div className="pt-3 border-t border-[#222733] flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 truncate">{tpl.location}</span>
                  <button
                    type="button"
                    disabled={creatingId !== null}
                    onClick={() => onCreateFromTemplate(tpl)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#222733] hover:bg-amber-500 text-slate-100 hover:text-[#0f1115] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {busy ? 'Creating...' : 'Use Template'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Sheets */}
      {recentSheets.length > 0 && (
        <section className="space-y-4">
          <div className="border-b border-[#232836] pb-3">
            <h2 className="text-lg font-semibold text-white">Recent Sheets on This Device</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Quickly jump back into sheets you created or signed up for.
            </p>
          </div>

          <div className="rounded-xl bg-[#181b22] border border-[#262b38] divide-y divide-[#222733]">
            {recentSheets.map((entry) => {
              const hasDate = !Number.isNaN(Date.parse(entry.massTimeUtc));
              const utcText = hasDate
                ? new Date(entry.massTimeUtc).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
                : 'TBD';
              return (
                <div
                  key={entry.id}
                  className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-[#1d212a] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="text-slate-300 font-medium">{entry.contentType}</span>
                      <span>·</span>
                      <span className="font-mono tabular-nums inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {utcText}
                      </span>
                      {entry.adminKey && (
                        <>
                          <span>·</span>
                          <span className="text-amber-400/90 inline-flex items-center gap-1">
                            <KeyRound className="w-3 h-3" />
                            Admin saved
                          </span>
                        </>
                      )}
                    </div>
                    <div className="text-sm font-semibold text-white truncate mt-0.5">
                      {entry.title}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenSheet(entry, false)}
                      className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#232836] hover:bg-[#2c3345] text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Player View
                    </button>
                    {entry.adminKey && (
                      <button
                        type="button"
                        onClick={() => onOpenSheet(entry, true)}
                        className="px-3 py-1.5 rounded-md text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Admin
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onRemoveRecent(entry.id)}
                      title="Remove from recent list"
                      className="p-1.5 rounded-md text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
