/* Classical descriptions used in the kundli summary, paraphrased from the translations listed on /kundli/method/.
   nak: Brihat Jataka ch. 16 (Moon's nakshatra), rashi: Brihat Jataka ch. 17 (Moon's sign),
   lagnesha: BPHS ch. 24 vv. 1–12 (lord of the 1st house in each house). [en, hi, verse]
   Wording is gender-neutral; a few remarks about other people's spouses are left out (said on the page). */
window.KTEXT = {
  nak: [
    ["Fond of ornaments and fine clothes, good-looking and well liked, skilful and intelligent.", "आभूषण और सुन्दर वस्त्रों के प्रेमी, रूपवान और लोकप्रिय, कार्यकुशल और बुद्धिमान।", "16.1"],
    ["Resolute and truthful, healthy and capable, successful in what they take up and mostly free from sorrow.", "दृढ़निश्चयी और सत्यवादी, स्वस्थ और समर्थ, हाथ में लिए काम में सफल, प्रायः शोक से मुक्त।", "16.1"],
    ["A hearty eater, spirited and of bright presence, widely known.", "भरपूर भोजन करनेवाले, तेजस्वी और प्रभावशाली, प्रसिद्ध।", "16.2"],
    ["Truthful and clean in habits, not covetous, sweet-spoken, steady in their views and good-looking.", "सत्यवादी, शुद्ध आचरणवाले, पराए धन के लोभ से रहित, मधुरभाषी, स्थिर विचारवाले और रूपवान।", "16.2"],
    ["Changeable in principles, yet capable and clever; somewhat timid, well-spoken, energetic, wealthy and pleasure-loving.", "विचारों में चंचल, पर समर्थ और चतुर; कुछ भीरु, वाक्पटु, उत्साही, धनी और भोगप्रिय।", "16.3"],
    ["Described unfavourably: proud and insincere, quick-tempered, ungrateful, harsh in conduct and inclined to wrongdoing.", "प्रतिकूल वर्णन: गर्वीले और कपटी, क्रोधी, कृतघ्न, कठोर आचरणवाले और अनुचित कर्म की ओर झुकाव।", "16.3"],
    ["Self-restrained and patient, comfortable, good-natured and quiet; content with little, though slow in judgement and prone to illness and thirst.", "संयमी और धैर्यवान, सुखी, सुशील और शान्त; थोड़े में सन्तुष्ट, पर निर्णय में धीमे, रोग और प्यास की प्रवृत्ति।", "16.4"],
    ["In control of their desires, well liked, learned in the scriptures, wealthy, and devoted to charity and dharma.", "इन्द्रियों पर संयम, लोकप्रिय, शास्त्रों के ज्ञाता, धनी, दान और धर्म में रत।", "16.5"],
    ["Described unfavourably: careless in eating, self-serving, ungrateful, given to wrongdoing and skilled at deceiving others.", "प्रतिकूल वर्णन: भोजन में असंयमी, स्वार्थी, कृतघ्न, अनुचित कर्म में प्रवृत्त और दूसरों को छलने में कुशल।", "16.5"],
    ["Has many servants and much wealth, enjoys comforts, honours the gods and ancestors, and is very enterprising.", "अनेक सेवक और बहुत धन, सुख-भोग, देवताओं और पितरों का आदर करनेवाले, बड़े उद्यमी।", "16.6"],
    ["Sweet-spoken and generous, bright in appearance, fond of travel, and works in the service of rulers.", "मधुरभाषी और दानी, कान्तिमान, भ्रमणप्रिय, और राजसेवा में रत।", "16.6"],
    ["Well liked, earns wealth through learning, enjoys comforts and lives happily.", "लोकप्रिय, विद्या से धन कमानेवाले, सुख-भोग और सुखी जीवन।", "16.7"],
    ["Energetic and resourceful, but described as bold, shameless and hard-hearted, with a leaning toward drink and dishonesty.", "उत्साही और साधन-सम्पन्न, पर वर्णन में साहसी, निर्लज्ज और कठोर-हृदय, मद्य और बेईमानी की ओर झुकाव।", "16.7"],
    ["Fond of colourful clothes and garlands, with attractive eyes and a well-formed body.", "रंगीन वस्त्रों और मालाओं के प्रेमी, सुन्दर नेत्र और सुडौल शरीर।", "16.8"],
    ["Mild and self-controlled, skilled in trade, compassionate, sweet-spoken and charitable.", "विनम्र और संयमी, व्यापार में कुशल, दयालु, मधुरभाषी और दानी।", "16.8"],
    ["Envious of others' success and close-fisted, bright in appearance, good with words or with money, and apt to stir up quarrels.", "दूसरों की उन्नति से ईर्ष्या, कंजूस, कान्तिमान, वाणी या धनार्जन में कुशल, और कलह करानेवाले।", "16.9"],
    ["Wealthy, lives away from home in other lands, cannot bear hunger and likes to travel.", "धनी, परदेस में वास, भूख सहन न कर सकनेवाले, भ्रमणप्रिय।", "16.9"],
    ["Has few friends, contented and cheerful, virtuous, but very quick to anger.", "थोड़े मित्र, सन्तुष्ट और प्रसन्न, धर्मात्मा, पर बहुत क्रोधी।", "16.10"],
    ["Proud, wealthy and happy, harms no one, steady in their views, and lives in comfort.", "स्वाभिमानी, धनी और सुखी, किसी को हानि न पहुँचानेवाले, स्थिर विचार, सुख से जीवन।", "16.10"],
    ["Has an agreeable spouse, is proud and self-respecting, and is a loyal, steady friend.", "मनोहर जीवनसाथी, स्वाभिमानी, और निष्ठावान, स्थिर मित्र।", "16.11"],
    ["Courteous and obedient, versed in dharma, has many friends, grateful and generally liked.", "विनयी और आज्ञाकारी, धर्म के ज्ञाता, अनेक मित्र, कृतज्ञ और लोकप्रिय।", "16.11"],
    ["Prosperous and learned, with a generous spouse, wealthy and widely known.", "समृद्ध और विद्वान, उदार जीवनसाथी, धनी और प्रसिद्ध।", "16.12"],
    ["Generous and wealthy, courageous and fond of music, yet keen to gather and keep wealth.", "दानी और धनी, साहसी और संगीतप्रेमी, फिर भी धन जोड़ने और रखने के इच्छुक।", "16.12"],
    ["Blunt but truthful in speech, meets with troubles, overcomes enemies, bold in action and independent-minded.", "वाणी में कठोर पर सत्यवादी, कष्टों का सामना, शत्रुओं पर विजय, कर्म में साहसी और स्वतन्त्र विचारवाले।", "16.13"],
    ["Prone to worry and sorrow, lets their spouse manage the money, clever with words, and close-fisted.", "चिन्ता और शोक की प्रवृत्ति, धन का प्रबन्ध जीवनसाथी के हाथ, वाक्पटु और कंजूस।", "16.13"],
    ["A good speaker, happy, blessed with children and grandchildren, overcomes enemies and is virtuous.", "अच्छे वक्ता, सुखी, सन्तान और पौत्रों से युक्त, शत्रुओं पर विजयी और धर्मात्मा।", "16.14"],
    ["Well-formed in body, liked by all, brave, not covetous, clean in habits and wealthy.", "सुडौल शरीर, सबके प्रिय, शूरवीर, लोभरहित, शुद्ध आचरण और धनी।", "16.14"]
  ],
  rashi: [
    ["Quick to anger and quick to calm, fond of travel and romance, brave, proud and restless; good at serving others; wealth comes and goes; wary of water.", "जल्दी क्रोध और जल्दी शान्त, भ्रमण और प्रेम के प्रेमी, शूरवीर, स्वाभिमानी और चंचल; सेवा में कुशल; धन अस्थिर; जल से सावधान।", "17.1"],
    ["Attractive, generous, patient under hardship and influential; well liked and a loyal friend; separations early in life are possible, with more happiness in middle and later years.", "आकर्षक, दानी, कष्ट में धैर्यवान और प्रभावशाली; लोकप्रिय और निष्ठावान मित्र; आरम्भिक जीवन में बिछोह सम्भव, मध्य और उत्तर आयु में अधिक सुख।", "17.2"],
    ["Learned and quick-witted, reads others' thoughts, sweet-spoken, fond of music, dance and games; good as a go-between.", "विद्वान और तीव्र बुद्धि, दूसरों का मन पढ़नेवाले, मधुरभाषी, संगीत, नृत्य और खेल के प्रेमी; दूत-कार्य में कुशल।", "17.3"],
    ["Guided by their spouse, a good friend, versed in astrology, owns houses; wealth waxes and wanes; won over by kind words; loves water.", "जीवनसाथी के प्रभाव में, अच्छे मित्र, ज्योतिष के ज्ञाता, घरों के स्वामी; धन घटता-बढ़ता; मीठे वचनों से वश में; जल-प्रेमी।", "17.4"],
    ["Quick-tempered and slow to forgive, generous, brave, firm and proud; has few children; loves hills and forests; devoted to their mother.", "क्रोधी और देर से क्षमा करनेवाले, दानी, शूरवीर, दृढ़ और स्वाभिमानी; थोड़ी सन्तान; पर्वत और वन के प्रेमी; माता के भक्त।", "17.5"],
    ["Modest, gentle and truthful, sweet-spoken, skilled in music, dance and painting, learned and intelligent; may live away from home; more daughters than sons.", "लज्जाशील, कोमल और सत्यवादी, मधुरभाषी, संगीत, नृत्य और चित्रकला में कुशल, विद्वान और बुद्धिमान; परदेस-वास सम्भव; पुत्रों से अधिक पुत्रियाँ।", "17.6"],
    ["Devoted to the gods and the holy, wise and honest, not covetous; skilled in trade, wealthy, fond of travel; helps relatives who may not return it.", "देवताओं और सन्तों के भक्त, बुद्धिमान और ईमानदार, लोभरहित; व्यापार में कुशल, धनी, भ्रमणप्रिय; सम्बन्धियों की सहायता करते हैं, जो बदले में साथ न दें।", "17.7"],
    ["Separated early from parents or teachers, sickly in childhood, respected by those in authority; not straightforward, and keeps faults hidden.", "माता-पिता या गुरु से जल्दी बिछोह, बचपन में रोग, सत्ताधारियों से सम्मान; सीधे-सरल नहीं, और दोष छिपाकर रखनेवाले।", "17.8"],
    ["Inherits family property, generous, eloquent and a writer, energetic, skilled in crafts, deep and principled; won over by kindness, not force; at odds with relatives.", "पैतृक सम्पत्ति पानेवाले, दानी, वाक्पटु और लेखक, उत्साही, शिल्प में कुशल, गम्भीर और सिद्धान्तनिष्ठ; बल से नहीं, प्रेम से वश में; सम्बन्धियों से अनबन।", "17.9"],
    ["Devoted to spouse and children, quick to understand, well liked but slow at work, dislikes the cold, travels, writes; can be showily pious and miserly.", "जीवनसाथी और सन्तान में अनुरक्त, शीघ्र समझनेवाले, लोकप्रिय पर काम में धीमे, ठंड से अरुचि, भ्रमणशील, लेखक; दिखावटी धार्मिकता और कंजूसी सम्भव।", "17.10"],
    ["Fond of flowers, perfumes and friends, tireless on the road; fortunes rise and fall by turns; described as wanting others' wealth.", "फूल, सुगन्ध और मित्रों के प्रेमी, यात्रा में न थकनेवाले; भाग्य बारी-बारी से उठता-गिरता; वर्णन में पराए धन की इच्छा।", "17.11"],
    ["Earns from the sea or from others' wealth, devoted to spouse and fine clothes, overcomes rivals, finds hidden wealth; wealthy and learned.", "समुद्र की वस्तुओं या पराए धन से आय, जीवनसाथी और सुन्दर वस्त्रों में अनुरक्त, प्रतिद्वन्द्वियों पर विजयी, गुप्त धन की प्राप्ति; धनी और विद्वान।", "17.12"]
  ],
  lagnesha: [
    ["Good health and strength, brave, intelligent and self-respecting, but restless; may marry twice.", "अच्छा स्वास्थ्य और बल, शूरवीर, बुद्धिमान और स्वाभिमानी, पर चंचल; दो विवाह सम्भव।", "24.1"],
    ["Gains wealth, learned and happy, good-natured, religious and honoured; may marry more than once.", "धन-लाभ, विद्वान और सुखी, सुशील, धार्मिक और सम्मानित; एक से अधिक विवाह सम्भव।", "24.2"],
    ["Courage like a lion's, every kind of wealth, honoured, intelligent and happy; may marry twice.", "सिंह के समान पराक्रम, हर प्रकार का धन, सम्मानित, बुद्धिमान और सुखी; दो विवाह सम्भव।", "24.3"],
    ["Happiness from father and mother, many brothers, affectionate, virtuous and good-looking.", "माता-पिता से सुख, अनेक भाई, प्रेमपूर्ण स्वभाव, गुणवान और रूपवान।", "24.4"],
    ["Moderate happiness from children, with possible trouble concerning the first child; honoured, quick to anger and favoured by those in power.", "सन्तान से मध्यम सुख, पहली सन्तान को लेकर कष्ट सम्भव; सम्मानित, क्रोधी और राजकृपा प्राप्त।", "24.5"],
    ["When joined by malefics and not aspected by benefics: little physical comfort and trouble from enemies.", "यदि पापग्रहों के साथ हो और शुभ ग्रहों की दृष्टि न हो: शारीरिक सुख में कमी और शत्रुओं से कष्ट।", "24.6"],
    ["If the lagna lord is a malefic, the spouse's health is a worry. If a benefic, the person may wander, know poverty, turn away from worldly life, or rise to high rank.", "लग्नेश पापग्रह हो तो जीवनसाथी के स्वास्थ्य की चिन्ता। शुभग्रह हो तो भ्रमण, निर्धनता, वैराग्य या ऊँचा पद सम्भव।", "24.7"],
    ["Accomplished in learning, but prone to illness, strong anger, gambling and dishonesty.", "विद्या में निपुण, पर रोग, तीव्र क्रोध, जुआ और बेईमानी की प्रवृत्ति।", "24.8"],
    ["Fortunate and well liked, devoted to Vishnu, skilful and eloquent, blessed with spouse, children and wealth.", "भाग्यवान और लोकप्रिय, विष्णुभक्त, कुशल और वाक्पटु, जीवनसाथी, सन्तान और धन से युक्त।", "24.9"],
    ["Happiness from the father, honoured by those in power, well known, and earns wealth by their own effort.", "पिता से सुख, सत्ता से सम्मान, प्रसिद्ध, और अपने परिश्रम से धन अर्जित करनेवाले।", "24.10"],
    ["Always gaining, good-natured and known for good qualities; may marry more than once.", "सदा लाभ, सुशील और अपने गुणों के लिए प्रसिद्ध; एक से अधिक विवाह सम्भव।", "24.11"],
    ["Without a benefic aspect or conjunction: little physical comfort, wasteful spending and great anger.", "शुभ ग्रह की दृष्टि या युति न हो तो: शारीरिक सुख में कमी, व्यर्थ व्यय और अधिक क्रोध।", "24.12"]
  ],
  // what each house stands for (BPHS ch. 11)
  house: [
    ["the self and body", "स्वयं और शरीर"], ["wealth, family and speech", "धन, कुटुम्ब और वाणी"], ["courage and siblings", "पराक्रम और भाई-बहन"], ["home, mother and comforts", "घर, माता और सुख"],
    ["children and intellect", "सन्तान और बुद्धि"], ["illness, debts and rivals", "रोग, ऋण और शत्रु"], ["marriage and partnership", "विवाह और साझेदारी"], ["longevity", "आयु"],
    ["fortune, dharma and father", "भाग्य, धर्म और पिता"], ["work and standing", "कर्म और प्रतिष्ठा"], ["gains", "लाभ"], ["expenses and loss", "व्यय और हानि"]
  ]
};
