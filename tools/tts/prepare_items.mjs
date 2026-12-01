// Writes the list of clips for tts_gita.py: every Gita verse in Sanskrit (with its speaker line) and, when
// src/gita-hi.js exists, its Hindi meaning.  node tools/tts/prepare_items.mjs [samples]
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const W = {}; W.window = W; vm.createContext(W);
for (const f of ["data.js", "texts.js", "gita.js", "library.js", "gita-hi.js"]) {
  const p = path.join(ROOT, "src", f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, "utf8"), W);
}
export const VOICE = {
  sa: "Aryan speaks slowly and steadily in a calm, devotional tone, like a priest reciting scripture. The recording is very clear, with no background noise, and the speaker is close to the microphone.",
  hi: "Rohit speaks at a slow, gentle pace in a warm, calm voice. The recording is very clear, with no background noise, and the speaker is close to the microphone."
};
// Sanskrit for speaking: speaker line first, line breaks as pauses, no verse numbers
const saSpeak = (v) => ((v.sp ? v.sp + " । " : "") + v.x).replace(/॥\s*[०-९0-9.]*\s*॥?/g, " ॥ ").replace(/\n/g, " ").replace(/\s+/g, " ").trim();
const items = [];
W.GITA_TEXT.forEach((c, ci) => c.v.forEach((v, vi) => {
  const id = `${ci + 1}-${vi + 1}`;
  items.push({ id: `${id}-sa`, text: saSpeak(v), desc: VOICE.sa, seed: 7 });
  const hi = W.GITA_HI && W.GITA_HI[ci] && W.GITA_HI[ci][vi];
  if (hi && !hi.startsWith("(श्लोक")) items.push({ id: `${id}-hi`, text: hi, desc: VOICE.hi, seed: 7 });  // skip "translated with the next verse" notes
}));

if (process.argv[2] === "samples") {
  // three voices to compare, on one well-known verse and its meaning
  const v = W.GITA_TEXT[1].v[46], m = W.GITA_HI ? W.GITA_HI[1][46] : W.GITA_FAMOUS.find((x) => x[0] === 2 && x[1] === 47)[2].hi;
  const s = [
    ["sample-sa-aryan", saSpeak(v), VOICE.sa],
    ["sample-sa-rohit", saSpeak(v), VOICE.sa.replace("Aryan", "Rohit")],
    ["sample-sa-divya", saSpeak(v), VOICE.sa.replace("Aryan", "Divya").replace("a priest", "someone")],
    ["sample-hi-rohit", m, VOICE.hi],
    ["sample-hi-divya", m, VOICE.hi.replace("Rohit", "Divya")],
    ["sample-hi-aryan", m, VOICE.hi.replace("Rohit", "Aryan")]
  ].map(([id, text, desc]) => ({ id, text, desc, seed: 7 }));
  fs.writeFileSync(path.join(ROOT, "tools/tts/samples.json"), JSON.stringify(s, null, 1));
  console.log("samples:", s.length, s[0].text);
} else {
  fs.writeFileSync(path.join(ROOT, "tools/tts/items.json"), JSON.stringify(items));
  console.log("items:", items.length, "(Hindi:", items.filter((x) => x.id.endsWith("-hi")).length + ")");
}
