export type ControlCategory = 'Preventive' | 'Detective' | 'Corrective';
export type RiskTier = 'Low' | 'Medium' | 'High' | 'Critical';
export type RiskTreatment = 'Mitigate' | 'Transfer' | 'Accept' | 'Avoid';

export type CompensatingControl = {
  id: string;
  name: string;
  category: ControlCategory;
  reductionPct: number;
  frameworkRef: string;
};

export type RiskRegisterEntry = {
  id: string;
  asset: string;
  threat: string;
  owner: string;
  cisaDomain: 1 | 2 | 3 | 4 | 5;
  likelihood: number; // 1-5
  impact: number; // 1-5
  controlIds: string[];
  customControl?: string;
  treatment: RiskTreatment;
};

export type ScoredRiskEntry = RiskRegisterEntry & {
  inherentScore: number;
  inherentTier: RiskTier;
  controlReductionPct: number;
  residualScore: number;
  residualTier: RiskTier;
  residualLikelihood: number;
  residualImpact: number;
  exceedsAppetite: boolean;
};

export const RISK_REGISTER_STORAGE_KEY = 'cisa_risk_register_v1';

export const COMPENSATING_CONTROLS: CompensatingControl[] = [
  { id: 'mfa-fido2', name: 'Phishing-Resistant MFA (FIDO2)', category: 'Preventive', reductionPct: 25, frameworkRef: 'NIST PR.AA-03 / ISO A.8.5' },
  { id: 'rbac-review', name: 'Least-Privilege RBAC & Quarterly Review', category: 'Preventive', reductionPct: 20, frameworkRef: 'NIST PR.AA-05 / SOC 2 CC6.2' },
  { id: 'sod-dual', name: 'Segregation of Duties & Dual Approval', category: 'Preventive', reductionPct: 20, frameworkRef: 'CISA D1 / ISO A.5.3' },
  { id: 'net-seg', name: 'Zero-Trust Network Micro-Segmentation', category: 'Preventive', reductionPct: 20, frameworkRef: 'NIST PR.IR-01 / ISO A.8.22' },
  { id: 'waf-param', name: 'Parameterized Queries + App WAF', category: 'Preventive', reductionPct: 25, frameworkRef: 'OWASP A03 / ISO A.8.28' },
  { id: 'siem-edr', name: '24/7 SIEM Correlation & EDR Alerting', category: 'Detective', reductionPct: 18, frameworkRef: 'NIST DE.CM-01 / SOC 2 CC7.2' },
  { id: 'vuln-sla', name: 'Automated Patch & Config Drift Audit', category: 'Detective', reductionPct: 15, frameworkRef: 'NIST ID.RA-01 / ISO A.8.8' },
  { id: 'immut-bkp', name: 'Immutable Offsite Backups & Tested DR', category: 'Corrective', reductionPct: 22, frameworkRef: 'NIST RC.RP-01 / ISO A.8.13' },
];

export const DEFAULT_RISK_REGISTER: RiskRegisterEntry[] = [
  {
    id: 'risk-erp-ransom',
    asset: 'Core ERP & Financial Database',
    threat: 'Ransomware encryption via compromised remote desktop credentials',
    owner: 'VP Finance Operations',
    cisaDomain: 4,
    likelihood: 4,
    impact: 5,
    controlIds: ['mfa-fido2', 'immut-bkp'],
    treatment: 'Mitigate',
  },
  {
    id: 'risk-api-sqli',
    asset: 'Customer Portal & Billing API',
    threat: 'SQL injection or broken object authorization exposing customer PII',
    owner: 'Head of Digital Product',
    cisaDomain: 5,
    likelihood: 4,
    impact: 5,
    controlIds: ['waf-param', 'siem-edr'],
    treatment: 'Mitigate',
  },
  {
    id: 'risk-payroll-sod',
    asset: 'Payroll & Treasury Disbursement System',
    threat: 'Single administrator creates fictitious vendor and approves wire transfer',
    owner: 'Corporate Controller',
    cisaDomain: 1,
    likelihood: 3,
    impact: 5,
    controlIds: ['sod-dual'],
    treatment: 'Mitigate',
  },
  {
    id: 'risk-prod-change',
    asset: 'Cloud CI/CD Release Pipeline',
    threat: 'Unreviewed emergency code push causes multi-hour outage and data corruption',
    owner: 'Director of Platform Engineering',
    cisaDomain: 3,
    likelihood: 4,
    impact: 4,
    controlIds: ['rbac-review', 'vuln-sla'],
    treatment: 'Mitigate',
  },
  {
    id: 'risk-thirdparty-gov',
    asset: 'SaaS HR & Identity Federation Vendor',
    threat: 'Unmonitored vendor SLA breach or undocumented sub-processor data leak',
    owner: 'Chief Information Officer',
    cisaDomain: 2,
    likelihood: 3,
    impact: 4,
    controlIds: [],
    treatment: 'Transfer',
  },
];

export function clampScale(n: number): number {
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(5, Math.round(n)));
}

export function classifyRiskTier(score: number): RiskTier {
  if (score >= 20) return 'Critical';
  if (score >= 12) return 'High';
  if (score >= 6) return 'Medium';
  return 'Low';
}

export function scoreRiskEntry(entry: RiskRegisterEntry, appetiteThreshold = 8): ScoredRiskEntry {
  const likelihood = clampScale(entry.likelihood);
  const impact = clampScale(entry.impact);
  const inherentScore = likelihood * impact;
  const inherentTier = classifyRiskTier(inherentScore);

  const uniqueIds = Array.from(new Set(entry.controlIds || []));
  const rawReduction = uniqueIds.reduce((sum, id) => {
    const ctrl = COMPENSATING_CONTROLS.find((c) => c.id === id);
    return sum + (ctrl ? ctrl.reductionPct : 0);
  }, 0);
  const customBonus = entry.customControl && entry.customControl.trim().length >= 6 ? 10 : 0;
  // Realistic GRC invariant: compensating controls cap reduction at 75% (residual risk never reaches 0)
  const controlReductionPct = Math.min(75, rawReduction + customBonus);

  const residualScore = Math.max(1, Math.round(inherentScore * (1 - controlReductionPct / 100)));
  const residualTier = classifyRiskTier(residualScore);

  // Map residual score cleanly onto 5x5 grid coordinates (controls primarily lower likelihood, corrective controls also dampen impact)
  const preventiveDetectivePct = uniqueIds.reduce((sum, id) => {
    const c = COMPENSATING_CONTROLS.find((x) => x.id === id);
    return sum + (c && c.category !== 'Corrective' ? c.reductionPct : 0);
  }, 0) + customBonus;
  const correctivePct = uniqueIds.reduce((sum, id) => {
    const c = COMPENSATING_CONTROLS.find((x) => x.id === id);
    return sum + (c && c.category === 'Corrective' ? c.reductionPct : 0);
  }, 0);

  const residualLikelihood = clampScale(Math.max(1, Math.round(likelihood * (1 - Math.min(65, preventiveDetectivePct) / 100))));
  const residualImpact = clampScale(Math.max(1, Math.round(impact * (1 - Math.min(45, correctivePct + preventiveDetectivePct * 0.25) / 100))));

  return {
    ...entry,
    likelihood,
    impact,
    inherentScore,
    inherentTier,
    controlReductionPct,
    residualScore,
    residualTier,
    residualLikelihood,
    residualImpact,
    exceedsAppetite: residualScore > appetiteThreshold,
  };
}

export function loadRiskRegister(storage?: Pick<Storage, 'getItem'>): RiskRegisterEntry[] {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return DEFAULT_RISK_REGISTER.map((r) => ({ ...r, controlIds: [...r.controlIds] }));
  try {
    const raw = store.getItem(RISK_REGISTER_STORAGE_KEY);
    if (!raw) return DEFAULT_RISK_REGISTER.map((r) => ({ ...r, controlIds: [...r.controlIds] }));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_RISK_REGISTER.map((r) => ({ ...r, controlIds: [...r.controlIds] }));
    return parsed.filter(
      (item): item is RiskRegisterEntry =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.asset === 'string' &&
        typeof item.threat === 'string',
    );
  } catch {
    return DEFAULT_RISK_REGISTER.map((r) => ({ ...r, controlIds: [...r.controlIds] }));
  }
}

export function saveRiskRegister(entries: RiskRegisterEntry[], storage?: Pick<Storage, 'setItem'>): void {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return;
  try {
    store.setItem(RISK_REGISTER_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // ignore quota errors
  }
}

export function buildRiskRegisterMarkdown(entries: RiskRegisterEntry[], appetiteThreshold = 8): string {
  const scored = entries.map((e) => scoreRiskEntry(e, appetiteThreshold));
  const avgInherent = scored.length
    ? (scored.reduce((s, r) => s + r.inherentScore, 0) / scored.length).toFixed(1)
    : '0.0';
  const avgResidual = scored.length
    ? (scored.reduce((s, r) => s + r.residualScore, 0) / scored.length).toFixed(1)
    : '0.0';
  const gaps = scored.filter((r) => r.exceedsAppetite);

  const lines: string[] = [
    '# IT Risk Register & Control Gap Assessment',
    '',
    `Generated offline via **CISA GRC Study Portal** on ${new Date().toISOString().slice(0, 10)}.`,
    '',
    '## Executive Risk Posture',
    `- **Total Tracked Risks:** ${scored.length}`,
    `- **Risk Appetite Threshold:** <= ${appetiteThreshold} / 25`,
    `- **Open Control Gaps (Residual > Appetite):** ${gaps.length}`,
    `- **Average Inherent Risk:** ${avgInherent} / 25`,
    `- **Average Residual Risk:** ${avgResidual} / 25`,
    '',
    '## Risk Register Matrix',
    '',
    '| ID | Asset | Threat | Domain | Inherent (L×I) | Controls Applied | Residual | Status | Treatment |',
    '| :--- | :--- | :--- | :---: | :---: | :--- | :---: | :--- | :--- |',
  ];

  scored.forEach((r, idx) => {
    const ctrlNames = r.controlIds
      .map((id) => COMPENSATING_CONTROLS.find((c) => c.id === id)?.name ?? id)
      .concat(r.customControl ? [r.customControl] : []);
    const ctrlSummary = ctrlNames.length ? `${ctrlNames.join('; ')} (-${r.controlReductionPct}%)` : 'None (Gap)';
    const status = r.exceedsAppetite ? `⚠ GAP (> ${appetiteThreshold})` : '✓ Within Appetite';
    lines.push(
      `| R-${String(idx + 1).padStart(2, '0')} | ${r.asset} | ${r.threat} | D${r.cisaDomain} | **${r.inherentScore}** (${r.likelihood}×${r.impact} ${r.inherentTier}) | ${ctrlSummary} | **${r.residualScore}** (${r.residualTier}) | ${status} | ${r.treatment} |`,
    );
  });

  if (gaps.length > 0) {
    lines.push('', '## Priority Remediation Action Items (Exceeds Risk Appetite)');
    gaps.forEach((g, idx) => {
      lines.push(
        `${idx + 1}. **${g.asset}** (Owner: ${g.owner || 'Unassigned'}) — Residual **${g.residualScore}/25 (${g.residualTier})** vs Appetite <= ${appetiteThreshold}.`,
        `   - Threat: ${g.threat}`,
        `   - Recommended Action: Layer additional preventive/detective compensating controls or obtain formal executive risk acceptance.`,
      );
    });
  }

  lines.push('', '---', 'Generated 100% locally in browser · CISA Pass Lab · Neal Frazier Tech');
  return lines.join('\n');
}
