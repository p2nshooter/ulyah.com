import { encryptApiKey, decryptApiKey, sha256Hex } from "@ulyah/shared/crypto";
import type { Env } from "../env.js";
import { hasD1 } from "./d1-off.js";

/**
 * Portal Admin accounts, in R2 — never D1 (owner, 20 Oct 2026; docs/R2-DATA-BLUEPRINT.md §3–§5, module "Admin").
 *
 *   c/admin_users/<id>.json            one document per admin; the TOTP secret is stored encrypted (AES-GCM with
 *                                      KEY_ENCRYPTION_SECRET), the password only as its PBKDF2 hash.
 *   u/admin_users/email/<sha256>       create-once guard: one admin per email. Body = the admin's id.
 *
 * Writes are create-once (`etagDoesNotMatch: "*"`) or compare-and-swap (`etagMatches`), retried on a lost race.
 * The bucket is private: nothing under c/ or u/ is ever served to the public.
 */

export interface AdminUser {
  id: number;
  email: string;
  password_hash: string;
  totp_secret: string | null;
  role: string;
  tenant: string | null;
  created_at: string;
  last_login_at: string | null;
}

interface StoredAdmin extends Omit<AdminUser, "totp_secret"> {
  totp_ct: string | null;
  totp_iv: string | null;
}

const PREFIX = "c/admin_users/";
const docKey = (id: number) => `${PREFIX}${id}.json`;
const emailKey = async (email: string) => `u/admin_users/email/${await sha256Hex(email.trim().toLowerCase())}`;

function bucket(env: Env): R2Bucket {
  if (!env.MEDIA_R2) throw new Error("R2 is not bound: the admin accounts live in R2");
  return env.MEDIA_R2;
}

async function encryptTotp(env: Env, secret: string | null): Promise<Pick<StoredAdmin, "totp_ct" | "totp_iv">> {
  if (!secret) return { totp_ct: null, totp_iv: null };
  const p = await encryptApiKey(secret, env.KEY_ENCRYPTION_SECRET);
  return { totp_ct: p.ciphertext, totp_iv: p.iv };
}

async function open(env: Env, s: StoredAdmin): Promise<AdminUser> {
  const { totp_ct, totp_iv, ...rest } = s;
  const totp_secret = totp_ct && totp_iv ? await decryptApiKey({ ciphertext: totp_ct, iv: totp_iv }, env.KEY_ENCRYPTION_SECRET) : null;
  return { ...rest, totp_secret };
}

async function readStored(env: Env, id: number): Promise<{ doc: StoredAdmin; etag: string } | null> {
  const obj = await bucket(env).get(docKey(id));
  if (!obj) return null;
  return { doc: (await obj.json()) as StoredAdmin, etag: obj.etag };
}

export async function adminCount(env: Env): Promise<number> {
  const l = await bucket(env).list({ prefix: PREFIX, limit: 1000 });
  return l.objects.length;
}

export async function adminById(env: Env, id: number): Promise<AdminUser | null> {
  const r = await readStored(env, id);
  return r ? open(env, r.doc) : null;
}

export async function adminByEmail(env: Env, email: string): Promise<AdminUser | null> {
  const g = await bucket(env).get(await emailKey(email));
  if (!g) return null;
  const id = Number(await g.text());
  return Number.isFinite(id) ? adminById(env, id) : null;
}

async function nextId(env: Env): Promise<number> {
  const l = await bucket(env).list({ prefix: PREFIX, limit: 1000 });
  let max = 0;
  for (const o of l.objects) max = Math.max(max, Number(o.key.slice(PREFIX.length).replace(/\.json$/, "")) || 0);
  return max + 1;
}

/** Creates an admin; an email that already has an account returns that account instead (the guard is create-once). */
export async function createAdmin(
  env: Env,
  input: { email: string; password_hash: string; role?: string; tenant?: string | null; totp_secret?: string | null; id?: number; created_at?: string; last_login_at?: string | null }
): Promise<AdminUser> {
  const email = input.email.trim().toLowerCase();
  const b = bucket(env);
  const existing = await adminByEmail(env, email);
  if (existing) return existing;
  for (let attempt = 0; attempt < 5; attempt++) {
    const id = input.id ?? (await nextId(env));
    const stored: StoredAdmin = {
      id,
      email,
      password_hash: input.password_hash,
      role: input.role ?? "admin",
      tenant: input.tenant ?? null,
      created_at: input.created_at ?? new Date().toISOString(),
      last_login_at: input.last_login_at ?? null,
      ...(await encryptTotp(env, input.totp_secret ?? null)),
    };
    const put = await b.put(docKey(id), JSON.stringify(stored), {
      onlyIf: { etagDoesNotMatch: "*" },
      httpMetadata: { contentType: "application/json" },
    });
    if (!put) {
      if (input.id !== undefined) break; // that id is taken: fall through to the email check below
      continue; // another request took this id: try the next one
    }
    const guard = await b.put(await emailKey(email), String(id), { onlyIf: { etagDoesNotMatch: "*" } });
    if (!guard) {
      // the email was claimed in the meantime: this document is an orphan, take it back
      await b.delete(docKey(id));
      break;
    }
    return open(env, stored);
  }
  const winner = await adminByEmail(env, email);
  if (!winner) throw new Error("admin account could not be created");
  return winner;
}

type Patch = Partial<Pick<AdminUser, "email" | "password_hash" | "totp_secret" | "role" | "tenant" | "last_login_at">>;

/** Compare-and-swap update of one admin document; an email change moves the guard (new one first, old one after). */
export async function updateAdmin(env: Env, id: number, patch: Patch): Promise<AdminUser> {
  const b = bucket(env);
  for (let attempt = 0; attempt < 6; attempt++) {
    const cur = await readStored(env, id);
    if (!cur) throw new Error("admin not found");
    const next: StoredAdmin = { ...cur.doc };
    if (patch.password_hash !== undefined) next.password_hash = patch.password_hash;
    if (patch.role !== undefined) next.role = patch.role;
    if (patch.tenant !== undefined) next.tenant = patch.tenant;
    if (patch.last_login_at !== undefined) next.last_login_at = patch.last_login_at;
    if (patch.totp_secret !== undefined) Object.assign(next, await encryptTotp(env, patch.totp_secret));
    const newEmail = patch.email?.trim().toLowerCase();
    const moving = newEmail && newEmail !== cur.doc.email;
    if (moving) {
      const claimed = await b.put(await emailKey(newEmail), String(id), { onlyIf: { etagDoesNotMatch: "*" } });
      if (!claimed) {
        const owner = await adminByEmail(env, newEmail);
        if (!owner || owner.id !== id) throw new Error("email_taken");
      }
      next.email = newEmail;
    }
    const put = await b.put(docKey(id), JSON.stringify(next), {
      onlyIf: { etagMatches: cur.etag },
      httpMetadata: { contentType: "application/json" },
    });
    if (!put) continue; // someone else wrote in between: read again
    if (moving) await b.delete(await emailKey(cur.doc.email));
    return open(env, next);
  }
  throw new Error("admin update lost too many races");
}

/**
 * The accounts, ready to log in: on a Worker that still has D1 (an old account during a move) the rows of
 * `admin_users` are copied once with the same ids (docs/R2-DATA-BLUEPRINT.md §5); with no account at all, the owner's
 * account is created from the bootstrap secrets so the portal never locks its owner out.
 */
export async function ensureAdmins(env: Env, hashPassword: (p: string) => Promise<string>): Promise<void> {
  if ((await adminCount(env)) > 0) return;
  if (hasD1(env.DB)) {
    try {
      const rows = await env.DB.prepare("SELECT * FROM admin_users ORDER BY id").all<AdminUser>();
      for (const r of rows.results ?? []) {
        await createAdmin(env, {
          id: r.id,
          email: r.email,
          password_hash: r.password_hash,
          totp_secret: r.totp_secret,
          role: r.role,
          tenant: r.tenant,
          created_at: r.created_at,
          last_login_at: r.last_login_at,
        });
      }
      if ((await adminCount(env)) > 0) return;
    } catch (e) {
      console.error("admin_users copy from D1 failed (falling back to the bootstrap secrets):", e);
    }
  }
  if (!env.ADMIN_BOOTSTRAP_EMAIL || !env.ADMIN_BOOTSTRAP_PASSWORD) return;
  await createAdmin(env, { email: env.ADMIN_BOOTSTRAP_EMAIL, password_hash: await hashPassword(env.ADMIN_BOOTSTRAP_PASSWORD) });
}
