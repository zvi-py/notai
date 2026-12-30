const BLOCKED_PATTERNS = [
  /\b(fuck|shit|bitch|asshole|bastard|cunt|dick|slut|whore)\b/gi,
  /\b(kill\s+yourself|kys)\b/gi,
];

const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const PHONE_PATTERN = /\b(?:\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g;

export function filterAbusiveAndPersonalText(text: string): {
  cleaned: string;
  hadAbuse: boolean;
  hadPersonalInfo: boolean;
} {
  let cleaned = text;
  let hadAbuse = false;
  let hadPersonalInfo = false;

  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(cleaned)) {
      hadAbuse = true;
      cleaned = cleaned.replace(pattern, (match) =>
        match[0] + "*".repeat(Math.max(2, match.length - 1))
      );
    }
    pattern.lastIndex = 0;
  }

  if (EMAIL_PATTERN.test(cleaned)) {
    hadPersonalInfo = true;
    cleaned = cleaned.replace(EMAIL_PATTERN, "[redacted-email]");
  }
  EMAIL_PATTERN.lastIndex = 0;

  if (PHONE_PATTERN.test(cleaned)) {
    hadPersonalInfo = true;
    cleaned = cleaned.replace(PHONE_PATTERN, "[redacted-phone]");
  }
  PHONE_PATTERN.lastIndex = 0;

  return { cleaned, hadAbuse, hadPersonalInfo };
}
