import React, { useRef, useState } from 'react';
import { ForensicEvidenceItem } from '../types/forensics';
import {
  AlertTriangle,
  FileWarning,
  Mic,
  Play,
  ShieldAlert,
  Video,
} from 'lucide-react';

interface ModalityForensicsViewProps {
  mode: 'video' | 'audio' | 'document';
  items: ForensicEvidenceItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export const ModalityForensicsView: React.FC<ModalityForensicsViewProps> = ({
  mode,
  items,
  selectedId,
  onSelect,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [selectedTimestamp, setSelectedTimestamp] = useState<number>(0);

  const active = items.find((i) => i.id === selectedId) ?? items[0];

  if (!active) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center">
        <p className="text-sm font-medium text-slate-200">
          No {mode} evidence files loaded.
        </p>
        <p className="text-xs text-slate-400 mt-1">
          Upload a {mode} file in the Upload Center to inspect headers, signatures, and forensic
          markers.
        </p>
      </div>
    );
  }

  const jumpToVideoTime = (sec: number) => {
    setSelectedTimestamp(sec);
    if (videoRef.current) {
      videoRef.current.currentTime = sec;
    }
  };

  const jumpToAudioTime = (sec: number) => {
    setSelectedTimestamp(sec);
    if (audioRef.current) {
      audioRef.current.currentTime = sec;
      audioRef.current.play().catch(() => {});
    }
  };

  return (
    <div className="space-y-6">
      {/* Selector */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400 capitalize">{mode} Evidence:</span>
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
        <span className="text-xs font-mono text-slate-400 tabular-nums">
          {active.detectedSignature} · SHA-256 {active.sha256.slice(0, 12)}…
        </span>
      </div>

      {/* VIDEO FORENSICS WORKBENCH */}
      {mode === 'video' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-sky-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  Frame-by-Frame Inspection & Suspicious Timeline
                </h2>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                Cursor: {selectedTimestamp.toFixed(1)}s / {active.videoDurationSec ?? 42}s
              </span>
            </div>

            <div className="bg-slate-950 aspect-video flex items-center justify-center relative">
              {active.previewUrl ? (
                <video
                  ref={videoRef}
                  src={active.previewUrl}
                  controls
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-center p-6 space-y-2">
                  <div className="font-mono text-xs text-sky-400">
                    DEMONSTRATION FRAME · t = {selectedTimestamp.toFixed(1)}s
                  </div>
                  <div className="text-sm font-semibold text-slate-100">
                    {active.fileName}
                  </div>
                  <div className="text-xs text-slate-400 max-w-md mx-auto">
                    Click any red-marked timestamp below to inspect facial landmark jitter, blink
                    intervals, and lip-sync viseme drift.
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Red-Marked Suspicious Frame Timeline */}
            <div className="p-4 border-t border-slate-800 space-y-3">
              <div className="text-xs font-semibold text-slate-200">
                Suspicious Frame Timeline (Click red markers to jump)
              </div>
              <div className="relative h-8 bg-slate-950 border border-slate-800 rounded-lg flex items-center px-2">
                <div className="w-full h-1.5 bg-slate-800 rounded-full relative">
                  {(active.videoFrames ?? []).map((frame) => {
                    const leftPct = Math.min(
                      94,
                      Math.max(4, (frame.timestampSec / (active.videoDurationSec ?? 42)) * 100)
                    );
                    return (
                      <button
                        key={frame.timestampSec}
                        type="button"
                        onClick={() => jumpToVideoTime(frame.timestampSec)}
                        style={{ left: `${leftPct}%` }}
                        title={`${frame.label} (${frame.anomalyScore}%)`}
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-5 bg-red-500 hover:bg-red-400 border border-white rounded-xs transition-transform hover:scale-110"
                      />
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                {(active.videoFrames ?? []).map((frame) => (
                  <button
                    key={frame.timestampSec}
                    type="button"
                    onClick={() => jumpToVideoTime(frame.timestampSec)}
                    className={`w-full p-3 rounded-lg border text-left transition-colors flex items-start justify-between gap-3 ${
                      Math.abs(selectedTimestamp - frame.timestampSec) < 0.5
                        ? 'bg-red-950/40 border-red-700'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-100">{frame.label}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {frame.indicators.join(' · ')}
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold text-red-400 shrink-0 tabular-nums">
                      {frame.timestampSec.toFixed(1)}s · {frame.anomalyScore}%
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="xl:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="text-xs text-slate-400">Video & Cross-Modal Assessment</div>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-display font-bold text-red-400">
                {active.classification}
              </span>
              <span className="font-mono text-base font-semibold text-slate-100 tabular-nums">
                {active.riskScore}/100 ({active.riskLevel})
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {active.xai.investigatorExplanation}
            </p>
            <div className="space-y-1.5 pt-2 border-t border-slate-800">
              <div className="text-xs font-semibold text-slate-200">Detected Indicators</div>
              {active.xai.reasons.map((r, i) => (
                <div key={i} className="text-xs text-slate-300 flex items-start gap-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>{r}</span>
                </div>
              ))}
            </div>
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-[11px] text-slate-400">
              <strong className="text-slate-300">Limitations: </strong>
              {active.xai.limitations}
            </div>
          </div>
        </div>
      )}

      {/* AUDIO FORENSICS WORKBENCH */}
      {mode === 'audio' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-sky-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  Waveform & Suspicious Audio Segment Inspector
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                Duration: {active.audioDurationSec ?? 28}s
              </span>
            </div>

            {active.previewUrl && (
              <audio ref={audioRef} src={active.previewUrl} controls className="w-full" />
            )}

            {/* Waveform Visualizer with Red Highlighted Anomaly Zones */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div className="h-32 flex items-end gap-1">
                {(active.audioWaveform ?? [35, 55, 70, 40, 82, 90, 60, 48, 75, 88, 52, 30]).map(
                  (amp, idx, arr) => {
                    const sec = (idx / arr.length) * (active.audioDurationSec ?? 28);
                    const inSuspicious = (active.audioSegments ?? []).some(
                      (seg) => sec >= seg.startSec && sec <= seg.endSec
                    );
                    return (
                      <div
                        key={idx}
                        style={{ height: `${amp}%` }}
                        title={`${sec.toFixed(1)}s · amplitude ${amp}%`}
                        className={`flex-1 rounded-t transition-colors ${
                          inSuspicious ? 'bg-red-500' : 'bg-sky-500/70'
                        }`}
                      />
                    );
                  }
                )}
              </div>
              <div className="mt-2 flex justify-between text-[11px] font-mono text-slate-500">
                <span>00:00</span>
                <span className="text-red-400">Red bars = Flagged Vocoder / Splice Segments</span>
                <span>00:{String(active.audioDurationSec ?? 28).padStart(2, '0')}</span>
              </div>
            </div>

            {/* Suspicious Audio Segments */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-200">
                Timestamped Suspicious Segments
              </div>
              {(active.audioSegments ?? []).length === 0 ? (
                <div className="text-xs text-slate-400">
                  No neural vocoder segments annotated on uploaded clip locally; inspect waveform
                  peaks and header metadata.
                </div>
              ) : (
                active.audioSegments!.map((seg, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => jumpToAudioTime(seg.startSec)}
                    className="w-full p-3 bg-slate-950/70 hover:bg-slate-800/70 border border-slate-800 rounded-lg text-left flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-100 inline-flex items-center gap-1.5">
                        <Play className="w-3 h-3 text-red-400" />
                        {seg.label}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{seg.reason}</div>
                    </div>
                    <span className="font-mono text-xs text-red-400 shrink-0 tabular-nums">
                      {seg.startSec.toFixed(1)}s–{seg.endSec.toFixed(1)}s ({seg.anomalyScore}%)
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="xl:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="text-xs text-slate-400">Voice & Speech Transcript Forensics</div>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-display font-bold text-red-400">
                {active.classification}
              </span>
              <span className="font-mono text-base font-semibold text-slate-100 tabular-nums">
                {active.riskScore}/100
              </span>
            </div>
            {active.audioTranscript && (
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 italic">
                {active.audioTranscript}
              </div>
            )}
            <p className="text-xs text-slate-300 leading-relaxed">
              {active.xai.investigatorExplanation}
            </p>
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-[11px] text-slate-400">
              <strong className="text-slate-300">Limitations: </strong>
              {active.xai.limitations}
            </div>
          </div>
        </div>
      )}

      {/* DOCUMENT & PDF FORENSICS WORKBENCH */}
      {mode === 'document' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileWarning className="w-4 h-4 text-amber-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  PDF Structure, Incremental Saves & Font Audit
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                %%EOF Saves: {active.provenanceDetails.incrementalSaves ?? 1}
              </span>
            </div>

            {active.documentExtractedText && (
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
                <div className="text-[11px] font-semibold text-slate-400">
                  Extracted Document Stream / OCR Preview
                </div>
                <p className="font-mono text-xs text-slate-200 leading-relaxed">
                  {active.documentExtractedText}
                </p>
              </div>
            )}

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-200">
                Structural & Metadata Anomalies
              </div>
              {(active.documentAnomalies ?? []).length === 0 ? (
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg text-xs text-emerald-400">
                  No incremental %%EOF modifications or editor-producer mismatches detected in PDF
                  header.
                </div>
              ) : (
                active.documentAnomalies!.map((anom, i) => (
                  <div
                    key={i}
                    className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          anom.severity === 'High' ? 'text-red-400' : 'text-amber-400'
                        }`}
                      />
                      <div>
                        <div className="text-xs font-semibold text-slate-100">
                          Page {anom.page} · {anom.category}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">{anom.detail}</div>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-semibold shrink-0 ${
                        anom.severity === 'High' ? 'text-red-400' : 'text-amber-400'
                      }`}
                    >
                      {anom.severity}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="xl:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="text-xs text-slate-400">Document Authenticity Assessment</div>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-display font-bold text-amber-400">
                {active.classification}
              </span>
              <span className="font-mono text-base font-semibold text-slate-100 tabular-nums">
                {active.riskScore}/100 ({active.riskLevel})
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800 text-xs">
              <div>
                <div className="text-slate-500">Producer / Software</div>
                <div className="text-slate-200 mt-0.5">
                  {active.provenanceDetails.softwareDetected ?? 'Unknown'}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Signature Status</div>
                <div className="text-amber-400 mt-0.5">{active.provenanceStatus}</div>
              </div>
              <div>
                <div className="text-slate-500">Creation Date</div>
                <div className="font-mono text-slate-300 mt-0.5">
                  {active.provenanceDetails.createdTimestamp ?? 'N/A'}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Modified Date</div>
                <div className="font-mono text-slate-300 mt-0.5">
                  {active.provenanceDetails.modifiedTimestamp ?? 'N/A'}
                </div>
              </div>
            </div>
            <div className="p-3 bg-amber-950/30 border border-amber-800/60 rounded-lg text-[11px] text-amber-200 leading-relaxed">
              <strong>Important Notice:</strong> Document forensics detects structural tampering
              indicators only. Official validity of any certificate, ID, or marks card requires
              verification with the issuing authority.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
