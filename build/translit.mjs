// Transliteration helpers, split out of build.mjs (C14).
// Readable roman, no diacritics; Hindi drops the word-final schwa.

const CONS = { "क":"k","ख":"kh","ग":"g","घ":"gh","ङ":"n","च":"ch","छ":"chh","ज":"j","झ":"jh","ञ":"n","ट":"t","ठ":"th","ड":"d","ढ":"dh","ण":"n","त":"t","थ":"th","द":"d","ध":"dh","न":"n","प":"p","फ":"ph","ब":"b","भ":"bh","म":"m","य":"y","र":"r","ल":"l","ळ":"l","व":"v","श":"sh","ष":"sh","स":"s","ह":"h" };
const NUKTA = { "क":"q","ख":"kh","ग":"g","ज":"z","ड":"r","ढ":"rh","फ":"f" };
const VOW = { "अ":"a","आ":"a","इ":"i","ई":"i","उ":"u","ऊ":"u","ऋ":"ri","ए":"e","ऐ":"ai","ओ":"o","औ":"au","ऑ":"o" };
const MAT = { "ा":"a","ि":"i","ी":"i","ु":"u","ू":"u","ृ":"ri","े":"e","ै":"ai","ो":"o","ौ":"au","ॉ":"o" };
function tword(w, lang) {
  const m = w.match(/^(.*?)([,;!?‘’“”'"]*)$/);
  if (m[1] === "जय" || m[1] === "जै") return "jai" + m[2];
  const s = [...m[1].normalize("NFC")];
  let out = "", inherent = false, ak = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (CONS[c]) {
      let r = CONS[c], j = i + 1;
      if (s[j] === "़") { r = NUKTA[c] || r; j++; }
      if (c === "ज" && s[j] === "्" && s[j + 1] === "ञ") { r = "gy"; j += 2; }
      ak++;
      const n = s[j];
      if (n === "्") { out += r; inherent = false; i = j; }
      else if (MAT[n]) { out += r + MAT[n]; inherent = false; i = j; }
      else { out += r + "a"; inherent = s[i - 1] !== "्"; i = j - 1; }
      continue;
    }
    inherent = false;
    if (VOW[c]) { out += VOW[c]; ak++; }
    else if (c === "ं" || c === "ꣳ") out += (i === s.length - 1 && lang === "sa") || /[पफबभम]/.test(s[i + 1] || "") ? "m" : "n";
    else if (c === "ँ") out += "n";
    else if (c === "ः") out += "h";
    else if (c === "ऽ" || c === "\u200d" || c === "\u200c" || c === "़") { }
    else if (c === "ॐ") out += "Om";
    else if (c === "।") out += "|";
    else if (c === "॥") out += "||";
    else if (c >= "०" && c <= "९") out += c.charCodeAt(0) - 0x966;
    else out += c;
  }
  if ((lang === "hi" || lang === "mr") && inherent && ak > 1) out = out.slice(0, -1);
  return out + m[2];
}
export function translit(text, lang) {
  return text.split("\n").map((line) => {
    let r = line.split(" ").map((w) => w.split("-").map((p) => tword(p, lang)).join("-")).join(" ");
    r = r.replace(/\s*\|\|\s*(\d+)\s*\|\|/g, " ($1)").replace(/\s*\|+/g, "").trim();
    return r.charAt(0).toUpperCase() + r.slice(1);
  }).join("\n");
}
