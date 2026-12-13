import crypto from 'crypto';

const SESSION_SECRET = process.env.SESSION_SECRET || 'cl-default-dev-key-CHANGE-IN-PRODUCTION';

export function signSessionToken(userId: string): string {
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(userId).digest('hex').slice(0, 16);
  return `${userId}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  const dotIndex = token.lastIndexOf('.');
  if (dotIndex === -1) return null;

  const userId = token.substring(0, dotIndex);
  const sig = token.substring(dotIndex + 1);
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(userId).digest('hex').slice(0, 16);

  if (sig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null;

  return userId;
}
