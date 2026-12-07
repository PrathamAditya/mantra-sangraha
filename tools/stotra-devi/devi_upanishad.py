"""Devi Atharvashirsha (Devi Upanishad) from Sanskrit Wikisource 'देव्युपनिषत्' (one transcription)."""
import re
from lib import *

T = "देव्युपनिषत्"
PROSE = {1, 2, 3, 7, 15, 16, 17, 18, 26, 29, 31, 32}      # numbered units that are prose (lines joined), not verse

def devi_upanishad():
    d = page(T); wt = d["wikitext"]
    body = wt[wt.index("सर्वे वै देवा"):wt.index("॥ इति श्रीदेव्युपनिषत्")]
    # drop the closing shanti block (reproduced separately) which follows verse 32
    i32 = body.index("॥ ३२ ॥") + len("॥ ३२ ॥"); tail = body[i32:]; body = body[:i32]
    body = re.sub(r"^:+\s*", "", body, flags=re.M)
    parts = re.split(r"॥\s*([०-९]+)\s*॥", body)
    V = []
    for k in range(0, len(parts) - 1, 2):
        txt, n = parts[k], int(parts[k + 1].translate(D2A))
        lines = [clean_line(l) for l in txt.split("\n") if clean_line(l)]
        if n in PROSE: V.append({"k": "shloka", "x": " ".join(lines) + " ॥"})
        else: V.append({"k": "shloka", "x": fmt(lines)})
        assert n == len(V), (n, len(V))
    assert len(V) == 32
    log = []
    log += fix(V, [(6, "सुप्राव्ये३यजमानाय", "सुप्राव्ये३ यजमानाय")], "devi-upanishad")   # the page has the prolation sign 3 without a space
    shanti = fmt(["ॐ भद्रं कर्णेभिः शृणुयाम देवाः भद्रं पश्येमाक्षभिर्यजत्राः", "स्थिरैरङ्गैस्तुष्टुवाँसस्तनूभिर्व्यशेम देवहितं यदायुः",
                  "स्वस्ति न इन्द्रो वृद्धश्रवाः स्वस्ति नः पूषा विश्ववेदाः", "स्वस्ति नस्तार्क्ष्यो अरिष्टनेमिः स्वस्ति नो बृहस्पतिर्दधातु"])
    shanti = shanti.rsplit(" ॥", 1)[0] + " ॥\nॐ शान्तिः शान्तिः शान्तिः ॥"
    pre = {"k": "dhyana", "x": shanti, "h": {"en": "Peace invocation", "hi": "शान्ति पाठ"}}
    post = {"k": "dhyana", "x": shanti, "h": {"en": "Closing peace invocation", "hi": "समापन शान्ति पाठ"}}
    return [pre] + V + [post], d["revid"], log
