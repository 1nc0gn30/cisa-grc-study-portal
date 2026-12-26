export type ControlStatus = 'Effective' | 'Partial' | 'Gap';

export type EvidenceControl = {
  id: string;
  cisaDomain: 1 | 2 | 3 | 4 | 5;
  title: string;
  soc2: string;
  iso27001: string;
  nistCsf2: string;
  defaultOwner: string;
  defaultStatus: ControlStatus;
  todArtifacts: [string, string];
  toeArtifacts: [string, string];
};

export type ControlAuditRecord = {
  status: ControlStatus;
  owner: string;
  todChecked: boolean[];
  toeChecked: boolean[];
  notes: string;
};

export type EvidenceMapState = Record<string, ControlAuditRecord>;

export const EVIDENCE_STORAGE_KEY = 'cisa_grc_evidence_map_v1';

export const EVIDENCE_CONTROLS: EvidenceControl[] = [
  // CISA Domain 1 — Information Systems Auditing Process (4 controls)
  {
    id: 'EV-01',
    cisaDomain: 1,
    title: 'Internal Audit Charter & Organizational Independence',
    soc2: 'CC1.2 / CC4.1',
    iso27001: 'Clause 9.2 (Internal Audit)',
    nistCsf2: 'GV.OV-01',
    defaultOwner: 'Chief Audit Executive',
    defaultStatus: 'Effective',
    todArtifacts: [
      'Board-approved Internal Audit Charter defining scope & authority',
      'Organizational chart showing functional reporting to Audit Committee',
    ],
    toeArtifacts: [
      'Annual signed auditor independence & conflict-of-interest attestations',
      'Audit Committee meeting minutes approving the annual audit plan',
    ],
  },
  {
    id: 'EV-02',
    cisaDomain: 1,
    title: 'Risk-Based Annual Audit Planning & Universe Prioritization',
    soc2: 'CC3.1 / CC4.1',
    iso27001: 'Clause 9.2.2',
    nistCsf2: 'GV.OV-02',
    defaultOwner: 'IT Audit Manager',
    defaultStatus: 'Effective',
    todArtifacts: [
      'Documented risk-scoring methodology for the IT audit universe',
      'Scope definition criteria linking business impact to audit frequency',
    ],
    toeArtifacts: [
      'Completed FY audit universe risk heatmap with sign-off dates',
      'Quarterly audit plan re-prioritization log for emerging risks',
    ],
  },
  {
    id: 'EV-03',
    cisaDomain: 1,
    title: 'Audit Sampling, Population Completeness & Evidence Integrity',
    soc2: 'CC4.1',
    iso27001: 'Clause 9.1',
    nistCsf2: 'DE.CM-09',
    defaultOwner: 'Senior IT Auditor',
    defaultStatus: 'Partial',
    todArtifacts: [
      'Attribute & variable sampling policy with confidence level tables',
      'IPE (Information Produced by Entity) validation checklist template',
    ],
    toeArtifacts: [
      'Reconciled system-generated population extracts with query parameters',
      'Peer-reviewed workpapers with cross-referenced evidence timestamps',
    ],
  },
  {
    id: 'EV-04',
    cisaDomain: 1,
    title: 'Audit Issue Tracking & Corrective Action Verification',
    soc2: 'CC4.2',
    iso27001: 'Clause 10.2',
    nistCsf2: 'GV.OV-03',
    defaultOwner: 'GRC Operations Lead',
    defaultStatus: 'Partial',
    todArtifacts: [
      'Finding severity rating rubric and remediation SLA policy',
      'Escalation workflow for overdue high/critical audit observations',
    ],
    toeArtifacts: [
      'Quarterly open-issues aging report presented to Audit Committee',
      'Independent re-testing workpapers confirming closure of sample findings',
    ],
  },

  // CISA Domain 2 — Governance and Management of IT (5 controls)
  {
    id: 'EV-05',
    cisaDomain: 2,
    title: 'IT Steering Committee & Strategic Alignment Governance',
    soc2: 'CC1.1 / CC1.3',
    iso27001: 'Clause 5.1 / 5.2',
    nistCsf2: 'GV.OC-01',
    defaultOwner: 'CIO / Governance Lead',
    defaultStatus: 'Effective',
    todArtifacts: [
      'IT Steering Committee charter, quorum rules, and RACI matrix',
      'IT Balanced Scorecard KPI framework mapped to business goals',
    ],
    toeArtifacts: [
      'Signed quarterly steering committee minutes and portfolio decisions',
      'Annual strategy alignment review pack approved by executive leadership',
    ],
  },
  {
    id: 'EV-06',
    cisaDomain: 2,
    title: 'Enterprise Information Security Policy Lifecycle',
    soc2: 'CC2.2 / CC1.4',
    iso27001: 'A.5.1 (InfoSec Policies)',
    nistCsf2: 'GV.PO-01',
    defaultOwner: 'CISO',
    defaultStatus: 'Effective',
    todArtifacts: [
      'Master Information Security Policy & domain standards repository',
      'Policy exception approval and compensating-control workflow',
    ],
    toeArtifacts: [
      'Annual executive policy review & version control sign-off logs',
      'Employee policy acknowledgment completion report (>=98% coverage)',
    ],
  },
  {
    id: 'EV-07',
    cisaDomain: 2,
    title: 'Enterprise IT Risk Assessment & Appetite Governance',
    soc2: 'CC3.2 / CC3.3',
    iso27001: 'Clause 6.1.2 / 6.1.3',
    nistCsf2: 'GV.RM-01 / GV.RM-02',
    defaultOwner: 'Enterprise Risk Officer',
    defaultStatus: 'Partial',
    todArtifacts: [
      'Board-approved Risk Appetite Statement & likelihood/impact matrix',
      'Risk treatment procedure (Mitigate, Transfer, Accept, Avoid)',
    ],
    toeArtifacts: [
      'Current Enterprise IT Risk Register with assigned business owners',
      'Signed risk acceptance memos for residual risks exceeding threshold',
    ],
  },
  {
    id: 'EV-08',
    cisaDomain: 2,
    title: 'Third-Party Vendor Risk Management & SLA Assurance',
    soc2: 'CC9.2',
    iso27001: 'A.5.19 / A.5.22',
    nistCsf2: 'GV.SC-01 / GV.SC-06',
    defaultOwner: 'Vendor Risk Manager',
    defaultStatus: 'Gap',
    todArtifacts: [
      'Third-party risk tiering policy & contract security addendum template',
      'Right-to-audit, breach notification, and exit-plan clause standards',
    ],
    toeArtifacts: [
      'Annual SOC 2 Type II / ISO 27001 bridge-letter & CUEC review logs',
      'Quarterly Tier-1 vendor SLA performance & incident review scorecards',
    ],
  },
  {
    id: 'EV-09',
    cisaDomain: 2,
    title: 'Security Awareness Training & Role-Based Competence',
    soc2: 'CC1.4 / CC2.2',
    iso27001: 'A.6.3 / Clause 7.2',
    nistCsf2: 'PR.AT-01 / PR.AT-02',
    defaultOwner: 'Security Culture Lead',
    defaultStatus: 'Effective',
    todArtifacts: [
      'Annual security awareness curriculum & developer secure-coding syllabus',
      'Onboarding training completion policy for employees & contractors',
    ],
    toeArtifacts: [
      'LMS completion audit export showing >=95% on-time completion',
      'Quarterly phishing simulation click-rate & remedial coaching metrics',
    ],
  },

  // CISA Domain 3 — Information Systems Acquisition, Development and Implementation (4 controls)
  {
    id: 'EV-10',
    cisaDomain: 3,
    title: 'Secure SDLC Requirements & Threat Modeling Gates',
    soc2: 'CC8.1',
    iso27001: 'A.8.25 / A.8.26',
    nistCsf2: 'PR.PS-06',
    defaultOwner: 'VP Engineering / AppSec',
    defaultStatus: 'Partial',
    todArtifacts: [
      'Secure SDLC standard mandating threat models for Tier-1 releases',
      'Security requirements checklist integrated into Jira/PR templates',
    ],
    toeArtifacts: [
      'Sampled architecture threat models signed off prior to sprint build',
      'CI/CD SAST & dependency SCA gate logs blocking critical CVEs',
    ],
  },
  {
    id: 'EV-11',
    cisaDomain: 3,
    title: 'Environment Segregation & Non-Production Data Masking',
    soc2: 'CC8.1 / C1.1',
    iso27001: 'A.8.31 / A.8.33',
    nistCsf2: 'PR.DS-02',
    defaultOwner: 'Platform Engineering Lead',
    defaultStatus: 'Effective',
    todArtifacts: [
      'Network & IAM architecture separating Dev, QA/Staging, and Prod',
      'Test data management policy prohibiting unmasked PII in lower envs',
    ],
    toeArtifacts: [
      'IAM role audit proving developers lack standing Prod write access',
      'Automated data-masking pipeline execution logs for QA refreshes',
    ],
  },
  {
    id: 'EV-12',
    cisaDomain: 3,
    title: 'Change Management, Peer Code Review & CAB Approval',
    soc2: 'CC8.1',
    iso27001: 'A.8.32',
    nistCsf2: 'PR.PS-01',
    defaultOwner: 'Release Engineering Manager',
    defaultStatus: 'Effective',
    todArtifacts: [
      'Change management policy covering standard, normal, and emergency changes',
      'Branch protection rules requiring independent PR review & passing tests',
    ],
    toeArtifacts: [
      'Sample of 25 production releases reconciled to approved change tickets',
      'Retroactive CAB review sign-offs for all emergency hotfix deployments',
    ],
  },
  {
    id: 'EV-13',
    cisaDomain: 3,
    title: 'User Acceptance Testing (UAT) & Post-Implementation Review',
    soc2: 'CC8.1 / PI1.3',
    iso27001: 'A.8.29',
    nistCsf2: 'ID.IM-03',
    defaultOwner: 'Product & QA Director',
    defaultStatus: 'Partial',
    todArtifacts: [
      'UAT sign-off criteria and go-live cutover/rollback runbook standard',
      'Post-Implementation Review (PIR) template measuring ROI & control health',
    ],
    toeArtifacts: [
      'Business owner UAT approval records prior to major production cutovers',
      'Completed 60-day PIR reports with documented defect & control lessons',
    ],
  },

  // CISA Domain 4 — Information Systems Operations and Business Resilience (5 controls)
  {
    id: 'EV-14',
    cisaDomain: 4,
    title: 'IT Asset Inventory & Configuration Baselines',
    soc2: 'CC6.1 / CC7.1',
    iso27001: 'A.5.9 / A.8.9',
    nistCsf2: 'ID.AM-01 / PR.PS-01',
    defaultOwner: 'IT Infrastructure Lead',
    defaultStatus: 'Partial',
    todArtifacts: [
      'CMDB asset lifecycle policy & CIS hardened OS/cloud baseline templates',
      'Automated configuration drift detection architecture documentation',
    ],
    toeArtifacts: [
      'Monthly CMDB-to-cloud/EDR reconciliation report (<2% untracked delta)',
      'Sample CIS benchmark compliance scans & drift remediation tickets',
    ],
  },
  {
    id: 'EV-15',
    cisaDomain: 4,
    title: 'Vulnerability Scanning & Risk-Based Patch Management',
    soc2: 'CC7.1',
    iso27001: 'A.8.8 (Tech Vulnerabilities)',
    nistCsf2: 'ID.RA-01 / PR.PS-02',
    defaultOwner: 'SecOps Vulnerability Lead',
    defaultStatus: 'Effective',
    todArtifacts: [
      'Vulnerability management policy defining Critical (7d) & High (30d) SLAs',
      'Authenticated scanner coverage matrix for servers, containers & endpoints',
    ],
    toeArtifacts: [
      'Monthly authenticated vulnerability scan reports & SLA aging metrics',
      'Sampled remediation tickets with rescan proof confirming CVE closure',
    ],
  },
  {
    id: 'EV-16',
    cisaDomain: 4,
    title: 'Security Incident Detection, Triage & Postmortem Loop',
    soc2: 'CC7.2 / CC7.3 / CC7.4',
    iso27001: 'A.5.24 / A.5.26',
    nistCsf2: 'DE.AE-02 / RS.MA-01',
    defaultOwner: 'SOC Manager',
    defaultStatus: 'Effective',
    todArtifacts: [
      'Incident Response Plan with severity matrix, escalation tree & playbooks',
      '24/7 SIEM/EDR alert routing and containment authorization charter',
    ],
    toeArtifacts: [
      'Sampled P1/P2 incident tickets showing MTTA/MTTR within SLA targets',
      'Completed blameless postmortems & tabletop exercise after-action reports',
    ],
  },
  {
    id: 'EV-17',
    cisaDomain: 4,
    title: 'Business Impact Analysis (BIA), BCP & Annual DR Failover',
    soc2: 'A1.2 / A1.3',
    iso27001: 'A.5.29 / A.5.30',
    nistCsf2: 'RC.RP-01 / RC.CO-03',
    defaultOwner: 'Business Continuity Manager',
    defaultStatus: 'Gap',
    todArtifacts: [
      'Current BIA documenting MTD, RTO, RPO, and WRT for critical processes',
      'Disaster Recovery runbooks with failover topology and comms trees',
    ],
    toeArtifacts: [
      'Signed annual DR failover test report comparing actual vs target RTO/RPO',
      'Tracked remediation log for gaps discovered during DR exercises',
    ],
  },
  {
    id: 'EV-18',
    cisaDomain: 4,
    title: 'Immutable Backups, Restore Verification & Capacity Monitoring',
    soc2: 'A1.1 / A1.2',
    iso27001: 'A.8.6 / A.8.13',
    nistCsf2: 'PR.DS-11 / PR.IR-04',
    defaultOwner: 'SRE / Storage Lead',
    defaultStatus: 'Effective',
    todArtifacts: [
      '3-2-1-1 immutable encrypted backup policy & retention schedule',
      'Capacity forecasting thresholds & autoscaling alert configurations',
    ],
    toeArtifacts: [
      'Automated daily backup success logs & quarterly full restore test proofs',
      'Quarterly infrastructure capacity headroom review meeting records',
    ],
  },

  // CISA Domain 5 — Protection of Information Assets (6 controls)
  {
    id: 'EV-19',
    cisaDomain: 5,
    title: 'Identity Lifecycle: Provisioning, Least Privilege & Offboarding',
    soc2: 'CC6.2 / CC6.3',
    iso27001: 'A.5.15 / A.5.18',
    nistCsf2: 'PR.AA-01 / PR.AA-05',
    defaultOwner: 'IAM Engineering Lead',
    defaultStatus: 'Effective',
    todArtifacts: [
      'RBAC access control standard & HR-driven joiner-mover-leaver workflow',
      'Segregation of Duties (SoD) conflict matrix for finance & prod systems',
    ],
    toeArtifacts: [
      'Sampled terminated employee logs confirming revocation within 24 hours',
      'Quarterly manager user-access recertification sign-offs & removal tickets',
    ],
  },
  {
    id: 'EV-20',
    cisaDomain: 5,
    title: 'Phishing-Resistant MFA & Privileged Access Management (PAM)',
    soc2: 'CC6.1',
    iso27001: 'A.8.2 / A.8.5',
    nistCsf2: 'PR.AA-03',
    defaultOwner: 'IAM / Security Architect',
    defaultStatus: 'Effective',
    todArtifacts: [
      'MFA enforcement policy requiring FIDO2/WebAuthn for privileged roles',
      'Just-in-Time (JIT) PAM vault architecture & session recording policy',
    ],
    toeArtifacts: [
      'IdP configuration export showing 100% MFA enforcement with zero legacy bypass',
      'PAM break-glass session audit logs & monthly privileged access reviews',
    ],
  },
  {
    id: 'EV-21',
    cisaDomain: 5,
    title: 'Data Classification, Encryption at Rest/Transit & KMS Rotation',
    soc2: 'CC6.1 / CC6.7 / C1.1',
    iso27001: 'A.5.12 / A.8.24',
    nistCsf2: 'PR.DS-01 / PR.DS-02',
    defaultOwner: 'Security Engineering Lead',
    defaultStatus: 'Effective',
    todArtifacts: [
      'Data classification policy & approved cryptographic algorithm standard',
      'KMS/HSM key lifecycle, separation of duties, and rotation policy',
    ],
    toeArtifacts: [
      'Cloud storage/DB encryption compliance inventory (AES-256 enabled)',
      'External TLS 1.2+/1.3 cipher scan results & annual KMS rotation logs',
    ],
  },
  {
    id: 'EV-22',
    cisaDomain: 5,
    title: 'Network Segmentation, Zero-Trust Boundaries & Firewall Reviews',
    soc2: 'CC6.6',
    iso27001: 'A.8.20 / A.8.22',
    nistCsf2: 'PR.IR-01',
    defaultOwner: 'Network Security Lead',
    defaultStatus: 'Partial',
    todArtifacts: [
      'Current network topology diagram showing DMZ, CDE, and Zero-Trust zones',
      'Firewall & security-group change approval and rule justification standard',
    ],
    toeArtifacts: [
      'Semi-annual firewall/SG rule recertification removing shadow/any-any rules',
      'Annual external & internal segmentation penetration test report',
    ],
  },
  {
    id: 'EV-23',
    cisaDomain: 5,
    title: 'Centralized Immutable Audit Logging, NTP Sync & SIEM Retention',
    soc2: 'CC7.2',
    iso27001: 'A.8.15 / A.8.17',
    nistCsf2: 'PR.PS-04 / DE.CM-01',
    defaultOwner: 'Detection Engineering Lead',
    defaultStatus: 'Effective',
    todArtifacts: [
      'Audit logging standard specifying required security events & 365d retention',
      'WORM/immutable log archive design & authoritative NTP sync policy',
    ],
    toeArtifacts: [
      'Log ingestion completeness dashboard verifying critical hosts & cloud trails',
      'Quarterly SIEM retention & tamper-evidence verification test log',
    ],
  },
  {
    id: 'EV-24',
    cisaDomain: 5,
    title: 'Physical Security, Environmental Controls & Media Disposal',
    soc2: 'CC6.4 / CC6.5',
    iso27001: 'A.7.1 / A.7.4 / A.7.14',
    nistCsf2: 'PR.AA-06 / PR.IR-02',
    defaultOwner: 'Facilities & Workplace Security',
    defaultStatus: 'Gap',
    todArtifacts: [
      'Physical facility access policy, visitor escort rules, and CCTV standard',
      'NIST SP 800-88 media sanitization & hardware destruction procedure',
    ],
    toeArtifacts: [
      'Quarterly badge access recertification & visitor sign-in log samples',
      'Signed Certificates of Destruction for decommissioned drives & assets',
    ],
  },
];

export function createDefaultEvidenceState(): EvidenceMapState {
  const out: EvidenceMapState = {};
  for (const ctrl of EVIDENCE_CONTROLS) {
    const isEff = ctrl.defaultStatus === 'Effective';
    const isPart = ctrl.defaultStatus === 'Partial';
    out[ctrl.id] = {
      status: ctrl.defaultStatus,
      owner: ctrl.defaultOwner,
      todChecked: [isEff || isPart, isEff],
      toeChecked: [isEff, isEff],
      notes: '',
    };
  }
  return out;
}

export function loadEvidenceState(): EvidenceMapState {
  const defaults = createDefaultEvidenceState();
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(EVIDENCE_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<EvidenceMapState>;
    if (!parsed || typeof parsed !== 'object') return defaults;
    const merged: EvidenceMapState = { ...defaults };
    for (const ctrl of EVIDENCE_CONTROLS) {
      const rec = parsed[ctrl.id];
      if (!rec) continue;
      merged[ctrl.id] = {
        status:
          rec.status === 'Effective' || rec.status === 'Partial' || rec.status === 'Gap'
            ? rec.status
            : defaults[ctrl.id].status,
        owner: typeof rec.owner === 'string' ? rec.owner : defaults[ctrl.id].owner,
        todChecked: Array.isArray(rec.todChecked)
          ? ctrl.todArtifacts.map((_, idx) => Boolean(rec.todChecked[idx]))
          : defaults[ctrl.id].todChecked,
        toeChecked: Array.isArray(rec.toeChecked)
          ? ctrl.toeArtifacts.map((_, idx) => Boolean(rec.toeChecked[idx]))
          : defaults[ctrl.id].toeChecked,
        notes: typeof rec.notes === 'string' ? rec.notes : '',
      };
    }
    return merged;
  } catch {
    return defaults;
  }
}

export function saveEvidenceState(state: EvidenceMapState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(EVIDENCE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export type EvidenceSummary = {
  total: number;
  effective: number;
  partial: number;
  gap: number;
  todChecked: number;
  todTotal: number;
  todPct: number;
  toeChecked: number;
  toeTotal: number;
  toePct: number;
  byDomain: Array<{
    domain: 1 | 2 | 3 | 4 | 5;
    total: number;
    effective: number;
    partial: number;
    gap: number;
  }>;
};

export function computeEvidenceSummary(
  controls: EvidenceControl[],
  state: EvidenceMapState,
): EvidenceSummary {
  let effective = 0;
  let partial = 0;
  let gap = 0;
  let todChecked = 0;
  let todTotal = 0;
  let toeChecked = 0;
  let toeTotal = 0;

  const domainMap = new Map<1 | 2 | 3 | 4 | 5, { total: number; effective: number; partial: number; gap: number }>();
  ([1, 2, 3, 4, 5] as const).forEach((d) => domainMap.set(d, { total: 0, effective: 0, partial: 0, gap: 0 }));

  for (const ctrl of controls) {
    const rec = state[ctrl.id];
    const st: ControlStatus = rec?.status ?? ctrl.defaultStatus;
    if (st === 'Effective') effective += 1;
    else if (st === 'Partial') partial += 1;
    else gap += 1;

    const dm = domainMap.get(ctrl.cisaDomain)!;
    dm.total += 1;
    if (st === 'Effective') dm.effective += 1;
    else if (st === 'Partial') dm.partial += 1;
    else dm.gap += 1;

    todTotal += ctrl.todArtifacts.length;
    toeTotal += ctrl.toeArtifacts.length;
    if (rec) {
      todChecked += rec.todChecked.filter(Boolean).length;
      toeChecked += rec.toeChecked.filter(Boolean).length;
    }
  }

  return {
    total: controls.length,
    effective,
    partial,
    gap,
    todChecked,
    todTotal,
    todPct: todTotal > 0 ? Math.round((todChecked / todTotal) * 100) : 0,
    toeChecked,
    toeTotal,
    toePct: toeTotal > 0 ? Math.round((toeChecked / toeTotal) * 100) : 0,
    byDomain: ([1, 2, 3, 4, 5] as const).map((d) => ({
      domain: d,
      ...domainMap.get(d)!,
    })),
  };
}

export function buildAuditWorkpaperMarkdown(
  controls: EvidenceControl[],
  state: EvidenceMapState,
): string {
  const date = new Date().toISOString().slice(0, 10);
  const summary = computeEvidenceSummary(controls, state);

  const lines: string[] = [
    '# IT Audit Evidence & Cross-Framework Control Workpaper',
    '',
    `- **Generated:** ${date} (CISA GRC Study Portal — Offline Audit Workpaper)`,
    `- **Mapped Controls:** ${summary.total} (CISA Domains 1–5 ↔ SOC 2 ↔ ISO 27001:2022 ↔ NIST CSF 2.0)`,
    `- **Control Effectiveness:** ${summary.effective} Effective · ${summary.partial} Partial · ${summary.gap} Gap`,
    `- **Test of Design (ToD) Evidence Collected:** ${summary.todChecked}/${summary.todTotal} (${summary.todPct}%)`,
    `- **Test of Operating Effectiveness (ToE) Evidence Collected:** ${summary.toeChecked}/${summary.toeTotal} (${summary.toePct}%)`,
    '',
    '## CISA Domain Readiness Rollup',
    '',
    '| CISA Domain | Controls | Effective | Partial | Gap |',
    '| :--- | :---: | :---: | :---: | :---: |',
    ...summary.byDomain.map(
      (d) => `| Domain ${d.domain} | ${d.total} | ${d.effective} | ${d.partial} | ${d.gap} |`,
    ),
    '',
    '## 24-Control Cross-Framework Matrix',
    '',
    '| ID | Domain | Control | SOC 2 | ISO 27001:2022 | NIST CSF 2.0 | Owner | Status | ToD | ToE |',
    '| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |',
  ];

  for (const ctrl of controls) {
    const rec = state[ctrl.id];
    const status = rec?.status ?? ctrl.defaultStatus;
    const owner = (rec?.owner || ctrl.defaultOwner).replace(/\|/g, '/');
    const todDone = rec ? rec.todChecked.filter(Boolean).length : 0;
    const toeDone = rec ? rec.toeChecked.filter(Boolean).length : 0;
    lines.push(
      `| ${ctrl.id} | D${ctrl.cisaDomain} | ${ctrl.title} | ${ctrl.soc2} | ${ctrl.iso27001} | ${ctrl.nistCsf2} | ${owner} | **${status}** | ${todDone}/${ctrl.todArtifacts.length} | ${toeDone}/${ctrl.toeArtifacts.length} |`,
    );
  }

  lines.push('', '## Detailed Test of Design (ToD) & Test of Operating Effectiveness (ToE) Artifacts', '');

  for (const ctrl of controls) {
    const rec = state[ctrl.id];
    const status = rec?.status ?? ctrl.defaultStatus;
    lines.push(`### ${ctrl.id} — ${ctrl.title} (${status})`);
    lines.push(`- **Crosswalk:** CISA D${ctrl.cisaDomain} · SOC 2 \`${ctrl.soc2}\` · ISO 27001:2022 \`${ctrl.iso27001}\` · NIST CSF 2.0 \`${ctrl.nistCsf2}\``);
    lines.push(`- **Owner:** ${rec?.owner || ctrl.defaultOwner}`);
    lines.push('- **Test of Design (ToD):**');
    ctrl.todArtifacts.forEach((art, idx) => {
      const checked = Boolean(rec?.todChecked[idx]);
      lines.push(`  - [${checked ? 'x' : ' '}] ${art}`);
    });
    lines.push('- **Test of Operating Effectiveness (ToE):**');
    ctrl.toeArtifacts.forEach((art, idx) => {
      const checked = Boolean(rec?.toeChecked[idx]);
      lines.push(`  - [${checked ? 'x' : ' '}] ${art}`);
    });
    if (rec?.notes?.trim()) {
      lines.push(`- **Auditor Notes:** ${rec.notes.trim()}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}
