import React from 'react';
import { Zap } from 'lucide-react';
import type { DomainStat, ExamFocusFilter } from '../lib/cisaEngine';

const SHORT_LABELS: Record<number, string> = {
  1: 'D1 Audit 21%',
  2: 'D2 Gov 17%',
  3: 'D3 SDLC 12%',
  4: 'D4 Ops 23%',
  5: 'D5 Sec 27%',
};

export function DomainReadinessRadar({
  domainStats,
  weakDomainIds,
  onStartDomainDrill,
}: {
  domainStats: DomainStat[];
  weakDomainIds: number[];
  onStartDomainDrill: (focus: ExamFocusFilter) => void;
}) {
  const cx = 180;
  const cy = 148;
  const maxR = 80;
  const ordered = [1, 2, 3, 4, 5].map(
    (id) =>
      domainStats.find((d) => d.id === id) ?? {
        id,
        title: `Domain ${id}`,
        weight: 20,
        correct: 0,
        total: 0,
        accuracy: 0,
        gap: 20,
      },
  );

  const hasAttempts = ordered.some((d) => d.total > 0);

  const pointAt = (index: number, pct: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 5;
    const r = (Math.max(8, Math.min(100, pct)) / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const ringPath = (pct: number) =>
    ordered
      .map((_, i) => {
        const p = pointAt(i, pct);
        return `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      })
      .join(' ') + ' Z';

  const readinessPoints = ordered.map((d, i) => {
    const val = d.total > 0 ? d.accuracy : 18;
    return { d, ...pointAt(i, val) };
  });

  const readinessPolygon =
    readinessPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';

  const labelOffsets = [
    { dx: 0, dy: -16, anchor: 'middle' as const },
    { dx: 12, dy: 4, anchor: 'start' as const },
    { dx: 8, dy: 18, anchor: 'start' as const },
    { dx: -8, dy: 18, anchor: 'end' as const },
    { dx: -12, dy: 4, anchor: 'end' as const },
  ];

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">Domain Readiness Radar</p>
            <h3 className="text-lg font-bold text-white">5-Domain Mastery Map</h3>
          </div>
          <span className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
            Target ≥ 70%
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          {hasAttempts
            ? 'Tap any vertex below to drill that domain immediately. Dashed ring marks the 70% exam-ready target.'
            : 'Complete a diagnostic quiz to plot live accuracy. Untested domains default to high-priority drill targets.'}
        </p>
      </div>

      <div className="w-full flex justify-center">
        <svg
          viewBox="0 0 360 296"
          className="w-full max-w-[340px] h-auto select-none"
          role="img"
          aria-label="CISA 5-Domain Readiness Radar Chart"
        >
          {/* Concentric guide rings */}
          {[25, 50, 75, 100].map((ring) => (
            <path
              key={ring}
              d={ringPath(ring)}
              fill="none"
              stroke="rgba(148, 163, 184, 0.2)"
              strokeWidth={ring === 100 ? 1.2 : 0.9}
            />
          ))}

          {/* 70% Exam-Ready Benchmark Ring */}
          <path
            d={ringPath(70)}
            fill="none"
            stroke="rgba(251, 191, 36, 0.65)"
            strokeWidth={1.3}
            strokeDasharray="4 3"
          />

          {/* Axis spokes */}
          {ordered.map((_, i) => {
            const outer = pointAt(i, 100);
            return (
              <line
                key={i}
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="rgba(148, 163, 184, 0.22)"
                strokeWidth={1}
              />
            );
          })}

          {/* Readiness Polygon */}
          <path
            d={readinessPolygon}
            fill="rgba(52, 211, 153, 0.22)"
            stroke="#34d399"
            strokeWidth={2.2}
          />

          {/* Vertices & Labels */}
          {readinessPoints.map(({ d, x, y }, i) => {
            const outer = pointAt(i, 108);
            const off = labelOffsets[i];
            const isWeak = weakDomainIds.includes(d.id);
            return (
              <g
                key={d.id}
                className="cursor-pointer"
                onClick={() => onStartDomainDrill(d.id as ExamFocusFilter)}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={5.5}
                  fill={isWeak ? '#fbbf24' : '#34d399'}
                  stroke="#020617"
                  strokeWidth={1.8}
                />
                <text
                  x={Math.max(8, Math.min(352, outer.x + off.dx))}
                  y={Math.max(16, Math.min(280, outer.y + off.dy))}
                  textAnchor={off.anchor}
                  className="fill-slate-200 font-mono text-[10px] font-semibold"
                >
                  {SHORT_LABELS[d.id]}
                </text>
                <text
                  x={Math.max(8, Math.min(352, outer.x + off.dx))}
                  y={Math.max(28, Math.min(292, outer.y + off.dy + 12))}
                  textAnchor={off.anchor}
                  className={`font-mono text-[9.5px] font-bold ${isWeak ? 'fill-amber-300' : 'fill-emerald-300'}`}
                >
                  {d.total > 0 ? `${d.accuracy}%` : 'Untested'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5 justify-center">
          {ordered.map((d) => (
            <button
              key={d.id}
              onClick={() => onStartDomainDrill(d.id as ExamFocusFilter)}
              className={`min-h-[36px] px-2.5 py-1 rounded-lg font-mono text-xs border transition-colors ${
                weakDomainIds.includes(d.id)
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-200 hover:bg-amber-500/25'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              D{d.id}: {d.total > 0 ? `${d.accuracy}%` : '—'}
            </button>
          ))}
        </div>
        <button
          onClick={() => onStartDomainDrill('weak')}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 hover:bg-emerald-400 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Zap className="w-4 h-4" aria-hidden="true" />
          Auto-Drill Weakest (D{weakDomainIds.join(' + D')})
        </button>
      </div>
    </section>
  );
}
