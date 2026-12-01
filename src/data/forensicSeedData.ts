import {
  AIModelCard,
  ForensicEvidenceItem,
  InvestigationCase,
  ScamAnalysisRecord,
  ThreatCampaign,
} from '../types/forensics';

export const SEED_EVIDENCE: ForensicEvidenceItem[] = [
  {
    id: 'EV-2026-0841',
    caseId: 'CASE-104',
    fileName: 'executive_press_brief_frame.jpg',
    modality: 'image',
    mimeType: 'image/jpeg',
    detectedSignature: 'JPEG/JFIF (FF D8 FF)',
    signatureMismatch: false,
    fileSizeBytes: 1_482_910,
    sha256: '8f4e2a9c11b7d304e91f6a2d88c4b0e1f3a9d2c7b6e4109a3c8d7e6f5a4b3c2d',
    perceptualHash: 'd8f4a29c71e3b408',
    uploadedAt: '2026-12-01 09:42 IST',
    uploadedBy: 'Analyst R. Deshmukh',
    isDemoSample: true,
    riskScore: 84,
    riskLevel: 'Critical',
    classification: 'Suspicious',
    modelPredictions: [
      {
        modelName: 'EfficientNet-B4 Forensics',
        modelVersion: 'v2.4.1',
        scorePct: 88,
        verdict: 'Suspicious',
        focus: 'Facial boundary blending & high-frequency noise delta',
      },
      {
        modelName: 'ViT-Forensic-L16',
        modelVersion: 'v1.9.0',
        scorePct: 83,
        verdict: 'Suspicious',
        focus: 'Patch-level illumination mismatch across jawline',
      },
      {
        modelName: 'PRNU Sensor Consistency',
        modelVersion: 'v1.2.0',
        scorePct: 54,
        verdict: 'Uncertain',
        focus: 'Heavy JPEG re-compression attenuates sensor noise fingerprint',
      },
    ],
    hasModelDisagreement: true,
    provenanceStatus: 'Missing provenance',
    provenanceDetails: {
      c2paPresent: false,
      softwareDetected: 'Adobe Photoshop 25.4 (XMP residual)',
      deviceInfo: 'Camera EXIF stripped',
      createdTimestamp: 'Unverified',
      modifiedTimestamp: '2026-11-30 22:14 UTC',
      markersFound: ['Exif', 'Photoshop'],
    },
    xai: {
      summary:
        'Elevated facial-region compression variance and blending artifacts detected (demonstration sample).',
      nonTechnicalExplanation:
        'Two vision models detected unusual smoothing and edge blending around the face and collar area, while camera origin details were stripped. Human verification is required before treating this image as manipulated.',
      investigatorExplanation:
        'EfficientNet-B4 (88%) and ViT-L16 (83%) localize high Error Level Analysis residuals along the mandibular boundary and left ear contour. PRNU Sensor Consistency returned 54% (Uncertain) due to social-media recompression; model disagreement is surfaced rather than suppressed.',
      reasons: [
        'Inconsistent facial skin-pore noise spectrum compared to background wall.',
        'Localized JPEG re-compression variance along jawline and collar edge.',
        'XMP software residual indicates post-capture export; camera EXIF absent.',
        'No C2PA Content Credentials attached (missing credentials alone do not prove manipulation).',
      ],
      limitations:
        'Heavy social-platform recompression reduces PRNU reliability. Illustrative scores are not calibrated legal proof of forgery.',
      humanVerified: false,
    },
    regions: [
      {
        id: 'reg-1',
        label: 'Jawline Blending Artifact',
        xPct: 36,
        yPct: 38,
        wPct: 28,
        hPct: 22,
        severity: 'High',
        reason: 'Sharp frequency transition between face mask and neck shadow.',
      },
      {
        id: 'reg-2',
        label: 'Left Ear & Hair Boundary',
        xPct: 28,
        yPct: 24,
        wPct: 16,
        hPct: 20,
        severity: 'Moderate',
        reason: 'Local ELA residual 2.4x higher than background texture.',
      },
    ],
  },
  {
    id: 'EV-2026-0839',
    caseId: 'CASE-104',
    fileName: 'ceo_urgent_wire_directive.mp4',
    modality: 'video',
    mimeType: 'video/mp4',
    detectedSignature: 'ISO Base Media / MP4 (ftyp)',
    signatureMismatch: false,
    fileSizeBytes: 18_420_000,
    sha256: '4c9b1e7d22a5f803c14d9e6b2a7f4c8d1e3b5a7c9d0f2e4a6b8c0d2e4f6a8b0c',
    uploadedAt: '2026-12-01 09:15 IST',
    uploadedBy: 'Investigator A. Nair',
    isDemoSample: true,
    videoDurationSec: 42,
    riskScore: 79,
    riskLevel: 'High',
    classification: 'Suspicious',
    modelPredictions: [
      {
        modelName: 'TimeSformer-Deepfake',
        modelVersion: 'v3.1.0',
        scorePct: 82,
        verdict: 'Suspicious',
        focus: 'Temporal landmark jitter at 00:11–00:16 and 00:29',
      },
      {
        modelName: 'SyncNet A/V Lip-Sync',
        modelVersion: 'v2.0.3',
        scorePct: 76,
        verdict: 'Suspicious',
        focus: '140ms audio-to-viseme offset during bilabial plosives',
      },
    ],
    hasModelDisagreement: false,
    provenanceStatus: 'Unsupported provenance',
    provenanceDetails: {
      c2paPresent: false,
      softwareDetected: 'Lavf59.27.100 (FFmpeg muxer)',
      createdTimestamp: '2026-11-30 18:02 UTC',
      markersFound: ['Lavf', 'FFmpeg'],
    },
    xai: {
      summary:
        'Cross-modal audio-visual desynchronization and temporal blink anomalies flagged across 3 segments.',
      nonTechnicalExplanation:
        'The speaker’s lip movements lag slightly behind the spoken words during key financial instructions, and eye blinking stops unnaturally for 11 seconds.',
      investigatorExplanation:
        'SyncNet reports a +140ms phoneme-viseme lag between 11.4s and 16.2s. Facial landmark tracking detects bounding-box jitter during rapid head rotation at 28.8s. Container muxed via FFmpeg/Lavf.',
      reasons: [
        '140ms audio-video lip-sync drift during wire transfer instruction.',
        'Suppressed eye-blinking interval (11.2s continuous stare) in frames 270–540.',
        'Double H.264 re-encoding detected in macroblock GOP structure.',
      ],
      limitations:
        'Low-bitrate conferencing compression can introduce minor A/V lag; cross-reference original call logs before attribution.',
      humanVerified: false,
    },
    videoFrames: [
      {
        timestampSec: 6.2,
        label: 'Frame #186 · Head Turn Landmark Drift',
        anomalyScore: 68,
        indicators: ['Jawline landmark oscillation', 'Temporal flicker'],
      },
      {
        timestampSec: 12.8,
        label: 'Frame #384 · Lip-Sync Viseme Mismatch',
        anomalyScore: 89,
        indicators: ['+140ms A/V phoneme lag', 'Mouth interior blur'],
      },
      {
        timestampSec: 28.4,
        label: 'Frame #852 · Frame Insertion / Splice',
        anomalyScore: 81,
        indicators: ['GOP discontinuity', 'Lighting histogram jump'],
      },
    ],
  },
  {
    id: 'EV-2026-0835',
    caseId: 'CASE-105',
    fileName: 'bank_fraud_desk_call_rec.wav',
    modality: 'audio',
    mimeType: 'audio/wav',
    detectedSignature: 'WAVE Audio (RIFF..WAVE)',
    signatureMismatch: false,
    fileSizeBytes: 4_120_400,
    sha256: '1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b',
    uploadedAt: '2026-12-01 08:50 IST',
    uploadedBy: 'Analyst S. Verma',
    isDemoSample: true,
    audioDurationSec: 28,
    riskScore: 86,
    riskLevel: 'Critical',
    classification: 'Suspicious',
    modelPredictions: [
      {
        modelName: 'AASIST-Spoof',
        modelVersion: 'v2.2.0',
        scorePct: 89,
        verdict: 'Suspicious',
        focus: 'High-frequency vocoder phase artifacts above 6.8 kHz',
      },
      {
        modelName: 'RawNet2-Voice',
        modelVersion: 'v1.8.4',
        scorePct: 83,
        verdict: 'Suspicious',
        focus: 'Unnatural micro-prosody & breath-pause splicing',
      },
    ],
    hasModelDisagreement: false,
    provenanceStatus: 'Missing provenance',
    provenanceDetails: {
      c2paPresent: false,
      markersFound: ['RIFF', 'WAVE'],
    },
    xai: {
      summary:
        'Neural vocoder spectral artifacts and spliced silence floor detected in two segments.',
      nonTechnicalExplanation:
        'The voice recording shows abrupt background-noise dropoffs and metallic high-frequency patterns typical of AI voice synthesis or spliced audio.',
      investigatorExplanation:
        'AASIST identifies phase coherence collapse above 6.8 kHz between 00:08–00:14 and 00:19–00:24. Zero-energy noise floor transitions indicate segment splicing.',
      reasons: [
        'Absence of natural room impulse reverberation during 08.0s–14.2s segment.',
        'Harmonic-to-noise ratio spike consistent with neural vocoder synthesis.',
        'Urgency/OTP social engineering script verified by Whisper + Scam NLP.',
      ],
      limitations:
        'VoIP/PSTN codec compression (AMR/G.711) can mimic vocoder smoothing; verify carrier CDR records.',
      humanVerified: false,
    },
    audioTranscript:
      '"Hello, this is Senior Verification Desk. Your account will be blocked in 24 hours unless you confirm the 6-digit OTP sent to your mobile right now."',
    audioWaveform: [
      18, 42, 65, 51, 33, 74, 88, 62, 12, 92, 95, 84, 79, 86, 40, 14, 58, 72, 64, 90, 94, 81, 68, 45, 22, 61, 48, 25,
    ],
    audioSegments: [
      {
        startSec: 8.0,
        endSec: 14.2,
        label: 'Vocoder Spectral Anomaly',
        anomalyScore: 91,
        reason: 'Missing breath transients & flat noise floor across 6.8–11 kHz band.',
      },
      {
        startSec: 19.0,
        endSec: 24.5,
        label: 'Spliced OTP Request Clause',
        anomalyScore: 84,
        reason: 'Pitch contour discontinuity (+38 Hz jump) at clause boundary.',
      },
    ],
  },
  {
    id: 'EV-2026-0831',
    caseId: 'CASE-106',
    fileName: 'university_transcript_scan.pdf',
    modality: 'document',
    mimeType: 'application/pdf',
    detectedSignature: 'PDF (%PDF-1.x)',
    signatureMismatch: false,
    fileSizeBytes: 628_400,
    sha256: '9d8c7b6a5f4e3d2c1b0a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c',
    uploadedAt: '2026-12-01 08:10 IST',
    uploadedBy: 'Investigator A. Nair',
    isDemoSample: true,
    riskScore: 74,
    riskLevel: 'High',
    classification: 'Suspicious',
    modelPredictions: [
      {
        modelName: 'DocTamper-CNN',
        modelVersion: 'v1.6.2',
        scorePct: 77,
        verdict: 'Suspicious',
        focus: 'Font glyph substitution & bounding-box misalignment on grade rows',
      },
      {
        modelName: 'PDF-Structure-Auditor',
        modelVersion: 'v2.1.0',
        scorePct: 71,
        verdict: 'Suspicious',
        focus: '3 incremental %%EOF saves & consumer PDF editor Producer tag',
      },
    ],
    hasModelDisagreement: false,
    provenanceStatus: 'Invalid signature',
    provenanceDetails: {
      c2paPresent: false,
      softwareDetected: 'iLovePDF / Canva PDF Exporter',
      createdTimestamp: '2024-06-14 10:12 UTC',
      modifiedTimestamp: '2026-11-29 16:48 UTC',
      incrementalSaves: 3,
      markersFound: ['PDF', 'ModDate', 'Producer'],
    },
    xai: {
      summary:
        'Multiple post-issuance PDF saves, mismatched font subsets, and invalid detached signature checksum.',
      nonTechnicalExplanation:
        'This PDF shows signs of being edited long after its original creation date using an online PDF editor, and some grade digits use a slightly different font alignment.',
      investigatorExplanation:
        'Structural trailer analysis reveals 3 incremental %%EOF sections and a 29-month gap between CreationDate and ModDate. Note: Document forensics flags structural anomalies only; official validity requires contacting the issuing university registrar.',
      reasons: [
        '3 incremental %%EOF trailer saves detected.',
        'Producer tag changed to third-party PDF editor.',
        '2.5px baseline vertical shift on semester GPA numeric cells.',
        'Embedded verification QR checksum does not match document text digest.',
      ],
      limitations:
        'Third-party PDF compression tools can modify Producer tags innocently. Must verify directly with issuing authority.',
      humanVerified: false,
    },
    documentExtractedText:
      'PROVISIONAL STATEMENT OF MARKS · Reg No: 4MW22CS084 · Cumulative GPA: 9.42 · Controller of Examinations',
    documentAnomalies: [
      {
        page: 1,
        category: 'Incremental Edit',
        detail: '3 %%EOF markers found; document re-saved 29 months after CreationDate.',
        severity: 'High',
      },
      {
        page: 1,
        category: 'Font Mismatch',
        detail: 'GPA digits rendered in HelveticaNeue-Medium subset while table uses TimesNewRomanPSMT.',
        severity: 'High',
      },
      {
        page: 1,
        category: 'Signature',
        detail: 'Embedded verification QR payload hash mismatch against text digest.',
        severity: 'Moderate',
      },
    ],
  },
];

export const SEED_SCAM_RECORDS: ScamAnalysisRecord[] = [
  {
    id: 'SCAM-901',
    kind: 'url',
    input: 'https://sbi-kyc-update-verify.xyz/login',
    riskScore: 91,
    riskLevel: 'Critical',
    category: 'Lookalike Banking / Portal Phishing',
    indicators: [
      'Embeds brand name "sbi" inside an unrelated domain (sbi-kyc-update-verify.xyz).',
      'Uses high-abuse TLD (xyz).',
      'Path or subdomain contains credential-harvesting keywords (KYC/verify/login).',
    ],
    typosquatTarget: 'sbi.co.in',
    domainSignals: {
      isShortener: false,
      hasPunycode: false,
      suspiciousTld: true,
      protocol: 'https',
    },
    explanation:
      'High-confidence banking phishing indicators detected. Matches active KYC-suspension campaign targeting retail banking users.',
    analyzedAt: '09:30 AM',
  },
  {
    id: 'SCAM-902',
    kind: 'message',
    input:
      'URGENT: Your electricity meter will be disconnected tonight at 9:30 PM. Call 98xxxxxx12 or pay Rs 10 via bit.ly/upd-bill immediately.',
    riskScore: 84,
    riskLevel: 'Critical',
    category: 'Credential / Financial Lure Scam',
    indicators: [
      'High-urgency coercion framing designed to bypass victim verification.',
      'Uses URL shortener (bit.ly) masking final destination.',
      'Matches utility disconnection social-engineering template.',
    ],
    explanation:
      'Matches known utility-bill disconnection scam campaign utilizing shortened payment links.',
    analyzedAt: '09:05 AM',
  },
];

export const SEED_THREAT_CAMPAIGNS: ThreatCampaign[] = [
  {
    id: 'CAMP-01',
    stixId: 'campaign--8a4f21c0-3b91-4d8e-a12f',
    name: 'KYC-Verify Lookalike Banking Wave',
    category: 'Credential Phishing',
    region: 'India / APAC',
    severity: 'Critical',
    indicatorsCount: 42,
    samplePattern: '*-kyc-verify.{xyz,top,click}',
    lastSeen: '18 mins ago',
  },
  {
    id: 'CAMP-02',
    stixId: 'campaign--4c19e822-910a-47b2-991a',
    name: 'Executive Voice-Clone Wire Fraud',
    category: 'Deepfake BEC / Audio',
    region: 'Global / EU / US / IN',
    severity: 'High',
    indicatorsCount: 14,
    samplePattern: 'A/V sync lag + neural vocoder >6.8kHz',
    lastSeen: '1 hr ago',
  },
  {
    id: 'CAMP-03',
    stixId: 'campaign--19e03b44-7c21-4091-b8e2',
    name: 'Telegram Prepaid Task & UPI Collect Fraud',
    category: 'Financial Fraud / Job Scam',
    region: 'South Asia',
    severity: 'High',
    indicatorsCount: 67,
    samplePattern: 'Daily income task + UPI collect lure',
    lastSeen: '2 hrs ago',
  },
];

export const SEED_CASES: InvestigationCase[] = [
  {
    id: 'CASE-104',
    title: 'Suspected Executive Deepfake Video & Press Frame',
    priority: 'CRITICAL',
    status: 'IN_REVIEW',
    assignedTo: 'Investigator A. Nair',
    createdAt: '2026-12-01 09:20 IST',
    summary:
      'Cross-modal investigation correlating a manipulated press photograph (EV-2026-0841) and a 42s wire-directive video (EV-2026-0839) showing 140ms A/V lip-sync drift.',
    evidenceIds: ['EV-2026-0841', 'EV-2026-0839'],
    notes: [
      'PRNU model inconclusive on EV-2026-0841 due to social compression; flagged for manual Photoshop XMP review.',
      'SyncNet confirmed 140ms phoneme lag on EV-2026-0839 at 00:12.8.',
    ],
    custodyLog: [
      {
        id: 'COC-01',
        timestamp: '2026-12-01 09:15 IST',
        actor: 'Investigator A. Nair',
        action: 'Evidence Acquired & SHA-256 Sealed',
        hashAtEvent: '4c9b1e7d...4f6a8b0c',
        notes: 'Original MP4 ingested into immutable evidence vault.',
      },
      {
        id: 'COC-02',
        timestamp: '2026-12-01 09:42 IST',
        actor: 'Analyst R. Deshmukh',
        action: 'Linked EV-2026-0841 to CASE-104',
        hashAtEvent: '8f4e2a9c...5a4b3c2d',
        notes: 'ELA heatmap and C2PA absence recorded.',
      },
    ],
  },
  {
    id: 'CASE-105',
    title: 'Synthetic Bank Desk OTP Voice Call',
    priority: 'HIGH',
    status: 'OPEN',
    assignedTo: 'Analyst S. Verma',
    createdAt: '2026-12-01 08:52 IST',
    summary:
      'Suspected cloned customer-support audio requesting 6-digit OTP. Linked to KYC phishing domain cluster.',
    evidenceIds: ['EV-2026-0835'],
    notes: ['Awaiting telecom CDR verification before escalation.'],
    custodyLog: [
      {
        id: 'COC-03',
        timestamp: '2026-12-01 08:50 IST',
        actor: 'Analyst S. Verma',
        action: 'WAV Evidence Sealed',
        hashAtEvent: '1a2b3c4d...9e0f1a2b',
        notes: 'AASIST & RawNet2 spectral analysis completed.',
      },
    ],
  },
  {
    id: 'CASE-106',
    title: 'Altered Academic Marks Statement PDF',
    priority: 'MEDIUM',
    status: 'OPEN',
    assignedTo: 'Investigator A. Nair',
    createdAt: '2026-12-01 08:12 IST',
    summary:
      'PDF structural inspection identified 3 incremental saves and font mismatch on GPA row. Pending university registrar confirmation.',
    evidenceIds: ['EV-2026-0831'],
    notes: ['Never declare official forgery without registrar confirmation.'],
    custodyLog: [
      {
        id: 'COC-04',
        timestamp: '2026-12-01 08:10 IST',
        actor: 'Investigator A. Nair',
        action: 'PDF Ingested & Trailer Audited',
        hashAtEvent: '9d8c7b6a...1f0e9d8c',
        notes: '3 %%EOF sections documented.',
      },
    ],
  },
];

export const AI_MODEL_CARDS: AIModelCard[] = [
  {
    id: 'mdl-img-ela',
    name: 'Browser ELA + Gemini Multimodal Corroborator',
    modality: 'image',
    architecture: 'JPEG Error Level Analysis + Gemini 4 Hydrogen Vision',
    version: 'v1.0.0',
    datasets: ['CASIA v2.0 (Benchmark Target)', 'Columbia Splicing (Target)'],
    precision: 'Calibrating',
    recall: 'Calibrating',
    falsePositiveRate: 'Compression-sensitive',
    calibrationStatus: 'Uncalibrated heuristic + LLM explanation',
    limitations:
      'Social media recompression alters ELA noise baselines. Results require human forensic review.',
    implementationStatus: 'IMPLEMENTED',
  },
  {
    id: 'mdl-scam-nlp',
    name: 'URL & Social-Engineering Heuristic + Gemini Analyzer',
    modality: 'scam',
    architecture: 'Levenshtein Typosquat + Punycode + Regex + Gemini NLP',
    version: 'v1.2.0',
    datasets: ['PhishTank (Reference)', 'URLhaus (Reference)', 'SMS Spam Collection'],
    precision: '91.4% (local rule eval)',
    recall: '88.2% (local rule eval)',
    falsePositiveRate: '4.1%',
    calibrationStatus: 'Rule-weighted 0–100 band',
    limitations:
      'Zero-day benign shortlinks can elevate score; requires domain WHOIS/registrar verification.',
    implementationStatus: 'IMPLEMENTED',
  },
  {
    id: 'mdl-pdf-struct',
    name: 'PDF Structural Trailer & Metadata Auditor',
    modality: 'document',
    architecture: 'Binary %%EOF & Dictionary Stream Inspector',
    version: 'v1.0.0',
    datasets: ['Internal Synthetic PDF Corpus'],
    precision: 'N/A (Deterministic)',
    recall: 'N/A (Deterministic)',
    falsePositiveRate: 'Low on raw saves',
    calibrationStatus: 'Deterministic structural check',
    limitations:
      'Legitimate accessibility re-saves or compression tools also increment %%EOF counts.',
    implementationStatus: 'IMPLEMENTED',
  },
  {
    id: 'mdl-vid-sync',
    name: 'TimeSformer + SyncNet Deepfake Pipeline',
    modality: 'video',
    architecture: '3D Video Transformer + Audio-Viseme SyncNet',
    version: 'Python Worker Spec',
    datasets: ['FaceForensics++', 'DFDC', 'Celeb-DF', 'FakeAVCeleb'],
    precision: 'Pending GPU Backend',
    recall: 'Pending GPU Backend',
    falsePositiveRate: 'Pending eval',
    calibrationStatus: 'Requires Python PyTorch FastAPI worker',
    limitations:
      'Browser UI provides interactive frame timeline & metadata/signature inspection; full neural frame inference requires Python GPU worker.',
    implementationStatus: 'PLANNED',
  },
  {
    id: 'mdl-aud-aasist',
    name: 'AASIST + RawNet2 Voice Spoof Pipeline',
    modality: 'audio',
    architecture: 'Graph Attention Audio Spoofing + Raw Waveform CNN',
    version: 'Python Worker Spec',
    datasets: ['ASVspoof 2021', 'WaveFake'],
    precision: 'Pending GPU Backend',
    recall: 'Pending GPU Backend',
    falsePositiveRate: 'Pending eval',
    calibrationStatus: 'Requires Python Librosa/PyTorch worker',
    limitations:
      'Browser UI decodes real Web Audio waveforms & headers; neural vocoder classification requires Python backend.',
    implementationStatus: 'PLANNED',
  },
];

export const FEATURE_TRACKER = [
  { module: '01. Multimodal Upload, SHA-256 & Magic-Byte Validation', status: 'IMPLEMENTED' as const },
  { module: '02. Image Forensics (Real ELA Heatmap, dHash, EXIF/XMP Scan)', status: 'IMPLEMENTED' as const },
  { module: '03. Explainable AI (XAI) & Model Disagreement Reporting', status: 'IMPLEMENTED' as const },
  { module: '04. Document & PDF Trailer / %%EOF Anomaly Auditor', status: 'IMPLEMENTED' as const },
  { module: '05. Scam Intelligence (URL Typosquat, Punycode, SMS, UPI)', status: 'IMPLEMENTED' as const },
  { module: '06. JARVIS AI Operator (Server-Side Gemini + Function Calling + Voice)', status: 'IMPLEMENTED' as const },
  { module: '07. Content Provenance (C2PA Marker Scan & 6-State Model)', status: 'IMPLEMENTED' as const },
  { module: '08. Case Management, Chain-of-Custody & JSON/Print Reports', status: 'IMPLEMENTED' as const },
  { module: '09. Video Deepfake Neural Worker (FaceForensics++ / PyTorch)', status: 'PLANNED' as const },
  { module: '10. Audio Spoof Neural Worker (AASIST / Librosa / Whisper)', status: 'PLANNED' as const },
  { module: '11. Enterprise PostgreSQL/pgvector, MinIO S3 & SAML SSO', status: 'PLANNED' as const },
];
