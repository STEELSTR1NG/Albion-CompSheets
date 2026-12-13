import { X, FileText } from 'lucide-react';

interface TermsOfServiceModalProps {
  open: boolean;
  onClose: () => void;
}

export function TermsOfServiceModal({ open, onClose }: TermsOfServiceModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-t-2xl sm:rounded-2xl bg-[#181b22] border border-[#2c3342] border-b-0 sm:border-b shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#252b38] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-400 shrink-0" />
              Terms of Service
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Last updated: December 12, 2026</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#242a36] cursor-pointer shrink-0"
            aria-label="Close Terms of Service"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-sm text-slate-300 leading-relaxed">
          <p>
            By accessing or using <strong className="text-white">Albion CompSheet</strong> (the
            &ldquo;Service&rdquo;), including via the web application or any optional Discord
            integration, you agree to be bound by these Terms of Service. If you do not agree,
            please do not use the Service.
          </p>

          <section className="space-y-1.5">
            <h3 className="text-sm font-semibold text-white">1. Description of Service</h3>
            <p>
              Albion CompSheet is a free, unofficial community tool that lets players create, share,
              and manage team composition and sign-up sheets for Albion Online. It is not affiliated
              with, endorsed by, or sponsored by Sandbox Interactive GmbH or Discord Inc.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-semibold text-white">2. User Content &amp; Conduct</h3>
            <ul className="list-disc list-inside space-y-1 text-slate-300">
              <li>
                You are responsible for any content you submit, including composition titles, build
                notes, in-game names (IGNs), Discord usernames, and optional webhook URLs.
              </li>
              <li>
                You agree not to submit unlawful, abusive, harassing, or malicious content, or
                attempt to disrupt, scrape, or bypass access controls on the Service.
              </li>
              <li>
                Share links (including secret admin links) grant access to anyone holding the link.
                You are responsible for safeguarding your admin links and Discord webhook URLs.
              </li>
            </ul>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-semibold text-white">3. Third-Party Services &amp; Assets</h3>
            <p>
              The Service may display game item names, icons, and spell data retrieved from
              third-party APIs (such as OpenAlbion and the Albion Online Render Service) and may
              interact with Discord when configured by a user. Those services and assets remain the
              property of their respective owners and are governed by their own terms.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-semibold text-white">4. Availability &amp; Data</h3>
            <p>
              The Service is provided on an <strong className="text-white">&ldquo;as is&rdquo;</strong>{' '}
              and <strong className="text-white">&ldquo;as available&rdquo;</strong> basis without
              warranties of any kind. We do not guarantee uninterrupted uptime, permanent data
              retention, or error-free operation, and we may modify, suspend, or discontinue the
              Service at any time.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-semibold text-white">5. Limitation of Liability</h3>
            <p>
              To the fullest extent permitted by law, the operators of Albion CompSheet shall not be
              liable for any direct, indirect, incidental, or consequential damages arising from your
              use of, or inability to use, the Service (including lost roster data, unintended edits,
              or missed in-game events).
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-semibold text-white">6. Changes to These Terms</h3>
            <p>
              We may update these Terms from time to time. Continued use of the Service after
              updates constitutes acceptance of the revised Terms.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-semibold text-white">7. Contact</h3>
            <p>
              For questions about these Terms, please contact the operator of this instance or your
              server administrator.
            </p>
          </section>

          <p className="text-xs text-slate-500 pt-2 border-t border-[#232836]">
            Note: This is a generic template and not legal advice.
          </p>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#252b38] bg-[#14171e] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#222733] hover:bg-[#2c3342] text-slate-100 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
