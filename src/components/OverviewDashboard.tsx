import React from 'react';
import {
  ForensicEvidenceItem,
  InvestigationCase,
  PlatformModule,
  ScamAnalysisRecord,
  ThreatCampaign,
} from '../types/forensics';
import {
  AlertTriangle,
  ArrowUpRight,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Mic,
  ShieldAlert,
  ShieldCheck,
  UploadCloud,
  Video,
} from 'lucide-react';

interface OverviewDashboardProps {
  evidence: ForensicEvidenceItem[];
  cases: InvestigationCase[];
  scamRecords: ScamAnalysisRecord[];
  campaigns: ThreatCampaign[];
  onNavigate: (module: PlatformModule) => void;
  onSelectEvidence: (id: string, modalityModule: PlatformModule) => void;
  onOpenJarvis: () => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  evidence,
  cases,
  scamRecords,
  campaigns,
  onNavigate,
  onSelectEvidence,
  onOpenJarvis,
}) => {
  const suspiciousCount = evidence.filter((e) => e.classification === 'Suspicious').length;
  const verifiedProvenanceCount = evidence.filter(
    (e) => e.provenanceStatus === 'Verified provenance'
  ).length;
  const highRiskScams = scamRecords.filter((s) => s.riskScore >= 61).length;
  const disagreementCount = evidence.filter((e) => e.hasModelDisagreement).length;

  const modalityCounts = {
    image: evidence.filter((e) => e.modality === 'image').length,
    video: evidence.filter((e) => e.modality === 'video').length,
    audio: evidence.filter((e) => e.modality === 'audio').length,
    document: evidence.filter((e) => e.modality === 'document').length,
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Posture Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-semibold text-slate-100">
            Multimodal Forensics & Scam Intelligence Overview
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Unified detection, Explainable AI (XAI), and C2PA provenance inspection across images,
            video, audio, PDFs, and phishing vectors. Demonstration records are explicitly tagged;
            upload any local file to execute live cryptographic and structural forensics.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('upload')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            <UploadCloud className="w-4 h-4" />
            Analyze Media File
          </button>
          <button
            type="button"
            onClick={onOpenJarvis}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            Command JARVIS
          </button>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">Evidence Files Analyzed</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-100">
              {evidence.length}
            </span>
            <span className="text-xs text-slate-400">
              {cases.filter((c) => c.status !== 'CLOSED').length} active cases
            </span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">Flagged Suspicious</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-semibold font-mono tabular-nums text-red-400">
              {suspiciousCount}
            </span>
            <span className="text-xs text-slate-400">
              {disagreementCount} with model disagreement
            </span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">Verified Provenance (C2PA)</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-semibold font-mono tabular-nums text-emerald-400">
              {verifiedProvenanceCount}
            </span>
            <span className="text-xs text-slate-400">Missing C2PA != fake proof</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">High-Risk Scam Vectors</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-semibold font-mono tabular-nums text-amber-400">
              {highRiskScams}
            </span>
            <span className="text-xs text-slate-400">{campaigns.length} tracked campaigns</span>
          </div>
        </div>
      </div>

      {/* Modality Workbench Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            id: 'image' as PlatformModule,
            title: 'Image Forensics',
            desc: 'ELA heatmaps, dHash, EXIF & model disagreement',
            count: modalityCounts.image,
            icon: ImageIcon,
          },
          {
            id: 'video' as PlatformModule,
            title: 'Video Forensics',
            desc: 'Flagged frame timeline & A/V lip-sync drift',
            count: modalityCounts.video,
            icon: Video,
          },
          {
            id: 'audio' as PlatformModule,
            title: 'Audio Forensics',
            desc: 'Waveform segments, vocoder & pitch inspection',
            count: modalityCounts.audio,
            icon: Mic,
          },
          {
            id: 'document' as PlatformModule,
            title: 'Document & PDF',
            desc: 'Incremental %%EOF saves, font & signature check',
            count: modalityCounts.document,
            icon: FileText,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 rounded-xl p-4 text-left transition-colors group"
            >
              <div className="flex items-center justify-between">
                <Icon className="w-4 h-4 text-sky-400" />
                <span className="text-xs font-mono tabular-nums text-slate-400 group-hover:text-slate-200 inline-flex items-center gap-1">
                  {item.count} items
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="mt-3 text-sm font-semibold text-slate-100">{item.title}</div>
              <div className="mt-1 text-xs text-slate-400">{item.desc}</div>
            </button>
          );
        })}
      </div>

      {/* Recent Evidence Queue + Threat Campaigns */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Recent Forensic Evidence & XAI Queue
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Click any item to inspect heatmaps, timelines, provenance, and model reasoning
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('cases')}
              className="text-xs font-medium text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <FolderKanban className="w-3.5 h-3.5" />
              Case Vault
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] font-semibold text-slate-400">
                  <th className="py-2.5 px-4">Evidence</th>
                  <th className="py-2.5 px-4">Modality</th>
                  <th className="py-2.5 px-4 text-right">Risk Score</th>
                  <th className="py-2.5 px-4">Provenance</th>
                  <th className="py-2.5 px-4 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-xs">
                {evidence.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-100">
                        {item.fileName}
                        {item.isDemoSample && (
                          <span className="ml-2 text-[11px] font-mono text-slate-500">
                            · Demo Sample
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                        {item.id} · SHA-256 {item.sha256.slice(0, 12)}…
                      </div>
                    </td>
                    <td className="py-3 px-4 capitalize text-slate-300">{item.modality}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      <span
                        className={`font-semibold ${
                          item.riskScore >= 81
                            ? 'text-red-400'
                            : item.riskScore >= 61
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                        }`}
                      >
                        {item.riskScore}/100 ({item.riskLevel})
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400">{item.provenanceStatus}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectEvidence(item.id, item.modality)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded text-xs text-slate-200 whitespace-nowrap"
                      >
                        Open Workbench
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Threat Intelligence & Active Campaigns */}
        <div className="xl:col-span-5 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Active Threat Campaigns (STIX 2.1)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Cross-case scam patterns & domain clusters
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('scam')}
              className="text-xs font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap"
            >
              Scam Analyzer
            </button>
          </div>
          <div className="divide-y divide-slate-800">
            {campaigns.map((c) => (
              <div key={c.id} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-100 inline-flex items-center gap-1.5">
                    {c.severity === 'Critical' ? (
                      <ShieldAlert className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    )}
                    {c.name}
                  </span>
                  <span className="font-mono text-slate-400 tabular-nums shrink-0">
                    {c.indicatorsCount} IOCs
                  </span>
                </div>
                <div className="text-xs text-slate-400">
                  {c.category} · {c.region} · {c.lastSeen}
                </div>
                <div className="text-[11px] font-mono text-sky-300/90">{c.samplePattern}</div>
              </div>
            ))}
          </div>
          <div className="px-4 py-3 bg-slate-950/60 border-t border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Risk bands calibrated strictly as indicators (0–20 Low · 21–40 Moderate · 41–60
              Elevated · 61–80 High · 81–100 Critical). Human review required.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
