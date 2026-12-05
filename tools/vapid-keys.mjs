// Makes a VAPID key pair for Web Push (RFC 8292), P-256, in the formats worker/push.js reads:
//   VAPID_PUBLIC  = base64url of the 65-byte uncompressed public point (also what browsers take as applicationServerKey)
//   VAPID_PRIVATE = base64url of the 32-byte private scalar d
// Usage:
//   node tools/vapid-keys.mjs              prints the keys and the deploy commands
//   node tools/vapid-keys.mjs --dev-vars   also writes them into .dev.vars (gitignored) for `wrangler dev`, keeping other lines
// The private key is a secret: never commit it. Changing the keys later makes every existing subscription stop working
// (the reminders page then subscribes again with the new key the next time the visitor opens it).
import { webcrypto as crypto } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const b64u = (buf) => Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
const pub = b64u(await crypto.subtle.exportKey("raw", kp.publicKey));
const priv = (await crypto.subtle.exportKey("jwk", kp.privateKey)).d;
const subject = "https://mantra.amoebax.in/";

if (process.argv.includes("--dev-vars")) {
  const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".dev.vars");
  const old = fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n").filter((l) => l && !/^VAPID_(PUBLIC|PRIVATE|SUBJECT)=/.test(l)) : [];
  fs.writeFileSync(file, [...old, `VAPID_PUBLIC=${pub}`, `VAPID_PRIVATE=${priv}`, `VAPID_SUBJECT=${subject}`].join("\n") + "\n", { mode: 0o600 });
  console.log(`wrote ${file}`);
}
console.log(`VAPID_PUBLIC=${pub}\nVAPID_PRIVATE=${priv}\nVAPID_SUBJECT=${subject}\n`);
console.log(`For production (run by the owner, not by scripts):
  wrangler secret put VAPID_PUBLIC     # paste the public key
  wrangler secret put VAPID_PRIVATE    # paste the private key
  wrangler secret put VAPID_SUBJECT    # a contact URL or mailto: address, e.g. ${subject}`);
