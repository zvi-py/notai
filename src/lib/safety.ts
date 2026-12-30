/**
 * Safety and anti-spam validation utilities for NotAI.
 * Runs before prompts enter the queue and before worker replies are delivered.
 */

const BLOCKED_PATTERNS = [
  /\b(fuck|shit|bitch|asshole|bastard|cunt|dick|slut|whore)\b/gi,
  /\b(kill\s+yourself|kys)\b/gi,
];

const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const PHONE_PATTERN =
  /\b(?:\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g;

/**
 * Redacts abusive words and common personal contact patterns (emails/phones)
 * so strangers never expose PII or receive unfiltered slurs.
 */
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
      cleaned = cleaned.replace(
        pattern,
        (match) => match[0] + "*".repeat(Math.max(2, match.length - 1))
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

/**
 * Prevents credit-farming loopholes in Work Mode by rejecting blank,
 * single-character-repeated ("aaaaaa"), or symbol-only spam replies.
 */
export function validateWorkTextAnswer(raw: string): {
  valid: boolean;
  reason?: string;
} {
  const trimmed = raw.trim();
  const compact = trimmed.replace(/\s+/g, "");

  if (compact.length < 6) {
    return {
      valid: false,
      reason:
        "Blank or very short answers earn nothing. Write at least a few words!",
    };
  }

  // Require at least 3 distinct alphanumeric characters to block "aaaaaa" or "......"
  const alphanumeric = compact.toLowerCase().replace(/[^a-z0-9]/g, "");
  const uniqueChars = new Set(alphanumeric).size;
  if (alphanumeric.length < 4 || uniqueChars < 3) {
    return {
      valid: false,
      reason:
        "Low-effort or repeated-character spam earns nothing. Give a real reply!",
    };
  }

  return { valid: true };
}
