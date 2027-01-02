// A fresh key pair for titip.mjs. As a script: prints the public half, writes the secret half to the file named in the first argument.
import { webcrypto } from "node:crypto";
import { writeFileSync } from "node:fs";
const b64u = (b) => Buffer.from(b).toString("base64url");
export async function pasangan() {
  const k = await webcrypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
  return { PUBLIK: b64u(await webcrypto.subtle.exportKey("raw", k.publicKey)), RAHASIA: b64u(await webcrypto.subtle.exportKey("pkcs8", k.privateKey)) };
}
if (process.argv[1]?.endsWith("kunci-titip.mjs")) {
  const { PUBLIK, RAHASIA } = await pasangan();
  writeFileSync(process.argv[2], JSON.stringify({ RAHASIA }), { mode: 0o600 });
  console.log(PUBLIK);
}
