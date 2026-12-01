import React, { useState } from 'react';
import { ScamAnalysisRecord, ThreatCampaign } from '../types/forensics';
import { analyzeScamIndicator } from '../utils/forensicEngine';
import {
  AlertTriangle,
  Globe,
  Link2,
  MessageSquareWarning,
  Network,
  ShieldAlert,
  Wallet,
} from 'lucide-react';

interface ScamIntelligenceViewProps {
  records: ScamAnalysisRecord[];
  campaigns: ThreatCampaign[];
  onAddRecord: (rec: ScamAnalysisRecord) => void;
}

const PRESET_SAMPLES: { label: string; kind: ScamAnalysisRecord['kind']; value: string }[] = [
  {
    label: 'Lookalike Bank Phishing URL',
    kind: 'url',
    value: 'https://hdfcbank-kyc-update.top/verify-pan',
  },
  {
    label: 'WhatsApp Job / UPI Scam',
    kind: 'message',
    value:
      'Congratulations! Daily income work from home part-time job Rs 3500/day. Pay Rs 199 registration via UPI collect request urgently.',
  },
  {
    label: 'Typosquatted Domain + Shortener',
    kind: 'url',
    value: 'http://paypa1-secure-refund.xyz/claim',
  },
];

export const ScamIntelligenceView: React.FC<ScamIntelligenceViewProps> = ({
  records,
  campaigns,
  onAddRecord,
}) => {
  const [kind, setKind] = useState<ScamAnalysisRecord['kind']>('url');
  const [input, setInput] = useState('https://sbi-kyc-update-verify.xyz/login');
  const [latest, setLatest] = useState<ScamAnalysisRecord | null>(records[0] ?? null);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const result = analyzeScamIndicator(input, kind);
    onAddRecord(result);
    setLatest(result);
  };

  return (
    <div className="space-y-6">
      {/* Interactive Scam & Phishing Analyzer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-100">
              URL, Message, Social & UPI Scam Analyzer
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Detects Levenshtein typosquatting, Punycode homographs, URL shorteners, OTP theft
              framing, and UPI collect lures. Risk indicators require independent verification.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'url', label: 'Website / URL', icon: Globe },
                { id: 'message', label: 'SMS / WhatsApp / Email', icon: MessageSquareWarning },
                { id: 'upi', label: 'UPI / Payment Fraud', icon: Wallet },
                { id: 'social', label: 'Social Profile', icon: Link2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setKind(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                    kind === tab.id
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleAnalyze} className="space-y-3">
            <textarea
              rows={3}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste suspicious URL, SMS/WhatsApp message, UPI string, or social handle..."
              className="w-full p-3 text-xs font-mono bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-sky-500"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {PRESET_SAMPLES.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => {
                      setKind(sample.kind);
                      setInput(sample.value);
                    }}
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 rounded"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg whitespace-nowrap"
              >
                Analyze Indicator
              </button>
            </div>
          </form>
        </div>

        {/* Latest Analysis Result */}
        <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          {latest ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-400">Scam Risk Assessment</div>
                  <div className="text-base font-semibold text-slate-100 mt-0.5">
                    {latest.category}
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className={`text-2xl font-mono font-bold tabular-nums ${
                      latest.riskScore >= 81
                        ? 'text-red-400'
                        : latest.riskScore >= 61
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                    }`}
                  >
                    {latest.riskScore}/100
                  </div>
                  <div className="text-xs text-slate-400">{latest.riskLevel} Risk</div>
                </div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg font-mono text-xs text-slate-300 break-all">
                {latest.input}
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-200">
                  Verifiable Risk Indicators
                </div>
                {latest.indicators.map((ind, idx) => (
                  <div key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>{ind}</span>
                  </div>
                ))}
              </div>

              <p className="text-xs text-slate-400 leading-relaxed pt-2 border-t border-slate-800">
                {latest.explanation}
              </p>
            </>
          ) : (
            <div className="text-xs text-slate-400">Submit a URL or message to inspect indicators.</div>
          )}
        </div>
      </div>

      {/* Investigation Relationship Graph + Threat Intelligence Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100 inline-flex items-center gap-2">
              <Network className="w-4 h-4 text-sky-400" />
              Scam Campaign & Entity Relationship Graph
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              Evidence-Linked Correlation
            </span>
          </div>
          <svg
            viewBox="0 0 600 260"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg"
          >
            {/* Edges */}
            <g stroke="#334155" strokeWidth="1.5">
              <line x1="300" y1="130" x2="120" y2="65" />
              <line x1="300" y1="130" x2="480" y2="65" />
              <line x1="300" y1="130" x2="130" y2="205" />
              <line x1="300" y1="130" x2="475" y2="205" />
              <line x1="120" y1="65" x2="130" y2="205" strokeDasharray="4 3" />
            </g>
            {/* Central Campaign Node */}
            <circle cx="300" cy="130" r="34" fill="#0f172a" stroke="#ef4444" strokeWidth="2" />
            <text x="300" y="127" textAnchor="middle" className="fill-slate-100 text-[10px] font-semibold">
              CAMP-01
            </text>
            <text x="300" y="140" textAnchor="middle" className="fill-red-400 text-[9px] font-mono">
              KYC Wave
            </text>

            {/* Satellite Entity Nodes */}
            <g transform="translate(120, 65)">
              <rect x="-78" y="-20" width="156" height="40" rx="6" fill="#0f172a" stroke="#0284c7" />
              <text x="0" y="-2" textAnchor="middle" className="fill-sky-300 text-[10px] font-mono">
                sbi-kyc-update-verify.xyz
              </text>
              <text x="0" y="12" textAnchor="middle" className="fill-slate-400 text-[9px]">
                Lookalike Domain
              </text>
            </g>

            <g transform="translate(480, 65)">
              <rect x="-78" y="-20" width="156" height="40" rx="6" fill="#0f172a" stroke="#f59e0b" />
              <text x="0" y="-2" textAnchor="middle" className="fill-amber-300 text-[10px] font-mono">
                EV-2026-0835 (.wav)
              </text>
              <text x="0" y="12" textAnchor="middle" className="fill-slate-400 text-[9px]">
                Cloned OTP Voice Script
              </text>
            </g>

            <g transform="translate(130, 205)">
              <rect x="-78" y="-20" width="156" height="40" rx="6" fill="#0f172a" stroke="#64748b" />
              <text x="0" y="-2" textAnchor="middle" className="fill-slate-200 text-[10px] font-mono">
                bit.ly/upd-bill
              </text>
              <text x="0" y="12" textAnchor="middle" className="fill-slate-400 text-[9px]">
                Shortener Redirect
              </text>
            </g>

            <g transform="translate(475, 205)">
              <rect x="-78" y="-20" width="156" height="40" rx="6" fill="#0f172a" stroke="#10b981" />
              <text x="0" y="-2" textAnchor="middle" className="fill-emerald-300 text-[10px] font-mono">
                CASE-105
              </text>
              <text x="0" y="12" textAnchor="middle" className="fill-slate-400 text-[9px]">
                Linked Investigation
              </text>
            </g>
          </svg>
          <p className="text-[11px] text-slate-400">
            Graph edges represent shared indicator matches only and do not independently establish a
            common threat actor.
          </p>
        </div>

        {/* History & Threat Feed Table */}
        <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-800">
            <h3 className="text-sm font-semibold text-slate-100">
              Recent Scam Detections & STIX Indicators
            </h3>
          </div>
          <div className="divide-y divide-slate-800 max-h-[300px] overflow-y-auto">
            {records.map((rec) => (
              <div key={rec.id} className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-100 flex items-center gap-2">
                    <AlertTriangle
                      className={`w-3.5 h-3.5 shrink-0 ${
                        rec.riskScore >= 61 ? 'text-red-400' : 'text-amber-400'
                      }`}
                    />
                    <span>{rec.category}</span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 truncate mt-1">
                    {rec.input}
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-slate-200 shrink-0 tabular-nums">
                  {rec.riskScore}/100
                </span>
              </div>
            ))}
            {campaigns.map((camp) => (
              <div key={camp.id} className="p-4 bg-slate-950/40 flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-sky-300">{camp.name}</div>
                  <div className="text-[11px] font-mono text-slate-500 mt-0.5">{camp.stixId}</div>
                </div>
                <span className="font-mono text-xs text-slate-400 shrink-0">{camp.region}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
