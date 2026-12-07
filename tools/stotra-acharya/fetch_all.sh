#!/bin/sh
# Re-fetch every Wikisource page the builder needs (shared fetcher, cached): sh fetch_all.sh <pages dir>
# then: python3 -I build_stotra_acharya.py <pages dir> ../../src/stotra-acharya.js
D=${1:?pages dir}
cd "$(dirname "$0")"
python3 -I fetch_parse.py sa "$D" "सौन्दर्यलहरी" "शिवानन्दलहरी" "दशश्लोकीस्तुतिः" "नर्मदाष्टकम् (मूलसहितम्)" "यमुनाष्टकम् (मुरारिकायकालिमा)" "यमुनाष्टकम् (कृपापारावारा)" "काशीपञ्चकम्" "शिक्षाष्टकम्" "गङ्गाष्टकम्" "गङ्गास्तोत्रम्" "हस्तामलकस्तोत्रम्" "सौन्दर्यलहरी (लक्ष्मीधरव्याख्यासमलङ्कृता)" "शिवानन्दलहरी (बृहत्स्तोत्ररत्नाकरान्तर्गता)" "नर्मदाष्टकम्" "काशीपञ्चकम् (मूलसहितम्)"
