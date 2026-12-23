# Mantra Sangraha Roadmap

Newest first: see "Research, 22 Dec 2026" at the end of this file for the roadmap after the Shirorekha redesign.

Date: 14 Dec 2026. Status: owner decisions taken (see below); open questions
listed at the end are not decided yet. Implementation started 14 Dec 2026:
Phase 1, Phase 6, Phase 2a aur Phase 2b done, build check ke saath live.
Phase 3a (Dashavatara cards) aur 3b (Ganesh/Shiv/Durga nayi kathaein) done;
Phase 5 done hai; Phase 3c ke do round done hain (Lakshmi, Narasimha, Surya,
Guru, Kali, Shani, Brahma, Ganga par nayi sourced kathaein); Saraswati,
Gayatri, Kartikeya aur Navagraha par katha-vistar pending hai (sirf checked
granth milne par). Phase 4 done hai (Mangalvar, Shukravar aur Shanivar
ki sourced kathaein Vrataraja ke OCR path se jodi hain; Ravivar par sirf
frame spasht likha hai, prasang scan-seema ke karan pending; Budhvar,
Guruvar, Karva Chauth, Ahoi Ashtami, Chhath aur Solah Somvar par imandaar
nokatha wording hi hai).

Feedback this roadmap covers, 7-8 Dec 2026:

- Owner: religion stories on the site, like Vishnu ke avatar, Ganesh ji,
  Shiv ji, aur baki. Kundli banne par saral pandit-style summary: kaun sa grah
  kab se kab tak bhari hai, uska upay kya hoga, kaun si dasha kab tak hai.
  Normal bande ko kundli padhna nahi aata.
- Kanan: thoda animation sun-dial par, diya me aag wala motion type, ya
  floating/live content updates of upcoming events.
- Sameer Goyal: har god ke naam ke saath "Ji" lagao.
- Pratham: Wikipedia jaisi "Who?" search list ho, kaun kisse judta hai.
  Ramayana aur Mahabharata ke har character ka yogdaan bhi ho.
- Owner: vrat ki kahaniya poori karo.

## Owner decisions, 14 Dec 2026

| Sawaal | Faisla |
| --- | --- |
| Animation kitna? | Halka subtle: sirf diya flame ki halki flicker aur sooraj ka slow arc movement. Reduced-motion par bilkul band. Calm feel rakho. |
| "Ji" kahan lage? | Visible naam har jagah: English me "Shiva Ji", Hindi me "शिव जी", har title/list me. Andar ka data/search naam purana hi rahega. |
| Katha kahan rahegi? | Deity pages expand karo. Alag hub nahi. |
| Character "Who?" scope? | Visual graph pehle: pehle rishton ka map/graph banao, text baad me. |
| Kundli summary had? | Saral bhasha + dates + sourced upay. Nayi bhavishyavaani (phala) nahi. Upay sirf jahan granth/commentary/popular source mile, tag ke saath. |
| Vrat katha source? | Sourced hi rakho. Jahan granth mila wahi katha; jahan nahi mila saaf likho. |
| Priority | Phase 1 me sab chuna: Ji suffix, Kundli pandit summary, avatar/katha vistar, character "Who?" list, vrat kathaein poori, animation + live events. |

Order neeche dependency aur risk se rakha hai, isliye "sab Phase 1" ka matlab
hai sab isi round me, ek ke baad ek, har ek build karke check karke.

## Pakki baatein (AGENTS.md rules, in par koi kaam nahi tod sakta)

1. Hindi mode me Devanagari hi: koi roman letter nahi. "Ji" Hindi me "जी"
   likha jayega. Har naya text English + Hindi dono me (L / Lh).
2. Design shaant rahega: flat, koi gimmick animation nahi, sky ke bahar
   gradients/shadows nahi. Upar wala subtle animation iska ek chhota
   exception hai, owner ke faisle se.
3. Har religious/astrological claim ke saath source. Source na mile to page
   par saaf likho, yaad se mat bharo.
4. Header me 7 items hi rahenge. Naya page menu group me jayega, header me nahi.
5. Kundli par naya "phala" nahi banta jab tak uski kitab aur chapter/verse
   check na ho. /kundli/method/ page har badlav ke saath update hoga.
6. Privacy vaisi ki vaisi: koi third-party request nahi, koi nayi library nahi.
7. Commit/push sirf owner bole tab. Owner ne 14 Dec 2026 ko bola hai
   ki is kaam ko GitHub par push karke live bhi rakhna hai; uske steps aur
   key wala hissa neeche "GitHub push aur live deploy" me hai.

## Abhi kya hai (baseline, file ke saath)

### Deity kathaein

- 20 deity profiles, kul 31 chhoti kathaein, har katha ke saath src
  (src/gods.js). Ganesh 3, Shiv 3, Vishnu 2, Krishna 3, Rama 2, Hanuman 3,
  Durga 2. Baaki 13 deityo par sirf 1-1 katha hai.
- Vishnu page par Dashavatara ke sirf naam list hain, 10 naam: Matsya, Kurma,
  Varaha, Narasimha, Vamana, Parashurama, Rama, Krishna, "Buddha / Balarama",
  Kalki (src/gods.js:83, render build.mjs:618). Owner ne 9 avatar kaha tha;
  list me 9va number do paramparaon me alag hai (Buddha ya Balarama), isliye
  slot ek saath dikhta hai.
- Kathaein deity page par "Stories" section me aati hain (build.mjs:621) aur
  search index me unke title/shabd jude hain (build.mjs:431).

### Kundli

- Summary pehle se hai (assets/kundli-ui.js:55): key facts (lagna, rashi,
  janm nakshatra, chalti dasha), phir 3 cards: Brihat Jataka 16 (Chandr
  nakshatra), Brihat Jataka 17 (Chandr rashi), BPHS 24 (lagna lord ka bhav),
  shart check ke saath (assets/kundli-text.js).
- Dasha ki saari dates table/bar me hain (assets/kundli-ui.js:220), pehle 100
  saal ki mahadasha line ke saath.
- Sade Sati aur dhaiya ki saari dates (100 saal) pehle se hain
  (assets/kundli-ui.js:134), aur summary me ek line bhi hai (line 104):
  abhi chal rahi hai ya nahi, agli kab hai.
- Gochar (transit) ek date ke liye table me hai (assets/kundli-ui.js:117).
  Usme grah ki apni ashtakavarga bindu dikhti hai: 5 ya zyada aam taur par
  shubh mana jata hai, 4 madhyam, kam par nirbal (line 44). Ye engine ka
  hissa hai, naya phala nahi.
- Upay abhi sirf kundli matching page par hai, tag system ke saath: text /
  commentary / popular tradition / no remedy found
  (assets/kundli-match.js:177). Kundli page par upay section nahi hai.
- Matlab: owner jo mang raha hai ("kon si dasha kab tak", "kaun sa grah kab
  se kab tak bhari") uski dates engine pehle se nikaalti hai. Gap sirf itna
  hai: ye sab aam bande ki bhasha me ek jagah, upar, nahi kaha gaya; aur
  "bhari" avadhi ke liye koi upay section Kundli page par nahi hai.

### Vrat kathaein

- /vrat/ par sourced kathaein kai vrats ki hain (pages/vrat.mjs:37 render
  karta hai; src/vrat.js). 13 jagah nokatha saaf likha hai:
  vinayaka-chaturthi (vrat page par; festival guide par Vrataraja wali
  Siddhivinayak katha hai, src/festivals-more.js me), amavasya (apni koi
  katha nahi), masik-shivratri (katha Mahashivratri page par hai),
  mangalvar, budhvar, guruvar, shukravar, shanivar, ravivar (weekday vrats:
  katha lok-prachalit hai, Puranon me nahi milti), karva-chauth (Veeravati
  katha lok-prachalit), ahoi-ashtami (lok-prachalit), chhath (verify karne
  layak katha nahi mili), solah-somvar (lok-prachalit).
- Festival guides (/festivals/<guide>/) par kuch aur kathaein sourced hain,
  jaise Holi ki Dhundha (Bhavishya Purana), Diwali ki Bali raat, Onam ki
  Vamana-Mahabali (Bhagavata 8.18-23). Ye pattern vrat page par bhi chalega.

### Home: sooraj, diya, upcoming events

- Home masthead me sooraj apne asal arc par real samay se chalta hai
  (assets/app.js:403 placeSun). Position har 5 minute me dobara nikalti hai
  (assets/app.js:431), beech me koi smooth movement nahi hai.
- Diya ka SVG flat hai, flame still hai (build.mjs:181 DIYA, comment me
  likha hai "the flame is still"). Home masthead par dikhta hai
  (build.mjs:474, css assets/style.css:237).
- Upcoming events home par pehle se hain: panchang leaf (aaj ki tithi,
  nakshatra, vrat/panchang) aur agle 5 festival, saved place ke hisaab se
  (assets/panchang-ui.js:54, 75, 183). Sadhana widget me bhi upcoming hai.
  Matlab "live updates" ka matlab naya floating widget nahi banna chahiye;
  inhi cards ko sahi samay par refresh rakhna hai (dekho Phase 5).

### Characters / "Who?"

- Characters ke alag pages nahi hain. Rama, Krishna, Hanuman aadi ke deity
  pages hain (20 deities), aur search index me "god" kind hai
  (assets/app.js:435 KIND). Arjun, Yudhishthir aadi ki entry search me nahi
  aati, kyunki unke page hi nahi hain.
- Rishton ki jankari deity profiles me look/about me bikhri hai (consort,
  vahana, abode), koi ek jankari-structure nahi hai jisse graph ban sake.

## Phase 1: "Ji" suffix (chhota, pehle) — done, 14 Dec 2026

Ho gaya: src/data.js ke GODS naam badle (EN me " Ji", HI me " जी") —
18 deityo par. Navagraha (samuh naam) aur universal (ॐ seal) par jaan-bujh
kar nahi lagaya. Yahi ek source har page, title, chip, search index aur
home weekday card ko chalata hai, isliye sab jagah apne aap badal gaya.
URL/id wahi hain; search me "Shiva" aur "Shiva Ji" dono milte hain.
Khula roop chuna hai: "शिव जी" (chipka nahi).

Kaam:

- [ ] Ek display helper banao jo deity naam ke aage " Ji" / " जी" jode.
      Data (src/data.js GODS en/hi) purana hi rahega, taaki search, URL aur
      id na badlein. Search me "Shiva" aur "Shiva Ji" dono milein, iske
      liye alias me Ji wala roop jodo.
- [ ] Jin jagahon par deity ka naam dikhta hai wahan helper lagao: /gods/
      list, deity page ka heading, home "aaj ke devta" card
      (assets/app.js:417 W.week ke naam), weekday map, related links/pills,
      festival/vrat cards me devta ka naam jahan aata hai.
- [ ] Jahan naam sentence ke beech me aata hai wahan vyakaran check karo:
      English "About Shiva" ab "About Shiva Ji" hoga; Hindi me
      "शिव का दिन" ab "शिव जी का दिन" hoga. Hindi me naam ke saath "जी"
      aam taur par naam se chipka ya alag dono chalta hai; baaki kathao me
      "पार्वतीजी", "शिवजी" pehle se chipka hai. Ek roop chuno aur sab jagah
      wahi rakho (khula sawal O1).
- [ ] Exceptions list owner se confirm karke rakho (O1): universal (ॐ seal),
      navagraha (samuh naam hai), gayatri (chhand/devi dono), ganga (nadi
      aur devi dono). Default: in par bhi lagao, jab tak owner na bole.

Check: node build.mjs; English/Hindi, desktop/mobile screenshots; Hindi mode
me koi roman akshar leak na ho; search me "Shiva" aur "Shiva Ji" dono chalein.

## Phase 2: Kundli pandit-style summary

Phase 2a done, 14 Dec 2026: Summary ke top par saral narration joda —
abhi kaun si mahadasha/antardasha chal rahi hai, kab tak, uske baad kaun si
antardasha kab tak (assets/kundli-ui.js sectionSummary, class ksum-now).
Dates engine se hi aati hain, koi naya phala nahi. Phase 2b done, 14 Dec
2026: Kundli page par "Upayas (उपाय)" section joda (id kupaya) — sirf abhi
chal rahi dasha, chalti Sade Sati/dhaiya, aur Mangal dosha ke liye, matching
page wale hi tagged items (text/commentary/popular/no remedy found) ke
saath. Text items wahi hain jo matching ke liye pehle se source-checked
hain: BPHS 84 graha-shanti, BPHS 80.47-49, MC 6.7. Dasha-swaami ke liye
khaas upay "none" tag ke saath saaf likha hai; Sade Sati ke Hanuman
Chalisa/Shani aarti paath "popular tradition" tag ke saath, site ke maujooda
paath pages se link karke. Method page me #upaya subsection aur BPHS
adhyay 80/84 Sources me jode hain.

Engine ko haath nahi lagana hai is phase me. Dates pehle se nikalti hain.
Sirf upar ek saral narration aur ek upay section jodna hai.

### 2a. "Abhi kya chal raha hai" narration (Summary ke top par)

Teen dated paratein pehle se hain. Inko aam bhasha me, ek-ek line me kaho,
har line ke aakhir me section ka link (Dasha, Sade Sati, Gochar):

1. Dasha: "Abhi X mahadasha ke andar Y antardasha chal rahi hai, Z tareekh
   tak. Iske baad W antardasha aayegi, (uski tareekh) tak."
   (chalti dasha aur uski end date summary keys me pehle se hai,
   assets/kundli-ui.js:62; agli antardasha dasha table se milegi.)
2. Shani parat: "Shani ki Sade Sati abhi chal rahi hai (dates) / nahi chal
   rahi; agli Sade Sati (dates) se hai." Dhaiya ho to uski dates.
   (satSummary line 104 pehle se aisi line banati hai; narration me use
   poori tarah likho, chhota nahi.)
3. Gochar parat ("grah bhari" ka teesra matlab): "Is samay falane grah
   falani rashi me hai; us rashi me uski bindu (number) kam/zyada hai."
   Ye sirf bindu wala purana niyam hai (5+ shubh mana, 4 madhyam, kam nirbal),
   koi naya phala nahi. Kaun sa grah "bhari" hai, ye upar wali do parato
   (dasha + Sade Sati) se hi kaho; gochar sirf us samay ka haal batayega.

Har line ke neeche chhota note: "Ye tareekhein is kundli ki dasha/ganit se
nikli hain. Naukri, shaadi ya dhan kab hoga, ye is page par nahi kaha gaya;
uske liye shastra ke aur ang dekhne hote hain." (Aisi hi maryada matching
page par pehle se hai, assets/kundli-match.js:156.)

### 2b. Upay section (Kundli page par naya, Summary ke baad)

- Sirf un avadhiyo ke liye jo abhi chal rahi hain ya jo narration me aayi
  hain (chalti dasha, chalti Sade Sati/dhaiya). Har grah ke liye upay list
  mat banao.
- Har upay ke saath wahi tag jo matching page par hai: text / commentary /
  popular tradition / no remedy found. Tag ke bina koi upay nahi.
- Pehle source check karne ki list (yaad se mat likho):
  - BPHS me graha-shanti / upay par kya hai, asal adhyay/shlok dekh kar.
  - Sade Sati ke liye jo lok-upay chale aate hain (jaise Hanuman Chalisa,
    Shani stotra ka paath), unhe "popular tradition" tag do aur site ke
    maujooda paath pages se link karo. Ye granth ka upay hai, aisa mat likho
    jab tak granth me na mile.
  - Jahan kuch na mile, wahan wahi likho jo matching page par hai:
    "Hamare dekhe hue granthon me iska koi upay nahi diya gaya."
- /kundli/method/ page me naya section jodo: upay kahan se liye, kaun se
  granth check kiye, kahan upay nahi mila. Bina iske Phase 2 shuru nahi hoga.
- Print me Summary aur upay pehle aayein (details open karne wala
  beforeprint logic line 365 maujood hai).

Check: 3-4 asal janm-kundliyo par narration ki tareekhein dasha/Sade Sati
tables se mila kar dekho; English/Hindi dono me; engine na chhoone se
sankhyaein wahi rahengi, phir bhi ek kundli Swiss Ephemeris jaanch (AGENTS
me di hui) se mila lo agar kuch engine me badla ho.

## Phase 3: Avatar aur deity kathaein (deity pages par hi)

Phase 3a done, 14 Dec 2026: Vishnu page par Dashavatara ke 10 sourced
story cards hain (src/gods.js avatarStories, build.mjs Dashavatara
section). Matsya (Bhagavata 8.24), Kurma (8.7), Varaha (3.13) aur
Parashurama (9.16) ki kathaein granth se verify karke likhi hain;
Narasimha/Vamana/Rama/Krishna ke cards unki maujooda kathaon/pages se
link karte hain. Buddha/Balarama wala card dono paramparaen saaf likhta
hai (Bhagavata 1.3.23 naam deta hai 19vein/20vein ke roop me, 1.3.24
Buddha ka), aur Kalki card sirf wahi kehta hai jo 1.3.25 me hai ki woh
aane wale hain. Search index me naye cards jude hain. Phase 3b done,
14 Dec 2026: Ganesh par Siddhivinayaka katha (Vrataraja 1897, usi caveat
ke saath jo festival guide par hai), Shiv par Sati-Daksha (Bhagavata 4.4),
Durga par Shumbha vadh (Devi Mahatmya 10) se ek-ek nayi katha jodi hai.
Phase 3c, pehla round, 14 Dec 2026: Lakshmi par Durvasa ki mala-wali katha
(elephant dwara phenki gayi mala, Indra ko shrap; Vishnu Purana, Pratham Ansh
9, Wilson 1840 anuvad se verify), Narasimha par khambe se pehle Prahlada par
hue asafal prayas (trident, hathi, sarp, vish, agni, jal, pathar aadi;
Bhagavata 7.5.39–44), Surya par Gita ki pratham kadi (Vivasvan ko updesh,
phir Manu, phir Ikshvaku; Gita 4.1–3, repo ke Gita path se verify), Guru par
Dattatreya (Atri-Anasuya putra, Alarka-Prahlada-Yadu ko atmavidya;
Bhagavata 1.3.11). Phase 3c, dusra round, 14 Dec 2026: Kali par Madhu-Kaitabha
prasang me Mahamaya dwara moha (Devi Mahatmya 1, repo ke apne path se verify;
Vishnu ne panch sahasra varsh yuddh ke baad asuro ko god par rakhkar chhed
diya), Shani par Sanjna-Chhaya katha (Sanjna tej seh na saki, chhaya ko apne
sthan par rakha, Savarni-Shani-Tapati janm; Markandeya Purana 77 aur 106,
Pargiter anuvad se verify), Brahma par jal me do akshar sunne aur sahasra-varsh
tap ki katha (Bhagavata 2.9), Ganga par Shantanu-vivah, aath vasu-putra aur
Devavrat janm (Mahabharata, Adi Parva, Sambhava Parva khand 96–100, Ganguli
anuvad, Wikisource). Baaki chaar deityo (Saraswati, Gayatri, Kartikeya,
Navagraha) par aage kathaein sirf tab judengi jab unki granth-katha checked
text me milegi; unverified lok-kathaein (jaise Shani-Hanuman takraav, Palani
parampara) nahi jodi gayi hain.

### 3a. Vishnu Dashavatara vistar (pehle)

- Vishnu page ki naam-list (build.mjs:618) ko har avatar ki chhoti katha
  card me badlo: naam, 4-6 line ki katha, src. Vamana ki katha pehle se hai
  (teen pag), Narasimha/Rama/Krishna ki kathaein unki apni deity pages par
  hain; wahin se link karo, dohrao mat.
- Bina deity page wale avatar (Matsya, Kurma, Varaha, Parashurama, Kalki):
  inke liye card Vishnu page par hi rahega ya chhota deity page banega,
  ye O2 hai. Default card hi rakho, header/menu bhaari nahi hoga.
- 9va slot: ek card me dono parampara likho. Bhagavata 1.3.24 me Buddha
  avatar hai (site par festivals-more.js me pehle se cite hai); kuch
  liston me Balarama hai. Card me ye farq saaf likho, ek ko chup-chaap
  sahi mat thahrao.
- Kalki: "aane wala hai" katha nahi hoti. Card me sirf itna likho ki
  granthon me uska varnan kya hai, jis granth ko padha ho uske saath.
- Har avatar ke liye pehle asal granth padho (Bhagavata 1.3 aur 2.7 me
  avatar list hai; Matsya/Kurma/Varaha ki pramukh kathaein Bhagavata aur
  Mahabharata me milengi, par jo padha ho wahi cite karo). Wikisource /
  public-domain print hi source banege, bhakti sites nahi.

### 3b. Ganesh, Shiv, aur baki deityein

- Tranche 1 (naam confirm karna hai, O3): Ganesh (abhi 3 kathaein; Moon ke
  shraap wali katha Shani profile me hai src/gods.js:338, use Ganesh page
  se link karo), Shiv (abhi 3; Tripurasura, Daksha-yagya jaise pramukh
  prasang, jo granth padha jaye usi se), Durga (2 kathaein; Mahishasura
  vadh Devi Mahatmya se, site par pehle se hai), Rama/Krishna (Ramayana/
  Bhagavata links pehle se hain), Hanuman (3).
- Tranche 2: baaki 13 deityein jahan sirf 1 katha hai (Lakshmi, Saraswati,
  Kali, Surya, Gayatri, Kartikeya, Narasimha, Shani, Brahma, Guru, Navagraha,
  Ganga). Har par 1-2 aur sourced katha, jab granth mile tab hi.
- Har nayi katha purani format me: title EN/HI, d EN/HI, src EN/HI.
  "Popular tradition" wali baat katha ke andar alag se likho, jaise Rama
  page par jhoothe-ber wali tip hai (src/gods.js:128-130).
- Nayi tasveer is phase me nahi. Agar kabhi lage to sirf Wikimedia Commons
  public-domain/CC0, aankh se dekh kar (AGENTS deity paintings wala hissa).

Check: har deity page build; search me nayi katha title aana chahiye
(INDEX khud judega); screenshots EN/HI.

## Phase 4: Vrat kathaein poori (source hunt)

Phase 4 hunt done, 14 Dec 2026 (kathaein abhi pending): Vrataraja (1897
print, archive.org) ka poora OCR text dhoondha gaya. Karva Chauth (चौथ
0 hits; करवा ke hits phoolon aur naamon ki list me nikle, Vrataraja me
nahi), Ahoi Ashtami (0), Veeravati (0), Solah Somvar (षोडश ke hits kewal
षोडशोपचार aur taul me), Guruvar (गुरुवार 0) — inke liye Vrataraja me
katha nahi mili, nokatha wording wahi imaandar rahegi. Vrataraja ki
soochi (p.341–346) me Ravivar, Mangalvar, Shukravar (Varadalakshmi) aur
Shanivar (Shanaishchar) ki kathaein listed hain, par 1897 print ka OCR
itna garbled hai (conjunct toote hue) ki unhe surakshit roop se sunaya
nahi ja sakta; in chaaron pages ki nokatha wording sahi sthiti wali kar
di hai. Vinayaka Chaturthi page ab Ganesh Chaturthi guide ki
Siddhivinayaka katha ki ore ishara karta hai. Chhath ke liye Vrataraja ke
षष्ठी sections doosre Shashthi vrats hain (Kartik ka Chhath nahi), isliye
Chhath ki nokatha waisi hi hai. Phase 4 poora, 15 Dec 2026: printed
page-tasveerein is model ke liye padhna sambhav nahi tha (image input
support nahi), isliye weekday-khand ka OCR path dhyaan se padha gaya aur jo
prasang usme spasht the wahi jode hain — Mangalvar (Padma Purana,
Bhaumavar-katha: Nandak ki poshya putri, pati ka punarjeevan vardaan,
21 Mangalvar ka phal), Shukravar (Bhavishyottara Purana, Varada-Lakshmi:
Chitranemi ka kushta-mukti aur Kailasa/Vaikuntha vardaan), Shanivar
(Skanda Purana: Dasharath dwara Rohini-bhed rokna, 12-varshiya akal se
mukti, shani-stotra). Ravivar me Mandhata–Vasishth aur Samba–Krishna ka
frame spasht hai par beech ke katha-shlok aspasht rahe, isliye prasang nahi
joda gaya; nokatha wording me seema saaf likh di hai. Ye kathaein abhi
pandit-proofread charan se guzregi (poore set ke liye AGENTS open item).

Ye "likhne" ka kaam nahi hai, "dhundhne" ka hai. Sourced-only faisla hai.

- [ ] Har nokatha vrat ke liye granthon ki list check karo jo site pehle se
      istemal karti hai: Vrataraja (1897 print, archive.org), Dharmasindhu,
      Nirnaya Sindhu, Padma, Skanda, Shiva, Bhagavata, Mahabharata, Ganesha
      Purana. Jo na mile uspar nokatha wala saaf vakya hi rahega, bas
      wording ek jaisi rakho.
- [ ] Kaam ki ummeed imandari se likho: weekday vrats (Mangal/Budh/Guru/
      Shukra/Shani/Ravi), Karva Chauth, Ahoi Ashtami, Solah Somvar ki
      kathaein lok-prachalit hain; inke granth milne ki ummeed kam hai.
      In par "poora" ka matlab hoga: ek baar asal granthon me dhoondha,
      na mila to saaf likha. (O6 me confirm karna hai ki ye manzoor hai.)
- [ ] Chhath aur Vinayaka Chaturthi (vrat page) pehle check karo, in par
      granth milne ke chance zyada hain. Satyanarayan ki Skanda attribution
      abhi bhi unverified hai; naya daava mat jodo.
- [ ] Amavasya aur Masik Shivratri par katha dhundhna hi nahi hai: page
      pehle se samjhata hai ki katha dusre page par hai / apni katha nahi.

Format wahi: katha { t, p[], src, url } (src/festivals-more.js wala
pattern), render pages/vrat.mjs:37.

## Phase 5: Character "Who?" graph + list

Phase 5 done, 14 Dec 2026: /who/ page banaya (pages/who.mjs, data
src/characters.js) — 24 characters (Ramayana 10, Mahabharata 12,
Vishnu-Shiv shared). Static SVG graph pehle (build-time bana, koi JS
library nahi; node dabane par us character ki entry par jad), neeche poori
text list: har entry me yogdaan (EN/HI), typed sambandh (parent, spouse,
sibling, guru, devotee, avatar, enemy, helped, author, elder) ulte-seedhe
dono dikhte hain, aur maujooda deity pages, Sundarkand aur Gita se links.
Menu me Scriptures group me juda hai, header ke 7 items nahi badle.
Search me "character" kind ke 24 entries hain. Srot page par saaf likhe
hain (Valmiki Ramayana; Mahabharata Adi/Bhishma Parva; Bhagavata 1.3
avatar links); shlok-star ke sandarbh granth-shodhan ke saath judenge,
jo site-vyapi khula kaam hai. List bina JS ke bhi padhi ja sakti hai
(details/summary), graph chhoti screen par bhi wahi SVG hai.

Owner ka faisla: visual graph pehle. Isliye data model aur graph pehle,
lambe text baad me.

### 5a. Data (graph ka aadhaar)

- Ek nayi data file, jaise src/characters.js: har character ka id, naam
  EN/HI, epic (ramayana/mahabharata/shared), graph me x,y, aur edges:
  { to, type, src }. Edge type sirf ye: pita/mata, pati-patni, bhai-behen,
  guru, devta-avatar, bhakt, shatru, sahayak. Har edge ke saath granth
  (Valmiki Ramayana kaand, Mahabharata parva, Bhagavata skandh) jo asal me
  padha gaya ho. Yaad se edge nahi.
- Pehla graph 20-25 node ka rakho (default list, O4 par cut confirm karo):
  Ramayana: Rama, Sita, Lakshmana, Bharata, Hanuman, Dasharatha, Ravana,
  Vibhishana, Kumbhakarna. Mahabharata: Krishna, Yudhishthira, Bhima,
  Arjuna, Nakula, Sahadeva, Draupadi, Bhishma, Drona, Karna, Duryodhana,
  Kunti. Shared/devta: Vishnu (Rama/Krishna avatar link), Shiv (Hanuman
  parampara, "lok-parampara" tag ke saath), Vyasa, Valmiki.
  Ye list site ki maujooda granth-seema se badi hai: Mahabharata ke asal
  granth site par abhi Gita aur kuchh kathaon tak seemit hain, Ramayana
  par Sundarkand (Manas) aur Valmiki uddharan hain. Isliye har edge ka
  source check is phase ka asal kaam hai, graph banana uske baad aasaan hai.

### 5b. Page (naya, menu group me)

- Slug O4 par: /who/ ya /characters/. Header ke 7 items me nahi jayega;
  GROUPS (build.mjs:135) me Prayers/Worship group me jayega, menu/footer/
  home khud uthayenge.
- Page ka upari hissa graph: build time par static inline SVG, koi JS
  library nahi, koi third-party nahi. Node dabane par usi page par
  character ke hisse par scrolle, jahan 3-5 line ka yogdaan aur uske
  rishton ki list text me hai. Mobile par SVG chhota hoga, isliye text
  list hi asal cheez hogi; SVG ko aria-hidden rakh kar list ko screen
  reader ke liye primary rakho. (Ye design rule se thoda alag hai:
  site flat hai; graph me sirf patli line aur naam, koi shadow/gradient
  nahi.)
- Har character ki list entry: naam, epic, 3-5 line yogdaan (EN/HI),
  "judta hai" links (upar wale edges, ulta bhi dikhega), aur maujooda
  pages ke links (deity page ho to /gods/<id>/, Gita ho to /gita/, Sundarkand
  ho to uska read page).
- Search me jodo: build INDEX me nayi rows (kind "character"), app.js KIND
  me naya label (assets/app.js:435). "Arjun" type karne par entry mile.

Check: graph ke har node/edge ki sochi samjhi jaanch source list se;
360px aur 1280px par bina horizontal scroll; EN/HI; bina JS ke bhi list
padhni chahiye (SVG static hai to ye khud hoga).

## Phase 6: Subtle animation + live updates — done, 14 Dec 2026

Ho gaya: diya flame (build.mjs DIYA me .diya-flame group + style.css me
halki 3.4s flicker), sooraj ka arc (assets/style.css .sky-body par 300s
linear transition, taaki har 5-minute update par gliden kare), aur
panchang-ui.js me midnight/visibility refresh (date badle to home leaf
dobara bane). Reduced-motion par global rule sab band kar deta hai.

Owner ka faisla: halka subtle, isliye is phase ka matlab hai sirf ye teen
cheezein. Isse zyada kuch nahi.

1. Diya flame: DIYA SVG (build.mjs:181) me flame wale dono path ko ek
   group me class do. CSS me ek slow, chhoti harkat: scale/skew 1-2%
   ka farq, 3-4 second, ease-in-out, infinite alternate. Sirf ye diya
   (home sky band). Reduced-motion par global rule
   (assets/style.css:955) ise band kar dega, wahi kaafi hai. Aakhri
   nazar me owner dekhega ki flame "jal rahi" lage ya "hil rahi" lage; zyada lage to kam kar dena (O8).
2. Sun-dial slow movement: placeSun (assets/app.js:403) har 5 minute me
   sooraj ki nayi jagah rakhta hai. Us element par CSS transition
   (left/top par, lagbhag 60 second linear) laga do, taaki sooraj jump ki
   jagah dheere ghumta lage. rAF/animation loop nahi chalana: battery aur
   shaanti dono ke liye bekaar hai. Raat me Moon waisa hi sthir rahega.
3. Live upcoming updates: floating widget nahi banna hai. Ye teen sudhaar
   kaafi hain:
   - Aadhi raat badalne par Today card, panchang leaf aur agle festival
     apne aap naye din ke ho jayein (abhi refresh suntimes/skychange par
     hai, assets/app.js:429; panchang-ui ka leaf render bhi check karo).
   - Tab wapas lane par (visibilitychange) bhi ek baar refresh ho.
   - "Now" wala hissa pehle se har 5 minute refresh hota hai (line 431),
     wahi rakho.

Check: ?sky=dawn|day|dusk|night chaaron par screenshots (sky band ke
rang nahi badlne chahiye); reduced-motion on karke dekho ki flame aur
sooraj dono sthir hain; koi nayi animation style.css ke global reduced
rule ko na tode.

## Har phase ka aam check (AGENTS wala tareeka)

1. `node build.mjs` chalao, error 0 ho.
2. Headless Chrome: har badla page 1280px aur 360-390px, English aur Hindi,
   light aur dark: HTTP 200, JS error nahi, horizontal scroll nahi.
3. Screenshots aankh se dekho, khaas kar Hindi mode me roman leak aur
   Devanagari ank (Tiro font wala purana dikkat dhyaan me rakho).
4. Kundli engine chhooa ho to Swiss Ephemeris jaanch dobara (120 random
   charts, AGENTS me hai). Is roadmap me engine badalne ka koi kaam nahi hai.
5. Push aur live deploy neeche wale section ke steps se hoga: pehle
   `node build.mjs`, phir GitHub push, phir laptop se `wrangler deploy`,
   aakhir me live site par spot-check.

## Khule sawal (inhe pehle confirm karo, roadmap me "default" sirf chalne
ke liye likha hai)

- O1 "Ji": Hindi me chipka roop ("शिवजी", jaise kathaon me hai) ya khula
  roop ("शिव जी")? universal, navagraha, gayatri, ganga par lagega ya
  nahi? Page ke <title> me bhi lagega ya sirf dikhne wale naam me?
- O2 Avatar: Matsya, Kurma, Varaha, Parashurama, Kalki ke alag chhote
  deity pages banain (20 se upar deityein ho jayengi, sab jagah list
  badlegi) ya cards Vishnu page par hi rahein? (Default: cards.)
- O3 Katha gintee: pehle tranche me har bade devta par kitni nayi kathaein?
  (Default: Ganesh/Shiv/Durga/Rama/Krishna/Hanuman par 2-2 aur, baaki
  baad me.) Aur "aur baki" me kaun se devta pehle aayein?
- O4 Who page: slug /who/ ya /characters/? 20-25 node ki upar wali list
  me kaun rahe, kaun kate? Graph chhoti screen par dikhe ya sirf list
  dikhe aur graph bada screen par? (Default: graph sab par, list neeche
  primary text.)
- O5 Kundli upay: shuru me upay sirf chalti dasha aur chalti Sade Sati/
  dhaiya ke liye ho, ya agli avadhi ke liye bhi list ho? (Default: sirf
  chalti hui. Agli ke liye baad me.) BPHS graha-shanti wala hissa asal me
  padh kar hi cite hoga; agar granth me na mile to popular tag hi lagega.
- O6 Vrat: weekday vrats aur Karva Chauth/Ahoi par expected natija ye hai
  ki katha nahi milegi aur page par saaf likha rahega. Ye "poora" maana
  jayega ya in par lok-katha label ke saath deni hai? (Faisla 14 Dec ko
  sourced-only raha hai; ye sirf usi ki pushti hai.)
- O7 Kanan ka "floating": is roadmap me floating overlay ki jagah Today
  card ka auto-refresh rakha hai. Kanan ko ye manzoor hai ya uska matlab
  kuch aur tha?
- O8 Animation ki matra: flame flicker ka prototype dekh kar owner
  batayega ki sahi hai, kam karein ya band karein. Ye Phase 6 ke baad ka
  chhota check hai, pehle se pakka nahi.
- O9 Push/deploy kab aur kaise: har phase ke baad turant push + live
  (default yahi rakha hai), ya saare phases khatm karke ek baar? Aur push
  HTTPS se hi hoga ya SSH remote par switch karna hai (neeche dekho)?

## GitHub push aur live deploy (har phase ke baad)

Owner ne 14 Dec 2026 ko kaha hai: code GitHub par push ho aur live bhi rahe.
Isliye har phase ke check poore hone par ye steps chalenge (O9 par confirm
hoga ki har phase par hi ho ya aakhir me ek baar; default har phase par hai,
taaki kharabi chhoti rahe):

1. `git status` aur `git diff` dekho; sirf is phase ki files stage karo.
   `.stats-key`, `.dev.vars` aur koi key file kabhi commit nahi hogi
   (ye .gitignore me hain, phir bhi status par nazar rakho).
2. Chhota commit, repo ki purani style me message (jaise "Round 3: ...").
3. `node build.mjs` dobara chalao (service-worker cache version naye date
   se stamp hoga), phir push karo.
4. Wrangler laptop se hi chalega (AGENTS: GitHub Actions minute khatm hone
   par hain, naya workflow mat banao). Owner ki machine par wrangler ka
   path: `/home/amoeba/Downloads/amoebax-outreach/tools/node_modules/.bin/wrangler`.
   Command: seedha, `wrangler deploy` is folder se (Worker + public/).
5. Live check: https://mantra.amoebax.in par badla hua page English aur
   Hindi me kholo (HOME, aur jo page badla ho). Purana cache dikhe to
   service-worker version naya hai ya nahi dekho.

Key wala hissa, 14 Dec ko check karke likha hai:

- Remote abhi HTTPS hai: `https://github.com/PrathamAditya/mantra-sangraha.git`.
  Is par SSH key apne aap nahi lagegi; push HTTPS credential se hoga.
  Agar HTTPS credential na chale, tabhi SSH remote par switch karne ka
  faisla owner se poochh kar hoga (O9).
- Owner ne jo path diya: `../run/media/amoeba/HDD/Software/ssh-key-2026-11-02.key(1).pub`.
  Ye relative path is folder se nahi milta. Sahi absolute path hai:
  `/run/media/amoeba/HDD/Software/ssh-key-2026-11-02.key(1).pub`.
  Lekin `.pub` file public key hai; isse login/push nahi hota.
- Usi folder me private key file bhi maujood hai:
  `ssh-key-2026-11-02_main.key` (perms 600, sahi hai). Ise padhna ya repo me
  copy karna kabhi nahi hai. Agar SSH switch ho to sirf ek baar ke liye
  command me deni hai, jaise `GIT_SSH_COMMAND="ssh -i /run/media/amoeba/HDD/Software/ssh-key-2026-11-02_main.key" git push`.
- Abhi ki sthiti (14 Dec 2026): branch `main`, origin/main ke saath
  up-to-date, working tree me sirf ye `roadmap.md` untracked hai. Is file
  ke push/deploy se live site par koi farq nahi padega, kyunki roadmap
  public/ me nahi jata. Push/deploy asal me har phase ke code ke liye hai.

## Is round me jo nahi hoga

- Nayi bhavishyavaani, janm-kundli ke bahar koi phala, grah-nimitta upay
  bina source ke.
- Folk vrat kathaein bina label ke, ya label ke saath bhi (faisla sourced
  hi hai).
- Alag /stories/ hub, header me naya item, floating widget, koi JS
  animation library, koi third-party request.
- Mahabharata/Ramayana ke sab characters. Pehla graph core characters tak
  hi rahega; baaki tab badhenge jab unke granth asal me padhe honge.
- Bina owner ke confirm kiye push/deploy nahi hoga. Har phase ke baad
  upar wale "GitHub push aur live deploy" steps se hi hoga.

## Kaam ka kram (ek nazar me)

1. Phase 1 "Ji" suffix: sabse chhota, sabse pehle khatm hoga.
2. Phase 2 Kundli summary: engine taiyaar hai, sirf bhasha aur upay jodna hai.
3. Phase 6 animation/live: chhota hai, isliye pehle karne par final feel
   jaldi dikhegi. (Kram me Phase 2 ke baad rakha hai taaki ek baar me ek
   hi badlaav check ho.)
4. Phase 3 avatar/kathaein: sabse zyada padhne-likhne wala kaam.
5. Phase 4 vrat katha hunt: source milne par hi line badlegi.
6. Phase 5 Who graph: sabse bada; data (edges ke sources) pehle, graph
   uske baad, lambe text sabse aakhir me.

## Round: 16 Dec 2026 (accessibility, Gita index, reaching the owner)

Is round me site ki poore 340 built pages par programmatic jaanch hui: 1280px
aur 390px, English aur Hindi, light aur dark (no JS error, no horizontal
scroll, Hindi mode me koi roman leak nahi), 320px par bhi. axe-core se WCAG
2.1 AA + best-practice audit hui. Jo sudhaar hue:

- **Accessible names**: brand link par aria-label hata diya (visible text hi
  naam hai), menu button ka naam dono bhashaon me ("Menu / मेन्यू"), A−/A+
  buttons me chhupa hua "smaller text" / "छोटा अक्षर" joda, YouTube play
  button ka "Play video" label hata kar video ke asli title ko naam banaya,
  calendar ke chhote mahine ke din-link aur din-number links par
  aria-label (dono ank-roop: "10 १० January 2026").
- **Heading order**: credits ka heading h3 se h2, puja steps ke h3 se h2,
  tirtha ke verse-heading h3 se h2, listing pages par ek chhupa h2.
- **Tables**: kundli method ke har table ke khali corner header me chhupa
  label; scroll karne wale .tscroll par tabindex (app.js, sirf jab asli me
  scroll ho) taaki keyboard se padha ja sake.
- **Naya: Gita "By what you feel"** (/gita/ par): 18 man ki sthiti
  (shok, bhay, krodh, chinta, mana, mrityu, bhakti, karm, sanshay, shanti,
  jnan, ahar, daan, ahankar, kaal, kathin log, dhyan, shuruaat) ke liye
  chune shlok, src/library.js GITA_TOPICS. Har shlok apne adhyay ke usi
  shlok par khulta hai. Sab shlok is site ke Gita path se jode gaye hain.
- **Owner tak pahunchna**: /about/#feedback par "This address reaches me,
  Pratham Aditya Salhotra" aur "Write to me"; reader ke ant me "A word
  wrong, a verse missing? Tell me" jo page, text id aur title ke saath
  mail draft kholta hai; 404 aur khali search par bhi "Tell me what you
  were looking for" link.
- Check: build 340 pages; poore matrix par 0 bad; axe 340 pages EN aur HI
  dark 390 par 0 violation; menu/paath/tala/keyboard/search ke interaction
  test pass.

## Aage ke liye (16 Dec 2026 ko owner ne kaha)

- **Chhota model (Modal par)**: abhi sirf modal CLI hai, Modal MCP is
  session me connected nahi tha. Aage jab MCP ho, site ke liye chhota model
  banaya/treated ja sakta hai (jaise TTS ke liye uccharan ya panchang ka
  koi hissa), par pehle owner ke Modal/HF secrets aur GPU budget chahiye.
  Yahan tak is round me kuch nahi kiya gaya.

Khule kaam is round se:
- `build.mjs.orig` repo root me pada hai (195 KB purana backup jaisa);
  owner se poochhe bina nahi hataya.
- 239 pages ka meta description 165 aksharon se lamba hai (Google kaat
  deta hai); chhota karna baki.
- Sanskar aur vrat kathaon ka pandit-proofread abhi bhi baki (AGENTS).

## Round: 16 Dec 2026, second pass (HTML validity)

html-validate se poore built site ki jaanch (pehle 19 177 errors thin,
zyadatar template se aaye trailing spaces aur JS se bhare buttons). Ab
bacha sirf jaan-bujh kar chhoda hua:
- `<th>` sab par scope (thead me col, row-headers par row), kundli method
  ke khali corner headers me chhupa label.
- Har `<input>` par type; kundli/sanskar ke place-search box label ke
  bahar (label ke andar div valid nahi hota).
- Prev/next aur tirtha nav par aria-label (unique landmarks); YouTube
  dialog par aria-labelledby; `<a data-yt-open>` par target/rel ab JS se
  lagte hain; search form ke magnifier ko submit button banaya.
- Gita chapters list me `<p>` ko span ke andar se div me rakha; raw `&`
  (Gods &amp; Goddesses, Saved &amp; progress, All vedas &amp; upanishads)
  encode kiya; build ab output se trailing spaces hataata hai.
- Bacha hua (jaan-bujh kar): 417 khaali buttons jo sadhana.js JS se bharta
  hai (JS band ho to kaam ke nahi), 6 radio-group form-dup-name (false
  positive), beej page ka ARIA list, aur kundli-match ke do form jinke
  submit button bahar hain.

## Round: 16 Dec 2026, third pass (search, print, docs)

- Search index me kuch pramukh pages jode jo pehle search me nahi aate the:
  home, /about/, /learn/, /credits/, aur har Gita mood-list
  (/gita/#topic-...), taaki "grief" ya "शोक" par seedha wahi list mile.
- Reader tools me Print button (print CSS pehle se tha).
- Search page par index pichhle se load hota hai (type karte hi nahi).

## Aage ke liye ideas (16 Dec 2026 se abhi tak nahi kiye)

- Search index abhi ek hi file me 2.4 MB (gzip 676 KB) hai; ise do hisson me
  baantna: pehle halka title/alias index, phir poora text background me.
- Muhurta finder (vivah, griha pravesh, naya kaam): engine ke paas tithi,
  nakshatra aur vara pehle se hain; Muhurta Chintamani ke niyam ek-ek karke
  source-check karne padenge, isliye abhi nahi.
- Sanskrit shabd-glossary (नमः, स्वाहा, हुं, फट् aadi) har granth ke hawale se.
- Who graph me Sanjaya, Dhritarashtra aur Vyasa: parva/chapter padh kar hi.
- Firefox aur Safari par cross-browser check (is machine par sirf Chrome
  hai; Playwright ke Firefox/WebKit builds bhi nahi).
- `build.mjs.orig` (195 KB purana backup) ka kya karna hai, owner ka faisla.
- Chhota model / TTS: upar "Chhota model (Modal par)" dekhein.

## Round: 16 Dec 2026, fourth pass (sharing, previews, Who)

- Share button ab us shlok ka link deta hai jo screen par chal raha hai
  (#vN ke saath), warna pura page.
- Open Graph/Twitter meta tags: WhatsApp aadi par link bhejne se pehle ek
  sada preview aayega (title, description, site icon).
- Who is who me Sanjaya aur Dhritarashtra jode: rishta (duryodhana ke pita,
  sanjaya ne raja ki seva) aur varnan Gita 1.1 aur 18.75 ke aadhaar par.
- Gita ke har adhyay ke ant me "Also listed for" ki pills - us adhyay ke
  shlok kin mood lists me hain, seedha /gita/#topic-... par.
- Kisi bhi band <details> ka anchor ab use khol kar us tak scroll karta hai
  (app.js), taaki search se aaya link kaam kare.

## Round: 17 Dec 2026 (account API tested, more mood lists, check tools in the repo)

- Kundli ke mood lists 21 ho gayi: "Ghar aur parivar" (1.28, 3.20, 3.21),
  "Safalta aur asafalta" (2.38, 2.48, 2.50), "Vishram aur neend"
  (6.16, 6.17). Sab shlok site ke Gita path me maujood hain aur link bhi
  jaanche gaye.
- Account/API ka poora test local `wrangler dev` (local D1) par hua:
  signup, session, me, state PUT/GET, kundli PUT/GET, logout, galat
  password, login, password badalna, recovery code, reset, galat origin
  (403), galat content-type (415), Geo proxy, delete account. Sab pass.
  Account page ka UI bhi: signup → recovery code → "I have saved it" →
  signed-in state, reload par session bana rahta hai, logout, login.
- `tools/check/` repo me joda gaya: page-check (200, JS error, horizontal
  scroll, Hindi roman leak), axe-check (WCAG 2.1 AA + best practice) aur
  html-audit (links, alt, duplicate ids, labels, heading order). README me
  setup aur options hain. Yahi scripts is raat ke audits me istemal hue.
- /search/ ke input par aria-label.

## Backlog (idea bank, 17 Dec 2026)

Neeche sab kuch nahi karna hai; har line ke saath hai ki rok kya hai.
Kram ka matlab priority nahi.

### Content (source ya aankh chahiye)
- Baaki Gita adhyayon ka audio: TTS pipeline (tools/tts, Modal + HF secret)
  taiyaar hai, par Modal MCP is session me nahi tha.
- Gita adhyay 1-3 ki insaani recitations Wikimedia Commons par CC BY-SA
  me hain (AGENTS me likha hai, abhi istemal nahi hui).
- 1888 Aarti-Sangraha scan se baaki ~55 aartiyon ko type karna: scan
  padhna padta hai, isliye kisi aadmi ka kaam hai.
- Saraswati, Gayatri, Kartikeya, Navagraha ki aur kathaein: sirf checked
  granth milne par.
- Jo texts abhi nahi hain (Vishnu Sahasranama ka pakka source, Lalita
  Trishati, Hanuman Bahuk, Bajrang Baan, Vinaya Patrika, Mukunda Mala,
  Govindashtakam): pehle public-domain source dhoondhna hoga.
- Ramayana/Mahabharata ke characters ke apne pages (Who abhi list+graph hai).
- Poore text-set ka pandit-proofread: AGENTS ka khula kaam.
- Hindi aartis/meanings: koi mukt source nahi mila; na mile to jaan-bujh kar
  khaali rahega.

### Tools
- Muhurta finder (vivah, griha pravesh, naya kaam): engine ke paas tithi,
  nakshatra, vara pehle se hain, par har niyam Muhurta Chintamani se
  source-check karna hoga. Bada kaam.
- Kundli: Lagna-swami ke aage BPHS ke ghar-swami vachan; gochar ki aaj wali
  line; punji ki sarl bhasha (phala bina).
- Panchang: Drik se mel khate Ekadashi ke do din theek karna.
- Calendar: Bengali/Odia/Assamese month-start ki jaanch, Bohag Bihu ka
  Drik reference.
- Offline: "is text ko offline rakho" button (SW pehle se network-first
  cache karta hai, par iski koi visible khaas suvidha nahi).
- Har page par print button (abhi reader aur calendar par hai).
- Share-as-image (canvas) - halka, par zaroori nahi.

### Engineering / quality
- build.mjs (215 KB) ko modules me todna: sabse bada maintenance sudhaar,
  dheere-dheere karna hoga (har step ke baad poora check).
- CSS/JS minify build me (comments aur extra whitespace hataana).
- Noto font ko aur subset karna (127 KB).
- Firefox/Safari par cross-browser check: is machine par sirf Chrome hai.
- Push reminders ka local test script.
- `build.mjs.orig` (195 KB) hatana ya rakhna: owner ka faisla.
- Forced-colors mode aur ek manual screen-reader check.
- Service worker: offline page aur version ka behaviour.

### Reach / contribution
- Feedback form jo D1 me jaye aur /stats dashboard me dikhe (owner ne
  abhi email chuna hai).
- Ek public changelog page: kya badla, kis ke kehne par.
- "Reader notes se kya badla" page, naam lene ki anumati ke saath.

## Round: 17 Dec 2026 (My pothi, search shortcut)

- /saved/ par "My pothi": bookmarked shlok ek hi pothi-leaf par ikatthe
  hote hain (har text ka shirshak, shlok, Hindi arth), aur Print button
  sirf pothi chhapta hai. Data bookmarks se aata hai, page apne aap se
  fetch hota hai (offline me SW cache se, jo nahi mila wo chhoot jata
  hai). Koi nayi storage nahi.
- /search/ par "/" dabane se search box par focus, Esc se saaf ho kar
  bahar.
- Is round ke baad: 340 pages par page-check 0 bad, /saved/ par axe
  (EN light, HI dark) 0 violation.

## Round: 17 Dec 2026 (five verified bugs fixed, search index split)

Subagent audit se mile paanch bug, sab pehle verify phir fix:
1. Din nikalne par home masthead se sooraj gayab ho jata tha (raat ka Moon
   class bana rehta tha). Ab placeSun din me hamesha sooraj banata hai,
   aur neeche-ufaq Moon chhupate samay class saaf karta hai. Clock test:
   raat Moon → 14 ghante baad Sun.
2. Bhamsha (D27) aadhi rashi ke liye galat shuru hota tha
   ([0,3,6,9] → [0,9,6,3], BPHS 6.26: agni→Mesh, prithvi→Makar,
   vayu→Tula, jal→Kark). Engine se test: Mesh/Makar/Tula/Kark sab sahi.
3. Sankranti ka link /vrat/#sankranti par jata tha, jahan kuch nahi hai.
   Ab /panchang/ par. (Anchor audit: 110 toote links se 0.)
4. Tirtha map ke kuch bindu aise anchor par jate the jo circuit page par
   nahi hote (ujjain, kumbh-nashik). Ab wahi place id joda hai jo us set ki
   list me hai (#home[1]).
5. localStorage "sun" ka cache hamesha ke liye din-dar-din shift hota tha,
   isliye mahinon purana cache subah-shaam ~2 ghante tak galat bats
   sakta tha. Ab do din se purana cache nahi maana jata (INIT aur
   app.js dono me). Clock test: 150 din purana July cache, December
   18:50 → raat (pehle din).
- Saath me: search index do hisson me baant diya (metadata ab
  81 KB raw / 17 KB gzip; bhaari text alag file se baad me) - is se pehla
  search turant result deta hai; /saved/ bhaari file kabhi nahi maangta.

## Web source research, 17 Dec 2026 (subagent; har URL khud khola gaya)

Ye sirf dhoondha gaya hai, abhi koi paath is round me site par nahi joda
(integration agle round ka kaam hai). Har ek ke saath licence bhi likha
hai taaki joda jaye to credit sahi ho.

- **Vishnu Sahasranama**: archive.org `Vishnu.Sahasranama.with.the.Bhasya.of.Sankaracharya`
  (Adyar 1927, Shankara bhashya + English, Public Domain Mark 1.0);
  Sanskrit-only witness Vani Vilas 1910 in `CompleteWorksOfSriSankaracharyaIn20Volumes1910Edition`
  (`WorksOfSriSankaracharya13-SahasranamaSanatsujatiya.pdf`); English of
  Anushasana Parva: Ganguli (public domain), archive.org `mahabharata-book-thirteen`.
  Wikisource par nahi mila (jaisa pehle likha tha).
- **Lalita Trishati**: sa.wikisource `ललितात्रिशतीभाष्यम्` (Vani Vilas 1910,
  CC BY-SA 4.0); scan archive.org `dli.ernet.495335` (bina licence claim).
- **Hanuman Bahuk**: archive.org `hanuman-bahuk-tulsidas` (600 dpi scan,
  CC0; edition/saal nahi likha) aur `in.ernet.dli.2015.346148` (1943, tika
  ka adhikar aspasht - sirf mool paath care se).
- **Bajrang Baan**: sirf ek CC0 manuscript scan mila
  (`smxc_bajrang-ban-...`), OCR kharab; koi saaf PD mudrit paath nahi.
- **Vinaya Patrika**: archive.org `in.ernet.dli.2015.345695` (1916, Munshi
  Navalkishor Press, sateek, OCR pathniya). 1898 wala scan toota hua hai.
- **Mukunda Mala**: sa.wikisource `मुकुन्दमाला_(कुलशेखररचिता)` (1929,
  CC BY-SA 4.0, 34 shlok).
- **Govindashtakam**: sa.wikisource `गोविन्दाष्टकम्_(मूलसरितम्)` (1910,
  CC BY-SA 4.0, 8 shlok + phalashruti).
- **Hindi aartis**: koi saaf PD sangrah nahi mila (1952 ke baad ke sangrah,
  Gita Press, ya bina adhikar wale scans). 1888 Aarti-Sangraha hi sabse saaf
  PD print hai, aur woh mukhya roop se Marathi hai. Khula rahega.
- **Gita recitations**: Wikimedia Commons par insaani recitation
  (CC BY-SA 4.0, User:NehalDaveND): adhyay 2 (72 wav) aur adhyay 3 (44 wav)
  maujood; adhyay 1 nahi mila. (AGENTS me "chapters 1-3" likha tha - sudhar: 2-3.)
- **Ram Raksha Stotra** pehle se site par hai (`ram-raksha-stotram`), isliye
  wo naya source nahi hai.
- Similar sites ke features (sirf general ideas): offline pack, per-text audio,
  pothi ka PDF, aur UI bhashaein (Marathi, Tamil, Telugu, Bengali), aarti-time
  reminders. Backlog me jode.

## Round: 17 Dec 2026 (UI audit fixes)

UI subagent ne naap kar bataye 19 masle; in me se jo safe the wo theek
hue (har badlav ke baad poora check):
- Gita mood lists ab 320px par bhi column me fit hain (grid item aur ul
  track dono minmax(0,1fr)).
- Menu panel 320-360px phone par 367px chaudi thi; ab viewport ke andar.
- Print: dark mode me bhi kaale akshar safed kaagaz par (tokens override),
  aur .vmark, .yt, .r-end, .sankalp, .rprogress, .prevnext print se hatae.
- Credits cards, /festivals/ ka place select, home ki deity list aur lambe
  h1 shabd 320px par nahi katte.
- Tirtha map ke labels (SVG scale ke baad 6.5px tak chhote the) ab padhne
  yogya hain.
- Search result count ab screen reader ko bhi sunai deta hai
  (role=status aria-live). Header 441-451px par nahi katta.
- Aria-labels ab Hindi mode me Hindi bolte hain (app.js LABELS), jaise
  "All sections" → "सभी अनुभाग"।
- Sankalp ke 11/21/40/108 ab Hindi me ११/२१/४०/१०८ (value wahi rehta hai).
- Eyes-closed mode ka focus ring dikhne yogya hua; sky band ki aakhri
  line phone par horizon glow ke andar nahi padti.
- Soft shadows (--shadow-hi) hatakar hairline ring, design rule 3 ke
  anusaar.
- Keyboard: kisi shlok ke bookmark button par focus aane se wahi shlok
  "current" ho jata hai (share/continue bina naye tab-stop ke).
Isi commit (aa81f6c) me doosri bug-hunt ke 10 fix bhi hain (utsav checklist, push retry, /vrat/ saved place, ICS sankranti, OSM escape, DST, multi-range audio), isliye commit message se zyada badlaav usme hain.
Bacha hua (aage ke liye): button size/colour scale ek karna, section
headings ka spacing token, aur Hindi me baaki arie-labels jo abhi map me
nahi hain.

## Round: 17 Dec 2026 (labels, a lighter page shell)

- Hindi mode me ab chrome ke aria-labels ke saath calendar ke din-link
  ("१ जनवरी २०२६, पंचांग") aur "Months of 2027" jaise dynamic labels bhi
  Hindi hote hain (app.js LABELS + labelHi). Tirtha ke sthan-naam
  anuvaad nahi hote - wo naam hain (Rule 1 ka exception)।
- YouTube dialog sirf un pages par jata hai jahan video ka koi trigger
  hai: /about/ jaise pages ab ~11.5 KB halke hain. /listen/ aur reader
  pages par dialog pehle jaisa kaam karta hai (test kiya)।
- tools/check/ me varga-check.mjs: D27 ke shuru-rashi (agni, prithvi,
  vayu, jal), har varga ka 0-11, aur D9 ke shuru - engine badalne par
  yahi test dohrane ke liye hai.
- Sab ke baad: 340 pages page-check EN/HI me 0 bad, axe EN aur HI dark
  me 0 violation.

## Round: 17 Dec 2026 (Govindashtakam added)

- Naya paath: गोविन्दाष्टकम् (8 shlok + phalashruti), Krishna ke pृष्ठ par,
  src/stotra-manual.js. Srot: sa.wikisource `गोविन्दाष्टकम् (मूलसरितम्)`
  revision 288187, 1910 Vani Vilas print ka transcription, CC BY-SA 4.0
  (kaam public domain). Ek hi srot hai - chhape page se nahi milaya gaya,
  aur credit.how me saaf likha hai; sudhaar sirf shlok 4 ka 'प्रणमता' →
  'प्रणमत' aur site ki apni shlok-sankhya.
- Saath me: Hindi aria-labels ka vistaar (dates tak) aur YouTube dialog
  sirf un pages par jahan video trigger hai.
- 341 pages; naya page 390px EN/HI dark me 0 bad, axe 0 violation,
  html-audit saaf.

## Round: 17 Dec 2026 (search filters)

- /search/ par ab kind ke chips hain (सभी, गीता, आरती, मन्त्र, स्तोत्र,
  पर्व ... har ek ke saath ginti). Chip dabane par wahi tarah ke results
  dikhte hain; "गीता" chip me adhyay ke saath ek-ek shlok bhi aate hain.
  Naya query likhne par filter apne aap "सभी" par laut jata hai.
  Screen reader ke liye chip par aria-pressed hai.
- 341 pages: page-check EN/HI 0 bad, axe EN 0 violation.

## Round: 17 Dec 2026 (Mukunda Mala added)

- Naya paath: मुकुन्दमाला (34 shlok), Vishnu ke pृष्ठ par,
  src/stotra-manual-mukunda.js. Srot: sa.wikisource `मुकुन्दमाला (कुलशेखररचिता)`
  revision 313736, 1929 Kavyamala edition (pratham gucchaka) ka
  transcription, CC BY-SA 4.0 (kaam public domain). Ek hi srot - chhape
  page se nahi milaya; credit.how me har asamnjh (jaise १८ 'अन्तर्योर्ति',
  २२ 'प्राप्ता वाञ्छितं') aur har sudhaar likha hai. Ye संस्करण की
  recension hai (Kashmir manuscript): footnotes kehti hain ki doosre
  mudrit sanskaranon me kuch shlok zyada hain.
- Govindashtakam ke verses par `lang="undefined"` tha (text me lang nahi
  diya tha); ab `lang: "sa"`.
- 342 pages: page-check EN/HI 0 bad, axe EN 0 violation, html-audit saaf.

## Round: 17 Dec 2026 (sadhana script only where used)

- assets/sadhana.js (17 KB gzip) pehle har page par jata tha. Ab sirf un
  pages par jahan [data-sadhana-*] elements hain ya page khud maangta hai:
  342 me se 248 pages (calendar, tirtha, sanskar, kundli aadi 94 pages
  halke). Home ka sadhana widget, vrat, japa aur reader par pehle jaisa
  chalta hai (test kiya).
- 342 pages: page-check EN/HI 0 bad, axe EN 0 violation.

## Round: 17 Dec 2026 (mala script only where it can open)

- assets/mala.js (17.6 KB gzip) pehle 240 pages par jata tha, jabki mala
  sirf [data-mala-open] / [data-act="japa"] se khulti hai, /japa/ par
  mount hoti hai, aur home apna button run time par banata hai. Ab 30
  pages par hi. Sadhana ke japa links bina Mala ke seedha /japa/ par le
  jate hain, isliye kuch toota nahi (god page par mala khulti hai, /japa/
  par ginti chalti hai, reader par 43 shlok poore).
- 342 pages: page-check EN/HI 0 bad, axe EN 0 violation.

## Round: 17 Dec 2026 (/saved/ reading history)

- /saved/ par "हाल में पढ़े" (Recently read): jo pages is browser me padhe
  gaye (localStorage "recent", pehle sirf home par dikhta tha), unke saath
  wahi shlok jahan reader ruka tha (pos:<id>), taaki aage wahin se khule.
  Koi nayi storage nahi.
- 342 pages: page-check EN/HI 0 bad, axe EN 0 violation.

## Autonomous loop, started 17 Dec 2026

Tags: [NEXT] [RUNNING] [DONE] [BLOCKED]. Details in RESEARCH.md and
PROGRESS_LOG.md.
- [DONE] R1: community pain points, verified links (RESEARCH.md)
- [DONE] R2: source catalog, data/sources_catalog.json (46 entries, 45 verified)
- [DONE] R3: search architecture, ARCHITECTURE_SEARCH.md (recommends a local lexical index)
- [DONE] B1: /sources/ - a searchable directory of the 46 verified sources, grouped by tradition, with a source-suggestion mail
- [DONE] B2: search MVP, first stage. tools/search-eval.mjs (baseline
  precision@5 0.210, hit@5 18/20, MRR 0.758), assets/search-key.js (30 tests)
  and the ranking integration: precision@5 0.240, hit@5 20/20, MRR 0.858,
  no query worse (kurushetre and mangal dosha now pass). The eval tool keeps
  --baseline. Next: verse-level records with citations and synonym groups.
- [DONE] B3: micro-contribution from the source list - /sources/ now has a
  small "suggest a source" form (name, link, tradition, note) that fills a
  mail draft like the reader correction form; nothing is sent from the page
  (18 Dec 2026).
- [DONE] X1: daily-habit and contribution research (RESEARCH.md); build tasks below

From the pain-point report (17 Dec, all URLs in RESEARCH.md):
- [DONE] P1: a one-line plain-words gloss at the top of /panchang/ (tithi, nakshatra,
  yoga, karana, vara, muhurta); the sourced detail is already under "How this is calculated".
- [DONE] P2: the gloss says the Lahiri ayanamsa (Drik Panchang’s reckoning); tithi
  end times were already shown. A Vakya note was left out (no source in the repo).
- [DONE] P3: kundli - each dosha label now carries its rule beside it: Nadi
  (Muhurta Chintamani 6.34, cancellations 6.35), Bhakoot (6.31, exceptions
  6.32), Gana (6.29-30, exceptions 6.33 and 6.35), and Mangal dosha (Mars in
  1, 2, 4, 7, 8 or 12 from Lagna, Moon or Venus; later practice, BPHS 80.47
  counts from the Lagna only, 1, 4, 7, 8, 12) - on the matching results and
  the kundli "For matching" note (18 Dec 2026).
- [DONE] P4: About now says fonts come from the site itself and verses can be read
  in nine scripts (or roman).
- [DONE] P5: a straight-through read - the reader's persisted "Read straight" toggle (C10) hides meanings and roman lines so a text runs on without the one-stanza view.
- [DONE] U1: seven-day practice mark under the home sadhana widget (marks only dated records, no streak, hideable, restored from /sadhana/).
- [DONE] U2: a quiet "read" on the Now shloka that writes one entry to My Sadhana - the Now card's sadhana button (C10), shown only when the shloka has a mantra id.
- [DONE] C1: the reader correction link is now a small form (what is wrong, what it
  should be, source or link) that fills a mail draft; nothing is sent from the page.
- [DONE] C2: propose a tag - an optional "suggest a tag" select in the reader correction form (weekday / occasion / festival or free text) appends the tag to the mail draft; the owner adds a tag after review (no public queue or accounts needed). 18 Dec 2026.
- [BLOCKED] Lalita Trishati: the sa.wikisource bhashya transcription (rev 288567)
  has OCR damage in several of the 300 names (296 well formed; the natural
  structure is 100/120/80 by Panchadashi syllable, not 100/100/100), and
  the scan OCR cannot settle them. Needs the page images read by a person.

## Cycle 3 (17 Dec 2026): UI redesign - design system and motion

Owner: "the whole UI redesign and them update and elegant with flares and
touch of animations". Scope in phases (this model cannot see screenshots,
so every change must stay measurable and reversible):
- [DONE] D1: the primary actions (done, play all) now share one button treatment;
  the spacing rhythm is documented in DESIGN.md.
- [DONE] D2: a motion layer - hover/state transitions and one page fade - with
  tokens and the existing reduced-motion kill switch.
- [DONE] D3: one --sec-gap rhythm (56px) with the module overrides removed (the
  reminders card keeps a documented zero); tools/check/contrast-check.mjs added
  (97 gated text/background pairs across light, dark and the four sky phases:
  0 failures; the horizon colour rows are printed but not gated). One colour
  changed: day --sky-orn #8a5714 -> #875513 for AA (4.39 -> 4.54).
- [DONE] D4: DESIGN.md records the colour, type, rhythm and motion rules.

## The 50-wave run (owner, 17 Dec 2026: "go for all waves")

Target: 50 waves of bounded work. A wave is one cycle: plan, dispatch 2-4
agents on non-overlapping tasks, merge one by one with a full check after each,
update this file and PROGRESS_LOG.md, deploy. The run ends only when all 50 are
done, a hard blocker stops everything, or the session's context ends - in which
case the state files (this file, PROGRESS_LOG.md, RESEARCH.md) let the next
session carry on at the same wave number. Nothing is marked DONE without the
check evidence in PROGRESS_LOG.md.

Successor rule (owner: "fire another agent or session before you know the
session is going to die"): at every wave boundary run
`node tools/loop/checkpoint.mjs "<what finished, what is running>"`, which
rewrites HANDOFF.md with the git state, open worktrees, open roadmap lines
and the last log lines. Before ending a response while work remains, fire the
next wave's agent(s) first, so they keep running if this session dies; the
successor reads HANDOFF.md, roadmap.md and PROGRESS_LOG.md and continues at
the same wave. HANDOFF.md is a snapshot, never the plan.

Status, 18 Dec 2026: every tagged item in this run is now [DONE] or [BLOCKED].
The only [BLOCKED] item is Lalita Trishati (OCR-damaged transcription); the
remaining open list is the vision-model review below, the items blocked for a
person or a credential (Hindi aartis, Gita audio/TTS, the two Ekadashi
differences, pandit proofreading), and the untagged idea bank (content
expansion and owner decisions such as `build.mjs.orig`).

## Next ten cycles (plan, 17 Dec 2026)

Built from RESEARCH.md (pain points, search architecture, sources, habit brief)
and the backlog. Each cycle is one bounded deliverable, checked before deploy.

- [DONE] Cycle 6 (C6): search stage 2 - synonym groups (mangal/manglik,
  shiv/mahadev, gita/bhagavadgita) and a verse citation (chapter.verse + link)
  in Gita verse results. Eval must beat P@5 .240 / hit@5 20/20.
- [DONE] Cycle 7 (C7): keep a text offline on purpose - a "keep offline"
  button on reader pages that asks the service worker to cache the page, and
  an offline list on /saved/ with a way to remove it. Verified with the browser
  offline: the kept page and 43 verses load, an unrelated page is not cached,
  removal clears both.
- [DONE] Cycle 8 (C8): Vishnu Sahasranama - integrate the 1000 names from
  the public-domain Sanskrit witness with the Ganguli English of Anushasana
  Parva as reference, the verse count checked (1000 names + 108), credit block
  and honest OCR notes.
- [DONE] Cycle 9 (C9): private verse notes - a note under any verse, stored in
  this browser and synced with the account (a new SYNC_KEYS entry), never public.
- [DONE] Cycle 10 (C10): daily practice finish - a "mark as read" on the Now
  card that writes to My Sadhana, and a "read straight" toggle that hides
  meanings in the reader.
- [DONE] Cycle 11 (C11): a printable one-page panchang sheet for any date and
  place (print CSS plus a button), tested in print emulation.
- [DONE] Cycle 12 (C12): source catalog, second batch - the gaps the research
  named (Virashaiva/Lingayat, Kerala/Tamil Shaiva Siddhanta aadheenams, more
  Dvaita mathas, audio archives), with the same per-URL verification.
- [DONE] Cycle 13 (C13): performance - the service worker now precaches 3 files
  instead of 10: 827 KB raw / 207 KB gzip -> 368 KB raw / 84 KB gzip, 123 KB
  gzip saved on the first visit; offline reading and /japa/ tested after (17-18
  Dec 2026).
- [DONE] Cycle 14 (C14): build.mjs, first split - move the page shell and
  helpers into one module with no behaviour change (build output must be
  byte-identical apart from the version stamp).
- [DONE] Cycle 15 (C15): cross-browser - a Firefox run through geckodriver
  (installed on this machine) for the main page types, or a documented reason
  why it cannot be done here, plus a push-reminder test script. Done: Firefox
  (headless, geckodriver WebDriver API) on 8 page types: all pass, no overflow;
  tools/push-test.mjs: 18 assertions on nextDaily across DST, cleanDue,
  validTz and cleanEndpoint, all pass.

## For the image (vision) model (handover, 18 Dec 2026)

The owner will hand the visual part to a model that can see screenshots. All
code here is verified by measurement (page matrix, axe, contrast checker,
HTML audit); these items need eyes. Read DESIGN.md first; the rules are
AGENTS.md 2-3.

1. Look at every page type at 320, 390, 768, 1280 and 1440px, English and
   Hindi, light and dark: home, a reader (Hanuman Chalisa), a Gita chapter,
   /panchang/, /calendar/2026/01/, /kundli/, /search/, /saved/, /sources/,
   /muhurta/.
2. The UI audit's deferred items: one button size/colour scale across the
   modules; the per-module heading-rhythm exceptions (reminders keeps a zero);
   and any extra "flare" the owner wants in the sacred-time design (ornaments,
   sky-band composition) - the motion layer added 18 Dec is in DESIGN.md.
3. The sky band in all four phases (?sky=dawn|day|dusk|night), light and dark:
   text over the horizon glow, the diya, and the sun/moon placement.
4. Devanagari digits in Tiro (check ९ against ६ - a past bug), and Hindi
   layout at the 6% larger type.
5. Print: dark mode, My pothi, the panchang day sheet and a reader page.
6. Dark mode: any element that kept a light surface or an invisible border.
7. At 390px: the seven-day practice mark, the note controls, the sources
   page and the muhurta results.
8. Confirm that the one colour changed for contrast (day --sky-orn #875513)
   still looks right.
For each finding: page, width, language, theme, a screenshot, and what to
change (file and selector where possible). AGENTS.md rules are not changed
without the owner.

### Vision pass, 18 Dec 2026 (branch rd/vision)

Reviewed by eye (screenshots in /tmp/opencode/vision-shots/): home, reader,
Gita chapter, /panchang/, /calendar/, /kundli/, /search/, /saved/, /sources/,
/muhurta/, /who/, /aarti/, /gita/, /about/, /japa/, /sadhana/, /reminders/,
/festivals/diwali/ at 320/390/768/1280/1440, EN+HI, light+dark, the four sky
phases, and print (reader dark, panchang day sheet, saved). No overflow,
clipping, low-contrast or light-surface-in-dark defects found; Hindi mode is
Devanagari-only and the Tiro digits (१ २ ३ ९) render correctly; print is
black-on-paper. The sky band is legible in all four phases, light and dark,
and day --sky-orn #875513 reads well.

Implemented (measurable, checked):
- Item 2a DONE: one button scale as tokens (--btn-sm / --btn / --btn-cta) on
  :root; .btn, .btn.primary, .done-btn, .playall and the calendar/sadhana/mala
  module overrides now use them (DESIGN.md Components).
- Readable measure: --measure 72ch caps the long /panchang/ gloss and
  /muhurta/ not-checked note (they were full-band-width, ~150 chars/line).
- Item 2b CONFIRMED: the single --sec-gap 56px rhythm holds; the reminders
  card zero and the .home-two / .ksavedwrap contextual zeros are correct as
  documented; no drift to normalise.

Item 2c (extra flare), done 19 Dec 2026 after seeing screenshots: three flat
ornaments in temple/manuscript language - hairlines flanking ॥ ॐ ॥ in the sky
band, a diamond threshold mark where the band's double rule meets (not on
home, which keeps its diya), and a gold bindu closing section-title rules.
No new animation, gradient or shadow; the reduced-motion rule still covers
everything. 344 pages 0 bad at 320/768/1280 and HI dark 390, axe 0 in both
languages, html-audit clean, contrast exit 0.

Checks after the change: 344 pages 0 bad (EN 1280, HI dark 390), axe 0
violations (EN and HI dark), html-audit clean, contrast exit 0.

Still blocked for a person or a credential, not for vision: Lalita Trishati
(the source transcription is OCR-damaged), Hindi aartis (no free source),
Gita audio and the small TTS model (Modal/HF secrets), the two Ekadashi
differences (Drik access), and pandit proofreading.

## Reader feedback (Varsha NG, 18 Dec 2026) + real-device screenshots

WhatsApp feedback, with three phone screenshots (dark mode, ~390px):
1. "Bina login ke hi sab kuch mil raha hai; login pe kya different milta hai?"
   - The value of signing in is not stated where a reader meets it. Everything
     works signed-out (stored in this browser); signing in only adds syncing
     saved kundlis / bookmarks / japa / sadhana across devices. Say that plainly.
2. "Logout toh mila hi nahi" - logout is not discoverable. Make it visible on
   /account/ when signed in (and reachable from the menu), not buried.
3. "Yeh kon si copy/download ho rahi bina kuch download kiye" - screenshot 1
   shows a file my-sadhana-2026-….json opened as raw JSON on the phone:
   {"kind":"mantra-sangraha-sadhana",...,"items":{},"days":{},...}. The data
   export downloads a machine-readable backup that a normal reader cannot read
   and did not intend to download. Label it clearly as a backup/transfer file,
   explain it is JSON for moving data between devices, and do not present it as
   a readable "copy". Clarify Copy (clipboard) vs Share (link) vs Keep offline
   (this browser) vs Export (backup file) so none implies a readable download.
4. "Insaan screenshot leke rakh le" - local saving must be obvious enough that
   an account is not needed for one device; account = across devices.
5. Screenshot 2 (/kundli/method/ ashtakavarga table, 390 dark): the table header
   row (Planet (total) | Sun | Moon | Mars | Mercury | Jupiter…) is clipped /
   misaligned against the body on mobile; the wide table needs a readable
   mobile treatment (sticky first column + aligned header, or a stacked card).
6. Screenshot 3 (footer, 390 dark): a large empty gap between the link columns
   and the bottom bar, and the bottom bar (Feedback · Contribute + the legal
   line) is cramped/misaligned. Fix mobile footer spacing/alignment.

Split of work (18 Dec 2026): rd/css owns CSS (spacing, marking, tables, footer,
responsive 320-1440, EN/HI, light/dark). rd/ux owns JS/copy (login value, logout,
copy/share/keep-offline/export wording, bookmark/save clarity) and cross-checks
the CSS by measurement. Neither pushes/deploys; merge + verify + deploy after.

Done, 18 Dec 2026 (merged to main, checked, deployed):
- CSS (rd/css): wide tables keep their first column in view while scrolling
  (sticky, solid background, hairline divider) - verified at 390: header and
  row header stay at left after a 300px scroll. The phone footer flows in two
  balanced columns (no dead block under a short group), the base bar is a
  clean left-aligned stack, and the bookmark control is a 44px target with a
  visible saved label. 344 pages 0 bad at 320/768/1280 and HI dark 390.
- UX/copy (rd/ux): /account/ says plainly what an account adds (sync across
  devices; everything works without one and stays in this browser), Sign out
  is on the account page and in the menu footer when signed in, and the
  "Your data" export is honestly labelled "Save a backup file (JSON)" with a
  helper saying it is a machine-readable backup for restoring on another
  device, not a readable document. /saved/ points to the account page.
- Full matrix after both merges: 344 pages 0 bad (EN 1280, HI dark 390),
  axe 0 (EN and HI dark 390), html-audit clean, contrast exit 0.


## Research, 22 Dec 2026 (after the Shirorekha redesign)

Seven research agents reported on 22 Dec 2026: the best scripture readers (Quran.com, Sefaria, Vedabase, Gita Supersite,
Sundar Gutka, YouVersion), Hindu devotional apps and their reviews (Drik, Sri Mandir, Vama, Sadhguru, ISKCON apps, Insight
Timer), a hands-on walk through every main flow at 390px, modern web platform features, how free sites ask for support,
search demand and growth, and older readers on low-end Android phones. Tags as before: [DONE] [NEXT] [LATER] [OWNER] (needs a
decision or an action by the owner).

### Done in the redesign round (22 Dec)
- [DONE] Filter chips reachable on /mantra/ /aarti/ /stotra/; Copy copies the meaning; card buttons are real buttons with
  icons, Japa first; the reader toolbar wraps on phones; Auto-scroll and Text only labels; bookmark and note after the verse.
- [DONE] Wake lock released after 5 idle minutes; theme toggle can return to the system setting; no English tooltips in Hindi.
- [DONE] Service worker: 3 s timeout then cache, cache-first for fonts/pictures/versioned files, kept pages survive deploys,
  no HTML for failed scripts, no 206 audio in the cache. `_headers` with 30-day caching for fonts, pictures, icons.
- [DONE] /search/ loads the full text only after three letters; the panchang engine loads in parallel.
- [DONE] Labelled bottom bar on phones (older readers fail with hidden menus: NN/g; PolyU study, ages 60-84).
- [DONE] /support/ page with UPI amounts and a build-time QR; one note after the tenth reading, easy to dismiss.
- [DONE] /who/ rebuilt as a page per person with sources (see AGENTS.md "Redesign, 22 Dec 2026").

### Reading and reciting (ranked)
1. [NEXT] Loop one verse, playback speed, "back to the playing verse", line highlighting while audio plays (Quran.com repeat,
   Vignanam AudioSync, Gita Supersite continuous play). Small on the Gita player; medium per new text (timings by hand).
2. [NEXT] Verse as an image: draw the current verse on a canvas with the site's own fonts, with source and URL printed on it,
   share with Web Share (files) or save. The way devotional content travels in India is WhatsApp images. Medium.
3. [NEXT] "Copy for WhatsApp" of today's panchang and the verse of the day (*bold* headings, link at the end). Small.
4. [LATER] Parayan plans with the printed break points of the source edition (Ramcharitmanas navahna and masa parayan from the
   Gita Press print; Durga Saptashati 9-day split, citing the edition). "Day 4 of 9: from X to Y", stored on the device, a missed
   day carried over, no streaks. Medium.
5. [LATER] Short and full recitation: tag viniyoga, nyasa, dhyana and phalashruti from the source edition so a reader can recite
   the core text only (Sundar Gutka "bani length"). Medium.
6. [NEXT] Long texts: a "go to verse" box and "13 of 72" in the toolbar, and open long texts where the reader stopped. Small.
7. [LATER] Meaning-only view and text and meaning side by side on wide screens (Sefaria layouts). Small to medium.
8. [LATER] Word-by-word meanings, Gita first, only from a published public-domain word gloss. Large for the data.
9. [LATER] Vedic svara marks on or off where the source carries them (needs a font with the Vedic Extensions). Medium.
10. [LATER] Room display mode (SikhiToTheMax presenter view): very large text, arrow keys or a clicker move the stanza. Small.
- Avoid (from user reviews): streak guilt, upsell prompts while reading, changing the verse typeface, word highlighting that drifts.

### Daily practice (ranked)
1. [OWNER] Audio without ads. YouTube embeds can show ads ("no way to turn off ads on embedded videos", YouTube help 132596);
   ads during an aarti are the top complaint in devotional app reviews. Rights-cleared recordings hosted on R2 (Wikimedia
   Commons CC recordings, own recordings); until then label YouTube items "may show ads". Medium, mostly licensing.
2. [NEXT] Sankalp text with today's details filled in (samvatsara, ayana, ritu, masa, paksha, tithi, vara, nakshatra, yoga,
   karana; name and gotra typed and kept in the browser), from a cited printed paddhati. Small to medium.
3. [NEXT] Eclipses with local sutak (12 h before a solar eclipse, 9 h before a lunar one, only where visible), from the Astronomy
   Engine already vendored; rule from a cited text. Medium.
4. [LATER] Guided puja mode from the existing puja vidhi: one step per screen, large text, screen kept awake. Medium.
5. [LATER] Log practice done away from the site (rounds on a physical mala, yesterday's niyam). Small.
6. [LATER] Live darshan directory: links out to official temple trust channels only (utsav.gov.in lists them). Small.
7. [LATER] Aarti and darshan timings on tirtha pages, each with its official source and a "checked on" date. Small per temple.
8. [LATER] A shared family sankalp (a household japa total, no leaderboard). Worker + D1. Medium.
9. [LATER] Choghadiya and hora on /panchang/ (368K searches a month for "choghadiya"), labelled popular practice with a printed
   source. Small.

### Reach (ranked)
1. [NEXT] Festival and vrat date pages per year (/festivals/<id>/2027/) with a table of cities including abroad and the ICS link
   ("guru purnima 2026": 550K searches a month; 26% of Drik's visits come from outside India). Medium.
2. [NEXT] A 1200x630 share card per page made at build time (deity painting + title, under 300 KB) and summary_large_image;
   WhatsApp previews fail on the current 512px icon card. Small.
3. [LATER] Separate Hindi URLs (/hi/...) with hreflang and Hindi-only titles (Google's guidance: one URL per language). Medium.
4. [NEXT] One URL per mantra (/mantra/<id>/) instead of one 423 KB page. Small to medium.
5. [NEXT] Search engine basics: Search Console, Bing Webmaster Tools, Cloudflare Crawler Hints (IndexNow), BreadcrumbList and
   CreativeWork JSON-LD. Small. [OWNER] for the console accounts.
6. [LATER] The same texts shown in Telugu, Kannada, Tamil, Bengali and Gujarati script at their own URLs (stotranidhi and
   vignanam rank for "hanuman chalisa telugu", 450K a month). The script engine exists; needs a native reader's spot check.
7. [LATER] Install button (beforeinstallprompt on Android, written steps for iPhone). Small.
8. [LATER] Daily email (double opt-in, plain text, no tracking) and RSS of the verse of the day. Medium (email needs Workers Paid).
9. [LATER] Marathi interface, then Gujarati (human translation). Large.
- Left out on purpose: daily rashifal (no predictions), copyrighted modern bhajans.

### Texts to add
- [DONE 22 Dec] Six principal Upanishads from Sanskrit Wikisource (src/veda-upanishads.js, tools/upanishads/): Kena 35 verses,
  Katha 119, Prashna 67, Mundaka 64, Aitareya 33, Shvetashvatara 113; counts checked against the commentary pages for all but
  Shvetashvatara; every correction is in each text's credit. Not proof-read word by word: start with Prashna (37 corrections),
  Shvetashvatara 3.5, 3.6, 3.12, 6.19, and Katha 2.3.10 (विचेष्टते or विचेष्टति).
- [LATER] Taittiriya Upanishad: Sanskrit Wikisource has no clean copy (Shankara's commentary is mixed into the text); needs a
  printed edition or a careful separation by hand.
- [OWNER] Bajrang Baan (about 823K searches a month) and Lakshmi chalisa (60K): no free source found; Hindi Wikisource has neither.
  Check Tulsi Granthavali Khand 2 on archive.org (Public Domain Mark) for Hanuman Bahuk; anonymous prints before 1966 are
  candidates under Copyright Act s. 23. Typing and proof-reading must be done by a person.

### Older readers and low-end phones (measured on Slow 4G with 4x CPU, 22 Dec)
- Budget per page (compressed, cold cache): reader <= 200 KB, listings <= 150 KB, home <= 250 KB with today's panchang shown
  within 3 s, panchang and japa <= 300 KB, search <= 150 KB until typing, repeat view <= 25 KB, layout shift <= 0.1.
- [NEXT] Precompute about 400 days of New Delhi values into home-data.json (about 6 KB) so the home panchang shows at once;
  run the engine only for other places. Medium.
- [NEXT] Reserve the mala's space on /japa/ (layout shift 0.54 today). Small.
- [LATER] Load sadhana.js and mala.js on tap on home and readers. Medium.
- [LATER] A bilingual offline page that lists the texts kept offline (an unvisited page opened offline shows home today). Small.
- [LATER] A larger text setting on every page (the reader's A+ in the header). Medium.

### Support
- [OWNER] Before taking money from abroad: ask a CA about FCRA (a person with a religious programme may need registration) and
  income tax on gifts from non-relatives above Rs 50,000 a year. Then perhaps GitHub Sponsors (India supported) or a Razorpay
  payment page; PayPal has no personal payments in India, Stripe India is invite-only.
- [OWNER] Optional: show the year's costs and what readers gave, once a year, on /support/.

## Research round 2, 22 Dec 2026: how the site can be more useful (owner: "add more agents to research how this website can be more useful")

Five research briefs: real questions people ask, life events, daily panchang tools, learning to recite, and a content and linking audit. Findings are added below as each one reports. Nothing here is built yet unless marked [DONE].

### Life events (what a family needs at each event)

Sources the researcher read: Muhurta Chintamani (MC) on Sanskrit Wikisource (ch. 2 general acts, 5 samskaras, 11 yatra, 12 vastu, 13 griha pravesh), Paraskara and Ashvalayana Grihya Sutras (Oldenberg), Manusmriti, Garuda Purana (Wood and Subrahmanyam 1911, public domain; Rocher: the text is Naunidhirama's Saroddhara, say so), Dharmasindhu and Nirnaya Sindhu 3. Web evidence: Drik Panchang lists about 35 muhurat kinds; 2027 griha pravesh lists disagree across sites (a finder that shows each rule it used would stand out); UK cremation 3 to 5 days after death; NRI tarpan guides disagree on whether a river is needed.

1. [NOW, small] Daily verses on the day page: only the meal verse cites a source (Gita 4.24). Give each of the other seven a source or the "popular practice" label (rule 5). Add Gita 15.14 for meals.
2. [NEXT, medium] /muhurta/ additions from MC 5 (annaprashana, karnavedha, mundan, vidyarambha 5.37, upanayana 5.38-58), MC 2.16-17 (shop opening, buying and selling), MC 11.9-10 (a "before a journey" card: good nakshatras, barred directions by weekday). Same engine and the same "not checked" list.
3. [NEXT, medium] New baby planner: birth date, time and place stay in the browser; shows the nakshatra and name syllables, then the days for naming, first outing, first food and mundan, each with its text (Manu 2.29-35, 5.58-62; Paraskara 1.16-19; MC 5).
4. [NEXT, large] Death and the thirteen days: a calendar kept on the device of what each day holds in the texts and in custom; bone gathering on an odd tithi after the tenth (Ashvalayana 4.5); both views on sapindikarana (12th day or after a year) and on the length of impurity (Manu 5.83); panchaka quoted calmly (MC 2.48, 2.51); notes for crematoria abroad; a printable sheet. Then monthly shraddha dates for the first year and an order of tarpan at home, with views where they differ.
5. [NEXT, small] "When someone is ill": Mahamrityunjaya, Vishnu Sahasranama, Aditya Hridayam, Narayana Kavacham in one place, what each phalashruti says with no promises, MC 2.15 (starting medicine), MC 2.40 (the bath after recovery), Rigveda 10.161; a plain line to see a doctor. Leave out MC 2.47 (predicts death).
6. [NEXT, medium] "Last days": Gita 8.5-6, Vishnu Sahasranama, the Garuda Purana chapters on gifts and rites for the dying (Wood), Manu 6.1-2.
7. [LATER, medium] Printable order of the wedding: Ashvalayana 1.7-8 and Paraskara 1.4-8 side by side; haldi, var-mala and roka marked as custom; Rigveda 10.85.
8. [LATER, small] Griha pravesh rite page: MC 13.4 and 13.7, Paraskara 3.4 with the Vastoshpati verses (Rigveda 7.54), samagri checklist marked as custom, link to Satyanarayan on /vrat/purnima/.
9. [LATER, small] Pregnancy note: what the texts give (Paraskara 1.14-15, Ashvalayana 1.13-14); do not copy the uncited month-by-month "garbh sanskar" lists.
10. [LATER] A "Life events" hub (/jeevan/, जीवन के अवसर) in the Worship menu group: two urgent links at the top (a death in the family; someone who is ill), a "Family dates" list kept only in the browser (next Hindu birthday, shraddha and monthly shraddha, an .ics made in the browser), then sections in life order, each with four rows: what the texts say (/sanskar/), find a day (/muhurta/?act=), what is recited (/read/, /mantra/), checklist or printable order. Each ends "Customs differ; follow your family priest."
Docs fix: AGENTS.md still lists Vishnu Sahasranama as missing; /read/vishnu-sahasranama/ exists.

### Learning to recite (how chanting is taught, what would help, what audio may be used)

Evidence: Vyoma Labs separates teacher-student repetition (anuccharanam) from straight-through chanting (parayanam); Naradiya Shiksha has teaching at the slow speed; Paniniya Shiksha 32-33 lists clear syllables and word division among a reciter's qualities and reading off the page without the meaning among the faults; the Chinmaya Gita chanting manual 2026 judges aspirated vs unaspirated, short vs long, the four nasals, anusvara vs visarga, स/श/ष, and metre; Samskrita Bharati teaches ages 6-7 one shloka every two weeks with a parent practising at home. Common Hindi-speaker errors: dropping the final a (Rām for Rāma), ष as श, ज्ञ as "gya", dropped visarga. Disputed among teachers (show both, pick neither): नमः as namah or namaha; ऋ as ri (north) or ru (south).

1. [NEXT, small] Echo practice in the Gita player: play a line, pause for its own length so the learner repeats; repeat 1/3/5; 0.75x and 0.5x with pitch kept. Do not use the current computer voice (Parler-TTS) as a pronunciation model: use human recordings (item 9).
2. [NEXT, small-medium] Pada view with heavy syllables marked by the standard prosody rule (long vowel, anusvara, visarga, before a conjunct), labelled "marked by rule"; । and ऽ so Hindi mode stays Devanagari.
3. [NEXT, small] "Sounds to watch" under each verse: detect ष, ज्ञ, क्ष, ऋ, ण, visarga, anusvara before a consonant and a final short a; link each to a cited note (anusvara table: Rama Ramanuja Achari, Introduction to Vedic chanting, sanskrit.uohyd.ac.in).
4. [DONE 22 Dec] /learn/ in English labelled ङ ञ ण न all "Na", श and ष both "Sha": now shows IAST so the differences are visible.
5. [LATER, medium, mostly sourcing] Children and family: ten short shlokas, one per daily moment, a parent-leads card and a printable sheet. Meanings from sources only: Max Müller SBE 15 (1884) for Upanishad verses, the site's Tilak/Sapre Hindi for the Gita, Monier-Williams 1899 word meanings (CC BY-SA 4.0, Cologne) labelled as dictionary meanings for popular verses; Hindi meaning left blank until a Hindi source is found.
6. [LATER, small-medium] Calm learning plan: one pada a day with spaced review (Cepeda et al. 2006), one shloka a week for children; on the device only; a missed day shifts the plan; no streaks.
7. [LATER, small] Recall check: hide the text, show the first syllable of each pada, tap to reveal; record-yourself-and-compare kept in the browser. No speech-recognition scoring.
8. [LATER, small] Hear each sound on /learn/: Lingua Libre recordings on Commons (CC BY-SA 4.0; Sanskrit 105 files, Hindi 3,431); check each speaker.
9. Audio sourcing. Usable now: Commons Gita chapter 2 (72 files) and chapter 3 (44 files), one file per verse, CC BY-SA 4.0, own work by NehalDaveND 2016 (have a Sanskrit reader listen first). Best long term: commission a qualified reciter under CC BY-SA or a written release, host on R2. Not usable: archive.org "Rigveda Chanting" (a Public Domain Mark on 2020 recordings is not credible), Vedic Heritage Portal (written permission), Prasar Bharati Archives (paid licences), Gita Supersite audio (used there by permission only). LibriVox has only Arnold's English Gita.
10. [DEFER, large] Word split (padaccheda) only where a source gives it (a public-domain padapatha). The Heritage segmenter gives several splits and is not authoritative.
Avoid: pronunciation scoring by speech recognition, the computer voice as a model, streaks and badges, unsourced splits or meanings shown as fact.

### Real questions people ask (Hinduism Stack Exchange by votes and views, Google autocomplete India en/hi, 22 Dec)

Of the 25 most common practice questions the site answers 6 well (holding the mala, aloud or mental japa, Ekadashi, the samskaras, the Gita, festival dates abroad), 11 in part and 8 not at all. Reddit and Quora refused automated reads, so that evidence is thin. Links are https://hinduism.stackexchange.com/q/<id>.
Not answered: puja, japa or vrat during periods (q/8 23k views, q/15517, q/3539); may women chant the Gayatri (q/9200); can non-Hindus chant (q/407 50k); at night, without a bath, lying down (q/6552, q/44413); a death in the family and puja, temple, festivals, a wedding (q/5248 141k, q/304 73k); eclipses and sutak (q/20078); days for haircuts and nails (q/10025 183k, the most viewed practice question); the home shrine (q/48560, q/44907).

1. [NEXT, medium-high, sensitive] Impurity page (/ashaucha/): periods, birth, death. Manusmriti 5, Yajnavalkya Smriti, Parashara Smriti, Dharmasindhu, Nirnaya Sindhu; reform views shown separately; "families differ".
2. [NEXT, medium] Who may chant what: Kularnava and Tantrasara (already on /beej/), Kalisantarana Upanishad for name-japa, the grihya sutras on /sanskar/upanayana/, Manusmriti 2.66, and modern movements' stated positions in their own documents.
3. [NOW, small] An "I want to..." finder on Today and /prayers/ (links only, no new claims) and question words in search: "menstruation", "beginner", "how to start", "mental japa", "what to eat fast" return nothing today.
4. [NEXT, small] Short question blocks on the most searched pages (Gayatri, Hanuman Chalisa, Mahamrityunjaya, Om Namah Shivaya, /japa/, /gita/), from each text's own closing verses (the Chalisa's "जो सत बार पाठ कर कोई"), Tantrasara counts, and the Gita verse search for "is this quote in the Gita?".
5. [NEXT, small-medium] "Food on a vrat" on /vrat/: Dharmasindhu, Hari Bhakti Vilasa, Manusmriti 5.5, Gita 17.8-10; rock salt and tea labelled popular practice if no text is found.
6. [NEXT, medium] Eclipses with local sutak (already item 3 of the first research round), with what the Dharmasindhu and Nirnaya Sindhu ask on that day.
7. [NOW, small] Sources for the 12 /puja-vidhi/ steps (none cite a source today, which breaks rule 5), plus "why Ganesha first" (q/213).
8. [LATER, small-medium] "Choosing a deity" (Gita 7.21, 9.23) and the home shrine, the rest labelled popular practice or "no text found".
9. [LATER, medium] Shraddha at home and tarpan by women (Dharmasindhu, Nirnaya Sindhu, grihya sutras).
10. [NO, owner 23 Dec 2026] Haircut and nail days as a muhurta activity (Muhurta Chintamani, Dharmasindhu). The owner said no; do not add it or ask again.

### Content and linking audit (frozen build of 582 pages; scripts in the session scratchpad content-audit/: graph.mjs, rendered.mjs, crosslinks.mjs, mentions.mjs, names.mjs, content.mjs, home.mjs)

0 broken internal links; every page within 3 clicks of home through the header and footer. Counting links inside <main> only: 4 orphans (/listen/, /muhurta/, /saved/, /sources/); 34 pages with one inbound link (all 18 Gita chapters, /tirtha/, /learn/, /support/); 11 dead ends (/gita/7/, /gita/14/, /gita/15/, /japa/, /learn/, /search/, /sources/, /support/, /reminders/, /tirtha/checklist/, /account/). /who/ was an island: 141 pages outside it name an epic person without a link (Vyasa 33 pages, Markandeya 27, Valmiki 20, Sita 19, Arjuna 17); of 226 expected cross-links 54 existed.
Links (no new claims, so no new sources needed):
1. [DONE 22 Dec] /gods/<id>/ to /who/<id>/ for the shared figures, and guru to Brihaspati.
2. [DONE 22 Dec] Gita speaker lines (धृतराष्ट्र उवाच, सञ्जय उवाच, अर्जुन उवाच, श्रीभगवानुवाच) link to the people pages; people pages of the Gita's speakers link to /gita/.
3. [DONE 22 Dec] A "Texts" block on people pages (Hanuman: Chalisa, Sundarkand, Sankatmochan; Agastya: Aditya Hridayam; Kunti and Bhishma: their stutis; Ravana: Shiv Tandav; Vibhishana), and the epic maps link to the Gita and the Sundarkand.
4. [NEXT] Point deity and festival links at /gita/12/ and /gita/15/ (Hindi meaning and audio) instead of the /read/gita-chapter-12|15/ duplicates; /gods/krishna/ to /gita/.
5. [NEXT] One helper for vrat and festival links so they go to the dedicated page when there is one (today /vrat/#purnima and /festivals/#id): panchang-ui.js 158-159, 251, 287; panchang.js 685-686; sadhana.js 488, 492, 686; sadhana-page.js 188; reminders-cal.js 85; build.mjs 848, 916; vrat.mjs 29; utsav.mjs 39.
6. [NEXT] Deity pages to their vrats and festival guides (Shiva: Pradosh, Maha Shivratri; Vishnu: Ekadashi; Ganesha: Sankashti, Ganesh Chaturthi; Durga: Navratri; Lakshmi: Diwali; Surya: Chhath, Pongal). Reader pages to where the text is recited (reverse VRATS.recite and FESTIVALS.read).
7. [NEXT] Tirtha to deity pages (Jyotirlinga and Panch Kedar: Shiva; Ashtavinayak: Ganesha; Shakti Peetha: Durga; Char Dham: Ganga, Bhagiratha); /read/dwadasha-jyotirlinga-stotram/ to /tirtha/jyotirlinga/.
8. [DONE 22 Dec] /sanskar/vivaha/ to /muhurta/.
9. [NEXT] Festival guides: Holi to Narasimha and Prahlada Stuti, Diwali to Rama; deity stories to the text they cite (Kali: Devi Mahatmya 1 and 7).
10. [NEXT] Small tool pages: /learn/ from the reader toolbar and /mantra/; /listen/ from /prayers/; /japa/ to /beej/ and /sadhana/; popular items on the empty /search/ page.
11. [NEXT] Home on phones is 7.8 screens long: one row of plain links under today's panchang.
Thin content: 193 of 194 texts have no verse-by-verse meaning (public-domain candidates: Ganguli's Vishnu Sahasranama, Pargiter 1904 Devi Mahatmya, Griffith, Hume or Müller); Sundarkand Hindi meaning 0 of 344, English 127 of 344; thin deity pages Kali, Brahma, Gayatri, Kartikeya, Saraswati, Navagraha; Shani Jayanti, Gayatri Jayanti, Skanda Shashti, Kali Puja missing from the dated calendar; 12 of 53 festivals have a guide (missing Hanuman Jayanti, Makar Sankranti, Vasant Panchami, Guru Purnima, Dussehra, the Diwali days, Hartalika Teej).
Naming: final halant on people pages (हनुमान्, इन्द्रजित्) against हनुमान elsewhere (61 pages against 20); कौशल्या vs कौसल्या; two pages titled "Jara" (/who/jara/, /who/jara-rakshasi/); "Radha" is the wife of Adhiratha (Krishna's Radha is not in the two epics); Bharadwaja vs Bharadvaja; [OWNER] "Shiva Ji" on deity pages vs "Shiv" in about 250 titles.

### Daily panchang tools (compared with Drik Panchang, Prokerala and AstroSage; MC = Muhurta Chintamani, verse numbers as on Sanskrit Wikisource)

Already on the site: the five limbs with end times and padas, sun and moon rise and set, both month systems, samvat, ritu, ayana, signs, Brahma, Abhijit, Vijaya, Pradosh, Nishita, Rahu, Yamaganda, Gulika, dur muhurta, monthly vrat lists, festivals, reminders, the vivaha and griha pravesh finder. None of the competitors cites a text for choghadiya, hora, varjyam, Panchak, Bhadra or the auspicious yogas; Prokerala says its yogas are "not based on any published almanac".
1. [NEXT, small] Choghadiya: 368,000 searches a month (Semrush India, Nov 2026), "gujarati choghadiya" 27,100. Popular practice (Drik cites no text); only the order of the lords follows the hora order. The existing eighth() helper.
2. [NEXT, small] Bhadra (Vishti) with mukha and puchha and its residence by the Moon's sign: MC 1.43, 1.44, 1.45. Sets the Rakhi and Holika times.
3. [NEXT, small] Panchak: MC 2.48 (Moon in Kumbha or Meena: avoid cremation, going south, making a bed, roofing); the weekday names Raj, Chor, Agni, Mrityu, Rog are popular practice.
4. [NEXT, small] Hora: "hora today" 74,000 a month. Surya Siddhanta 12.79 (lords in downward order from Saturn); MC 1.55 counts kala-horas of 2.5 ghatis from the start of the weekday; MC 1.56 (what is prescribed for a weekday may be done in its lord's hora). Drik splits daylight into 12 parts: show the MC reading and note the difference. No "good for" or gemstone lists.
5. [NEXT, medium] Eclipses with sutak (already item 3 of round 1): 4 prahars before a solar eclipse, 3 before a lunar one, only where visible; read Kurma Purana Uttara 19.15 and Bhrigu Samhita 21.109 against the Dharmasindhu first. Astronomy Engine has SearchLunarEclipse, SearchLocalSolarEclipse, Horizon.
6. [NEXT, small-medium] The day's yogas: Sarvartha Siddhi MC 1.28-29, Ravi yoga MC 1.27, the 28 Anandadi yogas MC 1.23-24 and 1.30, Tripushkar MC 2.50; Guru-Pushya is Sarvartha Siddhi in MC 1.29 but barred in 1.21-22 (show both). Amrit Siddhi and Dvipushkar not found in MC: label popular or leave out. Unlocks MC 1.42 in the finder.
7. [LATER, small] Amrit kaal and Varjyam: core of Telugu and Tamil panchangs ("today panchangam telugu" 165,000 a month); popular practice (Kalaprakashika often named, not read).
8. [LATER, small-medium] Tarabalam and Chandrabalam with Chandrashtama: MC 4.12, MC 2.44; needs the birth nakshatra; the tara name and the verse only, no forecast.
9. [LATER, medium] Udaya lagna table: Surya Siddhanta 3.43-48; kundli.js already gives the ascendant; unlocks the finder's lagna rules V12 and G8.
10. [LATER, small] The 15 named muhurtas of day and night, plus Kulika, Kantaka, Kalavela, Yamaghanta, Ardhayama: MC 6.52-53, 1.37, 1.39; muh15() exists.
11. [LATER, small] Month and year lists (sunrise and moonrise tables, nakshatra entry times, Panchak and Bhadra dates): month() and nakSpans() exist; good search pages.
12. [LATER, medium] More finder activities: buying and selling (MC 2.16-17), starting construction (MC 12.13, 12.18); Holashtak (MC 1.40 bars marriage in the eight days before Holika on the Beas, Ravi and Sutlej and at Pushkar; matters for Punjab).
Not to add: Gowri panchangam (popular practice only, 18,100 searches against 368,000 for choghadiya, a third good/bad bar on the same day); vehicle and property date lists (no MC verse; a bare list cannot meet rule 5); Drik's long tail (Mantri Mandala, Aadal/Vidaal/Baana, the vasas, gemstone lists: predictions or unsourced).
