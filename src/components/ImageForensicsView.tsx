import React, { useState } from 'react';
import { ForensicEvidenceItem } from '../types/forensics';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  GitCompare,
  Layers,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';

interface ImageForensicsViewProps {
  items: ForensicEvidenceItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggleHumanVerified: (id: string) => void;
}

export const ImageForensicsView: React.FC<ImageForensicsViewProps> = ({
  items,
  selectedId,
  onSelect,
  onToggleHumanVerified,
}) => {
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [heatmapOpacity, setHeatmapOpacity] = useState(68);
  const [activeRegionId, setActiveRegionId] = useState<string | null>(null);
  const [audienceMode, setAudienceMode] = useState<'investigator' | 'nontechnical'>('investigator');

  const active = items.find((i) => i.id === selectedId) ?? items[0];

  if (!active) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center">
        <p className="text-sm font-medium text-slate-200">No image evidence in vault yet.</p>
        <p className="text-xs text-slate-400 mt-1">
          Upload a JPG, PNG, or WEBP image in the Upload Center to generate ELA heatmaps and XAI
          explanations.
        </p>
      </div>
    );
  }

  const activeRegion = active.regions?.find((r) => r.id === activeRegionId) ?? active.regions?.[0];

  return (
    <div className="space-y-6">
      {/* Evidence Selector Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400">Image Evidence:</span>
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                item.id === active.id
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              {item.fileName}
            </button>
          ))}
        </div>
        <div className="text-xs font-mono text-slate-400 tabular-nums">
          dHash: {active.perceptualHash ?? 'N/A'} · {active.detectedSignature}
        </div>
      </div>

      {/* Main Inspection Grid: Visual + Heatmap (7 cols) vs XAI & Multi-Model (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Manipulation Localization & Error Level Analysis (ELA)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {active.isDemoSample
                  ? 'Illustrative demonstration frame · Click highlighted regions to inspect'
                  : 'Live pixel-level JPEG re-compression heatmap generated in browser'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowHeatmap((v) => !v)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  showHeatmap
                    ? 'bg-red-950/60 border-red-700 text-red-200'
                    : 'bg-slate-800 border-slate-700 text-slate-300'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {showHeatmap ? 'Heatmap On' : 'Original Only'}
              </button>
              {showHeatmap && (
                <label className="inline-flex items-center gap-2 text-[11px] text-slate-400">
                  <span>Opacity</span>
                  <input
                    type="range"
                    min="15"
                    max="95"
                    value={heatmapOpacity}
                    onChange={(e) => setHeatmapOpacity(parseInt(e.target.value, 10))}
                    className="w-20 accent-sky-500"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Visual Inspection Canvas */}
          <div className="relative bg-slate-950 aspect-[4/3] w-full flex items-center justify-center overflow-hidden">
            {active.previewUrl ? (
              <img
                src={active.previewUrl}
                alt={active.fileName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            ) : (
              /* Structured SVG Demonstration Forensic Subject Frame */
              <svg viewBox="0 0 640 480" className="w-full h-full">
                <defs>
                  <linearGradient id="bg-studio" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1e293b" />
                    <stop offset="100%" stopColor="#0f172a" />
                  </linearGradient>
                  <radialGradient id="heat-spot-1" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity="0.88" />
                    <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.48" />
                    <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect width="640" height="480" fill="url(#bg-studio)" />
                {/* Architectural Press Backdrop Grid */}
                <g stroke="#334155" strokeWidth="1" opacity="0.45">
                  <line x1="80" y1="0" x2="80" y2="480" />
                  <line x1="560" y1="0" x2="560" y2="480" />
                  <line x1="0" y1="120" x2="640" y2="120" />
                </g>
                {/* Silhouette Subject for Demonstration Inspection */}
                <path
                  d="M 190 480 C 195 360, 240 325, 320 325 C 400 325, 445 360, 450 480 Z"
                  fill="#334155"
                />
                <path d="M 275 305 L 365 305 L 355 345 L 285 345 Z" fill="#475569" />
                <ellipse cx="320" cy="210" rx="76" ry="96" fill="#64748b" />
                <path
                  d="M 244 195 C 244 125, 396 125, 396 195 C 385 150, 255 150, 244 195 Z"
                  fill="#1e293b"
                />
                <circle cx="290" cy="200" r="7" fill="#0f172a" />
                <circle cx="350" cy="200" r="7" fill="#0f172a" />
                <path
                  d="M 295 250 Q 320 262 345 250"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {showHeatmap && (
                  <g style={{ opacity: heatmapOpacity / 100 }}>
                    <ellipse cx="320" cy="255" rx="95" ry="62" fill="url(#heat-spot-1)" />
                    <circle cx="235" cy="185" r="56" fill="url(#heat-spot-1)" />
                  </g>
                )}
              </svg>
            )}

            {/* Real Computed ELA Heatmap Layer for Uploaded Images */}
            {active.previewUrl && active.heatmapUrl && showHeatmap && (
              <img
                src={active.heatmapUrl}
                alt="Error Level Analysis Heatmap"
                style={{ opacity: heatmapOpacity / 100 }}
                className="absolute inset-0 w-full h-full object-contain pointer-events-none mix-blend-screen"
              />
            )}

            {/* Clickable Suspicious Region Bounding Boxes */}
            {showHeatmap &&
              active.regions?.map((reg) => {
                const isSelected = activeRegion?.id === reg.id;
                return (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => setActiveRegionId(reg.id)}
                    style={{
                      left: `${reg.xPct}%`,
                      top: `${reg.yPct}%`,
                      width: `${reg.wPct}%`,
                      height: `${reg.hPct}%`,
                    }}
                    className={`absolute border-2 rounded transition-colors text-left ${
                      isSelected
                        ? 'border-red-400 bg-red-500/15'
                        : 'border-amber-400/80 hover:border-red-400 bg-amber-500/5'
                    }`}
                  >
                    <span className="inline-block bg-slate-950/90 text-[10px] font-mono text-white px-1.5 py-0.5 rounded-br">
                      {reg.label}
                    </span>
                  </button>
                );
              })}
          </div>

          {/* Selected Region Detail */}
          {activeRegion && (
            <div className="px-4 py-3 bg-slate-950/70 border-t border-slate-800 flex items-start gap-2.5 text-xs">
              <Eye className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-100">{activeRegion.label}</span>
                <span className="text-slate-500 mx-1.5">·</span>
                <span className="text-slate-300">{activeRegion.reason}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Explainable AI (XAI) & Multi-Model Disagreement */}
        <div className="xl:col-span-5 space-y-5">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-slate-400">Image Forensic Assessment</div>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span
                    className={`text-xl font-display font-bold ${
                      active.riskScore >= 65
                        ? 'text-red-400'
                        : active.riskScore >= 38
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                    }`}
                  >
                    {active.classification}
                  </span>
                  <span className="font-mono text-base font-semibold tabular-nums text-slate-200">
                    {active.riskScore}/100
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Illustrative forensic risk score — not verified proof of fraud
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleHumanVerified(active.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  active.xai.humanVerified
                    ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
                    : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                {active.xai.humanVerified ? 'Human Verified' : 'Mark Reviewed'}
              </button>
            </div>

            {/* Audience Switcher */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <span className="text-xs font-semibold text-slate-200">Explainable AI Summary</span>
              <div className="flex items-center gap-1 p-0.5 bg-slate-950 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => setAudienceMode('investigator')}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md ${
                    audienceMode === 'investigator'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Investigator View
                </button>
                <button
                  type="button"
                  onClick={() => setAudienceMode('nontechnical')}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md ${
                    audienceMode === 'nontechnical'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Plain Language
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {audienceMode === 'investigator'
                ? active.xai.investigatorExplanation
                : active.xai.nonTechnicalExplanation}
            </p>

            {/* Reasons Identified */}
            <div className="space-y-1.5 pt-2">
              <div className="text-xs font-semibold text-slate-200">Forensic Indicators</div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {active.xai.reasons.map((r, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Known Limitations */}
            <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg text-[11px] text-slate-400 leading-relaxed">
              <span className="font-semibold text-slate-300">Model Limitations: </span>
              {active.xai.limitations}
            </div>
          </div>

          {/* Multi-Model Comparison & Disagreement Reporting */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-100 inline-flex items-center gap-2">
                <GitCompare className="w-4 h-4 text-sky-400" />
                Multi-Model Ensemble Comparison
              </h3>
              {active.hasModelDisagreement && (
                <span className="text-[11px] font-semibold text-amber-400 inline-flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Model Disagreement Surfaced
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              {active.modelPredictions.map((m) => (
                <div key={m.modelName} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">
                      {m.modelName}{' '}
                      <span className="font-mono text-[11px] text-slate-500">{m.modelVersion}</span>
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-slate-100">
                      {m.scorePct}% ({m.verdict})
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        m.scorePct >= 65
                          ? 'bg-red-500'
                          : m.scorePct >= 40
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                      }`}
                      style={{ width: `${m.scorePct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-400">{m.focus}</div>
                </div>
              ))}
            </div>

            {/* Metadata & Provenance Quick Facts */}
            <div className="pt-3 border-t border-slate-800 grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <span className="text-slate-500">Provenance: </span>
                <span className="text-slate-200">{active.provenanceStatus}</span>
              </div>
              <div>
                <span className="text-slate-500">Software: </span>
                <span className="text-slate-200">
                  {active.provenanceDetails.softwareDetected ?? 'None detected'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
