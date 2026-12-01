"""Crops the deity paintings and writes assets/gods/<id>.webp (720x900), <id>-s.webp / -m.webp (240x300 / 480x600 tiles) and src/god-images.js.

  python3 tools/god_images.py <folder with the downloaded originals, named <id>.jpg>

Every painting is from Wikimedia Commons and is public domain (Raja Ravi Varma died 1906; the prints of his press and the
19th-century paintings are long out of copyright) or was released as CC0 by the museum holding it. Download the file
named in SRC (the original, or the 1920px rendering for very large ones) into the folder first.
The crop is (left, top, right) as fractions of the image; the height follows from the 4:5 frame. TILE is a tighter
crop for the small tiles."""
import json
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RRV = {"en": "Raja Ravi Varma", "hi": "राजा रवि वर्मा"}
RVP = {"en": "Ravi Varma Press", "hi": "रवि वर्मा प्रेस"}
PD = {"en": "Public domain", "hi": "सार्वजनिक (पब्लिक डोमेन)"}
CC0 = {"en": "CC0", "hi": "CC0 (मुक्त)"}
C1910 = {"en": "c. 1910", "hi": "लगभग १९१०"}

UNK = {"en": "date unknown", "hi": "तिथि अज्ञात"}
E20 = {"en": "early 20th century", "hi": "बीसवीं सदी का आरम्भ"}
T = lambda en, hi: {"en": en, "hi": hi}

# id: (Commons file, title, by, date, licence, alt text, crop)
# Shani Deva.jpg is a screen capture with a mouse pointer at lower left; the crop leaves it out.
SRC = {
    "ganesha": ("Ganesh himself has two wives, Riddhi and Siddhi, as in this domestic pose from the Ravi Varma Press, c.1910.jpg",
                T("Ganesha with Riddhi and Siddhi", "रिद्धि-सिद्धि सहित गणेश"), RVP, C1910, PD, "Ganesha enthroned with Riddhi and Siddhi", (0.2, 0.12, 0.8)),
    "shiva": ("A version from the Ravi Varma press- \"Shankar,\" c.1910's.jpg", T("Shankar", "शंकर"), RVP, C1910, PD,
              "Shiva enthroned with Parvati and Ganesha, Nandi before them", (0.22, 0.17, 0.78)),
    "vishnu": ("\"Garuda Vahan Vishnu,\" from the Ravi Varma studio, c.1910's Source- ebay, Oct. 2009.jpg", T("Vishnu on Garuda", "गरुड़वाहन विष्णु"),
               RVP, C1910, PD, "Vishnu with Lakshmi and Bhudevi riding Garuda", (0.1, 0.08, 0.9)),
    "krishna": ("Popular print, album (BM 2003,1022,0.69).jpg", T("Radha and Krishna within Om", "ॐ में राधा-कृष्ण"),
                T("Popular print, Calcutta (British Museum)", "लोकप्रिय छापा, कलकत्ता (ब्रिटिश संग्रहालय)"), T("c. 1895", "लगभग १८९५"), PD,
                "Krishna playing the flute with Radha, framed by the letter Om", (0.15, 0.17, 0.85)),
    "rama": ("Ramapanchayan, Ravi Varma Press.jpg", T("Ram Panchayatan", "राम पंचायतन"), RVP, T("before 1920", "१९२० से पूर्व"), PD,
             "Rama and Sita enthroned with Lakshmana, Bharata, Shatrughna and Hanuman", (0.12, 0.1, 0.88)),
    "hanuman": ("Hanuman fetches the herb-bearing mountain, in a print from the Ravi Varma Press, 1910's.jpg",
                T("Hanuman bringing the mountain of herbs", "संजीवनी पर्वत लाते हनुमान"), RVP, C1910, PD, "Hanuman carrying the mountain and his mace", (0.08, 0.1, 0.92)),
    "lakshmi": ("Lakshmi by Raja Ravi Varma.jpg", T("Lakshmi", "लक्ष्मी"), RRV, T("before 1906", "१९०६ से पूर्व"), PD,
                "Lakshmi standing on a lotus, holding lotuses", (0.15, 0.06, 0.85)),
    "durga": ("Ambika from Ravi Varma press.jpg", T("Ambika", "अम्बिका"), RVP, E20, PD, "Durga as Ambika, enthroned under a royal umbrella", (0.2, 0.12, 0.8)),
    "saraswati": ("Saraswati by Raja Ravi Varma.jpg", T("Saraswati", "सरस्वती"), RRV, T("1894", "१८९४"), PD,
                  "Saraswati playing the veena by a river, a peacock beside her", (0.1, 0.12, 0.8)),
    "kali": ("Kali by Raja Ravi Varma.jpg", T("Kali", "काली"), RRV, C1910, PD, "Kali with sword and garland of heads", (0.12, 0.02, 0.76)),
    "surya": ("Surya Narayana.jpg", T("Surya Narayana", "सूर्यनारायण"), RVP, E20, PD, "Surya in his chariot drawn by seven horses", (0.1, 0.1, 0.9)),
    "gayatri": ("Gayatri1.jpg", T("Gayatri", "गायत्री"), RRV, UNK, PD, "Five-faced Gayatri seated on a lotus", (0.1, 0.12, 0.9)),
    "kartikeya": ("Shanmukha Subramanyaswami by Raja Ravi Varma.jpg", T("Shanmukha Subrahmanya", "षण्मुख सुब्रह्मण्य"), RVP, T("c. 1930", "लगभग १९३०"), PD,
                  "Six-faced Kartikeya with Valli and Devasena before his peacock", (0.15, 0.15, 0.85)),
    "narasimha": ("Narasimha Avatar Painting.jpg", T("Narasimha", "नरसिंह"), T("South Indian painter (British Museum)", "दक्षिण भारतीय चित्रकार (ब्रिटिश संग्रहालय)"),
                  T("c. 1830", "लगभग १८३०"), PD, "Narasimha standing, holding discus and conch", (0.1, 0.0, 0.9)),
    "shani": ("Shani Deva.jpg", T("Shani Dev", "शनि देव"), RRV, UNK, PD, "Shani in his chariot", (0.35, 0.05, 0.95)),
    "brahma": ("1825 CE Brahma and Saraswati on Hamsa, South Indian Painting.jpg", T("Brahma and Saraswati on the hamsa", "हंस पर ब्रह्मा और सरस्वती"),
               T("South Indian painter (V&A Museum)", "दक्षिण भारतीय चित्रकार (विक्टोरिया एंड अल्बर्ट संग्रहालय)"), T("c. 1825", "लगभग १८२५"), PD,
               "Four-headed Brahma with Saraswati, riding the hamsa", (0.1, 0.0, 0.9)),
    "guru": ("Raja Ravi Varma - Sankaracharya.jpg", T("Adi Shankaracharya with his disciples", "शिष्यों सहित आदि शंकराचार्य"), RRV, T("c. 1904", "लगभग १९०४"), PD,
             "Adi Shankaracharya teaching four disciples by a river", (0.1, 0.28, 0.9)),
    "navagraha": ("Nepalese - Mandala of Surya, the Sun God - Walters F195.jpg", T("Surya with the eight other grahas", "सूर्य और शेष आठ ग्रह"),
                  T("Nepali painter (Walters Art Museum)", "नेपाली चित्रकार (वाल्टर्स कला संग्रहालय)"), T("16th century", "सोलहवीं सदी"), CC0,
                  "Mandala with Surya at the centre and the other grahas on the lotus petals", (0.15, 0.07, 0.85)),
    "ganga": ("India, Calcutta, Kalighat painting, 19th century - The Goddess Ganga - 2003.158 - Cleveland Museum of Art.tif", T("Ganga on her makara", "मकरवाहिनी गंगा"),
              T("Kalighat painter (Cleveland Museum of Art)", "कालीघाट चित्रकार (क्लीवलैंड कला संग्रहालय)"), T("19th century", "उन्नीसवीं सदी"), CC0,
              "Four-armed Ganga seated on a makara", (0.1, 0.02, 0.9)),
}
TILE = {"ganesha": (0.28, 0.21, 0.72), "shiva": (0.3, 0.2, 0.7), "vishnu": (0.2, 0.08, 0.8), "rama": (0.25, 0.15, 0.75), "krishna": (0.27, 0.2, 0.63),
        "durga": (0.3, 0.15, 0.7), "saraswati": (0.22, 0.15, 0.62), "kali": (0.3, 0.05, 0.7), "surya": (0.35, 0.2, 0.65), "gayatri": (0.25, 0.15, 0.75),
        "kartikeya": (0.32, 0.25, 0.68), "narasimha": (0.25, 0.08, 0.75), "shani": (0.4, 0.15, 0.8), "brahma": (0.25, 0.05, 0.65),
        "guru": (0.3, 0.33, 0.65), "navagraha": (0.3, 0.25, 0.7), "ganga": (0.3, 0.08, 0.7)}


def crop(im, box):
    W, H = im.size
    x0, y0, x1 = box
    w = (x1 - x0) * W
    h = w * 1.25
    top = min(y0 * H, H - h)
    return im.crop((round(x0 * W), round(max(0, top)), round(x1 * W), round(max(0, top) + h)))


def main(folder):
    out = os.path.join(ROOT, "assets", "gods")
    os.makedirs(out, exist_ok=True)
    meta = {}
    for gid, (title, t, by, date, lic, alt, box) in SRC.items():
        f = os.path.join(folder, gid + ".jpg")
        if not os.path.exists(f):
            print("missing", gid, file=sys.stderr)
            continue
        src = Image.open(f).convert("RGB")
        crop(src, box).resize((720, 900), Image.LANCZOS).save(os.path.join(out, gid + ".webp"), "WEBP", quality=72, method=6)
        tile = crop(src, TILE.get(gid, box))
        tile.resize((240, 300), Image.LANCZOS).save(os.path.join(out, gid + "-s.webp"), "WEBP", quality=74, method=6)
        tile.resize((480, 600), Image.LANCZOS).save(os.path.join(out, gid + "-m.webp"), "WEBP", quality=68, method=6)
        meta[gid] = {"t": t, "by": by, "date": date, "lic": lic, "alt": alt,
                     "url": "https://commons.wikimedia.org/wiki/File:" + title.replace(" ", "_").replace("\"", "%22")}
    with open(os.path.join(ROOT, "src", "god-images.js"), "w", encoding="utf-8") as fh:
        fh.write("// Paintings of the deities, from Wikimedia Commons (public domain or CC0). Made by tools/god_images.py\n")
        fh.write("window.GOD_IMG = " + json.dumps(meta, ensure_ascii=False, indent=1) + ";\n")
    print(len(meta), "images")


if __name__ == "__main__":
    main(sys.argv[1])
