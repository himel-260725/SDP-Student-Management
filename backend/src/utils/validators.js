import crypto from 'crypto';

export function sanitizeString(value, maxLength = 500) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

/**
 * Recursively strips MongoDB operator keys ($...) and dotted keys
 * to prevent NoSQL operator injection or prototype pollution.
 */
export function sanitizePlainObject(input) {
  if (Array.isArray(input)) {
    return input.map((item) => sanitizePlainObject(item));
  }
  if (input && typeof input === 'object') {
    const clean = {};
    for (const [key, val] of Object.entries(input)) {
      if (
        key.startsWith('$') ||
        key.includes('.') ||
        key === '__proto__' ||
        key === 'constructor' ||
        key === 'prototype'
      ) {
        continue;
      }
      clean[key] = sanitizePlainObject(val);
    }
    return clean;
  }
  return input;
}

export function isValidEmail(email) {
  const s = sanitizeString(email, 160);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

export function isValidImageUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) {
    return trimmed.length <= 4_000_000;
  }
  const s = sanitizeString(trimmed, 1000);
  if (!s) return false;
  if (s.startsWith('/')) return true;
  try {
    const parsed = new URL(s);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getClubForWing(wingSlug) {
  if (['programming', 'cyber_security', 'research'].includes(wingSlug)) {
    return 'computer_club';
  }
  if (['sports', 'cultural', 'tour'].includes(wingSlug)) {
    return 'events_and_clubs';
  }
  return 'events_and_clubs';
}

export function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(plainPassword), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(plainPassword, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.includes(':')) return false;
  const [salt, originalHex] = storedHash.split(':');
  const derivedHex = crypto.scryptSync(String(plainPassword), salt, 64).toString('hex');
  const a = Buffer.from(derivedHex, 'hex');
  const b = Buffer.from(originalHex, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
