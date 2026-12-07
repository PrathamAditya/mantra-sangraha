"""Credit record for Sundarkand (src/manas.js); sources recorded in tools/manas/sources.json."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cr_lib import *

IDX = "https://hi.wikisource.org/wiki/%E0%A4%B5%E0%A4%BF%E0%A4%B7%E0%A4%AF%E0%A4%B8%E0%A5%82%E0%A4%9A%E0%A5%80:%E0%A4%B0%E0%A4%BE%E0%A4%AE%E0%A4%9A%E0%A4%B0%E0%A4%BF%E0%A4%A4%E0%A4%AE%E0%A4%BE%E0%A4%A8%E0%A4%B8.pdf"
COMMONS = "https://commons.wikimedia.org/wiki/File:%E0%A4%B0%E0%A4%BE%E0%A4%AE%E0%A4%9A%E0%A4%B0%E0%A4%BF%E0%A4%A4%E0%A4%AE%E0%A4%BE%E0%A4%A8%E0%A4%B8.pdf"
M = {}
M["sundarkand"] = {
    "author": author("Goswami Tulsidas (the Ramcharitmanas, Book 5); English translation by F. S. Growse (1883, 6th edition 1914)", "गोस्वामी तुलसीदास (श्रीरामचरितमानस, पाँचवाँ सोपान); अंग्रेज़ी अनुवाद एफ़. एस. ग्राउज़ (१८८३, छठा संस्करण १९१४)"),
    "text": [
        {"en": "Hindi Wikisource, Index ‘रामचरितमानस.pdf’: pages 850 to 921 of the scan (printed pages 781 to 848 of the Belvedere Press edition, Prayag, 1925), 72 page revisions between 458899 and 639573; the editor's Hindi commentary on those pages is not used",
         "hi": "हिन्दी विकिस्रोत, सूची ‘रामचरितमानस’ (पीडीएफ़ फ़ाइल): स्कैन के पृष्ठ ८५० से ९२१ (बेलवेडियर प्रेस, प्रयाग, १९२५ संस्करण के छपे पृष्ठ ७८१ से ८४८), संशोधन ४५८८९९ से ६३९५७३ के बीच के ७२ पृष्ठ; इन पृष्ठों की सम्पादक की हिन्दी टीका का उपयोग नहीं किया गया",
         "url": IDX, "lic": "CC BY-SA 4.0 (transcription); the work is public domain"},
        {"en": "English: F. S. Growse, The Ramayana of Tulsi Das, 6th edition, Allahabad: Ram Narain Lal, 1914 (Internet Archive, rmyanaoftuls00tulauoft)",
         "hi": "अंग्रेज़ी: एफ़. एस. ग्राउज़, द रामायण ऑफ़ तुलसी दास, छठा संस्करण, इलाहाबाद: राम नारायण लाल, १९१४ (इंटरनेट आर्काइव)",
         "url": "https://archive.org/details/rmyanaoftuls00tulauoft", "lic": "public domain"}],
    "checked": [
        chk("Growse, first edition, Allahabad, 1883 (Internet Archive, in.ernet.dli.2015.43864), read to check the English", "ग्राउज़, पहला संस्करण, इलाहाबाद, १८८३ (इंटरनेट आर्काइव), अंग्रेज़ी जाँचने के लिए पढ़ा गया", "https://archive.org/details/in.ernet.dli.2015.43864"),
        chk("Kavita Kosh, ‘सुन्दर काण्ड / रामचरितमानस / तुलसीदास’, revision 224814 (a Gita Press-type text), used only to find transcription errors, nothing copied", "कविता कोश, ‘सुन्दर काण्ड / रामचरितमानस / तुलसीदास’, संशोधन २२४८१४ (गीता प्रेस जैसा पाठ), केवल टंकण की भूलें खोजने के लिए देखा गया, कुछ नकल नहीं किया गया"),
        chk("the page scans on Wikimedia Commons, File:रामचरितमानस.pdf", "विकिमीडिया कॉमन्स पर पृष्ठों के स्कैन, पीडीएफ़ फ़ाइल ‘रामचरितमानस’", COMMONS)],
    "how": {"en": "Transcription errors in the Wikisource pages were corrected line by line (257 corrections, listed in tools/manas/fixes_sundarkand.py), each checked against a second text, the metre, the page scan or the edition's own commentary. Where the 1925 print has a genuine variant reading the print is kept: for example रघुपतिवरदूतं in the third shloka, where the Gita Press booklet used in many homes reads differently. The English is given after each group of verses, not line by line, because Growse translates by passage. The section headings are this site's own. No Hindi meaning is included yet.",
            "hi": "विकिस्रोत के पृष्ठों में टंकण की भूलें पंक्ति-पंक्ति सुधारी गईं (२५७ सुधार, निर्माण-स्क्रिप्ट की सुधार-सूची में दर्ज), हर एक को दूसरे पाठ, छन्द, पृष्ठ-स्कैन या संस्करण की अपनी टीका से मिलाकर। जहाँ १९२५ के संस्करण में वास्तविक पाठान्तर है, वहाँ संस्करण का पाठ रखा गया: जैसे तीसरे श्लोक में ‘रघुपतिवरदूतं’, जहाँ अनेक घरों में पढ़ा जानेवाला गीता प्रेस का गुटका भिन्न पढ़ता है। अंग्रेज़ी हर श्लोक-समूह के बाद दी गई है, पंक्ति-दर-पंक्ति नहीं, क्योंकि ग्राउज़ प्रसंग के अनुसार अनुवाद करते हैं। प्रसंगों के शीर्षक इस साइट के अपने हैं। हिन्दी अर्थ अभी नहीं जोड़ा गया है।"},
    "edition": {"en": "Ramcharitmanas, Belvedere Press, Prayag, 1925, edited with a Hindi commentary by Mahavir Prasad Malviya (Digital Library of India item 2015.342236), printed pages 781 to 848",
                "hi": "रामचरितमानस, बेलवेडियर प्रेस, प्रयाग, १९२५, महावीरप्रसाद मालवीय की हिन्दी टीका सहित (डिजिटल लाइब्रेरी ऑफ़ इंडिया, २०१५.३४२२३६), छपे पृष्ठ ७८१ से ८४८"}}
