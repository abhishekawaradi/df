import React, { useState } from 'react';
import {
  SEED_CASES,
  SEED_EVIDENCE,
  SEED_SCAM_RECORDS,
  SEED_THREAT_CAMPAIGNS,
} from './data/forensicSeedData';
import {
  ForensicEvidenceItem,
  InvestigationCase,
  PlatformModule,
  ScamAnalysisRecord,
  UserRole,
} from './types/forensics';
import { OverviewDashboard } from './components/OverviewDashboard';
import { MultimodalUploadStudio } from './components/MultimodalUploadStudio';
import { ImageForensicsView } from './components/ImageForensicsView';
import { ModalityForensicsView } from './components/ModalityForensicsView';
import { ScamIntelligenceView } from './components/ScamIntelligenceView';
import { ProvenanceAndCasesView } from './components/ProvenanceAndCasesView';
import { GovernanceAndArchitectureView } from './components/GovernanceAndArchitectureView';
import { JarvisPanel } from './components/JarvisPanel';
import {
  Bot,
  Cpu,
  FileText,
  Fingerprint,
  FolderKanban,
  GlobeLock,
  Image as ImageIcon,
  LayoutDashboard,
  Menu,
  Mic,
  Shield,
  UploadCloud,
  Video,
  X,
} from 'lucide-react';

const MODULE_META: Record<PlatformModule, { label: string; subtitle: string }> = {
  overview: {
    label: 'Overview',
    subtitle: 'Multimodal Forensics & Scam Intelligence SOC',
  },
  upload: {
    label: 'Upload Center',
    subtitle: 'Cryptographic Intake, Magic-Byte Validation & XAI Triage',
  },
  image: {
    label: 'Image Forensics',
    subtitle: 'ELA Heatmaps, dHash & Multi-Model Disagreement Analysis',
  },
  video: {
    label: 'Video Forensics',
    subtitle: 'Frame-Level Timeline & A/V Lip-Sync Inspection',
  },
  audio: {
    label: 'Audio Forensics',
    subtitle: 'Waveform Segmentation, Vocoder & Speech Inspection',
  },
  document: {
    label: 'Document & PDF',
    subtitle: 'Incremental %%EOF Audit, Font & Signature Verification',
  },
  scam: {
    label: 'Scam Intelligence',
    subtitle: 'URL Typosquatting, Message NLP, UPI Fraud & Campaign Graph',
  },
  provenance: {
    label: 'Content Provenance',
    subtitle: 'C2PA Credentials, SHA-256 Integrity & Origin Lineage',
  },
  cases: {
    label: 'Cases & Reports',
    subtitle: 'Chain-of-Custody Vault & Forensic Report Generator',
  },
  governance: {
    label: 'AI Governance',
    subtitle: 'Model Trust Registry, Limitations & Architecture Tracker',
  },
  jarvis: {
    label: 'JARVIS Command',
    subtitle: 'Joint AI Research and Verification Intelligence System',
  },
};

export function App() {
  const [activeModule, setActiveModule] = useState<PlatformModule>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>('Investigator');
  const [jarvisDrawerOpen, setJarvisDrawerOpen] = useState(false);

  const [evidence, setEvidence] = useState<ForensicEvidenceItem[]>(SEED_EVIDENCE);
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(
    SEED_EVIDENCE[0]?.id ?? null
  );
  const [cases, setCases] = useState<InvestigationCase[]>(SEED_CASES);
  const [scamRecords, setScamRecords] = useState<ScamAnalysisRecord[]>(SEED_SCAM_RECORDS);
  const [campaigns] = useState(SEED_THREAT_CAMPAIGNS);

  const handleAddEvidence = (item: ForensicEvidenceItem) => {
    setEvidence((prev) => [item, ...prev]);
    setSelectedEvidenceId(item.id);
  };

  const handleToggleHumanVerified = (id: string) => {
    setEvidence((prev) =>
      prev.map((e) =>
        e.id === id
          ? { ...e, xai: { ...e.xai, humanVerified: !e.xai.humanVerified } }
          : e
      )
    );
  };

  const handleCreateCase = (payload: {
    title: string;
    priority: InvestigationCase['priority'];
    summary: string;
  }) => {
    const newCase: InvestigationCase = {
      id: `CASE-${107 + cases.length}`,
      title: payload.title,
      priority: payload.priority,
      status: 'OPEN',
      assignedTo: `${userRole} Session`,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      summary: payload.summary,
      evidenceIds: selectedEvidenceId ? [selectedEvidenceId] : [],
      notes: ['Case initialized with chain-of-custody tracking.'],
      custodyLog: [
        {
          id: `COC-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actor: `${userRole} Session`,
          action: 'Investigation Case Opened',
          hashAtEvent: 'SHA256-SEAL-INIT',
          notes: payload.title,
        },
      ],
    };
    setCases((prev) => [newCase, ...prev]);
    return newCase;
  };

  const handleCloseCase = (caseId: string) => {
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status: 'CLOSED',
              custodyLog: [
                ...c.custodyLog,
                {
                  id: `COC-${Date.now()}`,
                  timestamp: new Date().toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
                  actor: `${userRole} (Confirmed via JARVIS)`,
                  action: 'Case Closed & Archived',
                  hashAtEvent: 'AUDIT-SEALED',
                  notes: 'Human operator approved case closure.',
                },
              ],
            }
          : c
      )
    );
  };

  const handleAddCaseNote = (caseId: string, note: string) => {
    setCases((prev) =>
      prev.map((c) => (c.id === caseId ? { ...c, notes: [...c.notes, note] } : c))
    );
  };

  const navItems: {
    id: PlatformModule;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload Center', icon: UploadCloud },
    { id: 'image', label: 'Image Forensics', icon: ImageIcon },
    { id: 'video', label: 'Video Forensics', icon: Video },
    { id: 'audio', label: 'Audio Forensics', icon: Mic },
    { id: 'document', label: 'Document & PDF', icon: FileText },
    { id: 'scam', label: 'Scam Intelligence', icon: GlobeLock },
    { id: 'provenance', label: 'Content Provenance', icon: Fingerprint },
    { id: 'cases', label: 'Cases & Reports', icon: FolderKanban },
    { id: 'governance', label: 'AI Governance', icon: Cpu },
    { id: 'jarvis', label: 'JARVIS Command', icon: Bot },
  ];

  const handleSelectEvidenceAndOpen = (id: string, modalityModule: PlatformModule) => {
    setSelectedEvidenceId(id);
    setActiveModule(modalityModule);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-slate-900 border-r border-slate-800 shrink-0">
        <div className="h-16 px-5 border-b border-slate-800 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-base tracking-tight text-slate-100 whitespace-nowrap">
            AegisVerify
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Forensic Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveModule(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* RBAC Role Context */}
        <div className="p-4 border-t border-slate-800 space-y-2 text-xs">
          <div className="text-slate-400">Active RBAC Role</div>
          <select
            aria-label="Select active role"
            value={userRole}
            onChange={(e) => setUserRole(e.target.value as UserRole)}
            className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs"
          >
            <option value="Investigator">Lead Investigator</option>
            <option value="Analyst">Forensic Analyst</option>
            <option value="Admin">Platform Admin</option>
          </select>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-slate-900 border-r border-slate-800 flex flex-col z-10">
            <div className="h-16 px-4 border-b border-slate-800 flex items-center justify-between">
              <span className="font-display font-bold text-base text-slate-100">AegisVerify</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-3 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveModule(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                      isActive ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-slate-900/90 border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-white"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-400 truncate">
                <span>AegisVerify Forensics</span>
                <span aria-hidden="true">/</span>
                <span className="text-slate-200 font-medium">
                  {MODULE_META[activeModule].label}
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-semibold text-slate-100 truncate">
                {MODULE_META[activeModule].subtitle}
              </h1>
            </div>
          </div>

          {activeModule !== 'jarvis' && (
            <button
              type="button"
              onClick={() => setJarvisDrawerOpen((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Bot className="w-4 h-4" />
              {jarvisDrawerOpen ? 'Minimize JARVIS' : 'Ask JARVIS'}
            </button>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {activeModule === 'overview' && (
            <OverviewDashboard
              evidence={evidence}
              cases={cases}
              scamRecords={scamRecords}
              campaigns={campaigns}
              onNavigate={setActiveModule}
              onSelectEvidence={handleSelectEvidenceAndOpen}
              onOpenJarvis={() => setJarvisDrawerOpen(true)}
            />
          )}

          {activeModule === 'upload' && (
            <MultimodalUploadStudio
              existingEvidence={evidence}
              onAddEvidence={handleAddEvidence}
              onOpenEvidence={handleSelectEvidenceAndOpen}
            />
          )}

          {activeModule === 'image' && (
            <ImageForensicsView
              items={evidence.filter((e) => e.modality === 'image')}
              selectedId={selectedEvidenceId}
              onSelect={setSelectedEvidenceId}
              onToggleHumanVerified={handleToggleHumanVerified}
            />
          )}

          {(activeModule === 'video' ||
            activeModule === 'audio' ||
            activeModule === 'document') && (
            <ModalityForensicsView
              mode={activeModule}
              items={evidence.filter((e) => e.modality === activeModule)}
              selectedId={selectedEvidenceId}
              onSelect={setSelectedEvidenceId}
            />
          )}

          {activeModule === 'scam' && (
            <ScamIntelligenceView
              records={scamRecords}
              campaigns={campaigns}
              onAddRecord={(rec) => setScamRecords((prev) => [rec, ...prev])}
            />
          )}

          {(activeModule === 'provenance' || activeModule === 'cases') && (
            <ProvenanceAndCasesView
              mode={activeModule}
              evidence={evidence}
              cases={cases}
              onCreateCase={handleCreateCase}
              onAddCaseNote={handleAddCaseNote}
            />
          )}

          {activeModule === 'governance' && <GovernanceAndArchitectureView />}

          {activeModule === 'jarvis' && (
            <JarvisPanel
              fullScreen
              isOpen
              activeModule={activeModule}
              evidence={evidence}
              cases={cases}
              scamRecords={scamRecords}
              onNavigateModule={setActiveModule}
              onAddScamRecord={(rec) => setScamRecords((prev) => [rec, ...prev])}
              onCreateCase={handleCreateCase}
              onCloseCase={handleCloseCase}
            />
          )}
        </main>
      </div>

      {/* Persistent Floating JARVIS Drawer */}
      {activeModule !== 'jarvis' && (
        <JarvisPanel
          isOpen={jarvisDrawerOpen}
          onClose={() => setJarvisDrawerOpen(false)}
          onExpandFullScreen={() => {
            setJarvisDrawerOpen(false);
            setActiveModule('jarvis');
          }}
          activeModule={activeModule}
          evidence={evidence}
          cases={cases}
          scamRecords={scamRecords}
          onNavigateModule={setActiveModule}
          onAddScamRecord={(rec) => setScamRecords((prev) => [rec, ...prev])}
          onCreateCase={handleCreateCase}
          onCloseCase={handleCloseCase}
        />
      )}
    </div>
  );
}

export default App;
