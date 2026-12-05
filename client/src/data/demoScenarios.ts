import type { Channel } from '../types/api';

export interface DemoScenario {
  id: string;
  label: string;
  badge: string;
  channel: Channel;
  expectedTone: 'danger' | 'safe';
  message: string;
}

export const SYNTHETIC_DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'fake-kyc-block',
    label: '1. Fake KYC Account-Blocking SMS',
    badge: 'SYNTHETIC DEMO · SCAM',
    channel: 'SMS',
    expectedTone: 'danger',
    message:
      'URGENT: Dear SBI Customer, your YONO & bank account will be blocked today within 2 hours because your PAN KYC has expired. Update KYC immediately at http://sbi-kyc-verify.top/login to avoid permanent suspension.',
  },
  {
    id: 'fake-reward-cashback',
    label: '2. Fake Bank Reward / Cashback',
    badge: 'SYNTHETIC DEMO · SCAM',
    channel: 'WhatsApp',
    expectedTone: 'danger',
    message:
      'Congratulations! HDFC Bank has selected your account for a Rs. 4,500 Festive Cashback reward. Click https://bit.ly/hdfc-bonus-claim and enter your UPI PIN to receive the amount immediately. Offer expires tonight!',
  },
  {
    id: 'fake-customer-care',
    label: '3. Fake Customer-Care Support',
    badge: 'SYNTHETIC DEMO · SCAM',
    channel: 'WhatsApp',
    expectedTone: 'danger',
    message:
      'ICICI Bank Customer Care Notice: Your debit card is temporarily restricted due to suspicious activity. Call our support executive immediately on +91 9876543210 and install AnyDesk QuickSupport app to reactivate your card.',
  },
  {
    id: 'otp-theft',
    label: '4. Suspicious OTP Request',
    badge: 'SYNTHETIC DEMO · SCAM',
    channel: 'SMS',
    expectedTone: 'danger',
    message:
      'Alert: Rs. 19,999 is scheduled for debit from your Axis Bank A/c. To cancel this transaction and protect your balance, reply or share the 6-digit OTP sent to your mobile with our verification desk immediately.',
  },
  {
    id: 'legitimate-txn',
    label: '5. Legitimate Bank Notification',
    badge: 'SYNTHETIC DEMO · SAFE',
    channel: 'SMS',
    expectedTone: 'safe',
    message:
      'Dear Customer, INR 2,450.00 has been debited from A/c XX4821 on 05-12-2026 via UPI (Ref: 634091827364). Avl Bal: INR 18,320.50. If you did not authorize this transaction, report immediately via your bank official app or the helpline on the back of your debit card.',
  },
];

export interface DemoUrlSample {
  id: string;
  label: string;
  url: string;
  note: string;
}

export const SYNTHETIC_DEMO_URLS: DemoUrlSample[] = [
  {
    id: 'lookalike-kyc',
    label: 'Fake SBI KYC Subdomain',
    url: 'http://sbi-kyc.verify-account.xyz/login?otp=1&redirect=home',
    note: 'SYNTHETIC DEMO · Unencrypted HTTP, misleading subdomain, .xyz TLD, sensitive params',
  },
  {
    id: 'ip-link',
    label: 'Raw IP Phishing Link',
    url: 'http://198.51.100.42/hdfc-update/kyc',
    note: 'SYNTHETIC DEMO · Direct IP host instead of official bank domain',
  },
  {
    id: 'shortener',
    label: 'Shortened Cashback Link',
    url: 'https://bit.ly/bank-reward-claim',
    note: 'SYNTHETIC DEMO · Shortened URL masking true destination',
  },
  {
    id: 'official-sbi',
    label: 'Official Bank Domain',
    url: 'https://www.sbi.co.in',
    note: 'SYNTHETIC DEMO · Known official domain pattern',
  },
];

