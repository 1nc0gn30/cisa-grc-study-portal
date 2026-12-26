import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckSquare,
  Copy,
  Download,
  FileCheck2,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Square,
} from 'lucide-react';
import { DOMAINS } from '../lib/cisaEngine';
import {
  EVIDENCE_CONTROLS,
  buildAuditWorkpaperMarkdown,
  computeEvidenceSummary,
  createDefaultEvidenceState,
  loadEvidenceState,
  saveEvidenceState,
  type ControlStatus,
  type EvidenceMapState,
} from '../lib/evidenceMapper';

function statusBadgeStyle(status: ControlStatus): string {
  if (status === 'Effective') {
    return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/45';
  }
  if (status === 'Partial') {
    return 'bg-amber-500/20 text-amber-200 border-amber-500/45';
  }
  return 'bg-rose-500/20 text-rose-200 border-rose-500/45';
}

export function EvidenceMapPanel() {
  const [records, setRecords] = useState<EvidenceMapState>(() => loadEvidenceState());
  const [domainFilter, setDomainFilter] = useState<'all' | 1 | 2 | 3 | 4 | 5>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ControlStatus>('all');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    saveEvidenceState(records);
  }, [records]);

  const summary = useMemo(
    () => computeEvidenceSummary(EVIDENCE_CONTROLS, records),
    [records],
  );

  const filteredControls = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EVIDENCE_CONTROLS.filter((ctrl) => {
      if (domainFilter !== 'all' && ctrl.cisaDomain !== domainFilter) return false;
      const rec = records[ctrl.id];
      const st = rec?.status ?? ctrl.defaultStatus;
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      const owner = (rec?.owner ?? ctrl.defaultOwner).toLowerCase();
      return (
        ctrl.id.toLowerCase().includes(q) ||
        ctrl.title.toLowerCase().includes(q) ||
        ctrl.soc2.toLowerCase().includes(q) ||
        ctrl.iso27001.toLowerCase().includes(q) ||
        ctrl.nistCsf2.toLowerCase().includes(q) ||
        owner.includes(q) ||
        ctrl.todArtifacts.some((a) => a.toLowerCase().includes(q)) ||
        ctrl.toeArtifacts.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [domainFilter, statusFilter, query, records]);

  const updateStatus = (id: string, status: ControlStatus) => {
    setRecords((prev) => ({
      ...prev,
      [id]: { ...prev[id], status },
    }));
  };

  const updateOwner = (id: string, owner: string) => {
    setRecords((prev) => ({
      ...prev,
      [id]: { ...prev[id], owner },
    }));
  };

  const updateNotes = (id: string, notes: string) => {
    setRecords((prev) => ({
      ...prev,
      [id]: { ...prev[id], notes },
    }));
  };

  const toggleArtifact = (id: string, kind: 'todChecked' | 'toeChecked', index: number) => {
    setRecords((prev) => {
      const current = prev[id];
      if (!current) return prev;
      const nextArr = current[kind].map((v, i) => (i === index ? !v : v));
      return {
        ...prev,
        [id]: {
          ...current,
          [kind]: nextArr,
        },
      };
    });
  };

  const handleCopyWorkpaper = async () => {
    const md = buildAuditWorkpaperMarkdown(EVIDENCE_CONTROLS, records);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = md;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleExportWorkpaper = () => {
    const md = buildAuditWorkpaperMarkdown(EVIDENCE_CONTROLS, records);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cisa-audit-evidence-workpaper-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setRecords(createDefaultEvidenceState());
    setDomainFilter('all');
    setStatusFilter('all');
    setQuery('');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-xs font-mono uppercase tracking-wider text-emerald-300">
              <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
              24 Core Controls · Offline Audit Workpaper
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Audit Evidence &amp; Framework Control Mapper
            </h2>
            <p className="mt-1 text-sm text-slate-300 max-w-3xl">
              Cross-map 24 core IT audit controls across <strong>CISA Domains 1–5</strong>,{' '}
              <strong>SOC 2 Trust Services</strong>, <strong>ISO 27001:2022</strong>, and{' '}
              <strong>NIST CSF 2.0</strong>. Verify <strong>Test of Design (ToD)</strong> vs{' '}
              <strong>Test of Operating Effectiveness (ToE)</strong> artifacts, assign owners and status,
              and export a clean Markdown audit workpaper in one tap.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyWorkpaper}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 text-slate-200 hover:bg-slate-800 text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
              {copied ? 'Copied .md' : 'Copy Workpaper'}
            </button>
            <button
              type="button"
              onClick={handleExportWorkpaper}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 hover:bg-emerald-400 text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Export Workpaper .md
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-700 bg-slate-950 text-slate-300 hover:text-white hover:bg-slate-800 text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
              title="Reset evidence map to default baseline"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Control Posture</p>
            <p className="mt-1 text-xl font-bold text-white">
              {summary.effective}/{summary.total} <span className="text-xs font-normal text-emerald-400">Effective</span>
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              {summary.partial} Partial · {summary.gap} Gap
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Test of Design (ToD)</p>
            <p className="mt-1 text-xl font-bold text-cyan-300">{summary.todPct}%</p>
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-cyan-400 transition-all" style={{ width: `${summary.todPct}%` }} />
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {summary.todChecked}/{summary.todTotal} design artifacts verified
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Operating Eff. (ToE)</p>
            <p className="mt-1 text-xl font-bold text-emerald-300">{summary.toePct}%</p>
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-emerald-400 transition-all" style={{ width: `${summary.toePct}%` }} />
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {summary.toeChecked}/{summary.toeTotal} runtime samples tested
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Open Audit Gaps</p>
            <p className="mt-1 text-xl font-bold text-rose-300 inline-flex items-center gap-1.5">
              {summary.gap > 0 ? (
                <ShieldAlert className="w-5 h-5 text-rose-400" aria-hidden="true" />
              ) : (
                <ShieldCheck className="w-5 h-5 text-emerald-400" aria-hidden="true" />
              )}
              {summary.gap}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">Auto-persisted locally in browser</p>
          </div>
        </div>
      </section>

      {/* Filters Bar */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by ID (EV-19), SOC 2 (CC6.1), ISO 27001 (A.8.32), NIST CSF 2.0 (PR.AA), owner, or evidence..."
              aria-label="Filter audit evidence controls"
              className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded-xl border border-slate-700 bg-slate-950 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'Effective', 'Partial', 'Gap'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                  statusFilter === st
                    ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-700 bg-slate-950 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {st === 'all' ? `All (${summary.total})` : st}
              </button>
            ))}
          </div>
        </div>

        {/* Domain Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setDomainFilter('all')}
            className={`min-h-[38px] px-3 py-1 rounded-lg border text-xs font-medium transition-colors ${
              domainFilter === 'all'
                ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200'
                : 'border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-800'
            }`}
          >
            All Domains ({summary.total})
          </button>
          {summary.byDomain.map((d) => {
            const meta = DOMAINS.find((dom) => dom.id === d.domain);
            return (
              <button
                key={d.domain}
                type="button"
                onClick={() => setDomainFilter(d.domain)}
                className={`min-h-[38px] px-3 py-1 rounded-lg border text-xs font-medium transition-colors ${
                  domainFilter === d.domain
                    ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-800'
                }`}
                title={meta?.title}
              >
                D{d.domain} · {d.effective}/{d.total} Eff
              </button>
            );
          })}
        </div>
      </section>

      {/* 24 Controls List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1">
          <span>SHOWING {filteredControls.length} OF {EVIDENCE_CONTROLS.length} CONTROLS</span>
          <span>ToD = Design Walkthrough · ToE = Sampled Runtime Evidence</span>
        </div>

        {filteredControls.length === 0 && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center text-slate-400 text-sm">
            No controls match your current search or filter criteria.
          </div>
        )}

        <div className="space-y-4">
          {filteredControls.map((ctrl) => {
            const rec = records[ctrl.id];
            const status = rec?.status ?? ctrl.defaultStatus;
            const owner = rec?.owner ?? ctrl.defaultOwner;
            const todChecked = rec?.todChecked ?? [false, false];
            const toeChecked = rec?.toeChecked ?? [false, false];
            const notes = rec?.notes ?? '';

            return (
              <article
                key={ctrl.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5 space-y-4"
              >
                {/* Control Top Bar */}
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-700 font-mono text-xs font-bold text-emerald-300">
                        {ctrl.id}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 font-mono text-xs">
                        CISA Domain {ctrl.cisaDomain}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-md border font-mono text-xs font-semibold ${statusBadgeStyle(status)}`}>
                        {status}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                      {ctrl.title}
                    </h3>
                    {/* Framework Crosswalk Tags */}
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-sky-200 break-words">
                        <strong className="font-mono text-sky-300">SOC 2:</strong> {ctrl.soc2}
                      </span>
                      <span className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-violet-200 break-words">
                        <strong className="font-mono text-violet-300">ISO 27001:2022:</strong> {ctrl.iso27001}
                      </span>
                      <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-amber-200 break-words">
                        <strong className="font-mono text-amber-300">NIST CSF 2.0:</strong> {ctrl.nistCsf2}
                      </span>
                    </div>
                  </div>

                  {/* Owner + Status Controls */}
                  <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0 lg:w-64">
                    <label className="block">
                      <span className="sr-only">Control Owner for {ctrl.id}</span>
                      <input
                        type="text"
                        value={owner}
                        onChange={(e) => updateOwner(ctrl.id, e.target.value)}
                        placeholder="Control owner..."
                        className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                      />
                    </label>
                    <div className="grid grid-cols-3 gap-1" role="group" aria-label={`Control status for ${ctrl.id}`}>
                      {(['Effective', 'Partial', 'Gap'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => updateStatus(ctrl.id, opt)}
                          className={`min-h-[38px] px-2 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                            status === opt
                              ? statusBadgeStyle(opt)
                              : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* ToD vs ToE Checklists */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-cyan-500/25 bg-slate-950/75 p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-300">
                        Test of Design (ToD)
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {todChecked.filter(Boolean).length}/{ctrl.todArtifacts.length} verified
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {ctrl.todArtifacts.map((artifact, idx) => {
                        const checked = Boolean(todChecked[idx]);
                        return (
                          <button
                            key={artifact}
                            type="button"
                            onClick={() => toggleArtifact(ctrl.id, 'todChecked', idx)}
                            role="checkbox"
                            aria-checked={checked}
                            className={`w-full min-h-[44px] text-left px-2.5 py-2 rounded-lg border flex items-start gap-2.5 text-xs transition-colors ${
                              checked
                                ? 'border-cyan-500/45 bg-cyan-500/10 text-slate-100'
                                : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                            )}
                            <span>{artifact}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl border border-emerald-500/25 bg-slate-950/75 p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300">
                        Operating Effectiveness (ToE)
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {toeChecked.filter(Boolean).length}/{ctrl.toeArtifacts.length} verified
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {ctrl.toeArtifacts.map((artifact, idx) => {
                        const checked = Boolean(toeChecked[idx]);
                        return (
                          <button
                            key={artifact}
                            type="button"
                            onClick={() => toggleArtifact(ctrl.id, 'toeChecked', idx)}
                            role="checkbox"
                            aria-checked={checked}
                            className={`w-full min-h-[44px] text-left px-2.5 py-2 rounded-lg border flex items-start gap-2.5 text-xs transition-colors ${
                              checked
                                ? 'border-emerald-500/45 bg-emerald-500/10 text-slate-100'
                                : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                            )}
                            <span>{artifact}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Auditor Workpaper Note */}
                <div>
                  <label className="block">
                    <span className="sr-only">Auditor workpaper notes for {ctrl.id}</span>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => updateNotes(ctrl.id, e.target.value)}
                      placeholder="Optional auditor note (sample size, exception ticket ID, compensating control)..."
                      className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-950/90 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </label>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
