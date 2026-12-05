import type { RiskLevel, UrlAnalysisResult, UrlFinding } from '../types/analysis.js';

const SAFETY_DISCLAIMER =
  'Important: URL pattern analysis inspects only the text structure of a link and NEVER visits the site. A low-risk pattern check cannot guarantee that a website is safe or legitimate.';

const OFFICIAL_DOMAINS: Array<{ brand: string; domains: string[] }> = [
  { brand: 'SBI', domains: ['sbi.co.in', 'onlinesbi.sbi', 'sbicard.com'] },
  { brand: 'HDFC', domains: ['hdfcbank.com', 'hdfc.com'] },
  { brand: 'ICICI', domains: ['icicibank.com'] },
  { brand: 'Axis Bank', domains: ['axisbank.com'] },
  { brand: 'Kotak', domains: ['kotak.com', 'kotakbank.com'] },
  { brand: 'PNB', domains: ['pnbindia.in', 'netpnb.com'] },
  { brand: 'Bank of Baroda', domains: ['bankofbaroda.in', 'bobibanking.com'] },
  { brand: 'Canara Bank', domains: ['canarabank.com'] },
  { brand: 'RBI', domains: ['rbi.org.in'] },
  { brand: 'NPCI', domains: ['npci.org.in'] },
  { brand: 'Cybercrime Portal', domains: ['cybercrime.gov.in'] },
];

const BRAND_KEYWORDS = [
  'sbi',
  'onlinesbi',
  'hdfc',
  'icici',
  'axis',
  'kotak',
  'pnb',
  'baroda',
  'canara',
  'rbi',
  'npci',
  'paytm',
  'phonepe',
  'gpay',
  'bhim',
  'upi',
  'kyc',
];

const SUSPICIOUS_TLDS = [
  '.xyz',
  '.top',
  '.click',
  '.tk',
  '.ml',
  '.ga',
  '.cf',
  '.gq',
  '.buzz',
  '.loan',
  '.work',
  '.vip',
  '.shop',
  '.cfd',
  '.sbs',
  '.icu',
  '.live',
  '.info',
  '.online',
];

const URL_SHORTENERS = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'rb.gy',
  'cutt.ly',
  'shorturl.at',
  'tiny.cc',
];

const SUSPICIOUS_PARAMS = [
  'otp',
  'pin',
  'upi',
  'kyc',
  'pan',
  'aadhaar',
  'cvv',
  'password',
  'token',
  'session',
  'verify',
  'redirect',
  'next',
  'callback',
];

function isIpAddress(host: string): boolean {
  const ipv4 = /^(?:\d{1,3}\.){3}\d{1,3}$/;
  const ipv6 = /^\[?[0-9a-f:]+\]?$/i;
  return ipv4.test(host) || (host.includes(':') && ipv6.test(host));
}

function matchesOfficialDomain(host: string): { isOfficial: boolean; brand?: string } {
  for (const entry of OFFICIAL_DOMAINS) {
    if (
      entry.domains.some((d) => host === d || host.endsWith(`.${d}`))
    ) {
      return { isOfficial: true, brand: entry.brand };
    }
  }
  return { isOfficial: false };
}

function computeRiskLevel(score: number): RiskLevel {
  if (score >= 70) return 'CRITICAL';
  if (score >= 45) return 'HIGH';
  if (score >= 20) return 'MEDIUM';
  return 'LOW';
}

export function analyzeUrlSafety(rawInput: string): UrlAnalysisResult {
  const trimmed = rawInput.trim();
  const hasExplicitScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed);
  const candidate = hasExplicitScheme ? trimmed : `http://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('The entered text does not look like a valid web address.');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Only HTTP and HTTPS web addresses can be inspected.');
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || (!hostname.includes('.') && !isIpAddress(hostname))) {
    throw new Error('Please enter a complete domain or URL (for example, example.com).');
  }

  const findings: UrlFinding[] = [];
  let riskScore = 0;

  // 1. HTTPS availability
  if (!hasExplicitScheme) {
    riskScore += 12;
    findings.push({
      check: 'HTTPS Availability',
      status: 'warning',
      detail: 'No protocol (https://) was provided, so encrypted transport could not be confirmed.',
    });
  } else if (parsed.protocol === 'https:') {
    findings.push({
      check: 'HTTPS Availability',
      status: 'safe',
      detail: 'Uses HTTPS encryption. Note: scam sites can also use HTTPS certificates, so HTTPS alone does not prove legitimacy.',
    });
  } else {
    riskScore += 22;
    findings.push({
      check: 'HTTPS Availability',
      status: 'danger',
      detail: 'Uses unencrypted HTTP instead of HTTPS. Legitimate banking portals always enforce HTTPS.',
    });
  }

  // 2. IP-address-based URLs
  if (isIpAddress(hostname)) {
    riskScore += 40;
    findings.push({
      check: 'IP-Address Host Check',
      status: 'danger',
      detail: `Uses a raw IP address (${hostname}) instead of an official bank domain name—a strong phishing indicator.`,
    });
  } else {
    findings.push({
      check: 'IP-Address Host Check',
      status: 'safe',
      detail: 'Uses a domain name rather than a raw numeric IP address.',
    });
  }

  // 3. Official vs lookalike bank domain & misleading subdomains
  const officialMatch = matchesOfficialDomain(hostname);
  const labels = hostname.split('.');
  const registeredDomain =
    labels.length >= 2 ? labels.slice(-2).join('.') : hostname;
  const subdomainPart =
    labels.length > 2 ? labels.slice(0, -2).join('.') : '';

  const matchedBrandKeywords = BRAND_KEYWORDS.filter((kw) =>
    hostname.includes(kw),
  );
  const hasBrandInSubdomain = BRAND_KEYWORDS.some((kw) =>
    subdomainPart.includes(kw),
  );

  if (officialMatch.isOfficial) {
    findings.push({
      check: 'Bank Domain Verification',
      status: 'safe',
      detail: `Domain matches a known official ${officialMatch.brand} domain pattern (${hostname}). Still verify spelling carefully.`,
    });
  } else if (hasBrandInSubdomain) {
    riskScore += 36;
    findings.push({
      check: 'Misleading Subdomain & Lookalike Check',
      status: 'danger',
      detail: `Places banking/KYC terms in a subdomain ("${subdomainPart}") while the actual domain is "${registeredDomain}". Scammers use this trick to look official.`,
    });
  } else if (matchedBrandKeywords.length > 0) {
    riskScore += 32;
    findings.push({
      check: 'Lookalike Bank Domain Check',
      status: 'danger',
      detail: `Contains banking/KYC terms (${matchedBrandKeywords.join(', ')}) inside an unofficial domain ("${hostname}").`,
    });
  } else if (labels.length >= 4) {
    riskScore += 18;
    findings.push({
      check: 'Misleading Subdomain Check',
      status: 'warning',
      detail: `Contains multiple nested subdomains (${labels.length - 2} levels), which can hide the true destination domain ("${registeredDomain}").`,
    });
  } else {
    findings.push({
      check: 'Lookalike Bank Domain Check',
      status: 'safe',
      detail: 'No obvious bank-impersonation keywords detected in the domain name.',
    });
  }

  // 4. Suspicious domain patterns / TLDs / URL shorteners / punycode
  const isShortener = URL_SHORTENERS.some(
    (s) => hostname === s || hostname.endsWith(`.${s}`),
  );
  const badTld = SUSPICIOUS_TLDS.find((tld) => hostname.endsWith(tld));
  const hasPunycode = hostname.includes('xn--');
  const hasAtSymbol = parsed.username !== '' || rawInput.includes('@');

  if (isShortener) {
    riskScore += 28;
    findings.push({
      check: 'Suspicious Domain / Shortener Pattern',
      status: 'warning',
      detail: `Uses URL shortener "${hostname}", which hides the real destination website. Avoid clicking shortened links for banking.`,
    });
  } else if (badTld || hasPunycode || hasAtSymbol) {
    riskScore += 26;
    const reasons: string[] = [];
    if (badTld) reasons.push(`high-risk TLD (${badTld})`);
    if (hasPunycode) reasons.push('punycode international characters (possible homograph lookalike)');
    if (hasAtSymbol) reasons.push('embedded "@" userinfo trick to mask the real host');
    findings.push({
      check: 'Suspicious Domain Pattern',
      status: 'danger',
      detail: `Detected suspicious URL structure: ${reasons.join(', ')}.`,
    });
  } else {
    findings.push({
      check: 'Suspicious Domain Pattern',
      status: 'safe',
      detail: 'No URL shortener, punycode homograph prefix, or high-risk disposable TLD detected.',
    });
  }

  // 5. Suspicious URL parameters & path cues
  const paramKeys = Array.from(parsed.searchParams.keys()).map((k) =>
    k.toLowerCase(),
  );
  const flaggedParams = paramKeys.filter((k) =>
    SUSPICIOUS_PARAMS.some((sp) => k.includes(sp)),
  );
  const suspiciousPath =
    /(?:kyc|verify|otp|pin|login|reward|cashback|update-pan|bank)/i.test(
      parsed.pathname,
    ) && !officialMatch.isOfficial;

  if (flaggedParams.length > 0 || suspiciousPath) {
    riskScore += flaggedParams.length > 0 ? 22 : 14;
    const parts: string[] = [];
    if (flaggedParams.length > 0) {
      parts.push(`sensitive query parameters (${flaggedParams.join(', ')})`);
    }
    if (suspiciousPath) {
      parts.push(`sensitive path keywords in "${parsed.pathname}"`);
    }
    findings.push({
      check: 'Suspicious Parameters & Path Check',
      status: 'warning',
      detail: `Found ${parts.join(' and ')} on an unverified domain.`,
    });
  } else {
    findings.push({
      check: 'Suspicious Parameters & Path Check',
      status: 'safe',
      detail: 'No suspicious credential-harvesting query parameters detected.',
    });
  }

  const finalScore = Math.max(0, Math.min(99, riskScore));
  const riskLevel = computeRiskLevel(finalScore);

  let summary: string;
  if (riskLevel === 'CRITICAL' || riskLevel === 'HIGH') {
    summary =
      'High-risk URL pattern detected. This link shows strong signs of phishing or domain impersonation—do NOT open it or enter any banking details.';
  } else if (riskLevel === 'MEDIUM') {
    summary =
      'Potentially risky URL pattern detected. Treat this link as unverified and navigate to your bank directly through its official app instead.';
  } else {
    summary =
      'No obvious malicious URL structure was found in the text pattern. Even so, only trust links from your bank’s official app or verified bookmarks.';
  }

  return {
    normalized_url: parsed.toString(),
    hostname,
    protocol: parsed.protocol.replace(':', '').toUpperCase(),
    risk_score: finalScore,
    risk_level: riskLevel,
    findings,
    summary,
    safety_disclaimer: SAFETY_DISCLAIMER,
  };
}

