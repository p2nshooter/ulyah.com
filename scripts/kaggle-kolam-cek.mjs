// Read-only: counts the keys per provider in the private key collection (ulyah-kunci/kolam.json) and tests each Kaggle
// token with a harmless "list my kernels" call. Prints provider names, counts and results only, never a key.
import { ambilBerkasKolam, kunciSandi } from '../sites/_engine/kolam-ai.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const berkas = await ambilBerkasKolam();
if (!berkas) { console.log('key collection: not readable'); process.exit(0); }
const rahasia = kunciSandi(berkas);
const per = {};
for (const k of berkas.kunci || []) per[k.provider] = (per[k.provider] || 0) + 1;
console.log('key collection, keys per provider:', JSON.stringify(per));
const buka = async (refB64, ivB64) => {
  const k = await crypto.subtle.importKey('raw', Buffer.from(rahasia, 'base64'), 'AES-GCM', false, ['decrypt']);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Buffer.from(ivB64, 'base64') }, k, Buffer.from(refB64, 'base64')));
};
const dir = join(homedir(), '.kaggle');
mkdirSync(dir, { recursive: true });
let n = 0;
for (const k of (berkas.kunci || []).filter((x) => x.provider === 'kaggle').slice(0, 2)) {
  n += 1;
  let t;
  try { t = (await buka(k.key_ref, k.key_iv)).trim(); } catch { console.log(`kaggle #${n}: could not be decrypted`); continue; }
  if (process.env.GITHUB_ACTIONS) console.log(`::add-mask::${t}`);
  const [user, tok] = t.includes(':') ? t.split(':') : ['', t];
  writeFileSync(join(dir, 'access_token'), tok, { mode: 0o600 });
  const env = { ...process.env, KAGGLE_API_TOKEN: tok };
  if (user) env.KAGGLE_USERNAME = user;
  try { execFileSync('kaggle', ['kernels', 'list', '--mine', '--page-size', '3'], { env, stdio: ['ignore', 'pipe', 'pipe'] }); console.log(`kaggle #${n} (status ${k.status || 'none'}): sign-in works`); }
  catch (e) { const lines = String(e.stderr || '') + String(e.stdout || ''); console.log(`kaggle #${n} (status ${k.status || 'none'}, ${user ? 'user:token' : 'token only'}, ${tok.startsWith('KGAT_') ? 'KGAT' : 'other'}): CLI sign-in failed: ${lines.replace(/\s+/g, ' ').slice(-220)}`); }
  // the same check straight against Kaggle's REST API with the token as a bearer
  try {
    for (const path of ['/api/v1/kernels/list?page=1&pageSize=3', '/api/v1/datasets/list?page=1', '/api/v1/hello']) {
      const r = await fetch(`https://www.kaggle.com${path}`, { headers: { authorization: `Bearer ${tok}` }, signal: AbortSignal.timeout(30_000) });
      const body = (await r.text()).replace(/\s+/g, ' ').replace(/[A-Za-z0-9_]{24,}/g, '…').slice(0, 120);
      console.log(`kaggle #${n}: REST ${path.split('?')[0]} ${r.status} ${body}`);
    }
  } catch (e) { console.log(`kaggle #${n}: REST error ${e.name}`); }
  rmSync(join(dir, 'access_token'), { force: true });
}
if (!n) console.log('key collection: no Kaggle keys');
