# Search architecture: all Hindu texts and teachers

Status: proposal, 17 Dec 2026, by @architect-search for the autonomous loop. Scope: Mantra Sangraha (static Cloudflare Workers site, free plan, no third-party requests). This file is the only change in the repo; RESEARCH.md links to it.

## 1. Goal and the questions it should answer

The brief: "search engine for all Hindu texts and teachers". Not a chatbot: a finding tool that always lands on a source the visitor can read.

- "Which text says X?" A phrase or idea -> the text, chapter and verse.
- "Where is this verse in each scripture?" Group every place the same verse appears (Gita, Mahabharata, stotra), each with its own reference, not one canonical claim.
- "What does this line mean?" Original verse first, then a published translation with translator, edition and licence.
- "Who teaches this sampradaya?" A tradition -> the matha, teacher or archive, with a link.
- "How is it spelled?" Shiva / Siva / शिव / shiv / śiva -> one result set.
- "Is this book online?" For an in-copyright book: a card with author, publisher and a link to a library, shop or archive, never the text.
- "Find this exact verse": Gita 2.47 or "कर्मण्येवाधिकारस्ते" -> /gita/2/#v47.

Non-goals: generating scripture, answering without a citation, storing what a visitor searched for, replacing a teacher.

## 2. What exists now (measured 17 Dec 2026)

- `build.mjs` builds INDEX (551 records) from mantras, texts, Gita chapters, gods, festivals and menu pages.
- `public/assets/search.json` (metadata `u`, `k`, `g`, `en`, `hi`): 81,562 B raw, 17,323 B gzip. `search-text.json` (the `x` field): 2,329,308 B raw, 669,738 B gzip, 1,295,795 chars, 2,352 per record on average.
- `public/assets/gita-verses.json` (700 verses, `[chapter, verse, Sanskrit, roman]`): 239,522 B raw, 68,337 B gzip. Whole payload: about 2.65 MB raw, 755 KB gzip.
- `assets/app.js`: `norm()` lowercases, strips combining marks, maps ँ to ं, removes punctuation, maps x to ks and w to v, collapses doubled letters, drops h; `noA()` drops a as a fallback. Substring scoring: title 6, text 1, no-a 3. Kind chips, Gita verse rows, bilingual titles.
- No server search, no cookies, works offline after `sw.js` has cached the files.
- Worker free plan: 10 ms CPU per request, 50 subrequests, 128 MB memory, 100,000 requests a day [1].

This is design 1 in embryo: a curated local index with a light metadata file and a heavy text file loaded after it.

## 3. Data sources and copyright boundaries

Three tiers per source: A index fully (public domain, CC0, CC BY, CC BY-SA); B metadata only (in-copyright books); C link only (terms forbid reuse or are unclear).

| Source | Tier | Note |
| --- | --- | --- |
| Texts already in `src/` from Wikisource | A | sa.wikisource is CC BY-SA 4.0; credits already shown |
| Sanskrit Wikisource (sa/hi/mr) | A | CC BY-SA 4.0 transcription of public-domain works [33] |
| SARIT | A per text | CC BY-SA 3.0/4.0 or MIT per TEI header [31][33] |
| Public-domain scans (Commons, archive.org) | A | Only after the edition's date and rights are checked |
| GRETIL | C | Licence survey records CC BY-NC-SA 4.0 [30][33] |
| Muktabodha | C | CC BY-NC 4.0 per the survey; check each text's terms [32][33] |
| Sanskrit Documents | C | Non-commercial use; redistribution needs per-text permission [33] |
| Gita Press, bhakti sites, commercial books | B | Card + link to buy, borrow or read at the source |
| YouTube and audio | C | Link only; no transcripts without rights |

Every indexed record carries `src` {name, url, licence}; a result without a source is a bug. Copyrighted metadata is a directory card, not a corpus record, so it never enters the text index. No scraped snippets beyond a short quote; always link out. Non-commercial sources are linked, not ingested, even though this site is free: NC terms are ambiguous, the repo is redistributable, and the owner's rules already say copy only from Wikisource and public-domain scans (AGENTS.md rule 5, BRIEF3).

## 4. Multilingual handling

Core problem: शिव, śiva, shiva and Siva are the same word. Map them to one key but keep enough precision to rank. The pipeline runs at build time and query time:

1. NFC; strip ZWJ/ZWNJ; fold nukta (क़->क); ँ->ं; Devanagari digits -> ASCII; daṇḍa and avagraha -> space.
2. Script -> SLP1 (lossless Sanskrit key): Devanagari and IAST/ISO 15919 by table (ā->A, ī->I, ś->S, ṣ->z, ṛ->f, ṃ->M, ḥ->H), following the scheme sets transliteration libraries such as Sanscript support [36]; common ASCII spellings by table (sh->S, chh->C, ch->c, th->T, ph->P, bh->B, kh->K, gh->G, jh->J, dh->D, rh->R, ee->I, oo->U, gy->jY as a documented exception for ज्ञ/gyan).
3. Fold key for recall: casefold; long vowels -> short; vocalic ṛ -> ri; aspirates -> base; sibilants -> s; nasals -> n; retroflex -> dental; ṃ/ḥ -> m; v -> b; h dropped only in the last-resort key; doubled letters collapsed.
4. English is a separate field, lowercased and lightly stemmed; Sanskrit tokens go through 2 and 3.

Store both keys (`k` exact, `f` fold). Rank exact SLP1 > fold > English field > no-a fallback. Examples: शिव, śiva, shiva, Siva -> `Siva`; कृष्ण, krishna, krsna -> `kfzNa` exact, `krisna` folded. Hindi uses the same path; index both the written form and the spoken schwa-dropped form (राम: rāma / rām), nukta to base letter. SARIT's corpus search is a working reference for script-neutral normalization [29], `sanskrit-util` ships comparable norm/nfold keys [34], and `lucene-sa` has a lenient Sanskrit analyzer [35].

Sandhi: verses are joined words. For the MVP, index each verse as word tokens plus one continuous normalized string (spaces removed) for a substring fallback; retry a failed token as a substring of that string and label those hits "inside a joined word"; do no rule-based splitting yet. If the evaluation asks for it, split at build time with a checked word list. Skrutable offers splitting only through an external API [37], which the privacy rule and the offline build both rule out.

Mixed query ("shiva mantra meaning"): tokenize per script, match Sanskrit tokens in Sanskrit fields and English tokens in English fields, AND by default, OR only when AND finds nothing.

## 5. The three candidate designs

**5.1 Curated federated index / hybrid search (local).** Open texts and the metadata of copyrighted books go into an index built by `build.mjs`; BM25 (and later vectors) run in the browser over static files; every record cites its source. Browser engines: MiniSearch (MIT, zero deps, in-memory, prefix/fuzzy, BM25, serializable) [9][10], FlexSearch for context scoring [11][12], Lunr for a pre-built index [14][15]. Meilisearch, Typesense and OpenSearch/Elastic only if the site leaves the free static plan [18][20][21][24].

**5.2 Programmable / web-scoped search API.** A Worker route searches an allowlist of trusted domains (mathas, archives, teachers) live, with attribution. Each query fans out to N sites and spends subrequests (50 per request free) and wall time; many sites have no API, so the Worker must fetch and parse HTML inside a 10 ms CPU budget [1]. Popular results could be cached in D1 (500 MB free, 5M rows read and 100k written a day) [2][3].

**5.3 RAG / semantic verse search.** Embed verses and queries; match intent across Devanagari, IAST, English and Hindi; return the verse and citation, not a generated answer (or an answer where every sentence is cited). Vectorize free gives 5M stored and 30M queried dimensions a month [4]: at 1024 dimensions (bge-m3) about 4,882 stored vectors, about 6,000 queries a month against such an index, or about 41,800 queries for the 700 Gita verses alone. Workers AI gives 10,000 neurons a day; bge-m3 costs 1,075 per million input tokens [6][7]. Managed Cloudflare AI Search includes 5M ingestion tokens, 10 GB-month, 1,000 semantic and 1,000 full-text queries a month [8].

| Aspect | 5.1 Local index | 5.2 Web-scoped API | 5.3 RAG / semantic |
| --- | --- | --- | --- |
| Cost on free plan | $0: static files within 20k files / 25 MiB [1] | $0 within limits, but CPU and latency are the cost | Small corpus only; stored dimensions bind |
| Privacy | Best: query stays on the device | Worst: query goes to third-party sites | Query text goes to Workers AI unless a local model is shipped |
| Offline / PWA | Yes, via `sw.js` | No | No: query embedding needs the network |
| Freshness | Only on deploy | Live | On rebuild |
| Legal risk | Controlled by the index policy | Each site's terms, robots, snippets | Embedding copyrighted text is unclear; tier A only |
| Quality | Strong exact, medium intent | Unpredictable, no cross-site ranking | Best intent, weaker exact names |
| Effort | Medium: format, keys, ranking, UI, eval | Low demo, high to make good | High: model, vectors, hybrid, threshold, eval |

## 6. Engine checks (2026)

| Engine | What it is now | Fit here |
| --- | --- | --- |
| MiniSearch | MIT, zero deps, in-memory, BM25, prefix/fuzzy, JSON index [9][10] | Best drop-in ranking for 5.1 |
| FlexSearch | Configurable encoder, context index [11][12]; one 2026 third-party benchmark measured 10% fuzzy recall against MiniSearch's 70% [13] | Second choice |
| Lunr | Pre-built JSON index, BM25, wildcards [14][15][16]; verbose index, ~250 KB gzip for two novels, ~188 KB after compaction [17] | Works, no advantage |
| Meilisearch | Cloud from $20/month; self-host MIT but needs a server [18][19] | Not Cloudflare-only, not free here |
| Typesense | In-memory index needs 2-3x the indexed data in RAM, at least 2 vCPUs [20]; Cloud from $0.03/hour, 720 free hours once [21][22] | Same |
| OpenSearch / Elasticsearch | Self-host free; Elastic Cloud Hosted from about $95/month, Amazon OpenSearch bills per instance-hour [23][24] | Same; overkill |
| Cloudflare Vectorize + Workers AI | 5M stored and 30M queried dimensions a month free [4][5]; 10,000 neurons a day [6] | 5.3 only, small corpus |
| Page-side WASM (Pagefind) | MIT, chunked index, under 300 kB per search on a 10,000-page site [25][26][27]; no typo tolerance, multilingual by `html lang` [28] | Prose pages later, not the verse index |
| Cloudflare AI Search | Managed hybrid/RAG; 1,000 semantic and 1,000 full-text queries a month included [8] | Free query allowance too small for public traffic |

## 7. Citation accuracy and hallucination prevention

1. No result without a title and a URL (internal path or external link).
2. Any translation comes after the original verse, with translator, edition and licence. Never a translation alone.
3. Search never generates prose. If a cited answer is added later, every sentence must quote or point to a passage, or the answer is refused.
4. Verse numbers come from the record, never from a model.
5. Duplicate verses are grouped by verse key and shown as "also in", each with its own text reference.
6. Each result shows its source badge and licence; a metadata-only book says "not online here" and links out.
7. A no-answer state is a feature: "No passage found", suggestions, and the existing correction mail link.
8. No machine translation of scripture presented as the meaning; only published translations with a licence.

## 8. Evaluation plan

Run in Node with `tools/search-eval.mjs` against `public/assets/*.json`, no browser. Each query has 1-3 acceptable URLs. Precision@5 = acceptable results in the top 5 / 5, averaged over 20 queries; also report hit@5 (an acceptable result exists in the top 5) and MRR (rank of the first acceptable result). Record the baseline before changes.

| # | Query | Script | Acceptable result |
| --- | --- | --- | --- |
| 1 | hanuman chalisa | en | /read/hanuman-chalisa/ |
| 2 | हनुमान चालीसा | hi | /read/hanuman-chalisa/ |
| 3 | shiv chalisha (misspelt) | roman | /read/shiv-chalisa/ |
| 4 | gayatri mantra | en | /mantra/#gayatri-mantra |
| 5 | गायत्री मन्त्र | hi | /mantra/#gayatri-mantra |
| 6 | shiva tandav | roman | /read/shiv-tandav-stotram/ |
| 7 | om namah shivaya | roman | /mantra/#shiva-om-namah-shivaya |
| 8 | vishnu sahasranama | en | /read/vishnu-sahasranama/ |
| 9 | lalita sahasranama | en | /read/lalita-sahasranama/ |
| 10 | devi mahatmya | en | /read/devi-mahatmya-1/ (any chapter 1-13) |
| 11 | durga chalisa | en | /read/durga-chalisa/ |
| 12 | karmany evadhikaraste | roman | /gita/2/#v47 |
| 13 | कर्मण्येवाधिकारस्ते | hi | /gita/2/#v47 |
| 14 | dharmakshetre kurushetre | roman | /gita/1/#v1 |
| 15 | yada yada hi dharmasya | roman | /gita/4/#v7 |
| 16 | ekadashi vrat | en | /vrat/ekadashi/ |
| 17 | diwali puja | en | /festivals/diwali/ or /festivals/#diwali |
| 18 | japa counter | en | /japa/ |
| 19 | mangal dosha kundli | mixed | /kundli/match/ |
| 20 | who is krishna | en | /gods/krishna/ |

Plus a negative check outside the score: "quantum physics" should return nothing or an honest empty state. Target: precision@5 at least 0.8 and hit@5 20/20.

### Baseline results

Measured 17 Dec 2026 with `node tools/search-eval.mjs --baseline` and `node tools/search-eval.mjs` on the same build, the 20 queries unchanged:

| Mode | precision@5 | hit@5 | MRR |
| --- | --- | --- | --- |
| baseline (`norm()`/`noA()`, `--baseline`) | 0.210 | 18/20 | 0.758 |
| SearchKey (SLP1 exact + fold, default) | 0.240 | 20/20 | 0.858 |

Changed queries: 14 "dharmakshetre kurushetre" (nothing before, now /gita/1/ at rank 1) and 19 "mangal dosha kundli" (nothing before, now /kundli/match/ at rank 1). No query got worse and every other rank is unchanged. The negative check "quantum physics" returns 0 results in both modes. The key is loaded on /search/ only (`scripts: ["/assets/search-key.js"]` in build.mjs): /saved/ shares `loadIndex()` but reads only titles and kinds, so it needs no normalisation.

## 9. Recommended MVP

Recommendation: design 5.1, a local curated index, lexical first, no vectors yet, extended to verse-level records with citations. Design 2 enters only as outbound links in a curated directory; design 3 is deferred.

Why: it fits the free plan, the no-third-party rule and the offline service worker; the corpus is small (1.3M chars, 551 records, 755 KB gzip); the current code is already half of it, and the missing parts are key normalization, verse-level records and citations; a server engine or vector index would add a bill or a hard free-tier cap before there is any measured need.

MVP scope: everything already in the repo, plus a curated directory of archives, mathas and teachers (metadata only, 30-60 entries, each URL verified when added); verse-level records for the Gita and long texts with text id, verse number, source URL and licence; two-key normalization (section 4); ranking with title boost and exact > fold > English; kind chips kept, plus an "outside source" badge for directory cards; no generated answers.

File-level plan (`public/` is generated, never edited):

| File | Change | Size |
| --- | --- | --- |
| `tools/search-eval.mjs` (new) | 20 queries, acceptable sets, precision@5, hit@5, MRR | S |
| `assets/search-key.js` (new) | UMD: devToSlp1, romanToSlp1, fold, tokens; no DOM | S |
| `build.mjs` | load the key in the vm; verse-level records with `src`; write search.json v2, search-text.json, search-manifest.json; source badges on /search/ | L |
| `assets/app.js` | use the key; exact/fold ranking; render verse + translation + citation; group by verse key; external badge | M |
| `src/search-sources.js` (new) | `window.SEARCH_SOURCES`: {id, name:{en,hi}, tradition, topics, url, kind, note} | S |
| `src/search-synonyms.js` (new) | small spelling/synonym groups (shiv/mahadev/rudra; gita/bhagavadgita) | S |
| `assets/style.css` | citation block, source badge, grouped verse | S |
| `assets/sw.js` | pre-cache `search.json` only, never the heavy text file | XS |

First bounded task for @builder (one cycle): create `tools/search-eval.mjs`. Load `public/assets/search.json` and `search-text.json`, copy the current `norm()`/`noA()` from `assets/app.js` and label them baseline, run the 20 queries in section 8, print the top 5 URLs per query and the precision@5, hit@5 and MRR totals. No site change. Success: it runs after `node build.mjs` and prints a baseline table. The next two cycles are the key module (with fold examples as tests) and then the verse-level index with citations.

## 10. Out of scope for the MVP

- Live crawling or the web-scoped search API.
- Embeddings, Vectorize, RAG or generated answers.
- Sandhi splitting and full morphological analysis.
- Indexing copyrighted text or non-commercial corpora.
- Server-side search engines (Meilisearch, Typesense, OpenSearch, Elasticsearch).
- Teacher biographies; only directory entries with links.
- Audio and video transcript search.
- User-contributed corrections beyond the existing mail link.
- Languages beyond English, Hindi and roman/IAST Sanskrit.
- Full offline search on the very first visit (the files cache after use).

## Sources checked

- [1] https://developers.cloudflare.com/workers/platform/limits/
- [2] https://developers.cloudflare.com/d1/platform/limits/
- [3] https://developers.cloudflare.com/d1/platform/pricing/
- [4] https://developers.cloudflare.com/vectorize/platform/pricing/
- [5] https://developers.cloudflare.com/vectorize/platform/limits/
- [6] https://developers.cloudflare.com/workers-ai/platform/pricing/
- [7] https://developers.cloudflare.com/workers-ai/models/bge-m3/
- [8] https://developers.cloudflare.com/ai-search/platform/limits-pricing
- [9] https://github.com/lucaong/minisearch
- [10] https://github.com/lucaong/minisearch/blob/master/DESIGN_DOCUMENT.md
- [11] https://github.com/nextapps-de/flexsearch
- [12] https://github.com/nextapps-de/flexsearch/blob/master/doc/encoder.md
- [13] https://blog.mnmnote.com/posts/full-text-search-in-the-browser-benchmarked
- [14] https://github.com/olivernn/lunr.js
- [15] https://lunrjs.com/guides/index_prebuilding.html
- [16] https://lunrjs.com/guides/searching.html
- [17] https://john-millikin.com/compacting-lunr-search-indices
- [18] https://www.meilisearch.com/pricing
- [19] https://www.meilisearch.com/docs/resources/self_hosting/overview
- [20] https://typesense.org/docs/latest/guide/system-requirements.html
- [21] https://cloud.typesense.org/pricing
- [22] https://cloud-help.typesense.org/article/how-does-the-free-tier-work
- [23] https://www.elastic.co/pricing
- [24] https://www.ivinco.com/blog/opensearch-vs-elasticsearch
- [25] https://pagefind.app/
- [26] https://pagefind.app/docs
- [27] https://github.com/Pagefind/pagefind/blob/main/CHANGELOG.md
- [28] https://www.jpkc.com/db/en/blog/pagefind
- [29] https://wujastyk.github.io/SARIT-corpus/help.html
- [30] https://gretil.sub.uni-goettingen.de/gretil.htm
- [31] https://sarit.indology.info/
- [32] https://muktabodha.org/digital-library
- [33] https://huggingface.co/datasets/MuseMesh/sansar-sanskrit-corpus
- [34] https://github.com/sanskrit-lexicon/sanskrit-util
- [35] https://github.com/buda-base/lucene-sa
- [36] https://github.com/indic-transliteration/sanscript.js
- [37] https://github.com/linguistrix/skrutable-js
