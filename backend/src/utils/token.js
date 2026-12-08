import crypto from 'crypto';

// Read AUTH_SECRET from environment or generate an ephemeral per-process key
const FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningKey() {
  return process.env.AUTH_SECRET && process.env.AUTH_SECRET.trim().length >= 16
    ? process.env.AUTH_SECRET.trim()
    : FALLBACK_SECRET;
}

export function signAuthToken(user) {
  const payload = {
    sub: user.id,
    role: user.role,
    email: user.email,
    iat: Date.now(),
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningKey())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifyAuthToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSigningKey())
    .update(encodedPayload)
    .digest('base64url');

  const bufA = Buffer.from(providedSig);
  const bufB = Buffer.from(expectedSig);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (!parsed || !parsed.sub || (parsed.exp && Date.now() > parsed.exp)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
