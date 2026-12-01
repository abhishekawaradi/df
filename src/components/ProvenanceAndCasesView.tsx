import React, { useState } from 'react';
import {
  ForensicEvidenceItem,
  InvestigationCase,
  ProvenanceStatus,
} from '../types/forensics';
import {
  CheckCircle2,
  Download,
  FileCheck,
  Fingerprint,
  FolderPlus,
  Lock,
  Printer,
  ShieldAlert,
} from 'lucide-react';

interface ProvenanceAndCasesViewProps {
  mode: 'provenance' | 'cases';
  evidence: ForensicEvidenceItem[];
  cases: InvestigationCase[];
  onCreateCase: (payload: {
    title: string;
    priority: InvestigationCase['priority'];
    summary: string;
  }) => void;
  onAddCaseNote: (caseId: string, note: string) => void;
}

const PROVENANCE_STATES: { status: ProvenanceStatus; meaning: string }[] = [
  {
    status: 'Verified provenance',
    meaning: 'Valid C2PA cryptographic signature linked to an expected trusted root.',
  },
  {
    status: 'Invalid signature',
    meaning: 'Cryptographic manifest or signature failed hash verification after modification.',
  },
  {
    status: 'Missing provenance',
    meaning: 'No C2PA credentials found (often stripped by social platforms; NOT proof of fake).',
  },
  {
    status: 'Incomplete provenance',
    meaning: 'Partial manifest or binary marker present without full trust-chain resolution.',
  },
  {
    status: 'Unsupported provenance',
    meaning: 'Container format or legacy encoder lacks C2PA manifest support.',
  },
  {
    status: 'Unverifiable provenance',
    meaning: 'Offline or unrecognized certificate authority cannot be verified locally.',
  },
];

export const ProvenanceAndCasesView: React.FC<ProvenanceAndCasesViewProps> = ({
  mode,
  evidence,
  cases,
  onCreateCase,
  onAddCaseNote,
}) => {
  const [selectedEvidenceId, setSelectedEvidenceId] = useState(evidence[0]?.id ?? '');
  const [selectedCaseId, setSelectedCaseId] = useState(cases[0]?.id ?? '');
  const [newCaseTitle, setNewCaseTitle] = useState('');
  const [newCasePriority, setNewCasePriority] =
    useState<InvestigationCase['priority']>('HIGH');
  const [newCaseSummary, setNewCaseSummary] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [verifyInput, setVerifyInput] = useState('VER-CASE-104-2026');
  const [verifyResult, setVerifyResult] = useState<string | null>(null);

  const activeEv = evidence.find((e) => e.id === selectedEvidenceId) ?? evidence[0];
  const activeCase = cases.find((c) => c.id === selectedCaseId) ?? cases[0];

  const handleDownloadReport = (format: 'json' | 'csv') => {
    if (!activeCase) return;
    const linked = evidence.filter((e) => activeCase.evidenceIds.includes(e.id));
    const verificationId = `VER-${activeCase.id}-${Date.now().toString(36).toUpperCase()}`;

    let content = '';
    let mime = 'application/json';
    let ext = 'json';

    if (format === 'json') {
      content = JSON.stringify(
        {
          verificationId,
          generatedAt: new Date().toISOString(),
          disclaimer:
            'Machine-generated forensic indicators require human investigator review before legal or administrative conclusions.',
          case: activeCase,
          linkedEvidence: linked.map((e) => ({
            id: e.id,
            fileName: e.fileName,
            modality: e.modality,
            sha256: e.sha256,
            perceptualHash: e.perceptualHash,
            riskScore: e.riskScore,
            riskLevel: e.riskLevel,
            provenanceStatus: e.provenanceStatus,
            reasons: e.xai.reasons,
            limitations: e.xai.limitations,
            humanVerified: e.xai.humanVerified,
          })),
        },
        null,
        2
      );
    } else {
      mime = 'text/csv';
      ext = 'csv';
      const rows = [
        ['CaseID', 'EvidenceID', 'FileName', 'Modality', 'SHA256', 'RiskScore', 'Provenance', 'HumanVerified'],
        ...linked.map((e) => [
          activeCase.id,
          e.id,
          e.fileName,
          e.modality,
          e.sha256,
          String(e.riskScore),
          e.provenanceStatus,
          String(e.xai.humanVerified),
        ]),
      ];
      content = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeCase.id}_forensic_report.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (mode === 'provenance') {
    return (
      <div className="space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-100 inline-flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-sky-400" />
              Content Provenance & C2PA Cryptographic Integrity
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Missing C2PA credentials never prove content is fake, and valid signatures do not
              prove depicted claims are truthful.
            </p>
          </div>
          <select
            value={activeEv?.id ?? ''}
            onChange={(e) => setSelectedEvidenceId(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
          >
            {evidence.map((e) => (
              <option key={e.id} value={e.id}>
                {e.id} · {e.fileName}
              </option>
            ))}
          </select>
        </div>

        {activeEv && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">Provenance Classification</div>
                  <div className="text-lg font-semibold text-slate-100 mt-0.5">
                    {activeEv.provenanceStatus}
                  </div>
                </div>
                <span className="font-mono text-xs text-sky-400">
                  {activeEv.detectedSignature}
                </span>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-1.5 text-xs">
                <div className="text-slate-400">SHA-256 Cryptographic Digest</div>
                <div className="font-mono text-slate-200 break-all">{activeEv.sha256}</div>
                {activeEv.perceptualHash && (
                  <div className="pt-1 text-slate-400">
                    Perceptual dHash:{' '}
                    <span className="font-mono text-slate-200">{activeEv.perceptualHash}</span>
                  </div>
                )}
              </div>

              {/* Provenance Lineage Chain */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-200">
                  Metadata & Editing Chain Inspection
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                    <div className="text-slate-500">C2PA JUMBF Manifest</div>
                    <div className="text-slate-200 font-medium mt-0.5">
                      {activeEv.provenanceDetails.c2paPresent ? 'Present' : 'Not Detected'}
                    </div>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                    <div className="text-slate-500">Editing Software Residual</div>
                    <div className="text-slate-200 font-medium mt-0.5">
                      {activeEv.provenanceDetails.softwareDetected ?? 'None Detected'}
                    </div>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                    <div className="text-slate-500">Created Timestamp</div>
                    <div className="font-mono text-slate-200 mt-0.5">
                      {activeEv.provenanceDetails.createdTimestamp ?? 'Stripped / Unavailable'}
                    </div>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                    <div className="text-slate-500">Binary Markers Found</div>
                    <div className="font-mono text-slate-200 mt-0.5">
                      {activeEv.provenanceDetails.markersFound.join(', ') || 'None'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="xl:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-100">
                6-State Provenance Taxonomy
              </h3>
              <div className="divide-y divide-slate-800 text-xs">
                {PROVENANCE_STATES.map((st) => (
                  <div key={st.status} className="py-2.5">
                    <div
                      className={`font-semibold ${
                        activeEv.provenanceStatus === st.status
                          ? 'text-sky-400'
                          : 'text-slate-200'
                      }`}
                    >
                      {st.status}
                      {activeEv.provenanceStatus === st.status && ' (Active)'}
                    </div>
                    <div className="text-slate-400 mt-0.5">{st.meaning}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Case List & New Case Creator */}
        <div className="xl:col-span-5 space-y-5">
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">
                Investigation Cases ({cases.length})
              </h2>
              <span className="text-xs font-mono text-slate-400">ISO/IEC 27037 Aligned</span>
            </div>
            <div className="divide-y divide-slate-800">
              {cases.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCaseId(c.id)}
                  className={`w-full p-4 text-left transition-colors ${
                    activeCase?.id === c.id ? 'bg-sky-950/30' : 'hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-sky-400">{c.id}</span>
                    <span
                      className={`font-semibold ${
                        c.priority === 'CRITICAL'
                          ? 'text-red-400'
                          : c.priority === 'HIGH'
                            ? 'text-amber-400'
                            : 'text-slate-300'
                      }`}
                    >
                      {c.priority} · {c.status}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-100 mt-1">{c.title}</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {c.assignedTo} · {c.evidenceIds.length} evidence file(s)
                  </div>
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCaseTitle.trim()) return;
              onCreateCase({
                title: newCaseTitle.trim(),
                priority: newCasePriority,
                summary: newCaseSummary.trim() || 'Created from Investigation Workbench.',
              });
              setNewCaseTitle('');
              setNewCaseSummary('');
            }}
            className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3"
          >
            <div className="text-xs font-semibold text-slate-100 inline-flex items-center gap-1.5">
              <FolderPlus className="w-4 h-4 text-sky-400" />
              Create New Investigation Case
            </div>
            <input
              type="text"
              required
              value={newCaseTitle}
              onChange={(e) => setNewCaseTitle(e.target.value)}
              placeholder="Case title (e.g., Online Job Scam Cluster)"
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={newCasePriority}
                onChange={(e) =>
                  setNewCasePriority(e.target.value as InvestigationCase['priority'])
                }
                className="px-2.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
              >
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
              <input
                type="text"
                value={newCaseSummary}
                onChange={(e) => setNewCaseSummary(e.target.value)}
                placeholder="Initial scope..."
                className="col-span-2 px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg"
            >
              Open Investigation Case
            </button>
          </form>
        </div>

        {/* Right: Active Case Evidence, Chain of Custody & Report Export */}
        {activeCase && (
          <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-mono text-sky-400">
                  {activeCase.id} · {activeCase.createdAt}
                </div>
                <h3 className="text-base font-display font-semibold text-slate-100 mt-0.5">
                  {activeCase.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1">{activeCase.summary}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadReport('json')}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs text-slate-100 inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export JSON
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadReport('csv')}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs text-slate-100 inline-flex items-center gap-1.5"
                >
                  <FileCheck className="w-3.5 h-3.5" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 rounded-lg text-xs font-semibold text-white inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / PDF Report
                </button>
              </div>
            </div>

            {/* Chain of Custody Log */}
            <div className="pt-4 border-t border-slate-800 space-y-2.5">
              <div className="text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                Tamper-Evident Chain-of-Custody Log
              </div>
              <div className="space-y-2">
                {activeCase.custodyLog.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-semibold text-slate-100">{ev.action}</span>
                      <span className="text-slate-400"> · {ev.actor}</span>
                      <div className="text-[11px] text-slate-400 mt-0.5">{ev.notes}</div>
                    </div>
                    <div className="text-right font-mono text-[11px] text-slate-400">
                      <div>{ev.timestamp}</div>
                      <div className="text-emerald-400">{ev.hashAtEvent}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Investigator Notes */}
            <div className="pt-4 border-t border-slate-800 space-y-2.5">
              <div className="text-xs font-semibold text-slate-200">Investigator Notes</div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {activeCase.notes.map((n, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                    <span>{n}</span>
                  </li>
                ))}
              </ul>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteInput.trim()) return;
                  onAddCaseNote(activeCase.id, noteInput.trim());
                  setNoteInput('');
                }}
                className="flex gap-2 pt-1"
              >
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Append custody or examination note..."
                  className="flex-1 px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-100 rounded-lg"
                >
                  Append Note
                </button>
              </form>
            </div>

            {/* Public Report Verification Portal */}
            <div className="pt-4 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-sky-400" />
                  Public Report Verification Portal
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  Redacted Public Check
                </span>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const token = verifyInput.trim().toUpperCase();
                  if (!token) {
                    setVerifyResult('Enter a report verification ID (e.g., VER-CASE-104-2026).');
                    return;
                  }
                  const matchedCase = cases.find((c) =>
                    token.startsWith(`VER-${c.id.toUpperCase()}`)
                  );
                  if (!matchedCase) {
                    setVerifyResult(
                      `UNVERIFIED: No matching case record found in this session for "${token}".`
                    );
                    return;
                  }
                  const linked = evidence.filter((ev) =>
                    matchedCase.evidenceIds.includes(ev.id)
                  );
                  const reviewedCount = linked.filter((ev) => ev.xai.humanVerified).length;
                  const hashes = linked
                    .map((ev) => `${ev.id} (${ev.sha256.slice(0, 12)}…)`)
                    .join(', ');
                  setVerifyResult(
                    `MATCHED ${matchedCase.id} (${matchedCase.status}) · ${linked.length} linked artifact(s), ${reviewedCount} human-verified · Digests: ${hashes || 'None linked'} · Private investigator notes withheld.`
                  );
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  type="text"
                  value={verifyInput}
                  onChange={(e) => setVerifyInput(e.target.value)}
                  placeholder="VER-CASE-104-2026"
                  className="flex-1 min-w-[200px] px-3 py-1.5 text-xs font-mono bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white rounded-lg whitespace-nowrap"
                >
                  Verify Report ID
                </button>
              </form>
              {verifyResult && (
                <div
                  className={`p-3 rounded-lg border text-xs ${
                    verifyResult.startsWith('MATCHED')
                      ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-200'
                      : 'bg-amber-950/30 border-amber-800/60 text-amber-200'
                  }`}
                >
                  <div className="font-mono text-[11px] leading-relaxed">{verifyResult}</div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Disclaimer: Automated verification reflects local session digests only; external PKI/C2PA trust-store accreditation requires production deployment.
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
