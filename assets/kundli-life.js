/* "Areas of life" on /kundli/: the twelve houses, read from the chart and from two texts.
   window.KLife.section(r) takes the result of Kundli.compute and returns the HTML; needs app.js (MS), kundli.js, kundli-common.js (KC).

   House topics: BPHS 11.2–13. Weighing a house: BPHS 11.14–16. Lord of each house in each house: BPHS 24.1–144
   (24.145–148: weigh by strength; a planet with two houses gives both results). Full aspects: BPHS 26.3–4.
   Benefic and malefic: BPHS 3.11. Planets in houses: Brihat Jataka 20.1–9 (20.10 Satya's rule, 20.11 strength).

   BPHS wording is paraphrased straight from the Sanskrit on sa.wikisource. BJ from the same, checked against
   N. Chidambaram Aiyar (1905) and Swami Vijnanananda; 20.3 is missing on Wikisource and comes from those two.
   Plain, gender-neutral wording. Lines on death or length of life and remarks about other people are left out ("x").
   A condition that ends a BPHS verse is checked against the chart; 24.6, 24.12 and 24.94 are read as in the summary,
   with the condition governing the whole verse. */
(function () {
  "use strict";

  /* [title en, title hi, covers en, covers hi] — BPHS 11.2 (1st) to 11.13 (12th) */
  const HOUSES = [
    ["Self and body", "स्वयं और शरीर", "Body, looks and complexion, understanding, strength and weakness, joy and sorrow, and nature.", "देह, रूप और वर्ण, ज्ञान, बल-अबल, सुख-दुःख और स्वभाव।"],
    ["Wealth and family", "धन और कुटुम्ब", "Money and grain, family, metals and gems, and opponents.", "धन-धान्य, कुटुम्ब, धातु-रत्न और विरोधी।"],
    ["Courage and siblings", "पराक्रम और भाई-बहन", "Courage, brothers and sisters, helpers, advice and journeys.", "पराक्रम, भाई-बहन, सेवक, उपदेश और यात्रा।"],
    ["Home and mother", "घर और माता", "House, land, vehicles, relatives, treasure and happiness from the mother.", "घर, भूमि, वाहन, बन्धु, निधि और माता का सुख।"],
    ["Children and learning", "सन्तान और विद्या", "Children, learning, intelligence and composition, yantra and mantra, and loss of position.", "सन्तान, विद्या, बुद्धि और रचना, यन्त्र-मन्त्र, और पद से च्युति।"],
    ["Rivals and wounds", "शत्रु और घाव", "Rivals, wounds and the like, worries, maternal uncles and a step-mother.", "शत्रु, घाव आदि, चिन्ताएँ, मामा और विमाता।"],
    ["Marriage and trade", "विवाह और व्यापार", "Spouse, journeys, trade and the recovery of lost things.", "जीवनसाथी, यात्रा, व्यापार और खोई वस्तु का मिलना।"],
    ["Long life and inheritance", "आयु और विरासत", "Length of life, battles and enemies, forts, wealth left by the dead, and past and future births.", "आयु, युद्ध और शत्रु, दुर्ग, मृत जनों का धन, और पिछले व अगले जन्म।"],
    ["Fortune and dharma", "भाग्य और धर्म", "Fortune, dharma, pilgrimage, a spouse's brother and a brother's spouse.", "भाग्य, धर्म, तीर्थयात्रा, जीवनसाथी के भाई और भाई के जीवनसाथी।"],
    ["Work and honour", "कर्म और मान", "Authority, livelihood, honour, the father, living away from home and debts.", "राज्य, आजीविका, मान, पिता, परदेस-वास और ऋण।"],
    ["Gains", "लाभ", "Income and growth, cattle, a child's spouse and gains of many kinds.", "आय और वृद्धि, पशु, सन्तान के जीवनसाथी और अनेक प्रकार के लाभ।"],
    ["Expenses", "व्यय", "Spending, and news of rivals.", "खर्च, और शत्रुओं का वृत्तान्त।"]
  ];

  /* BPHS 24.1–144, in verse order: twelve verses for the 1st lord (in houses 1–12), then twelve for the 2nd, and so on.
     [en, hi, {x: part left out, c: [[condition, en, hi]], none: [en, hi], seq: online text misprints the house}] */
  const X = { x: 1 };
  const LORDS = [
    /* 1st lord, 24.1–12 */
    ["Bodily comfort, and success by their own strength; high-minded but restless. Two marriages, or a tie outside marriage, are possible.", "शरीर का सुख, अपने बाहुबल से पराक्रम; मनस्वी पर चंचल। दो विवाह, या विवाह के बाहर सम्बन्ध सम्भव।"],
    ["Gains; learned, happy and good-natured, knowing dharma and self-respecting, with many good qualities. More than one marriage is possible.", "लाभ; विद्वान, सुखी, सुशील, धर्म के ज्ञाता, स्वाभिमानी और गुणवान। एक से अधिक विवाह सम्भव।"],
    ["Courage like a lion's and every kind of wealth; self-respecting, intelligent and happy. Two marriages are possible.", "सिंह के समान पराक्रम और हर प्रकार की सम्पत्ति; स्वाभिमानी, बुद्धिमान और सुखी। दो विवाह सम्भव।"],
    ["Happiness from father and mother, and many brothers and sisters; passionate, with good qualities and good looks.", "माता-पिता से सुख, अनेक भाई-बहन; कामनाशील, गुणवान और रूपवान।"],
    ["Middling happiness from children; self-respecting, quick to anger, and liked by those in power.", "सन्तान का सुख मध्यम; स्वाभिमानी, क्रोधी और सत्ताधारियों के प्रिय।", X],
    ["", "", { c: [["mnb", "no bodily comfort, and trouble from rivals.", "शरीर का सुख नहीं, और शत्रुओं से कष्ट।"]] }],
    ["", "", { x: 1, c: [["lb", "a wanderer, or poor, or turned away from worldly life, or even a ruler.", "भ्रमणशील, या निर्धन, या विरक्त, या राजा तक।"]], none: ["For a malefic lord this verse speaks only of another person, and it is left out.", "पापग्रह स्वामी के लिए यह श्लोक केवल दूसरे व्यक्ति की बात करता है, इसलिए छोड़ दिया गया है।"] }],
    ["Expert in the siddha (occult) arts; described as prone to illness, theft, great anger and gambling, and drawn to other people's partners.", "सिद्ध विद्याओं में निपुण; रोग, चोरी, तीव्र क्रोध, जुए और पराए जीवनसाथी की ओर झुकाव का वर्णन।"],
    ["Fortunate and well loved, devoted to Vishnu, able and eloquent, with spouse, children and wealth.", "भाग्यवान और लोकप्रिय, विष्णुभक्त, कुशल और वाक्पटु, जीवनसाथी, सन्तान और धन से युक्त।"],
    ["Happiness from the father, honour from those in power, well known, and wealthy by their own earning.", "पिता से सुख, सत्ता से सम्मान, प्रसिद्ध, और अपनी कमाई से धनी।"],
    ["Always gaining, good-natured and of wide good name, with many good qualities. More than one marriage is possible.", "सदा लाभ, सुशील, यशस्वी और गुणवान। एक से अधिक विवाह सम्भव।"],
    ["", "", { c: [["nbja", "no bodily comfort, wasteful spending and great anger.", "शरीर का सुख नहीं, व्यर्थ खर्च और तीव्र क्रोध।"]] }],
    /* 2nd lord, 24.13–24 */
    ["Children and wealth; a thorn to their own family, passionate and hard, and busy with other people's work.", "सन्तान और धन; पर कुटुम्ब के लिए काँटा, कामनाशील, कठोर, और दूसरों के काम में लगे रहनेवाले।"],
    ["Wealthy and proud; two marriages or more, and no children.", "धनी और गर्वीले; दो या अधिक विवाह, और सन्तान नहीं।"],
    ["Brave, intelligent and of good qualities.", "पराक्रमी, बुद्धिमान और गुणवान।", { c: [["b", "passionate and covetous.", "कामनाशील और लोभी।"], ["m", "speaks against the gods.", "देवताओं की निन्दा करनेवाले।"]] }],
    ["Every kind of wealth.", "हर प्रकार की सम्पत्ति।", { c: [["juex", "lives like a king.", "राजा के समान।"]] }],
    ["Wealthy.", "धनी।", X],
    ["", "", { c: [["b", "wealth comes through rivals.", "शत्रुओं से धन-लाभ।"], ["m", "loss through rivals, and a defect of the shins.", "शत्रुओं से हानि, और पिंडली में विकार।"]] }],
    ["A physician; drawn to other people's partners.", "वैद्य; पराए जीवनसाथी की ओर झुकाव।", X],
    ["Much land and wealth; little happiness from marriage, and none from elder brothers or sisters.", "बहुत भूमि और धन; दाम्पत्य सुख थोड़ा, और बड़े भाई-बहन का सुख नहीं।"],
    ["Wealthy, enterprising and able; sickly as a child and happy later; keeps to pilgrimage, dharma and vows.", "धनी, उद्यमी और कुशल; बचपन में रोगी, बाद में सुखी; तीर्थ, धर्म और व्रत करनेवाले।"],
    ["Passionate, self-respecting and learned; wealth, and possibly more than one marriage, but without happiness from children.", "कामनाशील, स्वाभिमानी और विद्वान; धन, और एक से अधिक विवाह सम्भव, पर सन्तान-सुख से वंचित।"],
    ["Every kind of gain; always hard at work, self-respecting and renowned.", "सब प्रकार के लाभ; सदा उद्यमी, स्वाभिमानी और यशस्वी।"],
    ["Bold but without wealth, leaning on the fortune of others; no happiness from the eldest child.", "साहसी पर धनहीन, दूसरों के भाग्य पर आश्रित; बड़ी सन्तान से सुख नहीं।"],
    /* 3rd lord, 24.25–36 */
    ["Earns wealth by their own effort; knows how to serve, bold, and intelligent even without formal learning.", "अपने परिश्रम से धन कमानेवाले; सेवा में कुशल, साहसी, बिना विद्या के भी बुद्धिमान।"],
    ["Heavy-bodied and short of courage; takes up little, is not happy, and covets other people's partners and wealth.", "स्थूल शरीर और पराक्रम की कमी; काम थोड़ा उठानेवाले, सुख से वंचित, पराए जीवनसाथी और धन के इच्छुक।"],
    ["Happiness from brothers and sisters; wealth and children; cheerful, and enjoys remarkable happiness.", "भाई-बहनों से सुख; धन और सन्तान; प्रसन्न, और अद्भुत सुख भोगनेवाले।"],
    ["Happy, wealthy and intelligent.", "सुखी, धनी और बुद्धिमान।", X],
    ["Has children and good qualities.", "सन्तान और अच्छे गुणों से युक्त।", X],
    ["At odds with brothers and sisters, very wealthy; quarrels with maternal uncles but is dear to the uncle's spouse.", "भाई-बहनों से वैर, बहुत धनी; मामा से अनबन, पर मामी के प्रिय।"],
    ["Serves those in power; unhappy in childhood and happy later.", "राजसेवा में लगे रहनेवाले; बचपन में दुखी, आगे चलकर सुखी।"],
    ["Described unfavourably: a thief, who lives by serving others.", "प्रतिकूल वर्णन: चोरी की प्रवृत्ति, और दासता से जीविका।", X],
    ["No happiness from the father; fortune rises through the opposite sex; happiness from children and others close.", "पिता का सुख नहीं; विपरीत लिंग के माध्यम से भाग्योदय; सन्तान आदि का सुख।"],
    ["Every happiness, and wealth earned by their own effort.", "सब प्रकार का सुख, और अपने परिश्रम से अर्जित धन।", X],
    ["Always gains in trade; sharp of mind without formal learning, bold, and serves others.", "व्यापार में सदा लाभ; बिना विद्या के भी मेधावी, साहसी, दूसरों की सेवा करनेवाले।"],
    ["Spends on unworthy things; fortune rises through the opposite sex.", "बुरे कामों पर खर्च; विपरीत लिंग के माध्यम से भाग्योदय।", X],
    /* 4th lord, 24.37–48 */
    ["Adorned with learning and good qualities; land and vehicles, and happiness from the mother.", "विद्या और गुणों से सम्पन्न; भूमि और वाहन, तथा माता का सुख।", { seq: 1 }],
    ["Enjoys comforts, has every kind of wealth and lives with family; proud and bold, with a deceitful side.", "भोग-विलास, हर प्रकार का धन और कुटुम्ब का साथ; स्वाभिमानी और साहसी, पर कुछ कपट भी।"],
    ["Brave and well supported by helpers; generous, healthy, virtuous and giving, with self-earned wealth.", "पराक्रमी, सेवकों से युक्त; उदार, नीरोग, गुणवान, दानी, अपने कमाए धनवाले।"],
    ["A minister or adviser, with every kind of wealth; clever, of good conduct, self-respecting and knowledgeable, liked by the opposite sex and happy.", "मन्त्री या सलाहकार पद, हर प्रकार का धन; चतुर, शीलवान, स्वाभिमानी, ज्ञानी, विपरीत लिंग के प्रिय और सुखी।"],
    ["Happy and liked by everyone; devoted to Vishnu, virtuous and self-respecting, with self-earned wealth.", "सुखी और सबके प्रिय; विष्णुभक्त, गुणवान, स्वाभिमानी, अपने कमाए धनवाले।"],
    ["No happiness from the mother; quick to anger, inclined to theft and harmful rites, self-willed and low in spirits.", "माता का सुख नहीं; क्रोधी, चोरी और अभिचार की ओर झुकाव, मनमानी करनेवाले और उदास मन।"],
    ["Much learning; gives up the wealth a father earned, and falls silent in an assembly.", "अनेक विद्याएँ; पिता के कमाए धन का त्याग, और सभा में मौन-से।"],
    ["No comfort of house and home and little happiness from parents; lacking vigour and courage.", "घर आदि का सुख नहीं, माता-पिता का सुख थोड़ा; बल और साहस की कमी।"],
    ["Liked by all, devoted to God, virtuous and self-respecting, with every happiness.", "सबके प्रिय, देवभक्त, गुणवान, स्वाभिमानी और सब सुखों से युक्त।"],
    ["Honoured by those in power; skilled in rasayana (medicines or alchemy), very cheerful, enjoys comforts and is self-controlled.", "सत्ता से सम्मान; रसायन-विद्या के जानकार, अत्यन्त प्रसन्न, सुखभोगी और जितेन्द्रिय।"],
    ["Fear of a hidden illness; generous, virtuous and giving, ready to help others.", "गुप्त रोग का भय; उदार, गुणवान, दानी, परोपकार में लगे।"],
    ["No comfort of house and home; bad habits, dull and always lazy.", "घर आदि का सुख नहीं; बुरे व्यसन, मन्द बुद्धि और सदा आलस्य।"],
    /* 5th lord, 24.49–60 */
    ["Learned, with happiness from children; miserly, crooked of mind, and takes what belongs to others.", "विद्वान, सन्तान-सुख से युक्त; पर कंजूस, कुटिल मन, और पराया धन हरनेवाले।"],
    ["Many children and wealth; supports the family, self-respecting, liked by the opposite sex and of good name.", "अनेक सन्तान और धन; कुटुम्ब के पालक, स्वाभिमानी, विपरीत लिंग के प्रिय और यशस्वी।"],
    ["Dear to brothers and sisters; but carries tales, is miserly and always busy with their own affairs.", "भाई-बहनों के प्रिय; पर चुगली करनेवाले, कंजूस और सदा अपने काम में लगे।"],
    ["Happy, with the mother's happiness, prosperity and good sense; an adviser to a ruler, or a teacher.", "सुखी, माता का सुख, लक्ष्मी और सद्बुद्धि; राजा के मन्त्री या गुरु।"],
    ["Virtuous and affectionate to friends.", "गुणवान और मित्रों से स्नेह करनेवाले।", { c: [["b", "has children.", "सन्तान से युक्त।"], ["m", "has no children.", "सन्तान नहीं।"]] }],
    ["A child stands against them like an opponent, or they have an adopted child.", "सन्तान शत्रु के समान, या गोद ली हुई सन्तान।", X],
    ["Self-respecting and upholding every duty, with happiness from children and others, ready to help.", "स्वाभिमानी, सब धर्मों का पालन करनेवाले, सन्तान आदि का सुख, परोपकारी।"],
    ["Little happiness from children; cough and breathing trouble; quick to anger and not happy.", "सन्तान का सुख थोड़ा; खाँसी और साँस का कष्ट; क्रोधी और सुख से वंचित।"],
    ["They may themselves write books, be well known and a light of the family.", "स्वयं ग्रन्थकार, विख्यात और कुल के दीपक हो सकते हैं।", X],
    ["A raja yoga: many comforts and a wide good name.", "राजयोग: अनेक सुख और दूर तक यश।"],
    ["Learned and liked by people, a writer of books, very capable, with many children and much wealth.", "विद्वान और लोकप्रिय, ग्रन्थकार, बहुत दक्ष, अनेक सन्तान और धन से युक्त।"],
    ["Without the happiness of children, or with an adopted child.", "सन्तान-सुख से वंचित, या गोद ली हुई सन्तान।"],
    /* 6th lord, 24.61–72 */
    ["Prone to illness yet of good name; their own enemy; wealthy, self-respecting, bold and virtuous.", "रोगी पर यशस्वी; स्वयं के ही शत्रु; धनी, स्वाभिमानी, साहसी और गुणवान।"],
    ["Bold and known in the family; lives in other lands, happy, a good speaker, always at their own work.", "साहसी और कुल में प्रसिद्ध; परदेस में वास, सुखी, कुशल वक्ता, सदा अपने काम में लगे।"],
    ["Quick to anger and short of courage; a brother or sister stands like an enemy, and those who work for them answer back.", "क्रोधी और पराक्रम से रहित; भाई-बहन शत्रु के समान, और सेवक पलटकर उत्तर देनेवाले।"],
    ["No happiness from the mother; strong-minded, carries tales, bears ill will, unsteady of heart, very wealthy.", "माता का सुख नहीं; मनस्वी, चुगली और द्वेष करनेवाले, चंचल चित्त, बहुत धनी।"],
    ["Wealth does not stay steady; quarrels with children and friends; happy, self-interested, yet kind.", "धन आदि अस्थिर; सन्तान और मित्रों से वैर; सुखी, स्वार्थी, पर दयालु।"],
    ["Enmity from their own kin and friendship with others; middling happiness from wealth and the like.", "अपने ही कुटुम्बियों से वैर, दूसरों से मैत्री; धन आदि का सुख मध्यम।"],
    ["Without happiness in marriage; renowned, virtuous, self-respecting, bold and wealthy.", "दाम्पत्य सुख से वंचित; यशस्वी, गुणवान, स्वाभिमानी, साहसी और धनी।"],
    ["Prone to illness, hostile to the wise, covets others' wealth, drawn to others' partners, and unclean.", "रोगी, विद्वानों के विरोधी, पराए धन के इच्छुक, पराए जीवनसाथी की ओर झुकाव, और अशुद्ध आचरण।"],
    ["Trades in wood and stone; business sometimes loses and sometimes grows.", "लकड़ी और पत्थर का व्यापार; व्यवहार में कभी हानि, कभी वृद्धि।"],
    ["Known in the family; not devoted to the father; a speaker, and happy abroad.", "कुल में प्रसिद्ध; पिता के प्रति भक्ति नहीं; वक्ता, और विदेश में सुखी।"],
    ["Gains wealth from rivals; virtuous, bold and self-respecting, but without the happiness of children.", "शत्रुओं से धन-लाभ; गुणवान, साहसी, स्वाभिमानी, पर सन्तान-सुख से वंचित।"],
    ["Always spends on vices; hostile to the learned, and inclined to harm living beings.", "सदा व्यसनों पर खर्च; विद्वानों से द्वेष, और जीव-हिंसा में प्रवृत्ति।"],
    /* 7th lord, 24.73–84 */
    ["Drawn to other people's partners; badly behaved, clever but impatient, with ailments of vata (wind).", "पराए जीवनसाथी में आसक्ति; दुराचारी, चतुर पर अधीर, वात-रोग से युक्त।"],
    ["Many attachments to the opposite sex; wealth comes through marriage; slow to act.", "विपरीत लिंग से अनेक सम्बन्ध; विवाह के माध्यम से धन; काम में देर करनेवाले।"],
    ["", "", { x: 1, none: ["The whole verse is left out, as it speaks of life and death.", "यह पूरा श्लोक जीवन-मृत्यु की बात करता है, इसलिए छोड़ दिया गया है।"] }],
    ["The spouse does not always go their way; truthful, intelligent and righteous, with tooth trouble.", "जीवनसाथी सदा अनुकूल नहीं; सत्यप्रिय, बुद्धिमान, धर्मात्मा, दाँत के कष्ट से युक्त।"],
    ["Self-respecting, full of good qualities, always cheerful, with every kind of wealth.", "स्वाभिमानी, सब गुणों से युक्त, सदा प्रसन्न, हर प्रकार के धन के स्वामी।"],
    ["There may be enmity with the spouse; quick to anger and without happiness.", "जीवनसाथी से वैर सम्भव; क्रोधी और सुख से वंचित।", X],
    ["Happiness in marriage; steady, discerning and intelligent; troubled only by ailments of vata (wind).", "दाम्पत्य सुख; धीर, विवेकी और बुद्धिमान; केवल वात-रोग का कष्ट।"],
    ["Without happiness in marriage.", "दाम्पत्य सुख से वंचित।", X],
    ["Attachments to many of the opposite sex; the mind taken up with the spouse; begins many undertakings.", "विपरीत लिंग के अनेक लोगों से संग; मन जीवनसाथी में लगा; अनेक काम आरम्भ करनेवाले।"],
    ["The spouse does not go their way; devoted to dharma, with wealth, children and the rest.", "जीवनसाथी अनुकूल नहीं; स्वयं धर्म में रत, धन और सन्तान आदि से युक्त।"],
    ["Wealth comes through the spouse; little happiness from children; the children are daughters.", "जीवनसाथी के माध्यम से धन; सन्तान आदि का सुख थोड़ा; सन्तान में कन्याएँ।"],
    ["Poor, or miserly; earns a living from cloth.", "निर्धन या कंजूस; वस्त्र से जीविका।", X],
    /* 8th lord, 24.85–96 */
    ["No bodily comfort; speaks against the gods and Brahmins; bears wounds or sores.", "शरीर का सुख नहीं; देवताओं और ब्राह्मणों की निन्दा; घाव या फोड़े।"],
    ["Little strength of arm and little wealth; what is lost is not recovered.", "बाहुबल कम और धन थोड़ा; खोया धन वापस नहीं मिलता।"],
    ["No happiness from brothers and sisters; lazy, without helpers and lacking strength.", "भाई-बहन का सुख नहीं; आलसी, सेवकों से रहित और बलहीन।"],
    ["Without the comfort of house and land; betrays friends.", "घर और भूमि के सुख से वंचित; मित्रों से द्रोह।", X],
    ["Slow of understanding and of little wisdom; wealthy.", "मन्द और अल्प बुद्धि; धनी।", X],
    ["Overcomes rivals; a body prone to illness; fear from snakes and water in childhood.", "शत्रुओं पर विजय; शरीर रोगी; बचपन में सर्प और जल से भय।"],
    ["Two marriages, and loss in trade.", "दो विवाह, और व्यापार में हानि।", { c: [["m", "the loss in trade is certain.", "व्यापार में हानि निश्चित।"]] }],
    ["If this lord is weak, it is described unfavourably: a thief, blameworthy, and one who speaks ill of others.", "यह स्वामी निर्बल हो तो प्रतिकूल वर्णन: चोरी की प्रवृत्ति, निन्दनीय, और दूसरों की निन्दा करनेवाले।", X],
    ["Turns against dharma, an unbeliever, and takes what belongs to others.", "धर्म के विरोधी, नास्तिक, और पराया धन हरनेवाले।", X],
    ["", "", { c: [["nba", "no happiness from the father; speaks behind people's backs and is without occupation.", "पिता का सुख नहीं; चुगली करनेवाले और कर्महीन।"]] }],
    ["", "", { x: 1, c: [["m", "without wealth.", "धनहीन।"], ["b", "unhappy in childhood, happy later.", "बचपन में दुखी, बाद में सुखी।"]] }],
    ["Always spends on wrong things.", "सदा बुरे कामों पर खर्च।", X],
    /* 9th lord, 24.97–108 */
    ["Fortunate and honoured by rulers; good-natured, good-looking, learned and respected by people.", "भाग्यवान, राजाओं से सम्मानित; सुशील, रूपवान, विद्वान और जन-पूजित।"],
    ["Learned and liked by people; wealthy and passionate, with happiness from spouse, children and the rest.", "विद्वान और लोकप्रिय; धनी, कामनाशील, जीवनसाथी और सन्तान आदि के सुख से युक्त।"],
    ["Happiness from brothers and sisters; wealthy, virtuous, good-looking and of good conduct.", "भाई-बहनों से सुख; धनी, गुणवान, रूपवान और शीलवान।"],
    ["Comfort of house and vehicles, every kind of wealth, and devotion to the mother.", "घर और वाहन का सुख, हर प्रकार की सम्पत्ति, और माता के भक्त।"],
    ["Good fortune in children; devoted to teachers, steady, righteous and learned.", "सन्तान का सौभाग्य; गुरुभक्त, धीर, धर्मात्मा और विद्वान।"],
    ["Little fortune; no happiness from the maternal uncle and kin; troubled by rivals.", "भाग्य थोड़ा; मामा आदि का सुख नहीं; शत्रुओं से सदा कष्ट।"],
    ["Happiness rises through marriage; virtuous and renowned.", "विवाह से सुख का उदय; गुणवान और यशस्वी।"],
    ["Without good fortune; no happiness from elder brothers or sisters.", "भाग्यहीन; बड़े भाई-बहन का सुख नहीं।"],
    ["Great fortune, virtue and good looks, and much happiness from brothers and sisters.", "बड़ा भाग्य, गुण और सौन्दर्य, तथा भाई-बहनों से बहुत सुख।"],
    ["A ruler or like one, a minister or a commander; virtuous and respected.", "राजा या उसके समान, मन्त्री या सेनापति; गुणवान और जन-पूजित।"],
    ["Wealth comes day by day; devoted to elders and teachers, virtuous and of good deeds.", "दिन-प्रतिदिन धन-लाभ; गुरुजनों के भक्त, गुणवान और पुण्यवान।"],
    ["Fortune suffers; always spending on good works, and made poor by the guests they receive.", "भाग्य की हानि; शुभ कामों पर सदा खर्च, और अतिथि-सत्कार से निर्धनता।"],
    /* 10th lord, 24.109–120 */
    ["Learned, well known, wealthy and a poet; sickly as a child and happy later, with wealth growing day by day.", "विद्वान, प्रसिद्ध, धनी और कवि; बचपन में रोगी, बाद में सुखी, धन दिन-प्रतिदिन बढ़ता।"],
    ["Wealthy and virtuous, honoured by those in power, generous, with happiness from the father and others.", "धनी और गुणवान, सत्ता से सम्मानित, उदार, पिता आदि के सुख से युक्त।"],
    ["Happiness from brothers, sisters and helpers; brave, virtuous, eloquent and truthful.", "भाई-बहन और सेवकों का सुख; पराक्रमी, गुणवान, वाक्पटु और सत्यनिष्ठ।"],
    ["Happy and caring for the mother; has vehicles, land and houses; virtuous and wealthy.", "सुखी, माता के हित में लगे; वाहन, भूमि और घर के स्वामी; गुणवान और धनी।"],
    ["All kinds of learning, always cheerful, wealthy and with children.", "सब विद्याओं से युक्त, सदा प्रसन्न, धनी और सन्तान से युक्त।"],
    ["No happiness from the father; clever yet short of money, and troubled by rivals.", "पिता का सुख नहीं; चतुर होकर भी धनहीन, शत्रुओं से पीड़ित।"],
    ["Happiness in marriage; high-minded, virtuous, eloquent, devoted to truth and dharma.", "दाम्पत्य सुख; मनस्वी, गुणवान, वाक्पटु, सत्य और धर्म में रत।"],
    ["Without steady work; given to speaking ill of others.", "कर्महीन; दूसरों की निन्दा में लगे।", X],
    ["If born to a ruling family, a ruler; otherwise like one, with wealth and children.", "राजकुल में जन्म हो तो राजा; अन्य कुल में उसके समान, धन और सन्तान से युक्त।"],
    ["Capable in all work, happy, brave, truthful and devoted to teachers.", "सब कामों में कुशल, सुखी, पराक्रमी, सत्यवादी और गुरुभक्त।"],
    ["Wealth and children; cheerful, virtuous, truthful and always happy.", "धन और सन्तान; प्रसन्न, गुणवान, सत्यवादी और सदा सुखी।"],
    ["Money spent on those in authority; constant fear from rivals; clever yet full of worry.", "राजदरबार में खर्च; शत्रुओं से सदा भय; चतुर होकर भी चिन्तित।"],
    /* 11th lord, 24.121–132 */
    ["Sattvic by nature, wealthy and happy, even-handed, a poet and eloquent, always gaining.", "सात्त्विक स्वभाव, धनी और सुखी, समदृष्टि, कवि और वाक्पटु, सदा लाभ।"],
    ["Every kind of wealth and success; giving, righteous and always happy.", "सब प्रकार का धन और सिद्धि; दानी, धार्मिक और सदा सुखी।"],
    ["Skilled in all work and wealthy, with happiness from brothers and sisters; now and then a fear of colic pain (shula).", "सब कामों में कुशल और धनी, भाई-बहनों का सुख; कभी-कभी शूल रोग का भय।"],
    ["Gains from the mother's family; goes on pilgrimage; comfort of house and land.", "ननिहाल से लाभ; तीर्थयात्रा करनेवाले; घर और भूमि का सुख।"],
    ["Devoted to dharma, and happy.", "धर्म में रत और सुखी।", X],
    ["Prone to illness, harsh of mind, living away from home and troubled by rivals.", "रोगी, क्रूर बुद्धि, परदेस में वास और शत्रुओं से पीड़ित।"],
    ["Gains from the spouse's family; generous, virtuous and passionate, and goes by the spouse's wishes.", "ससुराल से लाभ; उदार, गुणवान, कामनाशील, जीवनसाथी के कहे पर चलनेवाले।"],
    ["Setbacks in undertakings.", "कामों में हानि।", X],
    ["Fortunate, clever, truthful, honoured by rulers and rich.", "भाग्यवान, चतुर, सत्यवादी, राजाओं से सम्मानित और धनवान।"],
    ["Honoured by rulers, virtuous, devoted to their own dharma, intelligent, truthful and self-controlled.", "राजाओं से वन्दित, गुणवान, स्वधर्म में रत, बुद्धिमान, सत्यवादी और जितेन्द्रिय।"],
    ["Gain in every work; learning and happiness grow day by day.", "हर काम में लाभ; विद्या और सुख दिन-प्रतिदिन बढ़ते।"],
    ["Always spends on good works; passionate, may marry more than once, and keeps company with foreigners.", "सदा अच्छे कामों पर खर्च; कामनाशील, एक से अधिक विवाह सम्भव, और विदेशियों का संग।"],
    /* 12th lord, 24.133–144 */
    ["A spender; weak, with ailments of kapha (phlegm), without wealth or learning.", "खर्चीले; दुर्बल, कफ-रोगी, धन और विद्या से रहित।"],
    ["Always spends on good works; righteous, kind of speech, virtuous and happy.", "सदा शुभ कामों पर खर्च; धार्मिक, मधुरभाषी, गुणवान और सुखी।"],
    ["No happiness from brothers and sisters; dislikes others and looks after only themselves.", "भाई-बहन का सुख नहीं; दूसरों से द्वेष, केवल अपने शरीर का पोषण।"],
    ["No happiness from the mother; day by day a loss of land, vehicles and house.", "माता का सुख नहीं; भूमि, वाहन और घर की दिन-प्रतिदिन हानि।"],
    ["Without children or learning; spends for the sake of a child and goes on pilgrimage.", "सन्तान और विद्या से रहित; सन्तान के लिए खर्च, और तीर्थाटन।"],
    ["Quarrels with their own people; quick to anger, sinful and unhappy, drawn to others' partners.", "अपने लोगों से वैर; क्रोधी, पापी और दुखी, पराए जीवनसाथी में आसक्ति।"],
    ["Spending always on account of the spouse; no happiness in marriage; without strength or learning.", "जीवनसाथी के कारण सदा खर्च; दाम्पत्य सुख नहीं; बल और विद्या से रहित।"],
    ["Always gaining, kind of speech and full of good qualities.", "सदा लाभ, मधुरभाषी और सब गुणों से युक्त।", X],
    ["Hostile to teachers, at odds even with friends, and set on their own gain.", "गुरुजनों से द्वेष, मित्रों से भी वैर, अपने स्वार्थ में लगे।"],
    ["Expense through those in authority; little happiness from the father.", "राजकुल के कारण खर्च; पिता से भी सुख थोड़ा।"],
    ["Loss where gain was looked for; sometimes obtains money kept by others.", "लाभ में हानि; कभी दूसरों का रखा धन मिलता है।"],
    ["Heavy expenses and no bodily comfort; quick to anger and full of ill will.", "बहुत खर्च और शरीर का सुख नहीं; क्रोधी और लोगों से द्वेष रखनेवाले।"]
  ];

  /* what a condition asks for [en, hi] */
  const COND = {
    b: ["with a benefic beside it", "शुभ ग्रह साथ हो"],
    m: ["with a malefic beside it", "पापग्रह साथ हो"],
    mnb: ["with a malefic beside it and no benefic aspect", "पापग्रह साथ हो और शुभ दृष्टि न हो"],
    nbja: ["with no benefic beside it or aspecting it", "शुभ ग्रह की युति या दृष्टि न हो"],
    nba: ["with no benefic aspecting it", "शुभ ग्रह की दृष्टि न हो"],
    juex: ["with Jupiter beside it, in its sign of exaltation", "गुरु साथ हो और वह अपनी उच्च राशि में हो"],
    lb: ["this lord being a benefic", "यह स्वामी शुभग्रह है"]
  };

  /* ---------- Brihat Jataka 20: planets in houses 1–12 ---------- */
  const SUN = [
    null, // 1st: depends on the sign, below
    ["Much wealth, which those in power take away; ailments of the face or mouth.", "बहुत धन, जिसे सत्ता हर लेती है; मुख के रोग।"],
    ["Intelligent and powerful.", "बुद्धिमान और बलवान।"],
    ["Unhappy, with a troubled mind.", "सुख से वंचित, मन से पीड़ित।"],
    ["Without children and without wealth.", "सन्तान और धन से रहित।"],
    ["Strong, but overcome by rivals (another reading of the line: overcomes them).", "बलवान, पर शत्रुओं से पराजित (पाठान्तर: शत्रुओं को जीतनेवाले)।"],
    ["Meets humiliation through the opposite sex.", "विपरीत लिंग के कारण अपमान।"],
    ["Few children and weak eyesight.", "थोड़ी सन्तान और दुर्बल दृष्टि।"],
    ["Children, wealth and comfort (some read the line the other way).", "सन्तान, धन और सुख (कुछ लोग पंक्ति को उलटा पढ़ते हैं)।"],
    ["Comfort and strength.", "सुख और बल।"],
    ["Great wealth.", "बहुत धन।"],
    ["A fall from their standing or dharma.", "पद या धर्म से पतन।"]
  ];
  const MOON = [
    null,
    ["A large family.", "बड़ा कुटुम्ब।"],
    ["A cruel or violent streak.", "हिंसक या क्रूर स्वभाव।"],
    ["Enjoys what this house stands for: comfort, relatives and home.", "इस भाव के फल का भोग: सुख, बन्धु और घर।"],
    ["Enjoys what this house stands for: children and intelligence.", "इस भाव के फल का भोग: सन्तान और बुद्धि।"],
    ["Many rivals, a delicate body, weak digestion and desire, a sharp temper and laziness.", "अनेक शत्रु, कोमल शरीर, मन्द पाचन और काम, तीखा स्वभाव और आलस्य।"],
    ["Jealous, with strong desire.", "ईर्ष्यालु और तीव्र कामना।"],
    ["A changeable mind, and illness.", "अस्थिर बुद्धि और रोग से कष्ट।"],
    ["Fortunate and well liked, with children, friends, relatives and wealth.", "सौभाग्यशाली, सन्तान, मित्र, बन्धु और धन से युक्त।"],
    ["Success, virtue, wealth, intelligence and courage.", "सफलता, धर्म, धन, बुद्धि और शौर्य।"],
    ["Well known, with the gains this house stands for.", "प्रसिद्ध, और इस भाव के लाभ से युक्त।"],
    ["Mean of spirit, with a defect of a limb.", "क्षुद्र स्वभाव और किसी अंग में कमी।"]
  ];
  const JUP = [
    ["Learned.", "विद्वान।"], ["Good of speech.", "अच्छी वाणीवाले।"], ["Miserly.", "कंजूस।"], ["Happy.", "सुखी।"], ["Intelligent.", "बुद्धिमान।"],
    ["Without enemies.", "शत्रुओं से रहित।"], ["Greater than their father.", "पिता से बढ़कर।"], ["Takes up low work.", "नीच कर्म करनेवाले।"],
    ["Devoted to austerity.", "तपस्वी।"], ["Wealthy.", "धनी।"], ["Gains.", "लाभ से युक्त।"], ["Described as wicked.", "दुष्ट स्वभाव का वर्णन।"]
  ];
  const MARS = { 1: ["A body marked by wounds.", "शरीर पर घाव के चिह्न।"], 2: ["Poor or coarse food.", "रूखा-सूखा भोजन।"], 9: ["Inclined to wrongdoing.", "पाप कर्म की ओर झुकाव।"] };
  const MERC = [
    ["Learned.", "विद्वान।"], ["Wealthy.", "धनी।"], ["Described as very wicked.", "बहुत दुष्ट स्वभाव का वर्णन।"], ["Learned.", "पण्डित।"],
    ["An adviser or minister.", "मन्त्री या सलाहकार।"], ["Without enemies.", "शत्रुओं से रहित।"], ["Knows what is right.", "धर्म के ज्ञाता।"], ["Famed for good qualities.", "गुणों के लिए प्रसिद्ध।"]
  ];
  const VEN = { 1: ["Skilled in love, and happy.", "प्रेम में निपुण और सुखी।"], 5: ["Happy.", "सुखी।"], 7: ["Fond of quarrels and of love.", "कलहप्रिय और कामी।"] };
  const PISCES = ["With Venus in Pisces, wealthy, whichever house it is.", "शुक्र मीन राशि में हो तो किसी भी भाव में धनी।"];
  const SAT1 = {
    good: ["Like a ruler: head of a village or town, learned and well formed.", "राजा के समान: ग्राम या नगर के प्रमुख, विद्वान और सुन्दर शरीर।"],
    other: ["Poor, prone to illness, ruled by desire, unclean, troubled in childhood and slow of speech.", "निर्धन, रोगी, काम के वश, मलिन, बचपन में पीड़ित और धीमी वाणी।"]
  };
  const SUN1 = {
    0: ["Wealthy, with trouble of the eyes.", "धनी, पर नेत्रों का कष्ट।"],
    3: ["A mark or swelling in the eye.", "आँख में चिह्न या सूजन।"],
    4: ["Poor sight at night.", "रात में कम दिखना।"],
    6: ["Blind and poor.", "दृष्टिहीन और निर्धन।"],
    other: ["Brave but stubborn and slow, with weak eyesight and little pity.", "शूरवीर पर हठी और धीमे, दुर्बल दृष्टि और दया की कमी।"]
  };
  const MOON1 = {
    3: ["Wealthy.", "धनी।"],
    0: ["Many children.", "अनेक सन्तान।"],
    1: ["Well provided with property.", "सम्पत्ति से युक्त।"],
    other: ["Described harshly: unable to speak or disturbed in mind, dull, blind or deaf, or working in the service of others.", "कठोर वर्णन: मूक या विक्षिप्त, जड़, अंध या बधिर, या दूसरों की सेवा में लगे।"]
  };
  /* the text for planet p in house h and sign s: [en, hi, verse, as-for] */
  function inHouse(p, h, s) {
    const sunAt = (n, sg) => (n === 1 ? SUN1[sg] || SUN1.other : SUN[n - 1]);
    const sv = (n) => (n <= 2 ? "20.1" : n <= 6 ? "20.2" : "20.3");
    if (p === "Su") return [...sunAt(h, s), sv(h)];
    if (p === "Mo") return [...(h === 1 ? MOON1[s] || MOON1.other : MOON[h - 1]), h <= 6 ? "20.4" : "20.5"];
    if (p === "Ma") return MARS[h] ? [...MARS[h], "20.6"] : [...sunAt(h, s), "20.6", sv(h)];
    if (p === "Me") return h <= 8 ? [...MERC[h - 1], "20.6"] : [...sunAt(h, s), "20.6", sv(h)];
    if (p === "Ju") return [...JUP[h - 1], "20.7"];
    if (p === "Ve") return VEN[h] ? [...VEN[h], "20.8"] : [...JUP[h - 1], "20.8", "20.7"];
    if (p === "Sa") return h === 1 ? [...([6, 8, 9, 10, 11].includes(s) ? SAT1.good : SAT1.other), "20.9"] : [...sunAt(h, s), "20.9", sv(h)];
    return null;
  }

  /* ---------- the chart ---------- */
  const SEVEN = ["Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa"];
  const CRUEL = ["Su", "Ma", "Sa", "Ra", "Ke"];
  const EXALT = { Su: 0, Mo: 1, Ma: 9, Me: 5, Ju: 3, Ve: 11, Sa: 6 };
  const FULL = { Ma: [4, 7, 8], Ju: [5, 7, 9], Sa: [3, 7, 10] }; // BPHS 26.3–4

  function facts(r) {
    const K = window.Kundli, pl = r.planets;
    const waning = r.panchang.elong >= 180;
    // BPHS 3.11: Sun, Saturn, Mars, the waning Moon, Rahu and Ketu are cruel, and Mercury when joined with one of them
    const cruel = (p) => CRUEL.includes(p) || (p === "Mo" && waning) || (p === "Me" && K.P.some((q) => q !== "Me" && pl[q].sign === pl.Me.sign && (CRUEL.includes(q) || (q === "Mo" && waning))));
    const aspects = (p, sign) => (FULL[p] || [7]).includes(K.house(pl[p].sign, sign));
    const joined = (p) => K.P.filter((q) => q !== p && pl[q].sign === pl[p].sign);
    const aspecting = (sign) => SEVEN.filter((p) => aspects(p, sign));
    return { K, pl, cruel, aspects, joined, aspecting };
  }
  // is a verse's condition met for the house lord? returns { met, by: planets that decide it }
  function test(k, lord, f) {
    const sign = f.pl[lord].sign, j = f.joined(lord), ben = (p) => !f.cruel(p);
    const jb = j.filter(ben), jm = j.filter(f.cruel), ab = f.aspecting(sign).filter((p) => p !== lord && ben(p));
    if (k === "b") return { met: jb.length > 0, by: jb };
    if (k === "m") return { met: jm.length > 0, by: jm };
    if (k === "mnb") return { met: jm.length > 0 && !ab.length, by: jm };
    if (k === "nbja") return { met: !jb.length && !ab.length, by: [] };
    if (k === "nba") return { met: !ab.length, by: [] };
    if (k === "juex") return { met: lord !== "Ju" && j.includes("Ju") && sign === EXALT[lord], by: [] };
    if (k === "lb") return { met: ben(lord), by: [] };
    return { met: false, by: [] };
  }

  /* ---------- rendering ---------- */
  function section(r) {
    const MS = window.MS, C = window.KC;
    if (!MS || !C || !window.Kundli || !r) return "";
    const { Lh, esc, devNum } = MS;
    const { Nn, pName, sName, sFull, list, ordEn, ho } = C;
    const f = facts(r), { K, pl } = f;
    const t = (en, hi) => Lh(esc(en), esc(hi));
    const bphs = (v) => `<cite>${Lh(`BPHS ${v}`, `बृ.पा.हो. ${devNum(v)}`)}</cite>`;
    const bj = (v) => `<cite>${Lh(`Brihat Jataka ${v}`, `बृहज्जातक ${devNum(v)}`)}</cite>`;
    const signOfHouse = (h) => (r.lagna + h - 1) % 12;
    // the page re-renders on style, date and save: keep the houses the reader has open, for the same chart only
    const key = [r.lagna, ...K.P.map((p) => pl[p].lon.toFixed(3))].join("_");
    const old = typeof document !== "undefined" ? document.getElementById("klife") : null;
    const openIds = old && old.dataset.chart === key ? [...old.querySelectorAll("details[open]")].map((x) => x.id) : [];
    const DIG = { exalted: ["exalted", "उच्च"], debilitated: ["debilitated", "नीच"], moolatrikona: ["moolatrikona", "मूलत्रिकोण"], own: ["own sign", "स्वराशि"],
      "great friend": ["great friend’s sign", "अधिमित्र राशि"], friend: ["friend’s sign", "मित्र राशि"], neutral: ["neutral sign", "सम राशि"], enemy: ["enemy’s sign", "शत्रु राशि"], "great enemy": ["great enemy’s sign", "अधिशत्रु राशि"] };
    const dignity = (p) => (pl[p].dignity ? DIG[pl[p].dignity] : null);
    // Brihat Jataka 20.11: how much of a good result comes, by the planet's sign (none when combust or debilitated)
    function share(p) {
      const d = pl[p].dignity;
      const v = pl[p].combust || d === "debilitated" ? ["none of it", "कुछ नहीं"] : d === "exalted" ? ["the whole of it", "पूरा"] : d === "moolatrikona" ? ["three quarters", "तीन चौथाई"]
        : d === "own" ? ["half", "आधा"] : d === "friend" || d === "great friend" ? ["a quarter", "चौथाई"] : d === "enemy" || d === "great enemy" ? ["only a little", "थोड़ा-सा"] : null;
      if (!v) return "";
      const why = pl[p].combust ? ["combust", "अस्त"] : DIG[d];
      return Lh(`Of any good named here, to be expected: ${v[0]} (${why[0]}, 20.11).`, `यहाँ बताए शुभ फल में से अपेक्षित: ${v[1]} (${why[1]}, २०.११)।`);
    }
    // Satya's rule, quoted in Brihat Jataka 20.10
    function satya(p, h) {
      const bad = f.cruel(p), rev = h === 6 || h === 8 || h === 12;
      const who = bad ? ["A malefic", "पापग्रह"] : ["A benefic", "शुभग्रह"];
      if (rev) return Lh(`${who[0]}: in the 6th, 8th and 12th Satya’s rule is reversed, so it ${bad ? "increases" : "lessens"} what this house stands for (20.10).`,
        `${who[1]}: ६, ८ और १२वें भाव में सत्याचार्य का नियम उलट जाता है, इसलिए यह इस भाव के विषयों को ${bad ? "बढ़ाता" : "घटाता"} है (२०.१०)।`);
      return Lh(`${who[0]}: by Satya’s rule it ${bad ? "takes away from" : "adds to"} what this house stands for (20.10).`,
        `${who[1]}: सत्याचार्य के नियम से यह इस भाव के विषयों को ${bad ? "घटाता" : "बढ़ाता"} है (२०.१०)।`);
    }
    function lordReading(h, lord, lh) {
      const n = (h - 1) * 12 + lh, [en, hi, o = {}] = LORDS[n - 1];
      const conds = (o.c || []).map(([k, cen, chi]) => ({ k, cen, chi, ...test(k, lord, f) }));
      const met = conds.filter((c) => c.met);
      const cap = (x) => x[0].toUpperCase() + x.slice(1);
      let body = en ? `<p>${t(en, hi)}</p>` : "";
      body += met.map((c) => `<p class="klife-if"><b>${t(cap(COND[c.k][0]), COND[c.k][1] + (c.k === "lb" ? "" : " तो"))}${c.by.length ? ` (${list(c.by)})` : ""}:</b> ${t(c.cen, c.chi)}</p>`).join("");
      const not = conds.filter((c) => !c.met && c.k !== "lb");
      if (not.length) {
        const cen = not.map((c) => COND[c.k][0]).join("; "), chi = not.map((c) => COND[c.k][1]).join("; "), many = not.length > 1;
        body += `<p class="klife-note">${en || met.length
          ? Lh(`The verse says more for ${many ? "cases that are" : "a case that is"} not so in this chart: ${cen}.`, `श्लोक ${many ? "कुछ और स्थितियों" : "एक और स्थिति"} के लिए भी कुछ कहता है, जो इस कुण्डली में नहीं ${many ? "हैं" : "है"}: ${chi}।`)
          : Lh(`This verse speaks only of ${many ? "cases that are" : "a case that is"} not so in this chart: ${cen}.`, `यह श्लोक केवल ${many ? "ऐसी स्थितियों के लिए है जो इस कुण्डली में नहीं हैं" : "ऐसी स्थिति के लिए है जो इस कुण्डली में नहीं है"}: ${chi}।`)}</p>`;
      }
      const onlyOther = !en && !met.length && o.none;
      if (onlyOther) body += `<p class="klife-note">${t(o.none[0], o.none[1])}</p>`;
      else if (o.x) body += `<p class="klife-note">${t("Part of this verse, about death, length of life or another person, is left out.", "इस श्लोक का मृत्यु, आयु या किसी दूसरे व्यक्ति वाला अंश छोड़ दिया गया है।")}</p>`;
      if (o.seq) body += `<p class="klife-note">${t("The online Sanskrit says “2nd house” in this verse; its place in the chapter shows it is for the 1st.", "ऑनलाइन संस्कृत पाठ में इस श्लोक में ‘धन भाव’ लिखा है; अध्याय में इसके क्रम से यह लग्न भाव का है।")}</p>`;
      return body + `<p class="klife-src">${bphs("24." + n)}</p>`;
    }

    const houses = HOUSES.map(([ten, thi, cen, chi], i) => {
      const h = i + 1, s = signOfHouse(h), lord = K.LORD[s], lh = pl[lord].house;
      const occ = K.P.filter((p) => pl[p].sign === s), asp = f.aspecting(s);
      const d = dignity(lord);
      const also = HOUSES.map((_, j) => j + 1).filter((x) => x !== h && K.LORD[signOfHouse(x)] === lord);
      const none = t("none", "कोई नहीं");
      const lordLine = pName(lord) + Lh(`, in the ${ordEn(lh)} house`, `, ${ho(lh)} भाव में`) + (d ? ", " + t(d[0], d[1]) : "") + (pl[lord].combust ? ", " + t("combust", "अस्त") : "");

      const here = occ.map((p) => {
        const x = inHouse(p, h, pl[p].sign);
        if (!x) return `<div class="klife-p"><p><b>${pName(p)}</b> ${t("Brihat Jataka 20 does not speak of this graha.", "बृहज्जातक का २०वाँ अध्याय इस ग्रह के बारे में कुछ नहीं कहता।")}</p></div>`;
        const [en, hi, v, asFor] = x, pisces = p === "Ve" && pl.Ve.sign === 11;
        return `<div class="klife-p"><p><b>${pName(p)}</b> ${t(en, hi)}${pisces ? " " + t(PISCES[0], PISCES[1]) : ""} ${bj(v)}${asFor ? ` <small>${Lh(`(as for the Sun or Jupiter there, ${asFor})`, `(वहाँ सूर्य या गुरु के समान, ${devNum(asFor)})`)}</small>` : ""}</p>
          <p class="klife-note">${satya(p, h)} ${share(p)}</p></div>`;
      }).join("");

      // BPHS 11.14–16: benefics and the lord support a house; a lord joined with the 6th, 8th or 12th lord weakens it
      const bens = [...new Set([...occ, ...asp].filter((p) => !f.cruel(p)))];
      const trik = [6, 8, 12].map((x) => ({ x, p: K.LORD[signOfHouse(x)] })).filter((q) => q.p !== lord && pl[q.p].sign === pl[lord].sign);
      const weigh = [
        bens.length ? Lh("Benefics in it or aspecting it: ", "इसमें स्थित या इसे देखनेवाले शुभ ग्रह: ") + list(bens) : t("No benefic is in it or aspects it", "कोई शुभ ग्रह न इसमें है, न इसे देखता है"),
        lh === h ? t("its lord is in it", "इसका स्वामी इसी भाव में है") : f.aspects(lord, s) ? t("its lord aspects it", "इसका स्वामी इसे देखता है") : t("its lord neither sits in it nor aspects it", "इसका स्वामी न इसमें है, न इसे देखता है"),
        ...trik.map((q) => Lh(`its lord is with ${K.PN[q.p][0]}, lord of the ${ordEn(q.x)}`, `इसका स्वामी ${ho(q.x)} भाव के स्वामी ${K.PN[q.p][1]} के साथ है`))
      ].join(Lh("; ", "; "));

      return `<details class="klife-h" id="klife-${h}"${openIds.includes(`klife-${h}`) ? " open" : ""}><summary><span class="klife-n">${Nn(h)}</span><span class="klife-t"><b>${t(ten, thi)}</b><small>${sName(s)} · ${Lh(`lord ${K.PN[lord][0]} in the ${ordEn(lh)}`, `स्वामी ${K.PN[lord][1]} ${ho(lh)} में`)}${occ.length ? ` · ${Lh("here: ", "यहाँ: ")}${list(occ)}` : ""}</small></span></summary>
        <div class="klife-b">
          <p class="klife-cover">${t(cen, chi)} ${bphs("11." + (h + 1))}</p>
          <dl class="klife-f">
            <dt>${Lh("Sign", "राशि")}</dt><dd>${sFull(s)}</dd>
            <dt>${Lh("Lord", "स्वामी")}</dt><dd>${lordLine}</dd>
            <dt>${Lh("Planets here", "यहाँ ग्रह")}</dt><dd>${occ.length ? list(occ) : none}</dd>
            <dt>${Lh("Aspected by", "दृष्टि")}</dt><dd>${asp.length ? list(asp) : none}</dd>
          </dl>
          <h3>${Lh(`The lord of this house in the ${ordEn(lh)} house`, `इस भाव का स्वामी ${ho(lh)} भाव में`)}</h3>
          ${lordReading(h, lord, lh)}
          ${also.length ? `<p class="klife-note">${Lh(`${K.PN[lord][0]} also rules the ${also.map(ordEn).join(" and ")} house, so read that verse too: two results of equal weight that oppose each other cancel, and different ones both come (BPHS 24.146–147).`, `${K.PN[lord][1]} ${also.map(ho).join(" और ")} भाव का भी स्वामी है, इसलिए वह श्लोक भी पढ़ें: बराबर बल के विरोधी फल एक-दूसरे को काट देते हैं, और भिन्न फल दोनों मिलते हैं (बृ.पा.हो. २४.१४६–१४७)।`)}</p>` : ""}
          ${occ.length ? `<h3>${Lh("Planets in this house", "इस भाव के ग्रह")}</h3>${here}` : ""}
          <h3>${Lh("Support for this house", "इस भाव का बल")}</h3>
          <p>${weigh}${Lh(".", "।")} ${bphs("11.14–16")}</p>
        </div></details>`;
    }).join("");

    return `<section class="ksec klife" id="klife" data-chart="${key}"><h2>${Lh("Areas of life", "जीवन के क्षेत्र")}</h2>
      <p>${t("The twelve houses of this chart. Open one to see its sign, lord and planets, and what the texts say about them.", "इस कुण्डली के बारह भाव। किसी भाव को खोलकर उसकी राशि, स्वामी और ग्रह, तथा उन पर ग्रन्थों का कथन देखें।")}</p>
      <div class="klife-list">${houses}</div>
      <p class="muted small">${Lh(`Each verse looks at one factor alone. The text asks for the planet’s strength to be weighed: the full result from a strong planet, half from a middling one, a quarter from a weak one (BPHS 24.147–148), and the rest of the chart can change it. Lines about death or length of life, and remarks about other people, are left out. <a href="/kundli/method/#areas">Sources</a>.`,
        `हर श्लोक एक ही कारक को देखता है। ग्रन्थ के अनुसार ग्रह का बल तौलना चाहिए: बलवान ग्रह से पूरा फल, मध्यम से आधा, निर्बल से चौथाई (बृ.पा.हो. २४.१४७–१४८), और कुण्डली के बाकी योग इसे बदल सकते हैं। मृत्यु या आयु सम्बन्धी पंक्तियाँ और दूसरे लोगों पर टिप्पणियाँ छोड़ दी गई हैं। <a href="/kundli/method/#areas">स्रोत</a>।`)}</p></section>`;
  }

  window.KLife = { section };
})();
