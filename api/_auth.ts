// Shared auth helpers for Chiseche Agro Intelligence admin login.
// No external dependencies — uses Node's built-in crypto.
//
// Admin accounts are stored in the ADMIN_USERS env var as a JSON array:
//   [{ "email": "you@example.com", "passwordHash": "<sha256 hex>" }]
// A single admin can also be set with ADMIN_EMAIL + ADMIN_PASSWORD_HASH.
//
// Sessions are stateless HMAC-signed tokens signed with AUTH_SECRET.

import crypto from 'crypto';

export interface AdminUser {
  email: string;
  passwordHash: string; // sha256 hex of the password
}

export function sha256Hex(input: string): string {
  return crypto.createHash('sha256').update(input, 'utf8').digest('hex');
}

export function getAdminUsers(): AdminUser[] {
  const users: AdminUser[] = [];

  // Multi-admin via JSON
  const json = process.env.ADMIN_USERS;
  if (json) {
    try {
      const parsed = JSON.parse(json);
      if (Array.isArray(parsed)) {
        for (const u of parsed) {
          if (u && typeof u.email === 'string' && typeof u.passwordHash === 'string') {
            users.push({ email: u.email.toLowerCase().trim(), passwordHash: u.passwordHash.toLowerCase().trim() });
          }
        }
      }
    } catch {
      // ignore malformed JSON — fall through to single-admin vars
    }
  }

  // Single admin via two simple vars
  const email = process.env.ADMIN_EMAIL;
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (email && hash) {
    const e = email.toLowerCase().trim();
    if (!users.some(u => u.email === e)) {
      users.push({ email: e, passwordHash: hash.toLowerCase().trim() });
    }
  }

  return users;
}

function getSecret(): string {
  // Fall back to a derived secret if AUTH_SECRET is unset, so tokens still
  // work in a single deployment, but STRONGLY recommend setting AUTH_SECRET.
  return process.env.AUTH_SECRET || process.env.ANTHROPIC_API_KEY || 'chiseche-agro-fallback-secret-change-me';
}

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

function b64url(buf: Buffer | string): string {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(str: string): Buffer {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  return Buffer.from(str.replace(/-/g, '+').replace(/_/g, '/') + pad, 'base64');
}

export function issueToken(email: string): string {
  const payload = JSON.stringify({ email: email.toLowerCase().trim(), exp: Date.now() + SESSION_TTL_MS });
  const body = b64url(payload);
  const sig = b64url(crypto.createHmac('sha256', getSecret()).update(body).digest());
  return `${body}.${sig}`;
}

export function verifyToken(token: string | undefined | null): { email: string } | null {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;

  const expected = b64url(crypto.createHmac('sha256', getSecret()).update(body).digest());
  // constant-time compare
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(b64urlDecode(body).toString('utf8'));
    if (!payload || typeof payload.email !== 'string' || typeof payload.exp !== 'number') return null;
    if (Date.now() > payload.exp) return null;
    return { email: payload.email };
  } catch {
    return null;
  }
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}
