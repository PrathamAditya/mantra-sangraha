# Muhurta finder: vivaha and griha pravesh

Date: 18 Dec 2026. Research for the "Muhurta finder" backlog item (roadmap.md).
This cycle writes the spec only; no finder tool was built.

## What this is

A specification for a future finder that takes an activity (marriage, or
entering a new house), a date range and a place, and lists the days and
time windows that suit it, with the reason for each and the source of
every rule. It is written so that the next cycle can build the tool from
it without deciding any rule again.

Every rule below was read in this session in the Muhurta Chintamani (MC),
the Sanskrit text on Sanskrit Wikisource, and, where quoted, in a printed
Hindi anuvada of the same text on archive.org. No rule is from memory.
What a verse means is stated as the verse or the anuvada says it; where
the reading is not certain, the rule says so.

## How the rules were read

- **Verse numbers** follow the Wikisource text, chapters 1 to 13, the
  numbering this repo already uses (AGENTS.md cites MC 6.21-35 for the
  matching).
- **Kind** is one of:
  - `text`: the Sanskrit verse says it.
  - `commentary`: the printed Hindi anuvada says it or explains it. No
    Sanskrit commentary (Piyushadhara) was opened in this session, so
    `commentary` here means the Hindi translator's gloss, not a classical
    tika.
  - `popular practice`: modern usage. **No rule in this file carries this
    tag**, because no modern muhurta list or panchang site was opened in
    this session. The finder must not invent one.
- **Computable now?** refers to the Panchang engine already in the repo
  (`assets/panchang.js`, read this session), not to the kundli engine:
  - `Yes`: `Panchang.day()`, `Panchang.events()` or `Panchang.sankranti()`
    already returns every input the rule needs.
  - `Partly`: some inputs are returned, others need a new table, a new
    computation or personal data.
  - `No`: it needs the lagna, a personal birth chart, planetary states or
    a text table the engine does not have.

## What the Panchang engine already computes

`Panchang.day(place, y, m, d)` returns, for one civil day: sunrise,
sunset, next sunrise, moonrise and moonset; the spans of tithi, nakshatra
(with padas), yoga, karana and Moon sign; vara (weekday); paksha; masa in
amanta and purnimanta forms (with adhika); samvat; ritu; ayana; the Sun's
and Moon's signs; dinamana and ratrimana; the muhurtas (Brahma, Abhijit,
Vijaya, Nishita, Pradosh, Rahu, Yamaganda, Gulika, dur muhurta); and the
day's festival events. `Panchang.sankranti(deg, from, to)` finds a solar
sign change, and `Panchang.savedPlace()` is the one place every page uses.

The kundli engine (`assets/kundli.js`) can compute an ascendant for one
moment, but the finder has no lagna scan and the panchang engine does not
expose the lagna at all. That is why every lagna rule below is `No`.

## Rules for both activities

These six apply to both vivaha and griha pravesh.

| # | Rule | Source | Kind | Computable now? |
|---|---|---|---|---|
| B1 | No marriage or house entry in Dakshinayana, from Karka sankranti to Makara sankranti. | MC 5.26 | text | Yes: `day().ayana` |
| B2 | The same bar during the balya, asta and vriddha states of Jupiter and Venus, and at Ketu's rise. | MC 5.26-28 | text | No: the planet states are defined in MC 5.27-28 but not implemented; the engine has no Ketu rise |
| B3 | Avoid these seven nakshatra + weekday + tithi combinations: Hasta on Sunday in Panchami; Ashvini on Tuesday in Saptami; Mrigashira on Monday in Shashthi; Anuradha on Wednesday in Ashtami; Revati on Friday in Dashami; Pushya on Thursday in Navami; Rohini on Saturday in Ekadashi. | MC 1.20-21 | text | Yes: tithi, nakshatra and vara are in `day()` |
| B4 | Avoid for any auspicious work: janma nakshatra, janma month, janma tithi, Vyatipata, Bhadra, Vaidhriti, Amavasya, the parents' death tithi, kshaya tithi, vriddhi tithi, kshaya masa, adhika masa, Kulika, ardha-yama and mahapata; and the first dandas of Vishkambha and Vajra (3 each), the first half of Parigha, five of Shula, six each of Ganda and Atiganda, nine of Vyaghata. | MC 1.34-35 | text | Partly: Vyatipata, Vaidhriti, Bhadra, Amavasya, kshaya and vriddhi tithi, adhika masa and the yoga spans come from `day()`; janma trika and the parents' tithi need birth data; Kulika, ardha-yama and mahapata are not in `day()` |
| B5 | Paksha-randhra tithis (4, 6, 8, 9, 12, 14) are barred for auspicious work. If the work cannot move, leave out the first 8, 9, 14, 24, 10 and 5 dandas respectively; the rest of the tithi is good. | MC 1.36 | text | Yes: tithi spans give the dandas |
| B6 | Avoid the dur muhurta of the weekday. | MC 6.54 | text | Yes: `day().muhurta.dur` (already shown on /panchang/) |

Notes on the exceptions, which the finder should show and not apply
silently:

- MC 1.42 (read with the Hindi anuvada): a good yoga cancels a bad one,
  and Bhadra, Mars' day, Vyatipata, Vaidhriti, pratyari tara and janma
  nakshatra are held good after midday. Which yoga counts as good needs a
  list the finder does not have today.
- MC 1.43-45 gives the Bhadra (Vishti) segments and when the tail of
  Bhadra is good. `day()` gives the Vishti spans, so this can be shown as
  a note later.

## Rules for vivaha (marriage)

Fourteen rules of its own, plus B1-B6.

| # | Rule | Source | Kind | Computable now? |
|---|---|---|---|---|
| V1 | Marriage is good when the Sun is in Mithuna, Kumbha, Makara, Vrishchika, Vrishabha or Mesha. | MC 6.13 | text | Yes: `day().sunSign` |
| V2 | Good marriage nakshatras: Mrigashira, Hasta, Mula, Anuradha, Magha, Rohini, Revati, the three Uttaras and Svati. | MC 6.55 | text | Yes: `day().nakshatra` |
| V3 | Those nakshatras must be free of vedha (mutual piercing of nakshatras and planets). | MC 6.55-60 | text | No: the vedha table is not in the engine |
| V4 | Marriage tithis: all except Chaturthi, Navami, Chaturdashi and Amavasya. | MC 6.55 | text | Yes: `day().tithi` |
| V5 | Marriage weekdays: Monday, Wednesday, Thursday, Friday. | MC 6.55, as the Hindi anuvada reads it | commentary | Yes: `day().vara` |
| V6 | No marriage on the day of an equinox or ayana sankranti (that day and one day either side), and in the 16 ghatikas before and after any other sankranti. | MC 6.79 | text | Yes: `Panchang.sankranti()` with sunrise |
| V7 | Around a planet's sankranti a number of dandas (nadis) is barred: 33 for the Sun (the worst), 2 for the Moon, 9 for Mars, 6 for Mercury, 88 for Jupiter, 9 for Venus, 160 for Saturn. | MC 6.80 | text | No: planet sign-change moments are not exposed by the panchang engine |
| V8 | Dagdha tithis by the Sun's sign: Dvitiya in Dhanu and Meena; Chaturthi in Vrishabha and Kumbha; Shashthi in Karka and Mesha; Ashtami in Kanya and Mithuna; Dashami in Simha and Vrishchika; Dvadashi in Makara and Tula. | MC 6.66 | text | Yes: `day().sunSign` and `day().tithi` |
| V9 | Godhuli: when there is no good lagna, or the bride has grown old, marriage at godhuli is best; godhuli is free of the consideration of nakshatra, tithi, karana, lagna, vara, muhurta, yoga, mrityu-bhavana and jamitra. | MC 6.100 (6.99 in the Hindi anuvada) | text | Partly: sunset is in `day()`; the godhuli window is seasonal (winter before sunset, hot months at half set, rains at full set, MC 6.101) and needs the Sun's altitude |
| V10 | On Jupiter's day godhuli is good after sunset (ardha-yama bars the earlier one); on Saturn's day it is good before sunset (kulika bars the later one). | MC 6.102 (6.101 in the Hindi anuvada) | text | Yes: vara and sunset |
| V11 | For sankirna-varna marriages, a barred weekday or nakshatra in Krishna paksha is not a bar; it brings sons, long life, wealth, gain and love. | MC 6.94 | text | Partly: the panchang part is computable, "sankirna" is personal data |
| V12 | Lagna, navamsha and planet rules: no planet in the 7th from lagna or the Moon; lagna and navamsha lords and their friends; andha, kana, badhira and pangu lagnas; planets in lagna and the houses. The doshas are destroyed by Mercury, Jupiter or Venus in kendra or kona, by Jupiter in kendra or kona with the Sun in lagna or the Moon in vargottama, and by Mercury, Venus or Jupiter in trikona or kendra. | MC 6.67, 6.76-78, 6.81-83, 6.86-91 | text | No: no lagna, no navamsha and no planet scan in the finder |
| V13 | The couple's birth stars are matched (the eight kutas, Ashtakoota). | MC 6.21-35 | text | Partly: `Kundli.match` on /kundli/match/ does it, but it needs the two birth charts and is not part of the panchang engine |
| V14 | No marriage in the bride's or groom's janma month, nakshatra, tithi or lagna (for the first-born son or daughter). | MC 6.14 | text | No: needs birth data |

Readings to keep in mind when building:

- V2: the verse says "without vedha" (`निर्वेधैः`); the Hindi anuvada
  gives the list above. The Sanskrit synonyms are dense, so the list should
  be re-checked against the Piyushadhara before release.
- V5: the weekdays are in the Hindi anuvada, not in the Sanskrit verse I
  read. The finder should show them as the translator's reading.
- V9/V10: the Hindi anuvada numbers these verses one lower than
  Wikisource. Cite Wikisource numbers and the verse text, not the page.

## Rules for griha pravesh (entering a house)

Twelve rules of its own, plus B1-B6.

| # | Rule | Source | Kind | Computable now? |
|---|---|---|---|---|
| G1 | Good months: Uttarayana, and Jyeshtha, Magha, Phalguna and Vaishakha; for an old or rebuilt house also Kartika, Agrahayana (Margashirsha) and Shravana; Chaitra is barred. | MC 13.1-2, 13.4 | text | Yes: `day().masa`, `day().amanta`, `day().ayana` |
| G2 | Good nakshatras: Chitra, Anuradha, Mrigashira, Revati, the three Uttaras and Rohini; for an old or rebuilt house also Shatabhisha, Pushya, Svati and Dhanishta. | MC 13.1-2 | text | Yes: `day().nakshatra` |
| G3 | The nakshatras are also grouped seven by seven for the four directions; the group at the door's direction must be chosen. | MC 13.1 | text | Partly: needs the door direction from the user and a direction table, which the verses read do not give |
| G4 | Good paksha and tithi: Shukla paksha, or Krishna paksha up to the tenth tithi; not Chaturthi, Navami, Chaturdashi or Amavasya. | MC 13.1, 13.4 | text | Yes: `day().paksha`, `day().tithi` |
| G5 | No griha pravesh on Sunday or Tuesday. | MC 13.4 | text | Yes: `day().vara` |
| G6 | No griha pravesh with Ashvini on Tuesday. | MC 1.22 | text | Yes: nakshatra and vara |
| G7 | Vastu-puja and bhuta-bali nakshatras: the mridu, dhruva, kshipra and chara classes, and Mula. | MC 13.3 | text | Partly: the nakshatra is in `day()`, the class table (MC 2.2-8) is not in the engine |
| G8 | Lagna rules: the 3rd, 6th, 10th or 11th lagna from janma rashi or janma lagna, or Vrishabha, Simha, Vrishchika or Kumbha lagna; benefics in trikona, kendra, the 2nd, 9th and 10th with malefics in the 3rd, 6th and 11th, and the 4th and 8th free of planets; not Mesha, Karka, Tula or Makara lagna; the eighth from the owner's janma lagna or rashi clean. | MC 13.1, 13.3-4 | text | No: no lagna and no janma data |
| G9 | For entering an old house, or one rebuilt after fire, water or royal trouble, the asta, balya and vriddha of Venus and Jupiter, and Jupiter in Simha or Makara, do not have to be considered. | MC 13.2 | text | Partly: the months and nakshatras are computable, the planet states are not |
| G10 | Bhakut, varna, vashya and tara shuddhi of the house owner are checked before entry. | MC 13.4 | text | Partly: tara from the nakshatras is computable; bhakut needs a birth chart (`Kundli.match` has it); varna and vashya need birth data |
| G11 | The Sun's position seen from the door direction gives the result of the entry (wealth, death, sorrow, happiness, and so on). | MC 13.5-6 | text | No: needs the door direction, the lagna, and a reading of the verses that is not certain |
| G12 | For a new house kala-shuddhi is considered; for Indra and Supurva houses it is not. | MC 13.2 | text | No: what kala-shuddhi covers is not defined in the verses read |

Readings to keep in mind when building:

- G1/G2: the month and nakshatra lists are the Hindi anuvada's reading of
  the Sanskrit compounds. The month synonyms (`तपस्`, `अन्त्य`, `माधव`,
  `मार्गोर्जयौ`, `श्रावणिक`) should be confirmed before release.
- G4: MC 13.1 (Shukla, or Krishna up to 10) and MC 13.4 (not 4, 9, 14,
  Amavasya) are two rules from two verses; the finder shows both, and a
  day passes only when both do.
- G11: this is the one rule where the verse's result list is astrological
  prediction. The finder can show the verse but must not promise the
  result.

## Counts

| Activity | Rules (own + shared) | Yes | Partly | No |
|---|---|---|---|---|
| Vivaha | 20 (14 + 6) | 11 | 4 | 5 |
| Griha pravesh | 18 (12 + 6) | 9 | 5 | 4 |

`Yes` is what the engine can already compute today. `Partly` and `No` are
listed in the tables with the missing piece named.

## Proposed UI

- **Form.** Pick the activity (Vivaha / Griha pravesh), a date range
  (default: the next three months) and a place. The place is
  `Panchang.savedPlace()`, the same one /panchang/ uses; the whole
  computation runs in the browser like /panchang/, with no server call.
- **Day list.** One row per civil day: the date, the vara, the tithi and
  nakshatra that hold at sunrise, and a short reason line ("Mrigashira,
  Shukla Tritiya, Friday: all computable text rules pass"). Each rule in
  the reason carries a small tag: `text`, `commentary`, or `not checked`.
  No points and no score: a bar is never averaged away.
- **Time windows, not whole days.** A tithi or nakshatra can change within
  the day, so each day opens to the windows found by intersecting the good
  tithi span, the good nakshatra span, the whole-day vara rule, minus the
  dur muhurta and the sankranti window. Show sunrise and sunset around
  them, plus Abhijit and Pradosh for reference.
- **Rule detail.** Each day expands to every rule it passed and failed,
  with the verse citation (MC chapter.verse) and a link to the text on
  Sanskrit Wikisource. Rules that could not be checked (lagna, birth stars,
  vedha) are shown in a separate "not checked" list, never as passed.
- **Footer.** One plain line above the results: "This is not a substitute
  for a family purohit. The final date is set with him, your family's
  tradition and the couple's birth charts." Link /kundli/match/ for the
  couple and /panchang/ for the day's full panchang.

Every visible string is bilingual (`L(en, hi)` / `Lh(en, hi)`), per the
site's Hindi rule.

## Limits: what the tool cannot decide

- **The lagna.** All lagna, navamsha and planet-in-house rules are out
  (V12, G8, G11, and the kendra exceptions V12 lists). `Kundli.compute`
  can give the ascendant at one moment, but the finder has no lagna window
  scan, and no source-checked rule set for it yet.
- **Personal birth data.** Janma nakshatra, janma month, janma tithi,
  janma lagna, the parents' death tithi, the couple's kutas, varna and
  vashya (V13, V14, G10, B4). The tool can only check these if the user
  enters them, and even then the matching engine, not the panchang engine,
  is where they belong.
- **Family custom.** Kulachara, sampradaya, regional panchang and the
  family purohit's judgement. Some families allow months or weekdays that
  a text bars, and the other way round. The tool shows the text; it does
  not overrule the family.
- **Which kind of marriage or entry it is.** Sankirna-varna (V11), a
  second marriage, a widow's remarriage, a grown bride (V9's godhuli),
  entering an old or rebuilt house (G9), a rented house. These are the
  user's facts, and some change which exceptions apply.
- **The exact reading of several verses.** Vedha (V3), the godhuli window
  (V9), the door-direction nakshatra groups (G3), kala-shuddhi (G12), the
  month synonyms (G1) and the planet states (B2, G9) are quoted with the
  text but need a pandit's confirmation. The Hindi anuvada is a printed
  translation, not a critical commentary.
- **The result promised by a verse.** G11's list of outcomes is a
  classical prediction; the tool must not present it as fact.
- **Anything after the date.** The finder picks a day and a window. It
  does not decide the lagna of the rite itself, the muhurta of each
  ceremony inside the wedding, the priest's availability, or whether both
  families agree.

## Sources opened

- Muhurta Chintamani, Sanskrit text, Sanskrit Wikisource:
  https://sa.wikisource.org/wiki/मुहूर्त्तचिन्तामणिः
  (the page is a transcription of `muhurta chintamani.txt`, linked from
  the page; chapters 1, 2, 5, 6 and 13 were read in full or in part).
- Muhurta Chintamani, Hindi anuvada (printed book, Hindi), archive.org:
  https://archive.org/details/muhurta-chintamani-hindi and a second OCR
  of the same book, https://archive.org/details/muhurta-chintamani
  (read for MC 1.20-22, 1.34-36, 1.42, 2.2-8, 5.26, 6.13, 6.55, 6.66,
  6.79-80, 6.89-102 and 13.1-6).

Searched but not opened as sources: Dharmasindhu and Nirnaya Sindhu are
not on Sanskrit Wikisource (searched this session), and the archive.org
scans found for them were not read. No citation in this file comes from
them.
