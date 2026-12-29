import type { VercelRequest, VercelResponse } from '@vercel/node';
import { verifyToken } from './_auth.js';

// Shared farm-state sync backed by Supabase.
// GET  → returns the saved state blob for the logged-in admin
// POST → upserts the state blob for the logged-in admin
//
// Requires: SUPABASE_URL, SUPABASE_ANON_KEY and FARM_DB_KEY env vars.
// FARM_DB_KEY lives only on the server. The database rules refuse requests without it.

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  // Auth gate
  const authHeader = req.headers['authorization'];
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
  const session = verifyToken(token);
  if (!session) return res.status(401).json({ error: 'Unauthorized. Please log in.' });

  const supabaseUrl = process.env.SUPABASE_URL;
  const apiKey = process.env.SUPABASE_ANON_KEY;
  const farmKey = process.env.FARM_DB_KEY;
  if (!supabaseUrl || !apiKey || !farmKey) {
    return res.status(500).json({ error: 'Sync not configured (missing Supabase env vars).' });
  }

  const email = session.email.toLowerCase();
  const base = `${supabaseUrl}/rest/v1/chiseche_farm_state`;
  const headers = {
    'Content-Type': 'application/json',
    apikey: apiKey,
    Authorization: `Bearer ${apiKey}`,
    'x-farm-key': farmKey,
  };

  try {
    if (req.method === 'GET') {
      const r = await fetch(
        `${base}?admin_email=eq.${encodeURIComponent(email)}&select=state,updated_at`,
        { headers }
      );
      if (!r.ok) {
        const t = await r.text();
        return res.status(502).json({ error: `Sync read failed: ${t}` });
      }
      const rows = (await r.json()) as { state: unknown; updated_at: string }[];
      if (!rows.length) return res.status(200).json({ state: null, updatedAt: null });
      return res.status(200).json({ state: rows[0].state, updatedAt: rows[0].updated_at });
    }

    if (req.method === 'POST') {
      const body = req.body as { state?: unknown };
      if (!body || typeof body.state !== 'object' || body.state === null) {
        return res.status(400).json({ error: 'Missing state object.' });
      }
      const payload = [{ admin_email: email, state: body.state, updated_at: new Date().toISOString() }];
      const r = await fetch(`${base}?on_conflict=admin_email`, {
        method: 'POST',
        headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(payload),
      });
      if (!r.ok) {
        const t = await r.text();
        return res.status(502).json({ error: `Sync write failed: ${t}` });
      }
      return res.status(200).json({ ok: true, updatedAt: payload[0].updated_at });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Sync error';
    return res.status(500).json({ error: msg });
  }
}
