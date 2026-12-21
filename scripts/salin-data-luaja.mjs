// One-way copy of luaja.com's data from this repository's (old) Cloudflare account to the new luaja.com Worker
// (Master AXTO v2, Phase 1.1). Reads R2 with this repository's own secrets; sends over HTTPS to https://luaja.com/api/impor,
// authenticated by this run's GitHub OIDC token (no shared secret). The source is only read, never changed or deleted.
// Prints counts only, never object names or content.
const { CLOUDFLARE_API_KEY: KEY, CLOUDFLARE_EMAIL: EMAIL, CLOUDFLARE_ACCOUNT_ID: ACC, ACTIONS_ID_TOKEN_REQUEST_URL: OIDC_URL, ACTIONS_ID_TOKEN_REQUEST_TOKEN: OIDC_TOK } = process.env;
const AUD = 'https://luaja.com/api/impor';
const PAIRS = [['luaja-data', 'DATA'], ['luaja-media', 'MEDIA'], ['luaja-backups', 'BACKUPS']];
const H = { 'X-Auth-Email': EMAIL, 'X-Auth-Key': KEY };
const CF = `https://api.cloudflare.com/client/v4/accounts/${ACC}/r2/buckets`;

async function oidc() {
  const r = await fetch(`${OIDC_URL}&audience=${encodeURIComponent(AUD)}`, { headers: { authorization: `bearer ${OIDC_TOK}` } });
  return (await r.json()).value;
}
async function* list(bucket) {
  let cursor = '';
  for (;;) {
    const r = await (await fetch(`${CF}/${bucket}/objects?per_page=1000${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, { headers: H })).json();
    if (!r.success) throw new Error(`list ${bucket}: ${(r.errors ?? []).map((e) => e.code).join(',')}`);
    for (const o of r.result ?? []) yield o;
    cursor = r.result_info?.cursor;
    if (!r.result_info?.is_truncated || !cursor) return;
  }
}
async function send(batch) {
  const r = await fetch(AUD, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${await oidc()}` }, body: JSON.stringify({ objects: batch }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`impor ${r.status} ${j.error ?? ''} ${j.reason ?? ''}`);
  return j;
}
// Raw download with node:https: fetch() would decompress objects stored with a Content-Encoding header, and the copy
// must keep the stored bytes exactly.
import https from 'node:https';
function raw(url) {
  return new Promise((ok, no) => {
    https.get(url, { headers: H }, (res) => {
      const parts = [];
      res.on('data', (d) => parts.push(d));
      res.on('end', () => ok({ ok: res.statusCode === 200, buf: Buffer.concat(parts), type: res.headers['content-type'] || '' }));
      res.on('error', no);
    }).on('error', no);
  });
}
if (process.env.HITUNG) {
  for (const [bucket] of PAIRS) {
    let n = 0, sum = 0, max = 0, big = 0;
    for await (const o of list(bucket)) { n += 1; sum += o.size ?? 0; max = Math.max(max, o.size ?? 0); if ((o.size ?? 0) > 60e6) big += 1; }
    console.log(`${bucket}: ${n} objects, ${(sum / 1e6).toFixed(1)} MB, largest ${(max / 1e6).toFixed(1)} MB, over 60 MB: ${big}`);
  }
  process.exit(0);
}
const total = {};
for (const [bucket, target] of PAIRS) {
  const t = (total[bucket] = { source: 0, bytes: 0, written: 0, kept: 0, refused: 0, failed: 0 });
  let batch = [], size = 0;
  const flush = async () => {
    if (!batch.length) return;
    const j = await send(batch);
    t.written += j.written; t.kept += j.kept; t.refused += j.refused;
    batch = []; size = 0;
  };
  for await (const o of list(bucket)) {
    t.source += 1;
    const r = await raw(`${CF}/${bucket}/objects/${encodeURIComponent(o.key).replace(/%2F/g, '/')}`).catch(() => ({ ok: false }));
    if (!r.ok) { t.failed += 1; continue; }
    const buf = r.buf;
    t.bytes += buf.length;
    if (buf.length > 5e6) { // large file: one raw request of its own
      const u = new URL(AUD + '/raw'); u.searchParams.set('bucket', target); u.searchParams.set('key', o.key);
      const pr = await fetch(u, { method: 'PUT', headers: { 'content-type': o.http_metadata?.contentType || r.type || 'application/octet-stream', authorization: `Bearer ${await oidc()}` }, body: buf });
      const j = await pr.json().catch(() => ({}));
      if (!pr.ok) { t.failed += 1; console.log(`${bucket}: one large object refused (${pr.status} ${j.error ?? ''})`); continue; }
      t.written += j.written; t.kept += j.kept;
      continue;
    }
    if (size + buf.length * 1.37 > 20e6 || batch.length >= 400) await flush();
    batch.push({ bucket: target, key: o.key, b64: buf.toString('base64'), type: o.http_metadata?.contentType || r.type || '' });
    size += buf.length * 1.37;
  }
  await flush();
  console.log(`${bucket}: source ${t.source} objects (${(t.bytes / 1e6).toFixed(1)} MB) → written ${t.written}, already there ${t.kept}, refused ${t.refused}, unreadable ${t.failed}`);
}
const bad = Object.values(total).some((t) => t.written + t.kept + t.refused + t.failed !== t.source || t.refused || t.failed);
process.exitCode = bad ? 1 : 0; // exitCode, not exit(): exit() can drop log lines still being written to the pipe
