export type PlatformModule =
  | 'overview'
  | 'upload'
  | 'image'
  | 'video'
  | 'audio'
  | 'document'
  | 'scam'
  | 'provenance'
  | 'cases'
  | 'governance'
  | 'jarvis';

export type MediaModality = 'image' | 'video' | 'audio' | 'document';

export type RiskLevel = 'Low' | 'Moderate' | 'Elevated' | 'High' | 'Critical';

export type ProvenanceStatus =
  | 'Verified provenance'
  | 'Invalid signature'
  | 'Missing provenance'
  | 'Incomplete provenance'
  | 'Unsupported provenance'
  | 'Unverifiable provenance';

export type UserRole = 'Admin' | 'Investigator' | 'Analyst';

export type JarvisMode = 'PERSONAL' | 'INVESTIGATOR' | 'COMMAND_CENTRE';

export interface ModelPrediction {
  modelName: string;
  modelVersion: string;
  scorePct: number; // 0-100 suspicion score
  verdict: 'Authentic' | 'Uncertain' | 'Suspicious';
  focus: string;
}

export interface SuspiciousRegion {
  id: string;
  label: string;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  severity: 'High' | 'Moderate';
  reason: string;
}

export interface VideoFlaggedFrame {
  timestampSec: number;
  label: string;
  anomalyScore: number;
  indicators: string[];
}

export interface AudioFlaggedSegment {
  startSec: number;
  endSec: number;
  label: string;
  anomalyScore: number;
  reason: string;
}

export interface DocumentAnomaly {
  page: number;
  category: 'Metadata' | 'Incremental Edit' | 'Font Mismatch' | 'Alignment' | 'Signature';
  detail: string;
  severity: 'High' | 'Moderate';
}

export interface ForensicEvidenceItem {
  id: string;
  caseId?: string;
  fileName: string;
  modality: MediaModality;
  mimeType: string;
  detectedSignature: string;
  signatureMismatch: boolean;
  fileSizeBytes: number;
  sha256: string;
  perceptualHash?: string;
  uploadedAt: string;
  uploadedBy: string;
  isDemoSample?: boolean;
  previewUrl?: string;
  heatmapUrl?: string;
  riskScore: number; // 0-100
  riskLevel: RiskLevel;
  classification: 'Likely Authentic' | 'Uncertain — Review' | 'Suspicious';
  modelPredictions: ModelPrediction[];
  hasModelDisagreement: boolean;
  provenanceStatus: ProvenanceStatus;
  provenanceDetails: {
    c2paPresent: boolean;
    signer?: string;
    softwareDetected?: string;
    deviceInfo?: string;
    createdTimestamp?: string;
    modifiedTimestamp?: string;
    incrementalSaves?: number;
    markersFound: string[];
  };
  xai: {
    summary: string;
    nonTechnicalExplanation: string;
    investigatorExplanation: string;
    reasons: string[];
    limitations: string;
    humanVerified: boolean;
  };
  regions?: SuspiciousRegion[];
  videoFrames?: VideoFlaggedFrame[];
  videoDurationSec?: number;
  audioSegments?: AudioFlaggedSegment[];
  audioDurationSec?: number;
  audioTranscript?: string;
  audioWaveform?: number[];
  documentAnomalies?: DocumentAnomaly[];
  documentExtractedText?: string;
}

export interface ScamAnalysisRecord {
  id: string;
  kind: 'url' | 'message' | 'social' | 'upi';
  input: string;
  riskScore: number;
  riskLevel: RiskLevel;
  category: string;
  indicators: string[];
  typosquatTarget?: string;
  domainSignals?: {
    isShortener: boolean;
    hasPunycode: boolean;
    suspiciousTld: boolean;
    protocol: string;
  };
  explanation: string;
  analyzedAt: string;
}

export interface ChainOfCustodyEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  hashAtEvent: string;
  notes: string;
}

export interface InvestigationCase {
  id: string;
  title: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'IN_REVIEW' | 'CLOSED';
  assignedTo: string;
  createdAt: string;
  summary: string;
  evidenceIds: string[];
  custodyLog: ChainOfCustodyEvent[];
  notes: string[];
}

export interface AIModelCard {
  id: string;
  name: string;
  modality: MediaModality | 'scam' | 'provenance';
  architecture: string;
  version: string;
  datasets: string[];
  precision: string;
  recall: string;
  falsePositiveRate: string;
  calibrationStatus: string;
  limitations: string;
  implementationStatus: 'IMPLEMENTED' | 'VERIFIED' | 'PLANNED';
}

export interface ThreatCampaign {
  id: string;
  stixId: string;
  name: string;
  category: string;
  region: string;
  severity: RiskLevel;
  indicatorsCount: number;
  samplePattern: string;
  lastSeen: string;
}

export interface JarvisFunctionCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
}

export interface JarvisMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  toolActions?: string[];
  pendingConfirmation?: {
    actionType: string;
    targetId: string;
    rationale: string;
    resolved?: 'approved' | 'rejected';
  };
}
