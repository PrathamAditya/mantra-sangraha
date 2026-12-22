# People of the two epics (/who/)

One JSON file per cluster in `data/`, researched on 22 Dec 2026 by six agents from the brief below. To change an entry, edit
its file, then run `node tools/people/merge.mjs` (add `--check` to only see the report) and `node build.mjs`.
merge.mjs writes `src/people.js`; pages/who.mjs makes /who/ and /who/<id>/ from it.

The brief the researchers followed (schema, sources, writing rules):

    # Brief: people of the Ramayana and Mahabharata, for the "Who is who" graph on Mantra Sangraha
    
    The site (source: /run/media/amoeba/HDD/Projects/mantra-sangraha, read AGENTS.md rules 1, 2 and 5 first) is a free,
    ad-free Hindu prayer site in English and Hindi. We are building a large connected graph of the people of the two epics:
    gods and devtas, rishis, kings, queens, warriors, rakshasas, vanaras. Each person gets a short background, their important
    role, one short story, their parents, and their connections to others. You are filling ONE cluster (given in your task).
    Do NOT edit any file in the project. Write only your output file.
    
    ## The non-negotiable rule: every claim comes from a text you actually opened in this session
    - Use public-domain sources and cite the exact chapter you read, with its URL:
      - Mahabharata: K. M. Ganguli's English translation (1883-1896, public domain). en.wikisource.org "The Mahabharata" or
        sacred-texts.com/hin/maha/ (e.g. "Adi Parva, Section 63"). Sanskrit: sa.wikisource "महाभारतम्".
      - Valmiki Ramayana: R. T. H. Griffith's English translation (1870-1874, public domain), en.wikisource / sacred-texts.com/hin/rama/
        ("Book I, Canto 18"); M. N. Dutt's prose translation (1891-94, PD) if needed. Sanskrit: sa.wikisource "रामायणम्".
      - Puranas only where the epics are silent: Vishnu Purana (H. H. Wilson 1840, PD), Bhagavata Purana (Sanskrit on sa.wikisource),
        Harivamsa (M. N. Dutt 1897, PD). Say so in the source.
    - For Wikimedia pages use the project's polite fetcher, never hammer the site:
      `python3 -I /run/media/amoeba/HDD/Projects/mantra-sangraha/tools/ws.py get en "<title>"` (also `find`, `list`, `links`, and
      `url <url>` for archive.org / sacred-texts.com). It waits 2.2 s between requests and caches pages; other agents share it.
      WebFetch / WebSearch are fine for finding where a chapter is.
    - Do NOT use TV serials, Amar Chitra Katha, blogs, or memory as the source. If something is popular but NOT in Valmiki or the
      Mahabharata (e.g. the Lakshmana rekha, Urmila's fourteen-year sleep, Barbarika, Radha in the Mahabharata, Karna and Draupadi
      romance, Shabari's tasted berries in Valmiki), either leave it out or put it in "note" labelled as a later tradition WITH the
      later text that tells it (e.g. Ramcharitmanas, Ananda Ramayana, Skanda Purana) if you can find and cite it. Never present it as
      the epic's own account.
    - Where versions disagree (e.g. who Karna's killer's charioteer was, how many sons), say so briefly in "note".
    - Paraphrase in your own plain words. Do not paste translation text (short quoted phrases under 15 words are fine).
    - If you cannot find a source for a person's parents or story, leave that field out rather than guess.
    
    ## Writing rules (the owner's)
    - Plain, short, accurate sentences. No flowery or devotional-marketing copy, no emoji, no em dashes, no exclamation marks.
    - Neutral wording about events (killing, curses, war) without gore. Gender-neutral where the text allows.
    - Hindi: natural Hindi in Devanagari ONLY (no Latin letters, digits as Devanagari ० १ २ ...), standard spellings of names
      (युधिष्ठिर, द्रौपदी, विभीषण, ऋषि वसिष्ठ ...). The Hindi says the same as the English, not more.
    - Lengths: bg 1-2 sentences (<= 40 words), role 1-2 sentences (<= 40 words), story 3-5 sentences (<= 90 words).
    
    ## Output: one JSON file (path in your task), UTF-8, valid JSON:
    {
      "cluster": "<name>",
      "people": [
        {
          "id": "kebab-case-ascii",            // REUSE these existing ids where the person is the same:
                                              // dasharatha rama sita lakshmana bharata hanuman ravana vibhishana kumbhakarna valmiki
                                              // janaka urmila kausalya kaikeyi sumitra vishnu shiva krishna kunti bhishma drona karna
                                              // duryodhana yudhishthira bhima arjuna nakula sahadeva draupadi dhritarashtra sanjaya
                                              // vyasa vidura gandhari shakuni drupada
          "en": "Name", "hi": "नाम",
          "aka": {"en": "other names, comma separated", "hi": "..."},        // optional
          "epic": "ramayana" | "mahabharata" | "both",
          "kind": "god" | "devta" | "rishi" | "king" | "queen" | "prince" | "princess" | "warrior" | "rakshasa" | "vanara" | "asura" | "naga" | "other",
          "group": "<cluster group, e.g. kuru, pandava, yadava, panchala, ikshvaku, mithila, lanka, kishkindha, rishi, deva>",
          "bg":    {"en": "...", "hi": "..."},
          "role":  {"en": "...", "hi": "..."},
          "story": {"en": "...", "hi": "..."},
          "note":  {"en": "...", "hi": "..."},                                 // optional: variants, later traditions
          "src": [ {"en": "Mahabharata, Adi Parva, Section 63 (Ganguli)", "hi": "महाभारत, आदि पर्व, खण्ड ६३ (गांगुली)", "url": "https://..."} ]
        }
      ],
      "edges": [
        // a -> b, with t one of:
        //  parent  (a is the parent of b)            spouse (a and b were married)     sibling (a and b, same parent)
        //  guru    (a taught b)                       avatar (a is an avatar of b)       devotee (a is a devotee of b)
        //  killed  (a killed b)                       cursed (a cursed b)                boon (a gave a boon to b)
        //  helped  (a helped b in a named episode)    enemy  (fought on opposite sides)  ally (fought on the same side, not kin)
        //  charioteer (a drove b's chariot)           adopted (a raised b; b not by birth)
        { "a": "id", "b": "id", "t": "parent", "src": {"en": "Adi Parva 95 (Ganguli)", "hi": "आदि पर्व ९५ (गांगुली)", "url": "https://..."} }
      ],
      "unsourced": ["people or relations you wanted but could not source, one line each"]
    }
    - Edges may point to ids in other clusters (use the obvious kebab-case id, e.g. "vayu", "indra", "surya", "ganga", "parashurama").
    - Every edge carries the src you read. Every person carries at least one src.
    - Before you finish: run `python3 -I -c "import json;json.load(open('<your file>'))"` and fix until it parses; check that
      every Hindi string has no Latin letters or ASCII digits.
    - Final message (your report): counts of people and edges, the 5 most uncertain items, and anything you left out and why.
      Keep it under 250 words.
