"""Tukaram's 'Aartya' (aartis) from the Gatha: reading, decoding and structuring.

Base text : Marathi Wikisource 'तुकाराम गाथा/गाथा १५०१ ते १८००', items 1565-1577 (the section 'आरत्या ॥ 13 ॥').
            That page still carries damage from a legacy font (letters such as H, I, k, Y, the sign ऩ, misplaced ि); decode() repairs it by fixed rules.
Checked   : Tukaram's Gatha, Government of Bombay edition of 1950 (2nd ed. 1955; reprinted 1973), items 1570-1582 (the same aartis, numbered +5),
            read in the Internet Archive scan (item sant-tukaram-gatha: text layer and page images 223-226).
FIXES     : every place where, after decode(), the transcription shows a typing slip or leftover font damage (resolved from the 1950 print).
Nothing is added from memory; see FIXES and READINGS for what was changed and what was kept.
"""
import re, unicodedata

D2A = str.maketrans("०१२३४५६७८९", "0123456789")

def decode(s):
    s = s.replace("\t", " ")
    s = re.sub(r"([क-ह])िH", r"\1क्ति", s)                 # भिH -> भक्ति
    s = s.replace("H", "क्त").replace("I", "क्ष्").replace("k", "त्त्").replace("Y", "ज्ञ").replace("ॠ", "ऋ")
    s = s.replace("इऩ", "ई").replace("इप", "ईं")
    s = re.sub(r"([ािीुूृेैोौंाअआइउ])ि((?:[क-ह]्)*[क-ह])", lambda m: m.group(1) + m.group(2) + "ि", s)
    s = re.sub(r"([क-ह])([ािीुूृेैोौ]?)ऩ", r"र्\1\2", s)         # ऩ marks a reph on the preceding syllable
    return s

# item number on Wikisource -> (id, number in the 1950 edition)
ITEMS = [1565, 1566, 1567, 1568, 1569, 1570, 1571, 1572, 1573, 1576, 1577]

# (item, text after decode(), corrected text, cause)
FIXES = [
 (1565, "मुखएक", "मुख एक", "words run together in the transcription"),
 (1565, "जाऊ नेदी", "जाऊं नेदी", "anusvara lost in the transcription"),
 (1565, "सकळा वर्मां", "सकळां वर्मां", "anusvara slip in the transcription"),
 (1565, "टकलीं", "ठकलीं", "legacy font"),
 (1566, "सहजर", "सहस्र", "legacy font"),
 (1566, "उत्पित्त प्रळय तू चि", "उत्पत्ति प्रळय तूं चि", "legacy font (ि misplaced); anusvara slip"),
 (1567, "वणूप", "वर्णू", "legacy font (reph lost)"),
 (1567, "नामें मात्रे", "नाममात्रें", "the transcription has a Dehu reading with the words split; the print text reads नाममात्रें"),
 (1567, "तीथॉ मिळन", "तीर्थें मळिण", "legacy font; print reads मळिण"),
 (1567, "वाहाती", "पाहाती", "typing slip; print reads पाहाती"),
 (1568, "विळतसे", "वळितसे", "legacy font (ि misplaced)"),
 (1568, "पाताळीं", "पाताळी", "print reads पाताळी"),
 (1568, "भूवनें", "भुवनें", "typing slip"),
 (1568, "वणूप", "वर्णू", "legacy font (reph lost)"),
 (1568, "निमित्य", "निमित्त", "the transcription has the Dehu reading; the print text reads निमित्त"),
 (1568, "सिहीं गजान", "सिंह गजाने", "the transcription has the Dehu reading; the print text reads सिंह गजाने"),
 (1568, "साई अठरा", "साही अठरा", "the transcription has the Dehu reading साई; the print text reads साही (as in item 1572)"),
 (1569, "उत्पित्तपाळणपासुन", "उत्पत्तिपाळणपासुन", "legacy font (ि misplaced)"),
 (1570, "दिक्षणावाहिनी", "दक्षिणवाहिनी", "legacy font (ि misplaced); print reads दक्षिणवाहिनी"),
 (1571, "लावण्यरूपडें हे ", "लावण्यरूपडें हें ", "anusvara slip in the transcription"),
 (1571, "ब्रह्म्यानें", "ब्रह्मानें", "legacy font"),
 (1571, "वणूप", "वर्णू", "legacy font (reph lost)"),
 (1572, "चुतर्भुजा", "चतुर्भुजा", "legacy font"),
 (1572, "ईित", "यति", "the transcription has the Dehu reading ईति (damaged); the print text reads यति"),
 (1573, "ठाणमाण", "ठाणमान", "print reads ठाणमान"),
 (1576, "सबाहए", "सबाह्य", "legacy font"),
 (1577, "ओंवाळू आरती माझ्या", "ओंवाळूं आरती माझ्या", "anusvara slip in the transcription"),
 (1577, "वणूप", "वर्णू", "legacy font (reph lost)"),
]

def split_items(wikitext):
    """-> {item number: text} for the 13 aartis (1565-1577)"""
    i = wikitext.find("आरत्या ॥ 13 ॥"); j = wikitext.find("\n1578", i)
    seg = wikitext[i:j]
    out = {}
    for m in re.finditer(r"(?m)^(15[67]\d)\n(.*?)(?=^15[67]\d\n|\Z)", seg, re.S):
        out[int(m.group(1))] = m.group(2)
    return out

def structure(text):
    """item text (decoded, fixed) -> (refrain half-lines, [stanza half-lines])"""
    t = re.sub(r"\s+", " ", text.replace("\n", " ")).strip()
    t = re.sub(r"[।॥]\s*ध्रु\.\s*॥", " ॥ध्रु.॥ ", t)          # one item has the marker as ।ध्रु.॥
    parts = re.split(r"॥\s*(\d+|ध्रु\.?)\s*॥", t)             # block, marker, block, marker ...
    refrain, stanzas = None, []
    for k in range(0, len(parts) - 1, 2):
        block, mark = parts[k], parts[k + 1]
        hl = [re.sub(r"\s+", " ", h).strip(" .") for h in block.replace("।।", "।").split("।")]
        hl = [h for h in hl if h and h != "जय"]                  # 'जय.' is the printed shorthand for repeating the first words
        if not hl: continue
        if mark.startswith("ध्रु"): refrain = hl
        else: stanzas.append(hl)
    return refrain, stanzas

def verse_x(hl):
    return "\n".join(h + (" ॥" if i == len(hl) - 1 else " ।") for i, h in enumerate(hl))
