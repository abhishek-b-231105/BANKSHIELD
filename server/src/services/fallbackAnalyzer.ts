import type {
  Channel,
  ConfidenceLevel,
  MessageAnalysisResult,
  RiskLevel,
  SuspiciousPhrase,
} from '../types/analysis.js';

interface RuleMatch {
  tactic: string;
  weight: number;
  phrase: string;
  reason: string;
}

const SCORE_NOTE =
  'Heuristic risk score (0–100) based on scam indicators and message context—not a mathematical probability.';

const OFFICIAL_BANK_DOMAINS = [
  'onlinesbi.sbi',
  'sbi.co.in',
  'hdfcbank.com',
  'icicibank.com',
  'axisbank.com',
  'kotak.com',
  'pnbindia.in',
  'bankofbaroda.in',
  'canarabank.com',
  'unionbankofindia.co.in',
  'rbi.org.in',
  'npci.org.in',
  'cybercrime.gov.in',
];

const SHORTENER_DOMAINS = [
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
];

function extractUrls(text: string): string[] {
  const urlRegex = /(?:https?:\/\/|www\.)[^\s<>"{}|\\^`[\]]+/gi;
  const bareDomainRegex = /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|in|co\.in|org|net|xyz|top|click|tk|ml|info|online|site|club|vip|ly|gy|cc|at)(?:\/[^\s<>"{}|\\^`[\]]*)?/gi;
  const found = new Set<string>();

  for (const match of text.match(urlRegex) ?? []) {
    found.add(match.replace(/[.,!?;:)]+$/, ''));
  }
  for (const match of text.match(bareDomainRegex) ?? []) {
    const cleaned = match.replace(/[.,!?;:)]+$/, '');
    // Skip decimal numbers or file names like "Rs.500" or "app.apk"
    if (!/\.apk$/i.test(cleaned)) {
      found.add(cleaned);
    }
  }
  return Array.from(found);
}

function getHostname(rawUrl: string): string {
  try {
    const withScheme = /^https?:\/\//i.test(rawUrl) ? rawUrl : `http://${rawUrl}`;
    return new URL(withScheme).hostname.toLowerCase();
  } catch {
    return rawUrl.toLowerCase().split('/')[0] ?? rawUrl.toLowerCase();
  }
}

function isOfficialDomain(hostname: string): boolean {
  return OFFICIAL_BANK_DOMAINS.some(
    (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
  );
}

function addUniquePhrase(
  list: SuspiciousPhrase[],
  phrase: string,
  reason: string,
): void {
  const trimmed = phrase.trim();
  if (!trimmed) return;
  const exists = list.some(
    (item) => item.phrase.toLowerCase() === trimmed.toLowerCase(),
  );
  if (!exists) {
    list.push({ phrase: trimmed, reason });
  }
}

function computeRiskLevel(score: number): RiskLevel {
  if (score >= 75) return 'CRITICAL';
  if (score >= 50) return 'HIGH';
  if (score >= 25) return 'MEDIUM';
  return 'LOW';
}

export function analyzeMessageFallback(
  message: string,
  channel: Channel,
  fallbackReason?: string,
): MessageAnalysisResult {
  const matches: RuleMatch[] = [];
  const suspiciousPhrases: SuspiciousPhrase[] = [];
  const detectedTacticsSet = new Set<string>();

  const urls = extractUrls(message);
  const hasExternalSuspiciousUrl = urls.some((u) => !isOfficialDomain(getHostname(u)));

  // 1. OTP requests (asking user to share/send/enter/verify OTP)
  const otpRequestMatch = message.match(
    /\b(?:share|send|forward|tell|provide|reply(?:\s+with)?|enter|confirm|verify|submit)\b[^.!?\n]{0,45}\b(?:otp|one[\s-]?time[\s-]?password)\b|\b(?:otp|one[\s-]?time[\s-]?password)\b[^.!?\n]{0,40}\b(?:to\s+(?:cancel|stop|verify|claim|unlock|complete|receive)|with\s+(?:us|me|agent|executive|caller))\b/i,
  );
  if (otpRequestMatch) {
    matches.push({
      tactic: 'OTP Request',
      weight: 42,
      phrase: otpRequestMatch[0],
      reason:
        'Asks you to share, send, or enter an OTP. Legitimate banks never ask customers to share an OTP over SMS, WhatsApp, or phone calls.',
    });
  }

  // 2. PIN, CVV, and password requests
  const pinMatch = message.match(
    /\b(?:share|enter|send|provide|update|verify|confirm|submit)\b[^.!?\n]{0,40}\b(?:upi\s*pin|atm\s*pin|m[\s-]?pin|pin|cvv|password|passcode|netbanking\s*password)\b|\b(?:upi\s*pin|atm\s*pin|m[\s-]?pin|cvv|netbanking\s*password)\b[^.!?\n]{0,35}\b(?:to\s+(?:receive|claim|verify|unlock|complete)|required)\b/i,
  );
  if (pinMatch) {
    matches.push({
      tactic: 'PIN / Password / CVV Request',
      weight: 45,
      phrase: pinMatch[0],
      reason:
        'Requests a PIN, CVV, or banking password. You never need to enter a PIN or password to receive money or complete KYC.',
    });
  }

  // 3. Requests to install unknown / remote-access applications
  const appMatch = message.match(
    /\b(?:download|install|open)\b[^.!?\n]{0,50}\b(?:anydesk|teamviewer|quicksupport|rustdesk|ammyy|screen\s*shar(?:e|ing)|remote\s*support|\.apk|apk\s*file)\b|\b(?:anydesk|teamviewer|quicksupport|rustdesk)\b|\b[a-z0-9_-]+\.apk\b/i,
  );
  if (appMatch) {
    matches.push({
      tactic: 'Unknown / Remote-Access App Request',
      weight: 45,
      phrase: appMatch[0],
      reason:
        'Asks you to install an APK or remote-access app (such as AnyDesk or TeamViewer), which scammers use to take control of your phone and steal money.',
    });
  }

  // 4. Fake KYC update requests
  const kycMatch = message.match(
    /\b(?:update|complete|verify|re-?kyc|renew|reactivate|submit)\b[^.!?\n]{0,45}\b(?:kyc|pan\s*(?:card|details)?|aadhaar|re-?kyc)\b|\b(?:kyc|pan)\s+(?:has\s+expired|is\s+pending|expired|incomplete|suspended)\b/i,
  );
  if (kycMatch) {
    matches.push({
      tactic: 'Fake KYC Update Request',
      weight: 28,
      phrase: kycMatch[0],
      reason:
        'Pressures you to update KYC or PAN details through a message. Banks handle KYC updates through official apps or physical branches—not random message links.',
    });
  }

  // 5. Account blocking / suspension threats
  const blockThreatMatch = message.match(
    /\b(?:account|a\/c|card|netbanking|upi|wallet)\b[^.!?\n]{0,45}\b(?:will\s+be\s+(?:blocked|suspended|frozen|closed|deactivated|hold)|(?:has\s+been|is)\s+(?:blocked|suspended|frozen|deactivated|put\s+on\s+hold)|permanently\s+(?:blocked|closed))\b/i,
  );
  if (blockThreatMatch) {
    matches.push({
      tactic: 'Account Blocking Threat',
      weight: 26,
      phrase: blockThreatMatch[0],
      reason:
        'Uses fear of sudden account suspension or blocking to make you act quickly without verifying.',
    });
  }

  // 6. Artificial urgency (only weighted strongly when paired with action/threat/link/credential requests)
  const urgencyMatch = message.match(
    /\b(?:within\s+\d+\s*(?:hours?|hrs?|minutes?|mins?)|immediately|urgent\s+(?:action|notice|attention)|final\s+(?:warning|notice|reminder)|last\s+chance|expires?\s+(?:today|soon|tonight)|today\s+itself)\b/i,
  );
  const isLegitimateSecurityAdvice =
    /\bif\s+(?:you\s+did\s+not|not\s+done\s+by\s+you|unauthorized)\b/i.test(message) &&
    /\b(?:official\s+(?:app|website)|back\s+of\s+(?:your\s+)?card|branch)\b/i.test(message);

  if (urgencyMatch && !isLegitimateSecurityAdvice) {
    matches.push({
      tactic: 'Artificial Urgency',
      weight: 16,
      phrase: urgencyMatch[0],
      reason:
        'Creates artificial time pressure so you rush into clicking a link or sharing private details before checking with your bank.',
    });
  }

  // 7. Suspicious links
  for (const url of urls) {
    const hostname = getHostname(url);
    if (isOfficialDomain(hostname)) continue;

    const isShortener = SHORTENER_DOMAINS.some(
      (s) => hostname === s || hostname.endsWith(`.${s}`),
    );
    const isIp = /^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname);
    const hasBadTld = SUSPICIOUS_TLDS.some((tld) => hostname.endsWith(tld));
    const hasBankKeywordInFakeDomain =
      /(?:sbi|hdfc|icici|axis|kotak|pnb|rbi|bank|kyc|verify|secure|reward|cashback|upi)/i.test(
        hostname,
      );

    let linkWeight = 24;
    let linkReason =
      'Contains an unverified external link. Official banks rarely send direct login or KYC links inside SMS or WhatsApp messages.';
    if (isIp) {
      linkWeight = 36;
      linkReason =
        'Links directly to a raw IP address instead of a verified bank domain—a major phishing indicator.';
    } else if (isShortener) {
      linkWeight = 30;
      linkReason =
        'Uses a shortened link that hides the real destination website, commonly used in banking phishing scams.';
    } else if (hasBadTld || hasBankKeywordInFakeDomain) {
      linkWeight = 34;
      linkReason =
        'Uses a lookalike or suspicious domain name that imitates banking or KYC terms without belonging to an official bank domain.';
    }

    matches.push({
      tactic: 'Suspicious Link',
      weight: linkWeight,
      phrase: url,
      reason: linkReason,
    });
  }

  // 8. Fake bank / authority impersonation (contextualized: only flagged when combined with scam triggers or unverified channel ask)
  const impersonationMatch = message.match(
    /\b(?:sbi|state\s+bank|hdfc|icici|axis\s+bank|kotak|pnb|bank\s+of\s+baroda|rbi|reserve\s+bank|kyc\s+department|bank\s+customer\s+care|bank\s+support\s+team|npci)\b/i,
  );

  // 9. Requests for bank/identity details
  const bankDetailsMatch = message.match(
    /\b(?:share|send|enter|submit|confirm|provide|verify)\b[^.!?\n]{0,45}\b(?:account\s*(?:number|no\.?)|debit\s*card|credit\s*card|card\s*(?:number|no\.?|details)|expiry\s*date|bank\s*details|pan\s*number|aadhaar\s*number)\b/i,
  );
  if (bankDetailsMatch) {
    matches.push({
      tactic: 'Bank / Identity Detail Request',
      weight: 30,
      phrase: bankDetailsMatch[0],
      reason:
        'Asks for sensitive banking or identity numbers such as card details, account numbers, PAN, or Aadhaar.',
    });
  }

  // 10. Suspicious payment demands / fake cashback & reward lures
  const paymentOrRewardMatch = message.match(
    /\b(?:congratulations|you\s+(?:have\s+)?won|claim\s+(?:your\s+)?(?:reward|cashback|bonus|prize|refund)|cashback\s+of\s+(?:rs\.?|inr|₹)|processing\s+fee|unlock\s+fee|verification\s+fee|pay\s+(?:rs\.?|inr|₹)|scan\s+(?:this\s+)?qr\s+to\s+receive)\b/i,
  );
  if (paymentOrRewardMatch) {
    matches.push({
      tactic: 'Fake Reward / Suspicious Payment Demand',
      weight: 28,
      phrase: paymentOrRewardMatch[0],
      reason:
        'Uses an unexpected cashback, reward, or fee demand to trick you into clicking a phishing link, scanning a QR code, or approving a payment.',
    });
  }

  // 11. Fake customer-care phone numbers
  const fakeSupportPhoneMatch = message.match(
    /\b(?:call|contact|whatsapp|reach\s+out|dial|helpline|customer\s*care)\b[^.!?\n]{0,60}(?:\+91[\s-]?)?[6-9]\d{9}\b|\b(?:call|dial)\s+(?:immediately\s+on\s+|at\s+)?(?:\+91[\s-]?)?[6-9]\d{9}\b/i,
  );
  if (fakeSupportPhoneMatch) {
    matches.push({
      tactic: 'Fake Customer-Care Number',
      weight: 32,
      phrase: fakeSupportPhoneMatch[0],
      reason:
        'Asks you to call or WhatsApp an ordinary 10-digit mobile number for banking support. Genuine banks do not use personal mobile numbers for customer care.',
    });
  }

  // Contextual impersonation scoring: only add impersonation risk if other suspicious signals exist
  const priorRiskWeight = matches.reduce((sum, m) => sum + m.weight, 0);
  if (impersonationMatch && (priorRiskWeight >= 18 || hasExternalSuspiciousUrl || channel === 'WhatsApp')) {
    const whatsappNote =
      channel === 'WhatsApp' && priorRiskWeight === 0
        ? 'Claims to represent a bank over WhatsApp with an unverified request.'
        : 'Uses a trusted bank or regulator name alongside suspicious demands or unverified contact channels to gain your trust.';
    matches.push({
      tactic: 'Bank / Authority Impersonation',
      weight: priorRiskWeight > 0 ? 15 : 18,
      phrase: impersonationMatch[0],
      reason: whatsappNote,
    });
  }

  // Legitimate transactional alert calibration (reduces false alarms on normal bank SMS)
  const looksLikeStandardTxnAlert =
    /\b(?:debited|credited|spent|withdrawn|deposited)\b/i.test(message) &&
    /\b(?:a\/c|acct|account)\s*[xX*]+\d{2,6}\b/i.test(message) &&
    /\b(?:rs\.?|inr|₹)\s*[\d,]+(?:\.\d{1,2})?\b/i.test(message) &&
    !hasExternalSuspiciousUrl &&
    !otpRequestMatch &&
    !pinMatch &&
    !appMatch &&
    !kycMatch &&
    !fakeSupportPhoneMatch &&
    !paymentOrRewardMatch;

  let rawScore = matches.reduce((sum, m) => sum + m.weight, 0);

  // Compound risk bonus when multiple distinct tactics appear together
  const uniqueTacticsCount = new Set(matches.map((m) => m.tactic)).size;
  if (uniqueTacticsCount >= 3) rawScore += 12;
  else if (uniqueTacticsCount === 2) rawScore += 6;

  if (looksLikeStandardTxnAlert) {
    rawScore = Math.min(rawScore, 12);
  }

  const riskScore = Math.max(4, Math.min(99, Math.round(rawScore)));
  const riskLevel = computeRiskLevel(riskScore);

  for (const m of matches) {
    detectedTacticsSet.add(m.tactic);
    addUniquePhrase(suspiciousPhrases, m.phrase, m.reason);
  }

  const detectedTactics = Array.from(detectedTacticsSet);

  let explanation: string;
  let confidence: ConfidenceLevel;
  let uncertaintyExplanation: string;
  let recommendedActions: string[];

  if (looksLikeStandardTxnAlert && riskLevel === 'LOW') {
    explanation =
      'This message matches a standard bank transaction alert: it references a masked account number and transaction amount without asking for an OTP, PIN, app install, external link, or personal phone callback.';
    confidence = 'HIGH';
    uncertaintyExplanation =
      'Rule-based inspection found no phishing links or credential requests, though you should always confirm unfamiliar transactions directly inside your official banking app.';
    recommendedActions = [
      'Check your official bank mobile app or passbook if you want to confirm this transaction.',
      'Never share an OTP, UPI PIN, or password—even if someone calls claiming they can reverse a transaction.',
      'If you do not recognize the transaction, call the official helpline printed on the back of your bank card.',
    ];
  } else if (riskLevel === 'CRITICAL' || riskLevel === 'HIGH') {
    explanation = `This ${channel} message shows strong indicators of a banking scam (${detectedTactics.slice(0, 3).join(', ')}). Scammers use fear, urgency, or fake rewards to steal your money or banking credentials.`;
    confidence = uniqueTacticsCount >= 2 ? 'HIGH' : 'MEDIUM';
    uncertaintyExplanation = fallbackReason
      ? `Analyzed using BANKSHIELD's offline rule-based engine (${fallbackReason}). Subtle social-engineering context may require manual verification via your bank.`
      : 'Strong scam patterns were detected in the text, though automated text inspection cannot verify the sender ID registered on your phone carrier.';
    recommendedActions = [
      'Do NOT click any link, call any phone number, or reply to this message.',
      'Never share your OTP, UPI PIN, ATM PIN, CVV, or netbanking password with anyone.',
      'Do NOT install any APK file or remote-access app (like AnyDesk or TeamViewer).',
      'Verify directly by opening your bank’s official app or calling the official number on the back of your debit/credit card.',
      'If you have already clicked a link, shared details, or lost money, call India’s Cybercrime Helpline 1930 immediately or report at cybercrime.gov.in.',
    ];
  } else if (riskLevel === 'MEDIUM') {
    explanation = `This ${channel} message contains suspicious elements (${detectedTactics.join(', ') || 'unverified request'}) that require caution before taking any action.`;
    confidence = 'MEDIUM';
    uncertaintyExplanation = fallbackReason
      ? `Analyzed using BANKSHIELD's offline rule-based engine (${fallbackReason}). Some context clues may be ambiguous without seeing the sender ID.`
      : 'Moderate warning signs were detected, so treat the message as unverified until confirmed through an official bank channel.';
    recommendedActions = [
      'Do not click links or call numbers listed inside the message.',
      'Check your account status directly through your bank’s official mobile app or website.',
      'Never share OTPs, PINs, or passwords if someone contacts you following this message.',
    ];
  } else {
    explanation = `No major phishing or credential-theft indicators were detected in this ${channel} message. However, always stay cautious with unexpected financial messages.`;
    confidence = 'MEDIUM';
    uncertaintyExplanation = fallbackReason
      ? `Analyzed using BANKSHIELD's offline rule-based engine (${fallbackReason}). Newly worded scams without obvious keywords can still pose a risk.`
      : 'Absence of known scam patterns does not guarantee safety—always verify unexpected requests via your official bank app.';
    recommendedActions = [
      'Verify any unexpected account alert inside your official banking app.',
      'Never share OTPs, PINs, or passwords with anyone.',
      'Avoid clicking unfamiliar links even in messages that appear routine.',
    ];
  }

  return {
    risk_score: riskScore,
    risk_level: riskLevel,
    detected_tactics: detectedTactics,
    suspicious_phrases: suspiciousPhrases,
    explanation,
    recommended_actions: recommendedActions,
    confidence,
    uncertainty_explanation: uncertaintyExplanation,
    analysis_source: 'rule_based_fallback',
    score_note: SCORE_NOTE,
  };
}

