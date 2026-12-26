import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  COMPENSATING_CONTROLS,
  DEFAULT_RISK_REGISTER,
  buildRiskRegisterMarkdown,
  classifyRiskTier,
  loadRiskRegister,
  saveRiskRegister,
  scoreRiskEntry,
  type RiskRegisterEntry,
  type RiskTier,
  type RiskTreatment,
} from '../lib/riskRegister';

function cellColorClass(score: number): string {
  if (score >= 20) return 'bg-rose-500/35 border-rose-400/60 text-rose-100';
  if (score >= 12) return 'bg-orange-500/30 border-orange-400/55 text-orange-100';
  if (score >= 6) return 'bg-amber-500/25 border-amber-400/50 text-amber-100';
  return 'bg-emerald-500/25 border-emerald-400/50 text-emerald-100';
}

function tierBadgeClass(tier: RiskTier): string {
  if (tier === 'Critical') return 'bg-rose-500/20 text-rose-200 border-rose-500/40';
  if (tier === 'High') return 'bg-orange-500/20 text-orange-200 border-orange-500/40';
  if (tier === 'Medium') return 'bg-amber-500/20 text-amber-200 border-amber-500/40';
  return 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40';
}

const LIKELIHOOD_LABELS = ['1 · Rare', '2 · Unlikely', '3 · Possible', '4 · Likely', '5 · Almost Certain'];
const IMPACT_LABELS = ['1 · Minor', '2 · Moderate', '3 · Serious', '4 · Major', '5 · Catastrophic'];

export function RiskRegisterPanel() {
  const [entries, setEntries] = useState<RiskRegisterEntry[]>(() => loadRiskRegister());
  const [matrixMode, setMatrixMode] = useState<'residual' | 'inherent'>('residual');
  const [appetite, setAppetite] = useState<number>(8);
  const [selectedCell, setSelectedCell] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Add/Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [asset, setAsset] = useState('');
  const [threat, setThreat] = useState('');
  const [owner, setOwner] = useState('');
  const [cisaDomain, setCisaDomain] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [likelihood, setLikelihood] = useState<number>(4);
  const [impact, setImpact] = useState<number>(4);
  const [controlIds, setControlIds] = useState<string[]>(['mfa-fido2']);
  const [customControl, setCustomControl] = useState('');
  const [treatment, setTreatment] = useState<RiskTreatment>('Mitigate');

  useEffect(() => {
    saveRiskRegister(entries);
  }, [entries]);

  const scored = useMemo(
    () => entries.map((e) => scoreRiskEntry(e, appetite)),
    [entries, appetite],
  );

  const previewScore = useMemo(
    () =>
      scoreRiskEntry(
        {
          id: 'preview',
          asset: asset || 'Draft Asset',
          threat: threat || 'Draft Threat',
          owner,
          cisaDomain,
          likelihood,
          impact,
          controlIds,
          customControl,
          treatment,
        },
        appetite,
      ),
    [asset, threat, owner, cisaDomain, likelihood, impact, controlIds, customControl, treatment, appetite],
  );

  const matrixBuckets = useMemo(() => {
    const map = new Map<string, number>();
    scored.forEach((r) => {
      const l = matrixMode === 'inherent' ? r.likelihood : r.residualLikelihood;
      const i = matrixMode === 'inherent' ? r.impact : r.residualImpact;
      const key = `${l}-${i}`;
      map.set(key, (map.get(key) ?? 0) + 1);
    });
    return map;
  }, [scored, matrixMode]);

  const visibleEntries = useMemo(() => {
    if (!selectedCell) return scored;
    return scored.filter((r) => {
      const l = matrixMode === 'inherent' ? r.likelihood : r.residualLikelihood;
      const i = matrixMode === 'inherent' ? r.impact : r.residualImpact;
      return `${l}-${i}` === selectedCell;
    });
  }, [scored, selectedCell, matrixMode]);

  const summary = useMemo(() => {
    if (scored.length === 0) {
      return { total: 0, gaps: 0, avgInherent: 0, avgResidual: 0, pctReduced: 0 };
    }
    const sumInh = scored.reduce((s, r) => s + r.inherentScore, 0);
    const sumRes = scored.reduce((s, r) => s + r.residualScore, 0);
    const gaps = scored.filter((r) => r.exceedsAppetite).length;
    const pctReduced = sumInh > 0 ? Math.round(((sumInh - sumRes) / sumInh) * 100) : 0;
    return {
      total: scored.length,
      gaps,
      avgInherent: Number((sumInh / scored.length).toFixed(1)),
      avgResidual: Number((sumRes / scored.length).toFixed(1)),
      pctReduced,
    };
  }, [scored]);

  const toggleFormControl = (id: string) => {
    setControlIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleEntryControl = (entryId: string, controlId: string) => {
    setEntries((prev) =>
      prev.map((item) => {
        if (item.id !== entryId) return item;
        const has = item.controlIds.includes(controlId);
        return {
          ...item,
          controlIds: has ? item.controlIds.filter((c) => c !== controlId) : [...item.controlIds, controlId],
        };
      }),
    );
  };

  const resetForm = () => {
    setEditingId(null);
    setAsset('');
    setThreat('');
    setOwner('');
    setCisaDomain(5);
    setLikelihood(4);
    setImpact(4);
    setControlIds(['mfa-fido2']);
    setCustomControl('');
    setTreatment('Mitigate');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asset.trim() || !threat.trim()) return;
    const next: RiskRegisterEntry = {
      id: editingId ?? `risk-${Date.now()}`,
      asset: asset.trim(),
      threat: threat.trim(),
      owner: owner.trim() || 'Business Process Owner',
      cisaDomain,
      likelihood,
      impact,
      controlIds,
      customControl: customControl.trim() || undefined,
      treatment,
    };
    setEntries((prev) =>
      editingId ? prev.map((x) => (x.id === editingId ? next : x)) : [next, ...prev],
    );
    resetForm();
  };

  const handleEdit = (item: RiskRegisterEntry) => {
    setEditingId(item.id);
    setAsset(item.asset);
    setThreat(item.threat);
    setOwner(item.owner);
    setCisaDomain(item.cisaDomain);
    setLikelihood(item.likelihood);
    setImpact(item.impact);
    setControlIds([...item.controlIds]);
    setCustomControl(item.customControl ?? '');
    setTreatment(item.treatment);
  };

  const handleDelete = (id: string) => {
    setEntries((prev) => prev.filter((x) => x.id !== id));
    if (editingId === id) resetForm();
  };

  const handleCopyMarkdown = () => {
    const md = buildRiskRegisterMarkdown(entries, appetite);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(md).then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  const handleDownloadMarkdown = () => {
    const md = buildRiskRegisterMarkdown(entries, appetite);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `it-risk-register-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
            Interactive Audit Deliverable · 100% Offline
          </p>
          <h2 className="text-3xl font-bold text-white mt-1">IT Risk Register &amp; Control Gap Calculator</h2>
          <p className="text-slate-400 mt-1 max-w-3xl">
            Register assets and threats, score Likelihood (1–5) × Impact (1–5) on a live 5×5 heatmap, layer
            compensating controls to compare Inherent vs Residual risk, and export an auditor-ready Markdown register.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-2 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
            {copied ? 'Copied .md' : 'Copy .md'}
          </button>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30 text-xs font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Export Risk Register (.md)
          </button>
        </div>
      </header>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-[11px] font-mono uppercase text-slate-400">Tracked Risks</p>
          <p className="text-2xl font-bold text-white mt-1">{summary.total}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-[11px] font-mono uppercase text-slate-400">Open Gaps (&gt;{appetite})</p>
          <p className={`text-2xl font-bold mt-1 ${summary.gaps > 0 ? 'text-rose-300' : 'text-emerald-300'}`}>
            {summary.gaps}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-[11px] font-mono uppercase text-slate-400">Avg Inherent</p>
          <p className="text-2xl font-bold text-amber-300 mt-1">{summary.avgInherent}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-[11px] font-mono uppercase text-slate-400">Avg Residual</p>
          <p className="text-2xl font-bold text-emerald-300 mt-1">{summary.avgResidual}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 col-span-2 sm:col-span-1">
          <p className="text-[11px] font-mono uppercase text-slate-400">Control Lift</p>
          <p className="text-2xl font-bold text-sky-300 mt-1">-{summary.pctReduced}%</p>
        </div>
      </div>

      {/* 5x5 Live Heatmap + Add/Edit Risk Form */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* 5x5 Risk Matrix */}
        <section className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-emerald-400" aria-hidden="true" />
              Live 5×5 Risk Matrix
            </h3>
            <div className="inline-flex rounded-xl bg-slate-950 border border-slate-800 p-1">
              <button
                type="button"
                onClick={() => {
                  setMatrixMode('inherent');
                  setSelectedCell(null);
                }}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  matrixMode === 'inherent' ? 'bg-amber-500/20 text-amber-200' : 'text-slate-400 hover:text-white'
                }`}
              >
                Inherent
              </button>
              <button
                type="button"
                onClick={() => {
                  setMatrixMode('residual');
                  setSelectedCell(null);
                }}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  matrixMode === 'residual' ? 'bg-emerald-500/20 text-emerald-200' : 'text-slate-400 hover:text-white'
                }`}
              >
                Residual
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-400">
            Showing <strong className="text-slate-200">{matrixMode === 'inherent' ? 'Inherent Risk (pre-control)' : 'Residual Risk (post-control)'}</strong>. Tap any cell to filter entries.
          </p>

          <div className="space-y-1.5">
            <div className="grid grid-cols-6 gap-1.5 text-center text-[10px] font-mono text-slate-400">
              <div className="flex items-end justify-center pb-1">L \ I</div>
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="pb-1 font-semibold text-slate-300">
                  I{i}
                </div>
              ))}
            </div>
            {[5, 4, 3, 2, 1].map((l) => (
              <div key={l} className="grid grid-cols-6 gap-1.5 items-stretch">
                <div className="flex items-center justify-center font-mono text-[11px] font-semibold text-slate-300">
                  L{l}
                </div>
                {[1, 2, 3, 4, 5].map((i) => {
                  const score = l * i;
                  const key = `${l}-${i}`;
                  const count = matrixBuckets.get(key) ?? 0;
                  const active = selectedCell === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedCell(active ? null : key)}
                      title={`Likelihood ${l} × Impact ${i} = ${score} (${classifyRiskTier(score)}) · ${count} risk(s)`}
                      className={`min-h-[46px] rounded-lg border flex flex-col items-center justify-center transition-all ${cellColorClass(score)} ${
                        active ? 'ring-2 ring-white scale-[1.03]' : 'hover:brightness-110'
                      }`}
                    >
                      <span className="font-mono text-[11px] font-bold leading-none">{score}</span>
                      {count > 0 && (
                        <span className="mt-1 px-1.5 py-0.5 rounded-full bg-slate-950/80 text-white font-mono text-[10px] font-bold leading-none">
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium">Organization Risk Appetite Threshold</span>
              <span className="font-mono font-bold text-emerald-300">&le; {appetite} / 25</span>
            </div>
            <input
              type="range"
              min={4}
              max={15}
              value={appetite}
              onChange={(e) => setAppetite(Number(e.target.value))}
              aria-label="Organization risk appetite threshold"
              className="w-full accent-emerald-400"
            />
            <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-emerald-500/60" /> 1–5 Low</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-amber-500/60" /> 6–11 Med</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-orange-500/60" /> 12–19 High</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-rose-500/60" /> 20–25 Crit</span>
            </div>
          </div>
        </section>

        {/* Add / Edit Risk Form */}
        <section className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                {editingId ? 'Edit Risk Register Entry' : 'Add Asset / Threat & Control Gap'}
              </h3>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-slate-400 hover:text-white underline min-h-[36px] px-2"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block text-xs text-slate-300 space-y-1">
                <span>Information Asset / System *</span>
                <input
                  type="text"
                  required
                  value={asset}
                  onChange={(e) => setAsset(e.target.value)}
                  placeholder="e.g. Cloud IAM Directory / EHR Database"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-emerald-400"
                />
              </label>
              <label className="block text-xs text-slate-300 space-y-1">
                <span>Business Risk Owner</span>
                <input
                  type="text"
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  placeholder="e.g. VP Engineering / Controller"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-emerald-400"
                />
              </label>
            </div>

            <label className="block text-xs text-slate-300 space-y-1">
              <span>Threat Scenario &amp; Vulnerability *</span>
              <input
                type="text"
                required
                value={threat}
                onChange={(e) => setThreat(e.target.value)}
                placeholder="e.g. Stolen session cookie allows unauthorized bulk export of regulated records"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-emerald-400"
              />
            </label>

            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block text-xs text-slate-300 space-y-1">
                <span>CISA Domain</span>
                <select
                  value={cisaDomain}
                  onChange={(e) => setCisaDomain(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm"
                >
                  <option value={1}>Domain 1 · Auditing Process</option>
                  <option value={2}>Domain 2 · IT Governance</option>
                  <option value={3}>Domain 3 · IS Acquisition &amp; SDLC</option>
                  <option value={4}>Domain 4 · Operations &amp; Resilience</option>
                  <option value={5}>Domain 5 · Protection of Assets</option>
                </select>
              </label>
              <label className="block text-xs text-slate-300 space-y-1">
                <span>Risk Treatment Decision</span>
                <select
                  value={treatment}
                  onChange={(e) => setTreatment(e.target.value as RiskTreatment)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm"
                >
                  <option value="Mitigate">Mitigate (Apply Controls)</option>
                  <option value="Transfer">Transfer (Insurance / Contract)</option>
                  <option value="Accept">Accept (Formal Sign-Off)</option>
                  <option value="Avoid">Avoid (Decommission Activity)</option>
                </select>
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-semibold">Likelihood (1–5)</span>
                  <span className="font-mono text-amber-300">{LIKELIHOOD_LABELS[likelihood - 1]}</span>
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setLikelihood(v)}
                      className={`min-h-[40px] rounded-lg border font-mono text-xs font-bold ${
                        likelihood === v
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-semibold">Impact (1–5)</span>
                  <span className="font-mono text-amber-300">{IMPACT_LABELS[impact - 1]}</span>
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setImpact(v)}
                      className={`min-h-[40px] rounded-lg border font-mono text-xs font-bold ${
                        impact === v
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs text-slate-300 font-semibold block">
                Compensating Controls (select to compute Residual Risk)
              </span>
              <div className="grid sm:grid-cols-2 gap-1.5">
                {COMPENSATING_CONTROLS.map((ctrl) => {
                  const checked = controlIds.includes(ctrl.id);
                  return (
                    <button
                      key={ctrl.id}
                      type="button"
                      onClick={() => toggleFormControl(ctrl.id)}
                      aria-pressed={checked}
                      className={`min-h-[42px] px-3 py-2 rounded-xl border text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                        checked
                          ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-100'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">{ctrl.name}</span>
                      <span className="font-mono text-[10px] shrink-0 text-emerald-300">-{ctrl.reductionPct}%</span>
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                value={customControl}
                onChange={(e) => setCustomControl(e.target.value)}
                placeholder="Optional custom compensating control (+10% reduction if specified)..."
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-emerald-400"
              />
            </div>

            {/* Live Inherent vs Residual Preview */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950 border border-slate-800 rounded-xl p-3.5">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span>
                  Inherent: <strong className="font-mono text-amber-300">{previewScore.inherentScore}/25</strong> ({previewScore.inherentTier})
                </span>
                <span className="text-slate-500">→</span>
                <span>
                  Residual: <strong className="font-mono text-emerald-300">{previewScore.residualScore}/25</strong> ({previewScore.residualTier})
                </span>
                <span className="font-mono text-[11px] text-sky-300">-{previewScore.controlReductionPct}%</span>
              </div>
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {editingId ? 'Save Updated Risk' : 'Add to Risk Register'}
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Saved Risk Register Cards */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-white">
              Registered IT Risks ({visibleEntries.length}
              {selectedCell ? ` filtered in cell L${selectedCell.split('-')[0]}×I${selectedCell.split('-')[1]}` : ''})
            </h3>
            <p className="text-xs text-slate-400">Persisted automatically in browser localStorage. Click controls inline to simulate gap closure.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedCell && (
              <button
                type="button"
                onClick={() => setSelectedCell(null)}
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-semibold"
              >
                Clear cell filter
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setEntries(DEFAULT_RISK_REGISTER.map((r) => ({ ...r, controlIds: [...r.controlIds] })));
                setSelectedCell(null);
              }}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Sample Register
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {visibleEntries.map((r) => (
            <article key={r.id} className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-200">
                      CISA D{r.cisaDomain}
                    </span>
                    <span className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded border ${tierBadgeClass(r.inherentTier)}`}>
                      Inherent: {r.inherentScore} ({r.likelihood}×{r.impact})
                    </span>
                    <span className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded border ${tierBadgeClass(r.residualTier)}`}>
                      Residual: {r.residualScore} ({r.residualTier})
                    </span>
                    {r.exceedsAppetite ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-rose-500/20 text-rose-200 border border-rose-500/40">
                        <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                        Control Gap (&gt;{appetite})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-500/40">
                        <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                        Within Appetite
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-white text-base">{r.asset}</h4>
                  <p className="text-xs text-slate-300">{r.threat}</p>
                  <p className="text-[11px] text-slate-400">
                    Owner: <span className="text-slate-200">{r.owner}</span> · Treatment:{' '}
                    <span className="text-slate-200">{r.treatment}</span> · Control Lift:{' '}
                    <span className="text-emerald-300 font-mono">-{r.controlReductionPct}%</span>
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(r)}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800 text-xs font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(r.id)}
                    aria-label={`Delete ${r.asset}`}
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/80">
                {COMPENSATING_CONTROLS.map((ctrl) => {
                  const active = r.controlIds.includes(ctrl.id);
                  return (
                    <button
                      key={ctrl.id}
                      type="button"
                      onClick={() => toggleEntryControl(r.id, ctrl.id)}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors ${
                        active
                          ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                          : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {ctrl.name}
                    </button>
                  );
                })}
              </div>
            </article>
          ))}
          {visibleEntries.length === 0 && (
            <div className="text-center py-8 text-sm text-slate-400">
              No risks fall in this matrix cell. Clear the cell filter or add a new risk entry above.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
