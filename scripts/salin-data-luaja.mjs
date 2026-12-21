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
    const r = await fetch(`${CF}/${bucket}/objects/${encodeURIComponent(o.key).replace(/%2F/g, '/')}`, { headers: H });
    if (!r.ok) { t.failed += 1; continue; }
    const buf = Buffer.from(await r.arrayBuffer());
    t.bytes += buf.length;
    if (size + buf.length * 1.37 > 20e6 || batch.length >= 400) await flush();
    batch.push({ bucket: target, key: o.key, b64: buf.toString('base64'), type: r.headers.get('content-type') || o.http_metadata?.contentType || '' });
    size += buf.length * 1.37;
  }
  await flush();
  console.log(`${bucket}: source ${t.source} objects (${(t.bytes / 1e6).toFixed(1)} MB) → written ${t.written}, already there ${t.kept}, refused ${t.refused}, unreadable ${t.failed}`);
}
const bad = Object.values(total).some((t) => t.written + t.kept + t.refused + t.failed !== t.source || t.refused || t.failed);
process.exit(bad ? 1 : 0);
