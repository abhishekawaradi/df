import React, { useState } from 'react';
import { AI_MODEL_CARDS, FEATURE_TRACKER } from '../data/forensicSeedData';
import {
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  FileCode2,
  Layers,
  Lock,
  ShieldAlert,
} from 'lucide-react';

type GovTab = 'models' | 'architecture' | 'api_jarvis' | 'threat_datasets';

export const GovernanceAndArchitectureView: React.FC = () => {
  const [tab, setTab] = useState<GovTab>('models');

  return (
    <div className="space-y-6">
      {/* Sub-navigation Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-2 flex flex-wrap gap-1.5">
        {[
          { id: 'models' as GovTab, label: 'AI Model Cards & Tracker', icon: Cpu },
          { id: 'architecture' as GovTab, label: '12-Division Architecture & ER Schema', icon: Database },
          { id: 'api_jarvis' as GovTab, label: 'API Spec & JARVIS Permissions', icon: FileCode2 },
          { id: 'threat_datasets' as GovTab, label: 'Threat Model & Datasets', icon: ShieldAlert },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'models' && (
        <>
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-display font-semibold text-slate-100">
                  AI Model Governance & Trust Registry
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Transparent dataset provenance, calibration status, known limitations, and honest
                  implementation scope per model
                </p>
              </div>
              <span className="text-xs font-mono text-slate-400">NIST AI RMF Aligned</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] font-semibold text-slate-400">
                    <th className="py-2.5 px-4">Model / Pipeline</th>
                    <th className="py-2.5 px-4">Modality</th>
                    <th className="py-2.5 px-4">Benchmark Datasets</th>
                    <th className="py-2.5 px-4">Calibration & Metrics</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-xs">
                  {AI_MODEL_CARDS.map((card) => (
                    <tr key={card.id} className="hover:bg-slate-800/30 align-top">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-100">{card.name}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{card.architecture}</div>
                        <div className="text-[11px] text-amber-300/90 mt-1">
                          Limitation: {card.limitations}
                        </div>
                      </td>
                      <td className="py-3 px-4 capitalize font-mono text-slate-300">{card.modality}</td>
                      <td className="py-3 px-4 text-slate-300">{card.datasets.join(', ')}</td>
                      <td className="py-3 px-4 text-slate-300">
                        <div>{card.calibrationStatus}</div>
                        <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                          P: {card.precision} · R: {card.recall}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {card.implementationStatus === 'IMPLEMENTED' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            IMPLEMENTED
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
                            <Clock className="w-3.5 h-3.5" />
                            PLANNED
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-800">
              <h3 className="text-sm font-semibold text-slate-100 inline-flex items-center gap-2">
                <Layers className="w-4 h-4 text-sky-400" />
                Feature-by-Feature Implementation Tracker
              </h3>
            </div>
            <div className="divide-y divide-slate-800 text-xs">
              {FEATURE_TRACKER.map((item) => (
                <div key={item.module} className="px-5 py-2.5 flex items-center justify-between gap-3">
                  <span className="text-slate-200">{item.module}</span>
                  <span
                    className={`font-mono text-[11px] font-semibold shrink-0 ${
                      item.status === 'IMPLEMENTED' ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {tab === 'architecture' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-display font-semibold text-slate-100">
              12-Division Master System Architecture
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {[
                '01. Multimodal Forensics Engine',
                '02. Scam & Fraud Intelligence',
                '03. Explainable AI (XAI) Engine',
                '04. Content Provenance (C2PA)',
                '05. JARVIS Central AI & Agents',
                '06. Evidence & Case Management',
                '07. Global Threat Network (STIX)',
                '08. Advanced Digital Forensics Lab',
                '09. Cybersecurity SOC & SOAR',
                '10. AI Governance & Responsible AI',
                '11. AI Research & Benchmark Lab',
                '12. Enterprise & Zero-Trust Infra',
              ].map((div) => (
                <div
                  key={div}
                  className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 font-medium"
                >
                  {div}
                </div>
              ))}
            </div>
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg font-mono text-[11px] text-slate-300 whitespace-pre overflow-x-auto">
{`[React/TypeScript SPA] <-> [Express/FastAPI Gateway]
   |-- /api/jarvis/chat      --> Gemini 4 Tool Orchestrator
   |-- /api/forensics/*      --> Hash + Magic-Byte + ELA/XAI
   |-- Target GPU Workers    --> PyTorch (ViT, TimeSformer, AASIST)
   '-- Target Data Layer     --> PostgreSQL + pgvector + MinIO S3`}
            </div>
          </div>

          <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-display font-semibold text-slate-100">
              Normalized Database Entities (ER Blueprint)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {[
                {
                  group: 'Identity & RBAC',
                  tables: 'users, roles, permissions, organizations, user_sessions, mfa_configs, api_keys',
                },
                {
                  group: 'Evidence & Custody',
                  tables: 'investigations, evidence_files, evidence_hashes, chain_of_custody_events, reports, report_signatures',
                },
                {
                  group: 'Forensics & XAI',
                  tables: 'forensic_analyses, model_predictions, ai_explanations, provenance_records, ai_models, model_evaluations',
                },
                {
                  group: 'Scam & JARVIS Audit',
                  tables: 'threat_indicators, scam_campaigns, investigation_graph_edges, jarvis_conversations, tool_executions, audit_logs',
                },
              ].map((er) => (
                <div key={er.group} className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                  <div className="font-semibold text-sky-400">{er.group}</div>
                  <div className="font-mono text-[11px] text-slate-300 mt-1 leading-relaxed">
                    {er.tables}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">
              Large binary evidence objects reside in encrypted S3/MinIO object storage referenced
              by immutable SHA-256 digests in PostgreSQL.
            </p>
          </div>
        </div>
      )}

      {tab === 'api_jarvis' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-base font-display font-semibold text-slate-100">
              Active & Target API Specification
            </h2>
            <div className="divide-y divide-slate-800 text-xs font-mono">
              {[
                { ep: 'GET /api/health', desc: 'Runtime readiness & Gemini configuration check (Live)' },
                { ep: 'POST /api/jarvis/chat', desc: 'JARVIS conversational + function calling (Live)' },
                { ep: 'POST /api/forensics/corroborate', desc: 'Multimodal XAI review via Gemini (Live)' },
                { ep: 'POST /api/v1/evidence/upload', desc: 'Target S3 multipart + ClamAV + Celery queue (Planned)' },
                { ep: 'GET /api/v1/reports/{id}/verify', desc: 'Public signature verification endpoint (Planned)' },
              ].map((row) => (
                <div key={row.ep} className="py-2.5">
                  <div className="text-sky-400 font-semibold">{row.ep}</div>
                  <div className="font-sans text-slate-400 mt-0.5">{row.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-base font-display font-semibold text-slate-100 inline-flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-400" />
              JARVIS Tool-Calling Permission Matrix
            </h2>
            <div className="divide-y divide-slate-800 text-xs">
              {[
                {
                  tool: 'navigate_module / list_investigations',
                  policy: 'Direct Execution · Read-only / UI navigation',
                },
                {
                  tool: 'analyze_scam_indicator',
                  policy: 'Direct Execution · Bounded heuristic + Gemini analysis',
                },
                {
                  tool: 'create_investigation_case',
                  policy: 'RBAC Authorized · Logged to chain-of-custody',
                },
                {
                  tool: 'request_sensitive_action (CLOSE_CASE / EXPORT / QUARANTINE)',
                  policy: 'Explicit Human Confirmation Gate Required',
                },
              ].map((item) => (
                <div key={item.tool} className="py-2.5">
                  <div className="font-mono text-slate-100">{item.tool}</div>
                  <div className="text-slate-400 mt-0.5">{item.policy}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'threat_datasets' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-base font-display font-semibold text-slate-100">
              Security & Privacy Threat Model
            </h2>
            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <strong className="text-slate-100">Prompt Injection Defense:</strong> Uploaded
                documents, URLs, and messages are wrapped as untrusted evidence data; JARVIS has zero
                shell or raw SQL tools.
              </div>
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <strong className="text-slate-100">Secret Isolation:</strong> API keys stay in
                server-side `process.env` only and are never returned to the client bundle.
              </div>
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <strong className="text-slate-100">Standards Alignment (Not Accreditation):</strong>{' '}
                Designed around ISO/IEC 27037, NIST AI RMF, C2PA, STIX 2.1, and OWASP ASVS.
              </div>
            </div>
          </div>

          <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-base font-display font-semibold text-slate-100">
              Research Datasets & External Dependencies
            </h2>
            <div className="space-y-2 text-xs text-slate-300">
              <div>
                <span className="font-semibold text-slate-100">Image & Video:</span> FaceForensics++,
                DFDC, Celeb-DF, DFFD, CASIA v2.0, Columbia Splicing (licensed research use, strict
                train/val/test separation).
              </div>
              <div>
                <span className="font-semibold text-slate-100">Audio:</span> ASVspoof, WaveFake,
                FakeAVCeleb.
              </div>
              <div>
                <span className="font-semibold text-slate-100">Scam & Threat Feeds:</span> PhishTank,
                URLhaus, SMS Spam Collection, CIC-IDS.
              </div>
              <div className="pt-2 border-t border-slate-800 text-slate-400">
                <strong className="text-slate-200">External Infra Required for Full Scale:</strong>{' '}
                NVIDIA GPU worker nodes (PyTorch/FFmpeg/Librosa), PostgreSQL + pgvector, Redis +
                Celery, MinIO/S3, and optional VirusTotal / TAXII feed keys.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
