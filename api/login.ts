import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getAdminUsers, sha256Hex, issueToken, timingSafeEqualStr } from './_auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const admins = getAdminUsers();
  if (admins.length === 0) {
    return res.status(500).json({ error: 'No admin accounts configured. Set ADMIN_EMAIL and ADMIN_PASSWORD_HASH (or ADMIN_USERS) in the environment.' });
  }

  const { email, password } = (req.body || {}) as { email?: string; password?: string };
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const candidateHash = sha256Hex(password);

  // Find the admin; always run a comparison to reduce timing leaks.
  const match = admins.find(a => a.email === normalizedEmail);
  let ok = false;
  if (match) {
    ok = timingSafeEqualStr(candidateHash, match.passwordHash);
  } else {
    // dummy compare against a fixed-length string
    timingSafeEqualStr(candidateHash, '0'.repeat(candidateHash.length));
  }

  if (!ok) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }

  const token = issueToken(normalizedEmail);
  return res.status(200).json({ token, email: normalizedEmail });
}
