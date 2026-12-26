import React, { useMemo, useState } from 'react';
import { Check, Copy, Search, ShieldCheck } from 'lucide-react';
import { DOMAINS } from '../lib/cisaEngine';
import { buildCrosswalkMarkdown, GRC_CROSSWALK_ROWS } from '../lib/grcCrosswalk';

export function GrcCrosswalkPanel() {
  const [domainFilter, setDomainFilter] = useState<'all' | 1 | 2 | 3 | 4 | 5>('all');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GRC_CROSSWALK_ROWS.filter((row) => {
      if (domainFilter !== 'all' && row.cisaDomain !== domainFilter) return false;
      if (!q) return true;
      return (
        row.cisaTopic.toLowerCase().includes(q) ||
        row.nistCsf2.toLowerCase().includes(q) ||
        row.iso27001.toLowerCase().includes(q) ||
        row.soc2.toLowerCase().includes(q) ||
        row.auditEvidence.toLowerCase().includes(q) ||
        `domain ${row.cisaDomain}`.includes(q)
      );
    });
  }, [domainFilter, query]);

  const handleCopyMarkdown = () => {
    const md = buildCrosswalkMarkdown(filtered);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(md).then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
            Audit Alignment Reference · Offline Matrix
          </p>
          <h2 className="text-3xl font-bold text-white mt-1">GRC Framework Crosswalk</h2>
          <p className="text-slate-400 mt-1 max-w-3xl">
            Map ISACA CISA Domains 1–5 directly to NIST CSF 2.0, ISO/IEC 27001:2022 Annex A / Clauses, SOC 2 Trust
            Services Criteria, and the concrete evidence auditors test.
          </p>
        </div>
        <button
          onClick={handleCopyMarkdown}
          className="min-h-[44px] self-start sm:self-auto px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 hover:bg-emerald-500/25 text-xs font-semibold inline-flex items-center gap-2 transition-colors shrink-0"
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Copied Markdown' : `Copy Table (${filtered.length} rows)`}
        </button>
      </header>

      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search controls, clauses, or evidence (e.g., IAM, A.8.25, CC6, BIA, GV.SC, SOC 2)..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 placeholder:text-slate-500 text-sm focus:outline-none focus:border-emerald-400"
            />
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter crosswalk by CISA domain">
            <button
              onClick={() => setDomainFilter('all')}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                domainFilter === 'all'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              All ({GRC_CROSSWALK_ROWS.length})
            </button>
            {DOMAINS.map((d) => (
              <button
                key={d.id}
                onClick={() => setDomainFilter(d.id as 1 | 2 | 3 | 4 | 5)}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  domainFilter === d.id
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                D{d.id}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile-first card list & crisp desktop matrix */}
        <div className="space-y-3">
          {filtered.map((row) => (
            <article
              key={row.id}
              className="bg-slate-950/75 border border-slate-800 rounded-xl p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 shrink-0">
                    CISA D{row.cisaDomain}
                  </span>
                  <h3 className="font-bold text-white text-sm sm:text-base leading-snug">{row.cisaTopic}</h3>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-sky-300 mb-1">NIST CSF 2.0</p>
                  <p className="text-slate-200 leading-relaxed">{row.nistCsf2}</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-amber-300 mb-1">ISO/IEC 27001:2022</p>
                  <p className="text-slate-200 leading-relaxed">{row.iso27001}</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-violet-300 mb-1">SOC 2 TSC</p>
                  <p className="text-slate-200 leading-relaxed">{row.soc2}</p>
                </div>
              </div>

              <div className="flex items-start gap-2 text-xs text-slate-300 bg-emerald-500/5 border border-emerald-500/20 rounded-lg px-3 py-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-emerald-200">Audit Evidence:</strong> {row.auditEvidence}
                </span>
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-8 text-sm text-slate-400">
              No crosswalk mappings match &ldquo;{query}&rdquo;. Clear search or switch domains.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
