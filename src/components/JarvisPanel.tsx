import React, { useEffect, useRef, useState } from 'react';
import {
  ForensicEvidenceItem,
  InvestigationCase,
  JarvisFunctionCall,
  JarvisMessage,
  JarvisMode,
  PlatformModule,
  ScamAnalysisRecord,
} from '../types/forensics';
import { analyzeScamIndicator } from '../utils/forensicEngine';
import {
  AlertTriangle,
  CheckCircle2,
  Maximize2,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

interface JarvisPanelProps {
  fullScreen?: boolean;
  isOpen: boolean;
  onClose?: () => void;
  onExpandFullScreen?: () => void;
  activeModule: PlatformModule;
  evidence: ForensicEvidenceItem[];
  cases: InvestigationCase[];
  scamRecords: ScamAnalysisRecord[];
  onNavigateModule: (mod: PlatformModule) => void;
  onAddScamRecord: (rec: ScamAnalysisRecord) => void;
  onCreateCase: (payload: {
    title: string;
    priority: InvestigationCase['priority'];
    summary: string;
  }) => InvestigationCase;
  onCloseCase: (caseId: string) => void;
}

const QUICK_COMMANDS = [
  'Analyze URL https://sbi-kyc-update-verify.xyz/login',
  'Open Image Forensics workbench',
  'List all active investigations',
  'Create investigation named Deepfake Wire Attempt with HIGH priority',
];

export const JarvisPanel: React.FC<JarvisPanelProps> = ({
  fullScreen = false,
  isOpen,
  onClose,
  onExpandFullScreen,
  activeModule,
  evidence,
  cases,
  scamRecords,
  onNavigateModule,
  onAddScamRecord,
  onCreateCase,
  onCloseCase,
}) => {
  const [mode, setMode] = useState<JarvisMode>('INVESTIGATOR');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [messages, setMessages] = useState<JarvisMessage[]>([
    {
      id: 'jarvis-init',
      role: 'assistant',
      text: 'Good evening. JARVIS (Joint AI Research and Verification Intelligence System) is connected. Give a voice or text command to navigate modules, inspect evidence, analyze phishing indicators, or manage investigation cases.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const speakText = (text: string) => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.slice(0, 320));
    utter.rate = 1.04;
    window.speechSynthesis.speak(utter);
  };

  const toggleVoiceListen = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setMessages((prev) => [
        ...prev,
        {
          id: `sys-${Date.now()}`,
          role: 'system',
          text: 'Browser SpeechRecognition API is unavailable in this browser; please use text command input.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      return;
    }

    if (listening) {
      setListening(false);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    setListening(true);

    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setInput(transcript);
      }
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const executeToolCalls = (
    calls: JarvisFunctionCall[]
  ): {
    actionSummaries: string[];
    pendingConfirmation?: JarvisMessage['pendingConfirmation'];
  } => {
    const actionSummaries: string[] = [];
    let pendingConfirmation: JarvisMessage['pendingConfirmation'] | undefined;

    for (const call of calls) {
      if (call.name === 'navigate_module') {
        const mod = String(call.args.module || 'overview') as PlatformModule;
        const valid: PlatformModule[] = [
          'overview',
          'upload',
          'image',
          'video',
          'audio',
          'document',
          'scam',
          'provenance',
          'cases',
          'governance',
          'jarvis',
        ];
        if (valid.includes(mod)) {
          onNavigateModule(mod);
          actionSummaries.push(`Navigated to ${mod.toUpperCase()} module`);
        }
      } else if (call.name === 'analyze_scam_indicator') {
        const indicator = String(call.args.indicator || '');
        const kind = String(call.args.kind || 'url') as ScamAnalysisRecord['kind'];
        if (indicator) {
          const rec = analyzeScamIndicator(indicator, kind);
          onAddScamRecord(rec);
          onNavigateModule('scam');
          actionSummaries.push(
            `Scam check: ${rec.riskScore}/100 (${rec.riskLevel}) — ${rec.category}`
          );
        }
      } else if (call.name === 'create_investigation_case') {
        const title = String(call.args.title || 'JARVIS Initiated Case');
        const prioRaw = String(call.args.priority || 'HIGH').toUpperCase();
        const priority = (
          ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(prioRaw) ? prioRaw : 'HIGH'
        ) as InvestigationCase['priority'];
        const summary = String(call.args.summary || 'Created via JARVIS command.');
        const created = onCreateCase({ title, priority, summary });
        onNavigateModule('cases');
        actionSummaries.push(`Created investigation ${created.id}: "${created.title}"`);
      } else if (call.name === 'list_investigations') {
        const summary = cases.map((c) => `${c.id} (${c.status})`).join(', ');
        actionSummaries.push(`Retrieved cases: ${summary}`);
      } else if (call.name === 'request_sensitive_action') {
        pendingConfirmation = {
          actionType: String(call.args.actionType || 'CLOSE_CASE'),
          targetId: String(call.args.targetId || cases[0]?.id || 'CASE-104'),
          rationale: String(call.args.rationale || 'Requested by operator command.'),
        };
        actionSummaries.push(`Awaiting human confirmation for ${pendingConfirmation.actionType}`);
      }
    }

    return { actionSummaries, pendingConfirmation };
  };

  const sendCommand = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || loading) return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: JarvisMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: now,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!rawText) setInput('');
    setLoading(true);

    try {
      const resp = await fetch('/api/jarvis/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          mode,
          history: messages.slice(-6).map((m) => ({
            role: m.role === 'user' ? 'user' : 'model',
            text: m.text,
          })),
          contextSummary: {
            activeModule,
            evidenceCount: evidence.length,
            suspiciousCount: evidence.filter((e) => e.classification === 'Suspicious').length,
            recentEvidence: evidence.slice(0, 4).map((e) => ({
              id: e.id,
              fileName: e.fileName,
              modality: e.modality,
              riskScore: e.riskScore,
              provenance: e.provenanceStatus,
              disagreement: e.hasModelDisagreement,
            })),
            cases: cases.map((c) => ({
              id: c.id,
              title: c.title,
              status: c.status,
              priority: c.priority,
            })),
            scamCount: scamRecords.length,
          },
        }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'system',
            text: `JARVIS Service Error (${resp.status}): ${data.error || 'Unable to reach Gemini backend.'}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        return;
      }

      const calls: JarvisFunctionCall[] = Array.isArray(data.functionCalls)
        ? data.functionCalls
        : [];
      const { actionSummaries, pendingConfirmation } = executeToolCalls(calls);

      const replyText =
        (data.reply && String(data.reply).trim()) ||
        (actionSummaries.length > 0
          ? `Executed authorized actions: ${actionSummaries.join('; ')}. Human verification remains active.`
          : 'Command processed.');

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          toolActions: actionSummaries.length > 0 ? actionSummaries : undefined,
          pendingConfirmation,
        },
      ]);

      speakText(replyText);
    } catch (err: unknown) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'system',
          text: `Network error contacting /api/jarvis/chat: ${err instanceof Error ? err.message : 'Unknown error'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleResolveConfirmation = (msgId: string, approved: boolean) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msgId || !m.pendingConfirmation) return m;
        if (approved && m.pendingConfirmation.actionType === 'CLOSE_CASE') {
          onCloseCase(m.pendingConfirmation.targetId);
        }
        return {
          ...m,
          pendingConfirmation: {
            ...m.pendingConfirmation,
            resolved: approved ? 'approved' : 'rejected',
          },
        };
      })
    );
  };

  if (!isOpen && !fullScreen) return null;

  const shellContent = (
    <div
      className={`bg-slate-950 border border-slate-800 flex flex-col overflow-hidden ${
        fullScreen ? 'rounded-xl h-[calc(100vh-8.5rem)]' : 'rounded-2xl h-full shadow-2xl'
      }`}
    >
      {/* Header with Holographic Orb */}
      <div className="px-4 py-3.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 60 60" className="w-10 h-10">
              <circle
                cx="30"
                cy="30"
                r="24"
                fill="none"
                stroke="#0ea5e9"
                strokeWidth="1.5"
                strokeDasharray="10 6"
                className={loading || listening ? 'animate-spin origin-center' : ''}
              />
              <circle
                cx="30"
                cy="30"
                r="16"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.5"
                strokeOpacity="0.65"
              />
              <circle
                cx="30"
                cy="30"
                r={loading ? 9 : listening ? 10 : 7}
                fill={listening ? '#ef4444' : '#38bdf8'}
              />
            </svg>
          </div>
          <div>
            <div className="text-sm font-display font-bold tracking-wide text-slate-100">
              J.A.R.V.I.S. Command Core
            </div>
            <div className="text-[11px] font-mono text-sky-400">
              {loading
                ? 'Executing Multi-Agent Tool Call...'
                : listening
                  ? 'Listening for Voice Command...'
                  : 'Connected · Gemini Function Calling'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="JARVIS Operational Mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as JarvisMode)}
            className="px-2.5 py-1.5 text-[11px] font-medium bg-slate-950 border border-slate-800 rounded-lg text-slate-200"
          >
            <option value="PERSONAL">Personal Assistant</option>
            <option value="INVESTIGATOR">Forensic Investigator</option>
            <option value="COMMAND_CENTRE">Command Centre</option>
          </select>

          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            title="Toggle Text-to-Speech Voice Output"
            className={`p-1.5 rounded-lg border transition-colors ${
              voiceEnabled
                ? 'bg-sky-950 border-sky-700 text-sky-300'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {!fullScreen && onExpandFullScreen && (
            <button
              type="button"
              onClick={onExpandFullScreen}
              title="Open Full Command Centre"
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          )}

          {!fullScreen && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close JARVIS panel"
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Quick Command Suggestions */}
      <div className="px-4 py-2 bg-slate-900/50 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto">
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => sendCommand(cmd)}
            className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-[11px] text-slate-300 whitespace-nowrap shrink-0"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Transcript Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                m.role === 'user'
                  ? 'bg-sky-600 text-white'
                  : m.role === 'system'
                    ? 'bg-red-950/50 border border-red-800 text-red-200'
                    : 'bg-slate-900 border border-slate-800 text-slate-200'
              }`}
            >
              <p className="whitespace-pre-wrap">{m.text}</p>

              {m.toolActions && (
                <div className="mt-2 pt-2 border-t border-slate-800 space-y-1">
                  {m.toolActions.map((act, idx) => (
                    <div
                      key={idx}
                      className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                      <span>{act}</span>
                    </div>
                  ))}
                </div>
              )}

              {m.pendingConfirmation && (
                <div className="mt-2.5 p-2.5 bg-amber-950/40 border border-amber-800 rounded-lg space-y-2">
                  <div className="text-[11px] font-semibold text-amber-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Confirmation Required: {m.pendingConfirmation.actionType} (
                    {m.pendingConfirmation.targetId})
                  </div>
                  <div className="text-[11px] text-amber-100">
                    {m.pendingConfirmation.rationale}
                  </div>
                  {!m.pendingConfirmation.resolved ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleResolveConfirmation(m.id, true)}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold rounded"
                      >
                        Approve Action
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResolveConfirmation(m.id, false)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] rounded"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="text-[11px] font-mono text-slate-300">
                      Operator decision: {m.pendingConfirmation.resolved.toUpperCase()}
                    </div>
                  )}
                </div>
              )}
            </div>
            <span className="text-[10px] font-mono text-slate-500 mt-1 px-1">{m.timestamp}</span>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Input & Voice Command Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendCommand();
        }}
        className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={toggleVoiceListen}
          title="Push-to-Talk Voice Command"
          className={`p-2 rounded-lg border transition-colors shrink-0 ${
            listening
              ? 'bg-red-600 border-red-500 text-white'
              : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white'
          }`}
        >
          {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='Command JARVIS (e.g., "Analyse URL...", "Open Document Forensics")'
          className="flex-1 px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-sky-500"
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-3.5 py-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          Send
        </button>
      </form>
      <div className="px-3 py-1.5 bg-slate-950 border-t border-slate-900 text-[10px] text-slate-500 flex items-center justify-between">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="w-3 h-3 text-emerald-500" />
          JARVIS operates tools under human oversight — not a substitute for forensic verification.
        </span>
      </div>
    </div>
  );

  if (fullScreen) {
    return shellContent;
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 w-[min(440px,calc(100vw-2rem))] h-[min(600px,calc(100vh-6rem))]">
      {shellContent}
    </div>
  );
};
