#!/usr/bin/env python3
# English meaning of all 700 verses of the Gita: Swami Swarupananda, Srimad-Bhagavad-Gita (Mayavati, 1909; fourth edition 1926).
# The translator died in 1906 and both printings are in the public domain. Transcription: Internet Sacred Text Archive
# (hin/sbg), set back to the wording of these two printings (EARLY below), because it follows a later one.
# Writes src/gita-en.js: GITA_EN[chapter - 1][verse - 1]. Only the translation is taken; the commentary and notes are not.
#
#   python3 tools/extract_gita_english.py <folder with sbg06.htm ... sbg23.htm> [scan.txt ...] [--write]
#
# The scans (the OCR text of printed copies on archive.org) are only used to check the wording: a word of the transcription
# that at least two scans contradict in the same way is listed, to be looked at by eye.
import sys, re, html, json, difflib, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
args = [a for a in sys.argv[1:] if not a.startswith("--")]
folder, scans = pathlib.Path(args[0]), args[1:]
COUNTS = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 34, 27, 20, 24, 28, 78]   # the numbering of src/gita.js
# slips of the transcription, each corrected from the scans: (chapter, verse): (as transcribed, as printed)
FIXES = {
    (1, 4): ("Shaivya", "Shaibya"), (1, 36): ("Jnanârdana", "Janârdana"), (2, 2): ("un-Aryalike", "un-Arya-like"),
    (2, 48): ("Yoga, Dhananjaya", "Yoga, O Dhananjaya"), (10, 12): ("Birth-less", "Birthless"), (10, 17): ("things, Bhagavân", "things, O Bhagavân"),
    (11, 30): ("Thou are licking", "Thou art licking"), 
    (10, 42): ("this,. that", "this that"), (10, 18): ("Jnanârdana", "Janârdana"), (13, 9): ("un-undesirable", "undesirable"), (15, 10): ("the deluded do not see; but", "the deluded do not see him; but"),
    (4, 12): ("is, quickly", "is quickly"), (6, 7): ("is, the object of constant, realisation", "is the object of constant realisation"),
    (7, 29): ("know. Brahman", "know Brahman"), (11, 18): ("Ancient. Purusha", "Ancient Purusha"), (11, 35): ("Having, heard", "Having heard"),
    (11, 43): ("O. Thou", "O Thou"),
    (9, 15): ("( i.e.", "(i.e."), (2, 20): ("This in never", "This is never"), (18, 2): ("as. Sann", "as Sann"),
    (17, 19): ("wining another", "ruining another"), (18, 72): ("by thee, Pârtha", "by thee, O Pârtha"),
}

# The transcription is labelled 1909, but in these verses it has the wording of a later, revised printing (the one of 1967 reads
# the same). Here the words of the first edition (1909) and the fourth (1926) are put back, as read in the scans; where those two
# differ, the fourth is followed. (chapter, verse): [(later wording, early wording), ...]
EARLY = {
    (1, 23): [("taking his side on", "taking his part on")],
    (1, 32): [("maternal uncles, fathers-in-law", "fathers-in-law")],
    (1, 42): [("Admixture of castes, indeed, is for the hell of the family and the destroyers", "Admixture of family, indeed, is for the hell of the destroyers")],
    (2, 6): [("that we should conquer them, or that they should conquer us", "that they should conquer us, or that we should conquer them")],
    (2, 9): [("said to Govinda, “I shall not fight,” and", "said, “I shall not fight, O Govinda!” and")],
    (2, 21): [("to slay or cause another to slay?", "to slay or cause the slaying of another?")],
    (2, 63): [("loss of memory comes the ruin", "loss of memory, the ruin")],
    (3, 4): [("By non-performance of work", "Without performing work")],
    (3, 43): [("who is superior to the intellect", "who is the superior of the intellect"), ("unseizable foe, desire", "unseizable foe, of desire")],
    (4, 24): [("offered by Brahman in the fire of Brahman;", "in the fire of Brahman offered by Brahman;")],
    (4, 29): [("the outgoing into", "the out-going into")],
    (5, 3): [("opposites, mighty-armed", "opposites, O mighty-armed")],
    (5, 12): [("attached to the fruit", "attached to fruit")],
    (5, 14): [("It is universal ignorance that does. (it all).", "It is the universal ignorance that does (it all).")],
    (5, 20): [("rejoiceth on receiving", "rejoiceth in receiving")],
    (5, 21): [("un-decaying", "undecaying")],
    (6, 1): [("as well as of steadfast mind:", "as well as a devotee to action:")],
    (6, 9): [("the righteous and the unrighteous", "the righteous and unrighteous")],
    (6, 10): [("subdued, and free", "subdued, free")],
    (6, 27): [("mind, with passions", "mind, and passions")],
    (6, 31): [("He who being established in unity, worships Me, who am dwelling in all beings, whatever", "He who worships Me, dwelling in all beings, being established in unity, whatever")],
    (6, 41): [("one fallen from Yoga", "the fallen in Yoga")],
    (6, 47): [("in Me, with Shraddhâ", "in Me, who with Shraddhâ")],
    (7, 8): [("manhood in men", "manhood in mankind")],
    (7, 9): [("the sweet fragrance", "the sacred fragrance")],
    (7, 16): [("seeker of knowledge, the seeker of enjoyment", "seeker for knowledge, the seeker for enjoyment")],
    (7, 20): [("by this or that desire", "by this and that desire")],
    (7, 21): [("Whatsoever form any devotee", "Whatever form a devotee")],
    (7, 24): [("un-manifested", "unmanifested"), ("state,—immutable", "state,—the immutable")],
    (7, 30): [("the Adhibhuta, the Adhidaiva, and the Adhiyajna", "the Adhibhuta and the Adhidaiva, and with the Adhiyajna")],
    (8, 2): [("Who, and in what way, is", "Who in what way is")],
    (8, 5): [("no doubt about this", "no doubt of this")],
    (8, 8): [("dwelling on the", "dwelling in the")],
    (8, 11): [("enter, and to gain", "enter, to gain")],
    (8, 12): [("one-syllabled", "one-syllable"), ("he who so departs", "he who departs")],
    (8, 15): [("re-birth—which is the home", "re-birth—the home")],
    (8, 17): [("They who know (the true measure of) day and night, know", "They know (the true measure of) day and night, who know")],
    (8, 28): [("gifts,—above all this rises the Yogi, having known this, and attains", "gifts, having known this, the Yogi rises above it all, and attains")],
    (9, 19): [("send forth rain", "send forth the rain"), ("death; being", "death, the being")],
    (9, 22): [("thus ever jealously engaged", "thus steadfast wholly and constantly")],
    (9, 29): [("hateful or dear", "hateful nor dear")],
    (9, 30): [("If even a very wicked person worships Me", "Even if the very wicked worship Me")],
    (9, 31): [("and attain eternal", "and attains to eternal"), ("Kunti boldly", "Kunti; boldly")],
    (10, 6): [("The seven great Rishis as well as the four ancient Manus", "The seven great Rishis, the ancient four, as well as the Manus"), ("from them are", "from whom are")],
    (10, 7): [("no doubt about it", "no doubt of it")],
    (10, 9): [("enlightening one another", "mutually enlightening")],
    (10, 18): [("in detail, Jan", "in detail, O Jan")],
    (10, 19): [("the particulars of My", "the manifoldness of My")],
    (10, 22): [("the Vedas, and Vâsava (Indra) of the gods; of the senses", "the Vedas, Vâsava (Indra) of the gods, and of the senses")],
    (10, 32): [("I, am the beginning, the middle", "I am the beginning and the middle")],
    (10, 33): [("I alone am the inexhaustible", "Myself the inexhaustible")],
    (10, 34): [("the feminine qualities (I am)", "the feminine (I am)"), ("(or beauty), Inspiration", "(or beauty), and Inspiration")],
    (10, 38): [("I am statesmanship", "I am the policy")],
    (10, 40): [("no end of My", "no end to the manifestations of My"), ("a brief statement", "a partial statement")],
    (11, 5): [("by hundreds and thousands", "by the hundred and by the thousand")],
    (11, 6): [("wonders never seen", "wonders that were not seen")],
    (11, 7): [("centred in one,—including the moving and the unmoving,—and", "together with its moving (creatures) and immovable (objects), and")],
    (11, 9): [("Yoga, showed", "Yoga, then showed")],
    (11, 12): [("of that Mighty", "of the Mighty")],
    (11, 13): [("resting in one", "resting together")],
    (11, 21): [("hosts of Devas", "hosts of the Devas")],
    (11, 22): [("Vasus, Sâdhyas", "Vasus, and Sâdhyas"), ("Vishva-Devas, the two Ashvins, Maruts, Ushmapâs, and hosts", "Vishva-Devas and Ashvins, Maruts and Ushmapâs, hosts"), ("Siddhas,—all these are looking", "Siddhas, they are all looking")],
    (11, 28): [("Thy fiercely flaming mouths", "Thy mouths fiercely flaming on all sides")],
    (11, 29): [("blazing fire only to perish, even so", "blazing fire to perish, just so")],
    (11, 33): [("fame. Conquer the enemies, and enjoy", "fame. After conquering the enemies, enjoy")],
    (11, 34): [("these already killed by Me, do thou kill. Be not", "these, killed already by Me, do thou kill, and be not")],
    (11, 47): [("this resplendent, primeval", "this primeval"), ("Form of Mine, which", "Form of Mine, resplendent, which")],
    (11, 48): [("Veda and Yajna", "Veda and of Yajna"), ("Form seen", "Form visible"), ("by any other", "to any other")],
    (11, 51): [("I am restored to my nature", "I have recovered myself")],
    (11, 54): [("by the single-minded devotion I may in this Form, be known", "by single devotion I may in this Form be known")],
    (12, 6): [("Yoga,—to these", "Yoga;—for these")],
    (12, 8): [("in Me: (then) thou", "in Me: thou")],
    (12, 11): [("refuge in Me, abandon the fruit of all action, self-controlled.", "refuge in Me, and self-controlled, abandon the fruit of all action.")],
    (12, 12): [("the fruit of action;", "the fruit of actions;")],
    (12, 13): [("pleasure, forbearing, ever content, steady", "pleasure, and forbearing, ever content and steady"), ("self-controlled, and possessed", "self-controlled, possessed")],
    (12, 15): [("the world, who is freed", "the world, freed")],
    (12, 17): [("evil, full of devotion, he is dear", "evil,—he who is full of devotion, is dear")],
    (12, 18): [("dishonour; who is the same in heat and cold, and in pleasure and pain; who is free", "dishonour: the same in heat and cold, in pleasure and pain; free")],
    (13, 3): [("what His powers are", "what are His powers")],
    (13, 5): [("as also the Unmanifested", "and also the Unmanifested"), ("objects of the senses", "objects of sense"), ("the, aggregate", "the body")],
    (13, 7): [("non-injury", "non-injuriousness"), ("service to the teacher", "service of the teacher")],
    (13, 11): [("understanding of the end of true knowledge", "understanding the end of the knowledge of Truth")],
    (13, 15): [("because of Its subtlety incomprehensible; It is", "because subtle, It is incomprehensible; and It is")],
    (13, 21): [("of his birth", "of the birth"), ("is his attachment", "is its attachment")],
    (13, 22): [("the Experiencer, the Great Lord, and the Highest", "the Experiencer and the Great Lord, and as the Highest")],
    (13, 23): [("together with the Gunas", "with Gunas")],
    (13, 29): [("He sees, who sees that all actions are done by Prakriti alone and", "And he sees, who sees Prakriti alone doing all actions, and")],
    (14, 2): [("They who having devoted themselves to this knowledge, have attained to My Being, are neither born at the time of creation, nor are they troubled at the time of dissolution.",
               "Abiding by this knowledge, having attained to My Being, neither do they come forth in evolution, nor are they troubled in involution.")],
    (14, 5): [("bind fast in the body the indestructible embodied one", "bind fast the indestructible embodied in the body")],
    (14, 6): [("Of these Sattva, from its stainlessness luminous and free from evil, binds", "Of these, Sattva, luminous and free from evil, from its stainlessness, binds")],
    (14, 7): [("the embodied one, by", "the embodied, by")],
    (14, 8): [("Tamas to be born of ignorance, stupefying all", "Tamas born of ignorance, delusive to all")],
    (14, 14): [("the embodied one meets", "the embodied meets")],
    (14, 16): [("ignorance is the fruit", "ignorance, the fruit")],
    (14, 17): [("miscomprehension, delusion", "miscomprehension, and delusion")],
    (14, 20): [("The embodied one having", "The embodied having")],
    (14, 24): [("a stone and gold", "a stone or gold"), ("in censure and, praise", "to censure and praise")],
    (14, 26): [("devotion, he, going", "devotion, going")],
    (15, 9): [("the touch, the taste and the smell", "the touch, taste and smell")],
    (15, 10): [("Him while transmigrating", "Transmigrating"), ("experiencing, or when united", "experiencing,—as he is united")],
    (15, 12): [("in the sun illumines the whole world, that which is in the moon and in the fire—know", "in the sun, in the moon, in the fire, illumines the whole world—know")],
    (15, 17): [("Self, the immutable Lord, who pervading", "Self—He who, the immutable Lord, pervading")],
    (15, 19): [("knows Me, the Highest Spirit, he", "knows Me as the Supreme Purusha, he"), ("Me with all his heart", "Me as the All-being")],
    (15, 20): [("Knowing this one attains", "Knowing this he attains"), ("and will have accomplished all one’s duties", "and the accomplishment of all his duties")],
    (16, 1): [("Yoga; almsgiving", "Yoga, giving away as charity")],
    (16, 2): [("Non-injury", "Non-injuriousness"), ("un-covetousness", "non-covetousness")],
    (16, 5): [("deemed to make for", "deemed (as mature) for")],
    (16, 6): [("two types of", "two manifestations of"), ("have been described", "has been described")],
    (16, 7): [("neither is purity found in them nor good conduct, nor truth", "neither purity, nor conduct, nor truth is in them")],
    (16, 8): [("without a (moral) basis", "without (moral) basis")],
    (16, 9): [("intellect and fierce", "intellect, of fierce")],
    (16, 10): [("full of hypocrisy", "possessed with ostentation")],
    (16, 20): [("attaining to Me", "attaining Me")],
    (17, 3): [("to his natural disposition", "to the constitution of his heart")],
    (17, 5): [("torture, senseless", "torturing, senseless")],
    (17, 10): [("That which is stale, tasteless, stinking, cooked overnight, refuse and impure", "That which is stale and become tasteless, which is stinking and cooked overnight, which is refuse and impure")],
    (17, 14): [("non-injury", "non-injuriousness")],
    (17, 24): [("are the acts of sacrifice, gift and austerity as enjoined in the ordinances, always begun by the followers of the Vedas", "acts of Yajna, gift and austerity of the followers of the Vedas always proceed, as enjoined in the ordinances")],
    (18, 42): [("The control of the mind and the senses", "Control of mind and senses"), ("duties of the Br", "duties of Br")],
    (18, 43): [("duties of the Ksh", "duties of Ksh")],
    (18, 44): [("duties of the Vai", "duties of Vai"), ("is the duty of the Sudras, born of (their own)", "is also the duty of the Sudra, born of (his own)")],
    (18, 48): [("to which one is born", "to which he is born")],
    (18, 49): [("attains by renunciation to the", "attains to the"), ("freedom from action", "freedom from action by renunciation")],
    (18, 57): [("deeds to Me", "deeds in Me")],
    (18, 67): [("austerities or devotion, nor", "austerities, nor")],
    (18, 77): [("that most wonderful", "the most wonderful")],
}

def paras(path):
    t = path.read_text(encoding="utf-8", errors="replace")
    t = t[t.rfind("sacred-texts.com</FONT>"):]
    t = re.split(r'(?i)<h3[^>]*>\s*footnotes', t)[0]
    t = re.sub(r'(?is)<a name="page_\d+">.*?</a>', "", t)
    t = re.sub(r'(?is)(&nbsp;)?<a name="?fr_\d+"?></a><a href="?#fn_\d+"?>.*?</a>', "", t)
    for p in re.findall(r"(?is)<p[^>]*>(.*?)</p>", t):
        s = html.unescape(re.sub(r"<[^>]+>", " ", p)).replace("\xa0", " ")
        s = re.sub(r"\s+", " ", s).strip()
        go = s.startswith("[paragraph continues]"); s = s.replace("[paragraph continues]", "").strip()
        if s: yield go, s

def chapter(n):
    out, last = {}, None
    for go, s in paras(folder / f"sbg{n + 5:02d}.htm"):
        m = re.match(r"^(\d+)(?:\s*[-–—]\s*(\d+))?\s*\.\s*(.*)$", s)
        if m:
            a, b = int(m[1]), int(m[2] or m[1])
            if (n, a) == (1, 29): a = 28   # 27 holds the first half of 28, and 29 begins with its second half
            last = (a, b); out[last] = m[3]
        elif re.search(r"\b(said|spoke)\s*:$", s) and len(s) < 60: last = None   # "Arjuna said:" is on the page already, in Sanskrit
        elif last and (go or re.match(r"^[a-z—–(]", s)): out[last] += " " + s             # a verse that runs over a page
        else: print(f"  {n}: left out: {s[:110]}")
    return out

missed = []   # an EARLY reading that no longer finds its place
def tidy(s):
    s = s.replace("--", "—").replace("’", "'").replace("‘", "'")
    s = re.sub(r"\s*—\s*", "—", s); s = re.sub(r"\s+([,;:.!?])", r"\1", s)
    s = re.sub(r"(?<=\w)'(?=\w)", "’", s); s = re.sub(r"(?<=s)'(?=\s)", "’", s)
    s = re.sub(r'"([^"]*)"', r"“\1”", s)
    s = re.sub(r"(?<=\w)\. (?=[a-z])", " ", s)            # a stray full stop inside a sentence
    s = re.sub(r"(?<=[.!?”;]) \d+$", "", s)               # the number of a note that lost its link
    s = re.sub(r"^l (?=am\b)", "I ", s)
    if s.count('"') == 1: s = s.replace('"', "")          # a speech that runs over several verses
    return s.strip()

ALL = []
for n in range(1, 19):
    ch, row = chapter(n), [None] * COUNTS[n - 1]
    for (a, b), s in sorted(ch.items()):
        s = tidy(s)
        for (c, v), (old, new) in FIXES.items():
            if c == n and a <= v <= b:
                assert old in s, (c, v, old); s = s.replace(old, new)
        for (c, v), pairs in EARLY.items():
            if c == n and v == a:
                for old, new in pairs:
                    if s.count(old) != 1: missed.append((c, v, old, s)); continue
                    s = s.replace(old, new)
        for v in range(a, b + 1):
            if v > len(row): print(f"  {n}.{v}: beyond the {len(row)} verses of this chapter"); continue
            row[v - 1] = s if v == a else {"with": a}
    miss = [i + 1 for i, x in enumerate(row) if x is None]
    joined = [f"{a}-{b}" for (a, b) in sorted(ch) if b > a]
    print(f"chapter {n}: {len(ch)} entries for {len(row)} verses" + (f", missing {miss}" if miss else "") + (f", printed together {joined}" if joined else ""))
    ALL.append(row)

if scans:
    W = lambda s: re.findall(r"[a-z]+", s.lower().replace("â", "a").replace("î", "i").replace("û", "u"))
    texts = [W(re.sub(r"-\s*\n\s*", "", open(f, encoding="utf-8", errors="replace").read())) for f in scans]
    idx = []
    for t in texts:
        d = {}
        for i in range(len(t) - 2): d.setdefault((t[i], t[i + 1], t[i + 2]), []).append(i)
        idx.append(d)
    found = [0] * len(texts); odd = []
    for c, row in enumerate(ALL, 1):
        for v, s in enumerate(row, 1):
            if not isinstance(s, str): continue
            w = W(s); votes = {}
            for k, t in enumerate(texts):
                hits = {}
                for i in range(len(w) - 2):
                    for p in idx[k].get((w[i], w[i + 1], w[i + 2]), []): hits[(p - i) // 6] = hits.get((p - i) // 6, 0) + 1
                if not hits: continue
                at = max(hits, key=hits.get) * 6; seg = t[max(0, at - 8): at + len(w) + 14]
                sm = difflib.SequenceMatcher(None, w, seg, autojunk=False)
                if sum(b.size for b in sm.get_matching_blocks()) < 0.7 * len(w): continue
                found[k] += 1
                ops = sm.get_opcodes()
                for op, i1, i2, j1, j2 in ops[1:-1] if ops[0][0] != "equal" and len(ops) > 2 else ops[:-1]:
                    if op != "equal": votes.setdefault((i1, i2, " ".join(seg[j1:j2])), set()).add(k)
            for (i1, i2, new), ks in votes.items():
                if len(ks) >= 2: odd.append((c, v, " ".join(w[max(0, i1 - 3):i1]), " ".join(w[i1:i2]), new, len(ks)))
    print("verses found in each scan:", found); print(len(odd), "places where two or more scans agree against the transcription")
    for o in odd: print("  %d.%d  ...%s [%s] -> [%s]  (%d scans)" % o)

for m in missed: print("  EARLY not applied:", *m)
if "--write" in sys.argv:
    assert all(x is not None for r in ALL for x in r)
    src = {"en": "English meaning: Swami Swarupananda, Srimad-Bhagavad-Gita (Mayavati, 1909). Public domain.",
           "hi": "अंग्रेज़ी अर्थ: स्वामी स्वरूपानन्द, श्रीमद्भगवद्गीता (मायावती, १९०९)। सार्वजनिक।", "url": "https://archive.sacred-texts.com/hin/sbg/index.htm"}
    (ROOT / "src/gita-en.js").write_text("// English meaning of each verse: Swami Swarupananda (died 1906), Srimad-Bhagavad-Gita, Mayavati, 1909 (fourth edition 1926). Public domain.\n"
        "// Transcription: Internet Sacred Text Archive (hin/sbg). Extracted and checked by tools/extract_gita_english.py.\n"
        "// A verse printed together with an earlier one is {\"with\": n}: the meaning stands under verse n.\n"
        f"window.GITA_EN_SRC = {json.dumps(src, ensure_ascii=False)};\nwindow.GITA_EN = [\n" + ",\n".join(json.dumps(r, ensure_ascii=False) for r in ALL) + "\n];\n", encoding="utf-8")
    print("written: src/gita-en.js")
