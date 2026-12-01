import {
  DocumentAnomaly,
  MediaModality,
  ProvenanceStatus,
  RiskLevel,
  ScamAnalysisRecord,
  SuspiciousRegion,
} from '../types/forensics';

export function classifyRiskBand(score: number): RiskLevel {
  if (score <= 20) return 'Low';
  if (score <= 40) return 'Moderate';
  if (score <= 60) return 'Elevated';
  if (score <= 80) return 'High';
  return 'Critical';
}

export async function computeSHA256(buffer: ArrayBuffer): Promise<string> {
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function detectMagicBytes(
  bytes: Uint8Array,
  declaredMime: string,
  fileName: string
): { detectedSignature: string; modality: MediaModality; signatureMismatch: boolean } {
  const hex = (len: number) =>
    Array.from(bytes.slice(0, len))
      .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
      .join(' ');

  const h4 = hex(4);
  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';

  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return {
      detectedSignature: 'JPEG/JFIF (FF D8 FF)',
      modality: 'image',
      signatureMismatch: !['jpg', 'jpeg'].includes(ext) && !declaredMime.includes('jpeg'),
    };
  }
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return {
      detectedSignature: 'PNG (89 50 4E 47)',
      modality: 'image',
      signatureMismatch: ext !== 'png' && !declaredMime.includes('png'),
    };
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return {
      detectedSignature: 'WEBP (RIFF..WEBP)',
      modality: 'image',
      signatureMismatch: ext !== 'webp' && !declaredMime.includes('webp'),
    };
  }
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46
  ) {
    return {
      detectedSignature: 'PDF (%PDF-1.x)',
      modality: 'document',
      signatureMismatch: ext !== 'pdf' && !declaredMime.includes('pdf'),
    };
  }
  if (
    bytes.length >= 12 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    return {
      detectedSignature: 'ISO Base Media / MP4 (ftyp)',
      modality: 'video',
      signatureMismatch: !['mp4', 'mov', 'm4v', 'm4a'].includes(ext),
    };
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x41 &&
    bytes[10] === 0x56 &&
    bytes[11] === 0x45
  ) {
    return {
      detectedSignature: 'WAVE Audio (RIFF..WAVE)',
      modality: 'audio',
      signatureMismatch: ext !== 'wav',
    };
  }
  if (
    (bytes.length >= 3 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) ||
    (bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
  ) {
    return {
      detectedSignature: 'MPEG Audio / MP3 (ID3 / Frame Sync)',
      modality: 'audio',
      signatureMismatch: !['mp3', 'm4a'].includes(ext),
    };
  }

  // Fallback based on MIME or extension
  const fallbackModality: MediaModality = declaredMime.startsWith('video/')
    ? 'video'
    : declaredMime.startsWith('audio/')
      ? 'audio'
      : declaredMime.includes('pdf') || declaredMime.includes('word')
        ? 'document'
        : 'image';

  return {
    detectedSignature: `Unverified Header (${h4})`,
    modality: fallbackModality,
    signatureMismatch: false,
  };
}

export function scanBinaryMarkers(bytes: Uint8Array): {
  c2paPresent: boolean;
  provenanceStatus: ProvenanceStatus;
  softwareDetected?: string;
  markersFound: string[];
} {
  // Inspect up to first 256 KB + last 64 KB for ASCII signatures
  const head = bytes.slice(0, Math.min(bytes.length, 262144));
  const tail =
    bytes.length > 262144 ? bytes.slice(Math.max(0, bytes.length - 65536)) : new Uint8Array(0);
  const decoder = new TextDecoder('latin1');
  const text = decoder.decode(head) + '\n' + decoder.decode(tail);

  const knownTokens = [
    'c2pa',
    'jumb',
    'Exif',
    'Adobe Photoshop',
    'Photoshop',
    'GIMP',
    'Canva',
    'Lavf',
    'FFmpeg',
    'HandBrake',
    'Stable Diffusion',
    'DALL-E',
    'Midjourney',
    'ComfyUI',
    'ElevenLabs',
    'iPhone',
    'Canon',
    'Nikon',
    'Sony',
  ];

  const markersFound = knownTokens.filter((tok) =>
    text.toLowerCase().includes(tok.toLowerCase())
  );

  const c2paPresent = markersFound.some((m) => m.toLowerCase() === 'c2pa' || m.toLowerCase() === 'jumb');
  const softwareDetected = markersFound.find((m) =>
    ['Adobe Photoshop', 'Photoshop', 'GIMP', 'Canva', 'Lavf', 'FFmpeg', 'Stable Diffusion', 'ComfyUI'].includes(m)
  );

  const provenanceStatus: ProvenanceStatus = c2paPresent
    ? 'Incomplete provenance' // Without root certificate store validation in browser, mark incomplete rather than falsely verified
    : 'Missing provenance';

  return {
    c2paPresent,
    provenanceStatus,
    softwareDetected,
    markersFound,
  };
}

export function analyzePdfBytes(bytes: Uint8Array): {
  anomalies: DocumentAnomaly[];
  extractedSnippets: string;
  incrementalSaves: number;
  producer?: string;
  creationDate?: string;
  modDate?: string;
} {
  const decoder = new TextDecoder('latin1');
  const raw = decoder.decode(bytes.slice(0, Math.min(bytes.length, 1_500_000)));

  const eofMatches = raw.match(/%%EOF/g) ?? [];
  const incrementalSaves = eofMatches.length;

  const producerMatch = raw.match(/\/Producer\s*\(([^)]{1,120})\)/);
  const creatorMatch = raw.match(/\/Creator\s*\(([^)]{1,120})\)/);
  const creationMatch = raw.match(/\/CreationDate\s*\(([^)]{1,60})\)/);
  const modMatch = raw.match(/\/ModDate\s*\(([^)]{1,60})\)/);

  const producer = producerMatch?.[1];
  const creationDate = creationMatch?.[1];
  const modDate = modMatch?.[1];

  const anomalies: DocumentAnomaly[] = [];

  if (incrementalSaves > 1) {
    anomalies.push({
      page: 1,
      category: 'Incremental Edit',
      detail: `Detected ${incrementalSaves} %%EOF trailer markers, indicating the PDF was modified and re-saved after initial creation.`,
      severity: 'High',
    });
  }

  if (creationDate && modDate && creationDate !== modDate) {
    anomalies.push({
      page: 1,
      category: 'Metadata',
      detail: `CreationDate (${creationDate}) differs from ModDate (${modDate}).`,
      severity: 'Moderate',
    });
  }

  if (
    producer &&
    /photoshop|illustrator|canva|foxit|pdf-xchange|ilovepdf|sejda/i.test(producer)
  ) {
    anomalies.push({
      page: 1,
      category: 'Font Mismatch',
      detail: `PDF Producer "${producer}" suggests post-export editing software rather than an institutional ERP/registrar generator.`,
      severity: 'High',
    });
  }

  // Extract readable ASCII text blocks inside parentheses
  const textTokens = Array.from(raw.matchAll(/\(([A-Za-z0-9 ,.:;/@#-]{4,80})\)/g))
    .map((m) => m[1])
    .slice(0, 28)
    .join(' · ');

  return {
    anomalies,
    extractedSnippets:
      textTokens ||
      `Producer: ${producer ?? 'Unknown'} · Creator: ${creatorMatch?.[1] ?? 'Unknown'}`,
    incrementalSaves,
    producer,
    creationDate,
    modDate,
  };
}

export function computePerceptualDHash(img: HTMLImageElement): string {
  const canvas = document.createElement('canvas');
  canvas.width = 9;
  canvas.height = 8;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '0000000000000000';
  ctx.drawImage(img, 0, 0, 9, 8);
  const { data } = ctx.getImageData(0, 0, 9, 8);
  let bits = '';
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const idxL = (y * 9 + x) * 4;
      const idxR = (y * 9 + x + 1) * 4;
      const lumL = data[idxL] * 0.299 + data[idxL + 1] * 0.587 + data[idxL + 2] * 0.114;
      const lumR = data[idxR] * 0.299 + data[idxR + 1] * 0.587 + data[idxR + 2] * 0.114;
      bits += lumL > lumR ? '1' : '0';
    }
  }
  let hex = '';
  for (let i = 0; i < 64; i += 4) {
    hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  }
  return hex;
}

export async function generateELAHeatmap(img: HTMLImageElement): Promise<{
  heatmapUrl: string;
  anomalyScore: number;
  regions: SuspiciousRegion[];
}> {
  const w = Math.min(480, img.naturalWidth || 480);
  const h = Math.min(360, img.naturalHeight || 360);

  const origCanvas = document.createElement('canvas');
  origCanvas.width = w;
  origCanvas.height = h;
  const origCtx = origCanvas.getContext('2d');
  if (!origCtx) {
    return { heatmapUrl: '', anomalyScore: 32, regions: [] };
  }
  origCtx.drawImage(img, 0, 0, w, h);

  // Re-encode at 75% JPEG quality to perform real Error Level Analysis
  const recompressedDataUrl = origCanvas.toDataURL('image/jpeg', 0.75);
  const recompImg = new Image();
  await new Promise<void>((resolve) => {
    recompImg.onload = () => resolve();
    recompImg.onerror = () => resolve();
    recompImg.src = recompressedDataUrl;
  });

  const recompCanvas = document.createElement('canvas');
  recompCanvas.width = w;
  recompCanvas.height = h;
  const recompCtx = recompCanvas.getContext('2d');
  if (!recompCtx) {
    return { heatmapUrl: '', anomalyScore: 32, regions: [] };
  }
  recompCtx.drawImage(recompImg, 0, 0, w, h);

  const origData = origCtx.getImageData(0, 0, w, h).data;
  const compData = recompCtx.getImageData(0, 0, w, h).data;

  const heatCanvas = document.createElement('canvas');
  heatCanvas.width = w;
  heatCanvas.height = h;
  const heatCtx = heatCanvas.getContext('2d')!;
  const heatImg = heatCtx.createImageData(w, h);

  // Track 4x4 grid block energy to localize anomalous regions
  const gridCols = 4;
  const gridRows = 4;
  const blockSum = new Float64Array(gridCols * gridRows);
  const blockCount = new Uint32Array(gridCols * gridRows);
  let totalDiff = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const dr = Math.abs(origData[idx] - compData[idx]);
      const dg = Math.abs(origData[idx + 1] - compData[idx + 1]);
      const db = Math.abs(origData[idx + 2] - compData[idx + 2]);
      const diff = Math.min(255, (dr + dg + db) * 4.5);
      totalDiff += diff;

      const gx = Math.min(gridCols - 1, Math.floor((x / w) * gridCols));
      const gy = Math.min(gridRows - 1, Math.floor((y / h) * gridRows));
      blockSum[gy * gridCols + gx] += diff;
      blockCount[gy * gridCols + gx]++;

      // Thermal colormap: blue -> cyan -> amber -> crimson
      const norm = diff / 255;
      let r = 15;
      let g = 23;
      let b = 42;
      if (norm > 0.68) {
        r = 239;
        g = Math.round(68 + (1 - norm) * 180);
        b = 45;
      } else if (norm > 0.38) {
        r = 245;
        g = 158;
        b = 11;
      } else if (norm > 0.16) {
        r = 14;
        g = 165;
        b = 233;
      }

      heatImg.data[idx] = r;
      heatImg.data[idx + 1] = g;
      heatImg.data[idx + 2] = b;
      heatImg.data[idx + 3] = Math.round(70 + norm * 175);
    }
  }

  heatCtx.putImageData(heatImg, 0, 0);

  const avgDiff = totalDiff / (w * h);
  const blockAvgs: { gx: number; gy: number; avg: number }[] = [];
  for (let gy = 0; gy < gridRows; gy++) {
    for (let gx = 0; gx < gridCols; gx++) {
      const i = gy * gridCols + gx;
      blockAvgs.push({ gx, gy, avg: blockSum[i] / Math.max(1, blockCount[i]) });
    }
  }
  blockAvgs.sort((a, b) => b.avg - a.avg);

  const topBlocks = blockAvgs.slice(0, 2).filter((b) => b.avg > avgDiff * 1.12);
  const regions: SuspiciousRegion[] = topBlocks.map((b, i) => ({
    id: `ela-reg-${i + 1}`,
    label: `ELA Variance Hotspot #${i + 1}`,
    xPct: b.gx * 25 + 2,
    yPct: b.gy * 25 + 2,
    wPct: 21,
    hPct: 21,
    severity: b.avg > avgDiff * 1.35 ? 'High' : 'Moderate',
    reason: `Local JPEG re-compression error (${b.avg.toFixed(1)}) exceeds global image baseline (${avgDiff.toFixed(1)}), indicating potential localized edge/frequency discrepancy.`,
  }));

  const maxBlock = blockAvgs[0]?.avg ?? avgDiff;
  const varianceRatio = maxBlock / Math.max(1, avgDiff);
  const anomalyScore = Math.min(91, Math.max(18, Math.round(avgDiff * 0.65 + varianceRatio * 18)));

  return {
    heatmapUrl: heatCanvas.toDataURL('image/png'),
    anomalyScore,
    regions,
  };
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

const KNOWN_TARGET_DOMAINS = [
  'sbi.co.in',
  'onlinesbi.sbi',
  'hdfcbank.com',
  'icicibank.com',
  'paypal.com',
  'amazon.in',
  'flipkart.com',
  'uidai.gov.in',
  'incometax.gov.in',
  'npci.org.in',
  'google.com',
  'microsoft.com',
];

const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'rb.gy', 'cutt.ly', 'is.gd'];

export function analyzeScamIndicator(
  rawInput: string,
  kind: 'url' | 'message' | 'social' | 'upi'
): ScamAnalysisRecord {
  const input = rawInput.trim();
  const lower = input.toLowerCase();
  const indicators: string[] = [];
  let riskScore = 12;
  let category = 'General Suspicious Indicator';
  let typosquatTarget: string | undefined;
  let domainSignals: ScamAnalysisRecord['domainSignals'];

  if (kind === 'url' || /https?:\/\/|www\.|\.[a-z]{2,}/i.test(input)) {
    const normalizedUrl = /^https?:\/\//i.test(input) ? input : `https://${input}`;
    try {
      const parsed = new URL(normalizedUrl);
      const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
      const isShortener = SHORTENERS.some((s) => host === s || host.endsWith(`.${s}`));
      const hasPunycode = host.includes('xn--');
      const suspiciousTld = /\.(xyz|top|tk|ml|ga|cf|gq|click|buzz|icu|work|zip)$/.test(host);

      domainSignals = {
        isShortener,
        hasPunycode,
        suspiciousTld,
        protocol: parsed.protocol.replace(':', ''),
      };

      if (parsed.protocol === 'http:') {
        indicators.push('Unencrypted HTTP protocol without TLS.');
        riskScore += 18;
      }
      if (isShortener) {
        indicators.push(`Uses URL shortener (${host}) masking final destination.`);
        riskScore += 24;
      }
      if (hasPunycode) {
        indicators.push('Contains Punycode (xn--) homograph encoding.');
        riskScore += 32;
      }
      if (suspiciousTld) {
        indicators.push(`Uses high-abuse TLD (${host.split('.').pop()}).`);
        riskScore += 22;
      }
      if (/login|verify|kyc|update|secure|account|refund|bonus|claim/.test(lower)) {
        indicators.push('Path or subdomain contains credential-harvesting keywords (KYC/verify/login).');
        riskScore += 20;
      }

      // Check typosquatting against known target domains
      for (const target of KNOWN_TARGET_DOMAINS) {
        if (host === target || host.endsWith(`.${target}`)) continue;
        const baseHost = host.split('.').slice(-2).join('.');
        const dist = levenshtein(baseHost, target);
        if (dist > 0 && dist <= 2) {
          typosquatTarget = target;
          indicators.push(`Domain "${baseHost}" is ${dist} edit(s) away from legitimate brand "${target}" (typosquatting).`);
          riskScore += 38;
          category = 'Brand Impersonation / Phishing URL';
          break;
        }
        const brandToken = target.split('.')[0];
        if (host.includes(brandToken) && !host.endsWith(target)) {
          typosquatTarget = target;
          indicators.push(`Embeds brand name "${brandToken}" inside an unrelated domain (${host}).`);
          riskScore += 34;
          category = 'Lookalike Banking / Portal Phishing';
          break;
        }
      }
    } catch {
      indicators.push('Malformed URL syntax.');
      riskScore += 15;
    }
  }

  // Message / Social / UPI social-engineering patterns
  const urgencyRegex = /urgent|immediately|24 hours|suspended|blocked|expire|last warning|act now/i;
  const otpRegex = /otp|pin|cvv|kyc|pan card|aadhaar|verify account|password/i;
  const moneyRegex = /lottery|prize|won|refund|cashback|upi|collect request|pay now|double your|investment|guaranteed return/i;
  const jobRegex = /part-time job|work from home|daily income|telegram task|hr manager|offer letter fee/i;

  if (urgencyRegex.test(lower)) {
    indicators.push('High-urgency coercion framing designed to bypass victim verification.');
    riskScore += 22;
  }
  if (otpRegex.test(lower)) {
    indicators.push('Requests sensitive authentication credentials (OTP / KYC / PIN).');
    riskScore += 30;
    category = 'Credential / OTP Theft Attempt';
  }
  if (moneyRegex.test(lower)) {
    indicators.push('Contains financial lure or collect-request payment trigger.');
    riskScore += 26;
    if (kind === 'upi' || /upi|@ybl|@ok|@paytm|collect/i.test(lower)) {
      category = 'UPI / Financial Fraud Pattern';
    }
  }
  if (jobRegex.test(lower)) {
    indicators.push('Matches known fake task / advance-fee recruitment scam template.');
    riskScore += 28;
    category = 'Fake Job / Task Scam';
  }

  if (kind === 'social' && /official support|dm us|whatsapp me|verified badge/i.test(lower)) {
    indicators.push('Impersonates customer support channel via unverified direct messaging.');
    riskScore += 24;
    category = 'Social Media Support Impersonation';
  }

  if (indicators.length === 0) {
    indicators.push('No high-risk phishing or social-engineering signatures matched local ruleset.');
  }

  const finalScore = Math.min(98, Math.max(5, riskScore));
  const riskLevel = classifyRiskBand(finalScore);

  return {
    id: `scam-${Date.now()}`,
    kind,
    input,
    riskScore: finalScore,
    riskLevel,
    category,
    indicators,
    typosquatTarget,
    domainSignals,
    explanation:
      finalScore >= 61
        ? `Risk score ${finalScore}/100 (${riskLevel}): Flagged ${indicators.length} verifiable fraud/phishing indicators. Treat as suspicious and verify directly through official channels; AI scoring alone is not legal proof of fraud.`
        : `Risk score ${finalScore}/100 (${riskLevel}): Low or moderate indicator density detected. Continue standard verification before clicking links or transferring funds.`,
    analyzedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}
