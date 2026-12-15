# Website audit notes (15 Dec 2026)

Page-by-page audit, owner ke nirdesh par. Roadmap ke saare phases (1, 2a, 2b,
3a/3b/3c, 4, 5, 6) ke baad kiya gaya. RGB: jo nimnlikhit jaanch hui woh built
site (`public/`, 340 pages) par programmatic tareeke se hui, kyunki is model
ke liye screenshot/image dekhna sambhav nahi hai. Jo cheezein sirf aankh se
dikh sakti hain woh "Owner eye-check" me alag se darj hain.

## Jo jaanch pass hui
- Internal links: 0 toote hue links (340 pages ke saare `href="/..."` targets
  maujood hain).
- Images: 38 images, sabke paas alt text.
- Har page par ek hi `<title>`, meta description, ek hi `<h1>`.
- Hindi spans (`.l-hi`) me Roman akshar: 0 (Rule 1 bina kisi leak ke palit).
- Har reader page (mantra/read/gita/veda/aarti/stotra/chalisa/bhajan/stuti/
  granth/paath) par source/credit block maujood hai.
- `robots.txt`, `sitemap.xml`, `sw.js`, `manifest.webmanifest` sab built hain.
- Static pages me koi `<iframe>` nahi hai (YouTube keval click par, aur
  nocookie par — privacy Rule 7 barqarar).
- Deity page titles me "Ji" hai (exceptions sirf Navagraha group aur
  Om & Shanti, design anusaar).
- "XXX" ke 4 hits sirf account page ke recovery-code placeholder me hain
  (neeche fix #2 dekhein), koi adhoora placeholder text nahi mila.

## Pakke defects (fix list)
1. **Calendar duplicate title.** `/calendar/` aur `/calendar/2026/` dono ka
   `<title>` "Hindu Calendar 2026" hai. Landing page ka title saal-rahit
   karna hai ("Hindu Calendar"), saal wala title sirf `/calendar/<year>/`
   par rakhein (`pages/calendar.mjs`, `yearPage` ka `isIndex` branch).
2. **Account recovery-code placeholder Hindi mode me Roman hai.**
   `placeholder="XXXX-XXXX-XXXX-XXXX"` Hindi mode me bhi dikhega, jo Rule 1
   ("Hindi mode me Roman akshar nahi") ke khilaf hai. Placeholder bina
   aksharon ka rakhein (dashes), taaki dono bhashaon me ek jaisa dikhe
   (`build.mjs`, recovery input).
3. **Katha-prose me "Ji" ka sawal (owner faisla pending, O1).** Titles,
   chips aur naam-labels me har deity ke saath Ji hai, par kathaon ke
   andar devta ke naam bina "Ji" ke aate hain (purani kathaon me bhi, aur
   Phase 3c/4 ki nayi kathaon me bhi — jaise "Shani smiled", "मंगल बोले")।
   Granthon ki kathaon me naam bina Ji ke hi aata hai, isliye vartaman
   sthiti rakhna bhi sahi ho sakta hai. Ye owner ke O1 faisle par nirbhar
   hai; bina faisle ke prose me koi badlav nahi kiya gaya hai.

## Owner eye-check pareekshan (is model se nahi ho sakte)
- Sky band ke chaaron phase (dawn/day/dusk/night) light aur dark dono me,
  WCAG AA ke saath; diya ki lau ka flicker "halka subtle" hai ya zyada
  (O8) — halka sa bhi zyada lage to amplitude ghataya ja sakta hai.
- 360–390px mobile par har module: home Today leaf, panchang table,
  calendar month grids, kundli chart, Who graph, reader Paath mode,
  japa mala, sadhana. (Is model ke liye screenshot dekhna sambhav nahi;
  owner ya kisi vision-wale tool se dekhna hoga.)
- Tiro Devanagari font me ank (खासकर ९ बनाम ६) sahi dikhte hain ya nahi
  (AGENTS me pehle ek baar gadbad mili thi).
- Kinare (edge) cases: bina JavaScript ke pages, screen-reader par Who
  page ki text-list, keyboard se Paath mode.

## Content pendings (pehle se darj, is audit me pushti hui)
- Chaar deityo ki dusri katha abhi pending: Saraswati, Gayatri, Kartikeya,
  Navagraha. Repo me koi pakka alag srot nahi mila (Rigveda 10.125 site par
  Durga ke saath hai, isliye Saraswati ke saath nahi joda).
- Ravivar vrat katha ka prasang pending hai (Vrataraja scan ki OCR seema);
  frame aur seema page par saaf likhi hai.
- Poora text-set pandit-proofread se guzregi (AGENTS open item). Is chakr
  ki nayi kathaein (Phase 3c/4) bhi usi charan me aayengi.

## Chhote sudhaar jin par kaam shuru kiya gaya hai
- Defect #1 (calendar title) — theek kar diya gaya, 15 Dec 2026 (landing
  title ab saal-rahit, built pages par verify kiya).
- Defect #2 (recovery placeholder) — theek kar diya gaya, 15 Dec 2026
  (placeholder me akshar hi nahi rakhe; srot me "XXXX" kahin nahi bacha).
- Defect #3 (Ji in prose) — owner ke faisle par nirbhar, is liye abhi koi
  badlav nahi.

## Ops dhyaan dene wali baatein (AGENTS se, audit me pushti)
- Calendar/reminders data build se 24 mahine ka hai; saal me kam se kam
  ek baar redeploy zaroori hai, varna calendar aage ke mahine khali
  dikhenge.
- Har deploy se pehle `node build.mjs` (service-worker version stamp ke
  liye).
- GitHub Actions minutes lagbhag khatm hain — nayi workflow na jodein.
