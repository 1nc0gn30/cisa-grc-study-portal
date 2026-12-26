export type CrosswalkRow = {
  id: string;
  cisaDomain: 1 | 2 | 3 | 4 | 5;
  cisaTopic: string;
  nistCsf2: string;
  iso27001: string;
  soc2: string;
  auditEvidence: string;
};

export const GRC_CROSSWALK_ROWS: CrosswalkRow[] = [
  {
    id: 'cw-d1-charter',
    cisaDomain: 1,
    cisaTopic: 'Audit Charter, Independence & Risk-Based Planning',
    nistCsf2: 'GV.OV-01, GV.OV-02 (Oversight & Strategy Review)',
    iso27001: 'Clause 9.2 (Internal Audit), Clause 9.3 (Mgmt Review)',
    soc2: 'CC4.1 (Ongoing & Separate Evaluations)',
    auditEvidence: 'Board-approved audit charter, annual risk-ranked audit plan, auditor independence attestations.',
  },
  {
    id: 'cw-d1-testing',
    cisaDomain: 1,
    cisaTopic: 'Control Testing, Sampling & Evidence Quality',
    nistCsf2: 'DE.CM-09, GV.OV-03 (Continuous Monitoring & Performance)',
    iso27001: 'Clause 9.1 (Monitoring, Measurement & Evaluation)',
    soc2: 'CC4.1, CC4.2 (Deficiency Evaluation & Remediation)',
    auditEvidence: 'Sampling methodology workpapers, population completeness logs, signed walkthrough artifacts.',
  },
  {
    id: 'cw-d1-followup',
    cisaDomain: 1,
    cisaTopic: 'Audit Reporting & Corrective Action Follow-Up',
    nistCsf2: 'GV.OV-03, ID.IM-04 (Improvement & Tracking)',
    iso27001: 'Clause 10.2 (Nonconformity & Corrective Action)',
    soc2: 'CC4.2 (Communicating & Tracking Deficiencies)',
    auditEvidence: 'Issue tracker with risk owners, target closure dates, and re-test verification evidence.',
  },
  {
    id: 'cw-d2-governance',
    cisaDomain: 2,
    cisaTopic: 'IT Governance, Steering Committees & RACI',
    nistCsf2: 'GV.OC-01, GV.RR-01, GV.RR-02 (Roles & Accountability)',
    iso27001: 'Clause 5.1–5.3, A.5.2 (Leadership & Roles)',
    soc2: 'CC1.1–CC1.5 (Control Environment & Board Oversight)',
    auditEvidence: 'IT steering committee minutes, RACI matrices, balanced scorecard KPIs aligned to strategy.',
  },
  {
    id: 'cw-d2-risk',
    cisaDomain: 2,
    cisaTopic: 'Enterprise Risk Management, Appetite & Policies',
    nistCsf2: 'GV.RM-01–07, GV.PO-01 (Risk Mgmt & Policy)',
    iso27001: 'Clause 6.1.2 (Risk Assessment), A.5.1 (InfoSec Policies)',
    soc2: 'CC3.1–CC3.4 (Risk Assessment), CC2.2 (Policy Comm)',
    auditEvidence: 'Enterprise risk register, approved risk appetite statement, annual policy sign-offs.',
  },
  {
    id: 'cw-d2-vendor',
    cisaDomain: 2,
    cisaTopic: 'Third-Party, Outsourcing & SLA Governance',
    nistCsf2: 'GV.SC-01–10 (Cybersecurity Supply Chain Risk)',
    iso27001: 'A.5.19–A.5.23 (Supplier & Cloud Service Security)',
    soc2: 'CC9.2 (Vendor & Business Partner Risk Mgmt)',
    auditEvidence: 'Vendor SOC 2 Type II reports, right-to-audit clauses, SLA breach reviews, exit plans.',
  },
  {
    id: 'cw-d3-sdlc',
    cisaDomain: 3,
    cisaTopic: 'Secure SDLC, Requirements & Design Controls',
    nistCsf2: 'PR.PS-06 (Secure Software Development Practices)',
    iso27001: 'A.8.25–A.8.28 (Secure SDLC & Secure Coding)',
    soc2: 'CC8.1 (System Changes & SDLC Authorization)',
    auditEvidence: 'Threat models, security requirements traceability matrix, SAST/DAST gate logs.',
  },
  {
    id: 'cw-d3-testing',
    cisaDomain: 3,
    cisaTopic: 'UAT, Separation of Environments & Data Masking',
    nistCsf2: 'PR.PS-02, PR.DS-02 (Software Maintenance & Data Protection)',
    iso27001: 'A.8.29 (Security Testing), A.8.31 (Env Separation), A.8.33',
    soc2: 'CC8.1, PI1.3 (Testing & Processing Accuracy)',
    auditEvidence: 'Business owner UAT sign-off, masked test-data policy, separated Dev/Test/Prod access lists.',
  },
  {
    id: 'cw-d3-pir',
    cisaDomain: 3,
    cisaTopic: 'Go-Live Cutover, Change Approval & PIR',
    nistCsf2: 'PR.PS-01 (Configuration Mgmt), ID.IM-03',
    iso27001: 'A.8.32 (Change Management)',
    soc2: 'CC8.1 (Change Approval, Rollback & Post-Impl Review)',
    auditEvidence: 'CAB approvals, fallback/rollback runbooks, Post-Implementation Review ROI report.',
  },
  {
    id: 'cw-d4-ops',
    cisaDomain: 4,
    cisaTopic: 'Incident, Problem & Patch/Vulnerability Ops',
    nistCsf2: 'DE.AE-02–08, RS.MA-01–05, RS.MI-01 (Detect & Respond)',
    iso27001: 'A.5.24–A.5.28 (Incident Mgmt), A.8.8 (Tech Vulns)',
    soc2: 'CC7.1–CC7.5 (System Monitoring & Incident Response)',
    auditEvidence: 'SIEM alert triage SLAs, incident postmortems, root-cause problem records, patch SLA metrics.',
  },
  {
    id: 'cw-d4-bcp',
    cisaDomain: 4,
    cisaTopic: 'BIA, RTO / RPO / WRT / MTD & DR Testing',
    nistCsf2: 'RC.RP-01–06, RC.CO-03 (Recovery Execution & Comms)',
    iso27001: 'A.5.29–A.5.30 (ICT Readiness for BC), A.8.13 (Backups)',
    soc2: 'A1.1–A1.3 (Availability Capacity, Recovery & Testing)',
    auditEvidence: 'Current BIA with RTO/RPO/MTD targets, immutable backup restore tests, annual DR failover report.',
  },
  {
    id: 'cw-d4-capacity',
    cisaDomain: 4,
    cisaTopic: 'Resilience, Redundancy & Capacity Management',
    nistCsf2: 'PR.IR-03, PR.IR-04 (Resilience & Adequate Capacity)',
    iso27001: 'A.8.6 (Capacity Mgmt), A.8.14 (Redundancy)',
    soc2: 'A1.1 (Capacity Forecasting & Threshold Monitoring)',
    auditEvidence: 'Capacity utilization forecasts, HA cluster failover tests, UPS/generator maintenance logs.',
  },
  {
    id: 'cw-d5-iam',
    cisaDomain: 5,
    cisaTopic: 'IAM, Least Privilege, MFA & Access Reviews',
    nistCsf2: 'PR.AA-01–06 (Identity, Auth & Access Control)',
    iso27001: 'A.5.15–A.5.18 (Access Control), A.8.2–A.8.5 (Priv & Auth)',
    soc2: 'CC6.1–CC6.3 (Logical Access, Provisioning & Revocation)',
    auditEvidence: 'Quarterly user access recertifications, MFA enforcement configs, PAM session logs, offboarding tickets.',
  },
  {
    id: 'cw-d5-crypto',
    cisaDomain: 5,
    cisaTopic: 'Data Classification, Cryptography & PKI',
    nistCsf2: 'PR.DS-01, PR.DS-02, PR.DS-10 (Data at Rest/Transit/Use)',
    iso27001: 'A.5.12–A.5.13 (Classification), A.8.24 (Cryptography)',
    soc2: 'CC6.1, CC6.7, C1.1–C1.2 (Encryption & Confidentiality)',
    auditEvidence: 'Data classification inventory, KMS/HSM key rotation logs, TLS 1.2+/1.3 cipher scan results.',
  },
  {
    id: 'cw-d5-netphys',
    cisaDomain: 5,
    cisaTopic: 'Network Segmentation, Logging & Physical Security',
    nistCsf2: 'PR.IR-01–02, PR.PS-04, DE.CM-01–02 (Networks, Logs, Physical)',
    iso27001: 'A.7.1–A.7.14 (Physical), A.8.15 (Logging), A.8.20–A.8.22',
    soc2: 'CC6.4–CC6.6 (Physical Access & Boundary Protection)',
    auditEvidence: 'Firewall rule review logs, VLAN/Zero-Trust diagrams, immutable SIEM retention, badge/visitor logs.',
  },
];

export function computeExamCountdownSeconds(
  questionCount: number,
  preset: 'official' | '15m' | '30m' | '60m',
): number {
  if (preset === '15m') return 15 * 60;
  if (preset === '30m') return 30 * 60;
  if (preset === '60m') return 60 * 60;
  // Official ISACA CISA pacing: 150 questions in 240 minutes = 96 seconds/question
  return Math.max(60, Math.round(questionCount * 96));
}

export function buildCrosswalkMarkdown(rows: CrosswalkRow[]): string {
  const header = [
    '# CISA Domains 1–5 ↔ GRC Framework Crosswalk',
    '',
    '| CISA Domain | Audit Topic | NIST CSF 2.0 | ISO/IEC 27001:2022 | SOC 2 TSC | Key Audit Evidence |',
    '| :--- | :--- | :--- | :--- | :--- | :--- |',
  ];
  const body = rows.map(
    (r) =>
      `| Domain ${r.cisaDomain} | ${r.cisaTopic} | ${r.nistCsf2} | ${r.iso27001} | ${r.soc2} | ${r.auditEvidence} |`,
  );
  return [...header, ...body, ''].join('\n');
}
