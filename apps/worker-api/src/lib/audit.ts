import { sha256Hex } from "@ulyah/shared/crypto";
import type { Env } from "../env.js";

/**
 * Append-only audit trail for every Portal Admin action — arsitektur doc §12.2/§17. In R2, never D1 (owner, 20 Oct
 * 2026): one object per action under `l/admin_audit/<day>/<inverted time>-<random>.json`, so a LIST of a day returns
 * the newest first and no key is ever written twice (no hot key). The IP is stored only as its SHA-256.
 * An audit write never blocks the action it records: a failure is logged and swallowed.
 */
export interface AuditEntry {
  action: string;
  actor: string;
  ip_hash: string | null;
  detail: string | null;
  created_at: string;
}

const PREFIX = "l/admin_audit/";
const MAX_MS = 9_999_999_999_999;

export async function logAdminAction(
  env: Env,
  action: string,
  actor: string,
  ip: string | null,
  detail?: Record<string, unknown>
): Promise<void> {
  try {
    if (!env.MEDIA_R2) return;
    const now = new Date();
    const entry: AuditEntry = {
      action,
      actor,
      ip_hash: ip ? await sha256Hex(ip) : null,
      detail: detail ? JSON.stringify(detail) : null,
      created_at: now.toISOString(),
    };
    const day = now.toISOString().slice(0, 10);
    const inv = String(MAX_MS - now.getTime()).padStart(13, "0");
    const rnd = crypto.getRandomValues(new Uint32Array(1))[0]!.toString(36);
    await env.MEDIA_R2.put(`${PREFIX}${day}/${inv}-${rnd}.json`, JSON.stringify(entry), {
      httpMetadata: { contentType: "application/json" },
    });
  } catch (e) {
    console.error("admin audit write failed:", e);
  }
}

/** The newest entries, newest first, reading back day by day (at most `days` days). */
export async function recentAdminActions(env: Env, limit = 200, days = 30): Promise<AuditEntry[]> {
  if (!env.MEDIA_R2) return [];
  const out: AuditEntry[] = [];
  for (let d = 0; d < days && out.length < limit; d++) {
    const day = new Date(Date.now() - d * 86_400_000).toISOString().slice(0, 10);
    const l = await env.MEDIA_R2.list({ prefix: `${PREFIX}${day}/`, limit: Math.min(1000, limit - out.length) });
    for (const o of l.objects) {
      const obj = await env.MEDIA_R2.get(o.key);
      if (obj) out.push((await obj.json()) as AuditEntry);
      if (out.length >= limit) break;
    }
  }
  return out;
}
