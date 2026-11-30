# A Dutch version of Open Cosmology (plan, 2026-11-30)

**Status:** proposed, waiting for the owner's decisions in §10. Nothing is built yet.
**Written by:** Account B (this 8 GB Linux PC), at the owner's request, after the chat of 2026-11-29 ("Website naar Nederlands vertalen") in which the size of the work and the Vercel limits were first discussed.

This plan covers three things: what a Dutch version means, how it is built so that nothing English breaks, and how two Claude Code accounts on two computers share the work without getting in each other's way. The two computers are not equally strong, so the work is not split in half.

---

## 1. What we are translating (measured 2026-11-30)

| Part | Size | Notes |
|---|---|---|
| Lessons and problem sets (`content/**/*.mdx`) | 835 pages, 3.33 million words with formulas, components and YAML; about 2 million words of running text | 196 of them are problem sets |
| Year 0, the High School | 122 pages, 471,000 words | |
| Year I | 166 pages, 549,000 words | |
| Year II | 184 pages, 707,000 words | |
| Year III | 106 pages, 532,000 words | |
| Year IV | 171 pages, 713,000 words | |
| Year V | 86 pages, 355,000 words | |
| Symbols and glossary (`data/symbols.json`, `data/glossary/*.json`) | 694,000 words in total | Only the meanings, spoken names and glossary texts are translated, not the ids or TeX |
| Interface (`app/`, `components/`) | about 80 files, roughly 9,000 lines with text in them | Buttons, menus, the Privacy, Accessibility and About pages, reading options, dialogs |
| Read-aloud (`lib/speech.ts`, `lib/read-text.ts`, `lib/voices.ts`) | about 1,000 lines of English speech rules | Needs a Dutch rule set of its own, not a translation |

Not translated: formulas (TeX), numbers in `calcs/`, source titles of MIT and other sources, review files, `docs/`, code comments, `/wonder` (the owner's own page: the owner decides, see D13).

## 2. Two ways to get Dutch, and why this plan does both

**A. Make browser translation work well (Phase 0, 1 to 2 sessions).** Chrome, Edge and phone browsers already translate the whole site in seconds. What breaks is read-aloud: it keeps an English voice and reads formulas in English, because it builds speech from the TeX and not from the translated text. Phase 0 fixes that: when the page language becomes Dutch (`<html lang="nl">`, which Google Translate sets), read-aloud picks an `nl-NL` voice and speaks formulas with Dutch rules; formulas and symbols get `translate="no"` so the translator does not mangle them. This helps Dutch readers next week, and the Dutch speech rules are needed for the real translation anyway, so none of it is wasted.

**B. A real, checked Dutch site with a language button (Phases 1 to 4).** Machine translation in the browser gets physics terms wrong, cannot be checked and has no Dutch search, glossary or flashcards. A real translation is written once, checked, kept in the repository and kept up to date with the English pages.

If the owner decides after Phase 0 that browser translation is good enough, the plan stops there (D1).

## 3. How the Dutch site is built (the safe design)

The rule behind every choice: **the English site must stay exactly as it is, and a Dutch page may never say something different from its English page.**

### 3.1 Addresses
- Dutch pages live under `/nl`: `/nl/courses/<course>/<slug>`, `/nl/highschool/<block>/<lesson>`, `/nl/glossary/…`, `/nl/about` and so on. English addresses do not change.
- Slugs stay English (`/nl/courses/8-286/horizon-distance`). That keeps saved progress, flashcards, saved words and links working in both languages, and means no redirects ever.
- `pageHref`, `courseHref` and `yearHref` in `lib/content.ts` get a language argument; nobody writes `/nl/…` by hand.
- Every page gets `hreflang` alternates (en, nl) in its metadata and in `sitemap.xml`.

### 3.2 The language button
- A button "NL / EN" in the header link row, the phone menu and the slim bar. It goes to the same page in the other language.
- The choice is remembered in `localStorage` (key `site-language`), which goes on the Privacy page first (AGENTS.md rule).
- No automatic redirect on the browser's language. The homepage shows a small "Liever in het Nederlands?" bar when the browser's language is Dutch and nothing is chosen yet (D11).

### 3.3 Dutch lesson files
- One Dutch file per English page, in a separate tree: `content-nl/<year>/<course>/<slug>.mdx`. A separate tree means the English checks, the commit check and `calc:test` are not touched by Dutch work.
- A Dutch file holds **only what is translated**: `title`, `summary`, quiz questions, choices and explanations, flashcards, `why` lines of `leadsTo`, and the body. Everything else (slug, lecture, order, prerequisites, source, readings, references, licence, answers) comes from the English page, so it cannot drift.
- Each Dutch file records the English version it was translated from: `translatedFrom: <hash of the English file>`. When the English page changes later, `content:check` warns "the English page changed since this translation" and the page shows a small note. This is how the Dutch site stays correct for years, not only on the day it is finished.
- `status: draft | reviewed`, as for English pages. A draft shows a "Conceptvertaling" badge.
- **Fallback:** an English page without a Dutch file is shown at its `/nl` address in English, marked `lang="en"`, with a bar "Deze les is nog niet vertaald". So the button can go live long before everything is translated.

### 3.4 The parity check (the most important safety net)
A new part of `content:check` compares every Dutch page with its English page and **fails the build** when:
- a `<Formula>` is missing, added, reordered, or its `tex`, `cite` or `at` differs;
- a `<Plot>`, diagram, `<PhET>`, `<Answer>`, `<Exercise>`, `<Part>` or `<WorkedExample>` is missing or has a different formula, value, domain, parameter or answer (only the label and caption texts may differ);
- the number of `##` sections, quiz questions or flashcards differs, or a quiz `answer` index differs;
- inline maths `$…$` differs from the English page in content (order may differ, because Dutch word order differs).

With this check, a translator can change words but cannot change physics. It also means `calcs/` needs no Dutch copy: the numbers are the English page's numbers.

### 3.5 Numbers
- Dutch writes a decimal comma: 3,14. The proposal (D4) is to show the comma everywhere on Dutch pages, **including in formulas**, by converting at build time (a small step in `lib/mdx.tsx` turns `3.14` into `3{,}14` in TeX for Dutch pages only). The Dutch source files keep the English TeX, so the parity check still works.
- Thousands get a thin space (10 000), as in SI style, never a point, to avoid confusion with the decimal comma.
- Answer boxes already accept a comma as the decimal mark (`lib/answers.ts`), so problem sets need no change there.

### 3.6 Interface texts
- All interface text moves into two typed dictionaries, `lib/i18n/en.ts` and `lib/i18n/nl.ts`; a type check fails when a key is missing in one of them.
- `<html lang>` follows the page language.

### 3.7 Read-aloud in Dutch
- `texToSpeech` gets a language argument. Dutch rules: "H nul", "a punt", "x twee punt", "gedeeld door", "de grootheid …, alles in het kwadraat", "wortel uit …, einde wortel", units written out in Dutch ("kilometer per seconde").
- `data/symbols.json` meanings get a Dutch `spoken` name where the Dutch name differs.
- `lib/voices.ts` prefers `nl-NL` and then `nl-BE` voices on Dutch pages (today it prefers `en-US`/`en-GB`).
- The existing safety checks run in both languages: `speechGaps()`, `groupingLost`, the unit-letter check and the "two case forms sound the same" check.
- A Dutch voice must be installed on the device. Windows, macOS, iOS and Android usually have one; on Linux often only espeak. The Accessibility page says so.

### 3.8 Glossary and symbols
- `data/glossary-nl/*.json`: the same word ids as English (so saved words and their flashcards keep working), with the Dutch word, its forms for marking in the text, a short meaning and the "More" text. `lib/rehype-terms.ts` marks Dutch words on Dutch pages. `/nl/glossary/<letter>` is sorted by the Dutch word.
- Symbols: a separate file `data/symbols-nl.json`, keyed by the English entry id and meaning, holding the Dutch meaning and spoken name. A separate file keeps the very large `symbols.json` free of merge conflicts between the two accounts.

### 3.9 Search, offline, flashcards, progress
- Search: `scripts/build-search.mts` already indexes the MDX sources; it indexes `content-nl/` as a second language, and the search dialog searches only the current language.
- Offline: `/offline-manifest.json` lists the pages of the language being saved.
- Flashcards: a card's id is the page slug plus a hash of the front text. A Dutch card must use **the English card's id** (same position on the same page), or saved schedules would be lost when switching language. The parity check makes the positions match.
- Progress (`study-progress`) is keyed by slug, so it is shared between languages automatically.

### 3.10 Size of each deployment on Vercel
Today one deployment is about 2 GB (memory note, 2026-11-21), on a free plan with 10 GB. Pre-rendering every page twice would make it about 4 to 5 GB. So:
- **Dutch lesson pages are built on first visit and then cached** (`dynamicParams = true` with an empty or small `generateStaticParams` for the `/nl` lesson routes), not prerendered at build time. The deployment stays about as big as now. The first visitor of a page waits a moment once.
- Course pages, the homepage and the small pages of `/nl` are prerendered as usual.
- Separately and worth doing anyway: shrinking each page (each lesson is about 1 MB of HTML, mostly formulas written twice by KaTeX and data such as "Words on this page" inside every page). That is its own task, not part of this plan.
- If the owner prefers everything prerendered, the alternative is Vercel Pro ($20 a month); D8.

### 3.11 Sources, licences and AI rules
- A translation is an adaptation. MIT (CC BY-NC-SA, AI use allowed non-commercially), Siyavula (CC BY 3.0), Ferreras (CC BY-NC 4.0), BLOSSOMS and OpenLearn allow it with attribution. The credits stay on every page, with one added line: "Vertaald uit het Engels, met hulp van AI" and a link to the English page.
- **ESO** items (High School Block 8) require saying that AI was used: the line above does that.
- PhET's attribution stays as printed (PhET allows translating it; keep it verbatim English until the owner decides).
- **For Dutch physics terms, use no source that bans AI use.** Never feed Wikiwijs, Stercollecties, natuurkunde.nl / NiNa, the CvTE syllabus, Binas or any Dutch textbook into an AI session (AGENTS.md rule 11). The term list (§5) is made from the model's own knowledge and checked by the owner, who reads Dutch sources by hand.
- No em dashes in Dutch text either; no OpenStax; nothing marked "All rights reserved".

## 4. Phases and order

| Phase | What | Who | Size (estimate) |
|---|---|---|---|
| **0** | Browser-translation support: Dutch voice when the page turns Dutch, Dutch formula speech, `translate="no"` on maths and symbols | B (speech) | 1–2 sessions |
| **1a** | Foundation: `/nl` routes, language button, Dutch file loader with fallback, parity check, `translatedFrom` warning, dictionaries, Dutch search, sitemap, offline, Privacy and Accessibility pages, deployment size (§3.10) | A (16 GB PC: needs full builds) | 5–8 sessions |
| **1b** | At the same time: term list and style guide (§5), read-aloud wired to the page language, Dutch spoken names | B | 2–3 sessions |
| **2** | **Pilot:** B translates High School Block 1, A translates 8.286 Lectures 1–3. Measure cost per page, owner reads a sample, the guide is adjusted. **Then this plan's estimates are redone with real numbers.** | both | 2–3 sessions each |
| **3** | Bulk: year by year (§7). First the High School, because the Dutch reader is most likely a VWO pupil. Interface texts and glossary alongside. | both | see §8 |
| **4** | Finish: the Dutch versions of `test:labels`, `test:terms` and `test:shortcuts` on a sample of pages; Dutch screen-reader checks (OWNER-TODO); deploy | A (tests, build), owner (devices) | 2–4 sessions |

**First release** after Phase 2 plus the whole High School: the button goes live, everything not yet translated falls back to English with the "nog niet vertaald" bar.

## 5. Term list and style guide (Phase 1b, before any bulk work)

`docs/nl/TERMEN.md` and `docs/nl/STIJL.md`. Both accounts follow them; without them, the two computers would translate the same word in two ways.

- **Term list:** every recurring physics and maths term with its Dutch form, for example redshift → roodverschuiving, scale factor → schaalfactor, comoving → meebewegend, horizon distance → horizonafstand, dark matter → donkere materie, eigenvalue → eigenwaarde, wave function → golffunctie. Guth's "notch" needs a decision (keep "notch" with an explanation, or a Dutch word). The list is built from the glossary ids and the symbols, so it covers what the site really uses.
- **Two sections in TERMEN.md, one per account.** Each account adds new terms only to its own section (no merge conflicts); the owner checks them and moves them into the main list.
- **Style:** "je", not "u" (D3); short sentences as in English; on each page, a term's English name in brackets at its first use ("roodverschuiving (redshift)"), because the sources and further reading are English (D6); titles of MIT lectures and sources stay English (D5); no em dashes; Dutch number style (§3.5).

## 6. How one page is translated and checked

1. **Translator** (one agent per page or per small batch of pages of one lecture): gets the English MDX, TERMEN.md and STIJL.md, writes `content-nl/…/<slug>.mdx` with `translatedFrom` and `status: draft`. It copies every formula and component exactly and translates only text.
2. `content:check` (the parity check catches anything structural).
3. **Reviewer** in a fresh session: reads English and Dutch side by side, lists meaning errors, wrong or inconsistent terms, missing sentences, awkward Dutch. Writes `reviews-nl/<course>/<slug>.md` (short: a table of findings, or "no findings").
4. Fix, set `status: reviewed`, commit (one commit per lecture or per batch, not per sentence), push.
5. **Owner spot check:** the owner reads about 1 page in 20 (D7). The owner is the only native-speaker check in the process; finding a recurring problem means the guide is changed and earlier pages of that kind are fixed in one pass.

Models: as in the problem-set run (TASKS.md rule 10), unless the owner decides otherwise (D10).

## 7. Two accounts, two computers

### 7.1 What each computer can take

| | Account A | Account B |
|---|---|---|
| Computer | the stronger PC (16 GB RAM, owner to confirm) | this Linux PC: 8 GB RAM (7.6 GB usable), 8 threads |
| Agents at the same time | **at most 3** (TASKS.md rule 11: four at once used 37 % of a 5-hour limit in 20 minutes) | **at most 2: one translator and one reviewer** (owner's rule from 2026-11-27) |
| Full `npm run build` | yes: A runs every full build, every merge build and the browser tests (`test:labels`, `test:terms`, `test:shortcuts`) | **no.** On 2026-11-30 a single build here used all 7.6 GB and pages hit the 180-second timeout. B runs `npm run content:check` and the dev server only, never both while agents work |
| Commit check | per batch | per batch, and only one at a time (three agents made every commit check take 18 to 25 minutes, 2026-11-27) |
| Share of the work | about 60 % | about 40 % |

**Why the split is uneven:** on B, memory and CPU are the bottleneck, not the usage limit. On A, the usage limit is. A also carries all the heavy checks, which take most CPU but few tokens.

### 7.2 The kinds of agent

| Agent | Does | Reads | Writes | Runs on |
|---|---|---|---|---|
| **Code** | Phase 1a foundation: routes, loader, parity check, dictionaries, search, offline, deployment size | the code | `app/`, `components/`, `lib/`, `scripts/` | A only, **one at a time** (code agents on the same files would overwrite each other) |
| **Speech** | Phase 0 and 1b: Dutch `texToSpeech`, voices, `translate="no"` | `lib/speech.ts` and friends | `lib/speech-nl.ts`, `lib/voices.ts`, `lib/read-text.ts` | B only, one at a time |
| **Terms** | builds and extends `docs/nl/TERMEN.md` from the glossary ids and symbols | `data/glossary/`, `data/symbols.json` | its own account's section of TERMEN.md | either, once at the start, then rarely |
| **Translator** | one lecture, or a batch of 5 to 10 short High School lessons | the English `.mdx`, TERMEN.md, STIJL.md | `content-nl/…`, then runs `content:check` on its pages | both |
| **Reviewer** | fresh session, English and Dutch side by side (§6 step 3) | both files, TERMEN.md, STIJL.md | `reviews-nl/…` | both |
| **Fixer** | applies a review's findings, sets `status: reviewed` | the review and the page | the page | A only (on B the translator fixes its own batch, so B stays at two agents) |

### 7.3 How many agents each account runs, phase by phase

| Phase | Account A (max 3) | Account B (max 2) |
|---|---|---|
| 0 Browser-translation support | idle for this phase, or finishing other work | 1 speech agent; dev server open to listen to it |
| 1a Foundation | 1 code agent, plus 1 translator on the pilot pages once the loader is in (2 in total) | (see 1b) |
| 1b Terms and speech | | 1 terms agent, then 1 speech agent (1 at a time; the dev server may run) |
| 2 Pilot | 1 translator + 1 reviewer (2): keep it small so the numbers are clean | 1 translator + 1 reviewer (2) |
| 3 Bulk | **2 translators + 1 reviewer**, or 1 translator + 1 reviewer + 1 fixer when reviews pile up (3) | **1 translator + 1 reviewer** (2); the dev server closed while they work |
| 4 Finish | 1 code/test agent and the browser tests (1 to 2) | 1 reviewer for leftover pages (1) |

Rules for the agent loop in Phase 3:
- A reviewer never reviews a batch its own session translated (fresh session, as in rule 10).
- Each translator owns one lecture or batch; two translators never touch the same course at once, so they never edit the same file.
- On A, a translator that finishes starts the next batch at once; the reviewer works one batch behind. On B, translator and reviewer leapfrog the same way.
- One commit per reviewed batch, then push (TASKS.md rule 4). On B, wait for the commit check to finish before the next commit.

### 7.4 How much one window gets done (estimate, to be measured in the pilot)

Measured in the problem-set run (TASKS.md, 2026-11-27): about **34,000 tokens per 1 % of the 5-hour limit** (two Opus writers, 305,000 tokens, 9 %), and the rule is to stop at 85 %.

An average English page is about 4,000 words including formulas and YAML (3.33 million words / 835 pages), about 6,000 tokens.

| Step per page | Tokens (estimate) |
|---|---|
| Translator: English page, share of TERMEN/STIJL, Dutch output, `content:check` output | about 25,000 |
| Reviewer: both pages, guides, review file | about 20,000 |
| **Per page** | **about 45,000, roughly 1.3 % of a 5-hour limit** |

| | Account A | Account B |
|---|---|---|
| Pages a window could take on tokens alone (85 % / 1.3 %) | about 60 | about 60 |
| Realistic, after fixes, re-runs, coordination | **about 30** (the usage limit sets the pace) | **about 20** (the CPU sets the pace: only two agents and slow commit checks) |

The pilot (Phase 2) replaces these guesses with measured tokens per page and minutes per commit check on B. The weekly limit is likely to bite before the 5-hour limit: record each account's weekly percentage at the end of every window in TASKS.md.

### 7.5 Who owns what (no file is edited by both)

| Area | Owner |
|---|---|
| All code: `app/`, `components/`, `lib/` (except below), `scripts/`, `next.config.ts`, `.githooks/`, `package.json` | A |
| Read-aloud code: `lib/speech.ts`, `lib/read-text.ts`, `lib/voices.ts` and a new `lib/speech-nl.ts` (Phase 0 and 1b only; after that, changes are a change request to A) | B |
| `lib/i18n/nl.ts` (interface texts, after A has made the dictionary in 1a) | B translates, A owns the file's structure |
| `docs/nl/TERMEN.md`, `docs/nl/STIJL.md` | B writes them; each account adds terms only in its own section |
| `data/symbols-nl.json` | A |
| `data/glossary-nl/` | B |
| `content-nl/year-0/` (High School), `content-nl/year-3/`, `content-nl/year-5/` and their `reviews-nl/` | B |
| `content-nl/year-1/`, `content-nl/year-2/`, `content-nl/year-4/` and their `reviews-nl/` | A |
| Merging into `main`, deploying | A (as now) |

| | Account A | Account B |
|---|---|---|
| Pages | **521** (Year I 166, Year II 184, Year IV 171) | **314** (High School 122, Year III 106, Year V 86) |
| Words | 1.97 million | 1.36 million |
| Other work | all foundation code, symbols, merges, builds, browser tests | speech, term list, style guide, glossary, interface texts |

If the pilot shows B is faster or slower than expected, move one year. Year V is the easiest to move: it is small and self-contained.

### 7.6 How they coordinate
Exactly as in the problem-set run: each account on its own branch (`nl/a` and `nl/b`), the `TASKS.md` status board and "Change requests", pull before work, push after every commit, A merges into `main`. A new section "Dutch translation" goes into TASKS.md when the owner approves this plan, with one checklist line per lecture or High School block.

**Order between the two:** B can start Phase 0 and 1b at once. B's first translations (Phase 2) need A's Phase 1a loader and parity check; until A has pushed those, B works on the term list, the glossary and the interface dictionary.

**Each window, both accounts:**
1. `git pull`, `git fetch origin`, read TASKS.md (rules 1 and 2). Note the 5-hour and weekly percentages at the start.
2. Mark the batches you are starting as `- [~]` and push.
3. Run the agent loop of §7.3 with no more agents than your computer's limit.
4. Commit and push each reviewed batch.
5. Stop starting new batches at 85 % of the 5-hour or weekly limit. Write a "Resume here" note (pages done, tokens per page this window, minutes per commit check on B), commit, push.

## 8. How long (rough, to be redone after the pilot)

| | Account A | Account B |
|---|---|---|
| Foundation and checks (Phases 1a, 4) | 7–12 windows | |
| Speech, terms, glossary, interface texts (Phases 0, 1b) | | 5–9 windows |
| Pages (§7.4: about 30 a window on A, 20 on B) | 521 pages: 16–30 windows | 314 pages: 12–24 windows |
| **Total** | **23–42 windows** | **17–33 windows** |

About **40 to 80 five-hour windows in total**, as estimated on 2026-11-29.

The order of work, stage by stage (both accounts work at the same time):

| Stage | Account A | Account B |
|---|---|---|
| 1 | Phase 1a foundation | Phase 0 (browser-translation speech), then 1b (terms, style guide, Dutch speech) |
| 2 | Finish 1a; pilot 8.286 Lectures 1–3; owner reads the pilot | Pilot High School Block 1; glossary and interface texts; owner reads the pilot |
| 3 | Redo this estimate; Year IV starts | Rest of the High School (first release: button live) |
| 4 | Year IV, Year I | Year III |
| 5 | Year II | Year V; then help A if ahead |
| 6 | Phase 4: tests on a sample, deploy | Leftover reviews; Dutch screen-reader checks with the owner |

At two to three windows a day per account that is about 2 to 4 weeks, but only if the weekly usage limit allows that many windows; it is more likely to set the pace than the 5-hour limit, so plan on longer. After the pilot, turn this into dates using the weekly percentage each window costs.

## 9. Risks and how this plan meets them

| Risk | What prevents it |
|---|---|
| A translation changes a formula, number or answer | The parity check (§3.4) fails the build |
| The two computers translate the same term differently | Term list first, one owner per section, owner merges terms |
| English pages are corrected later and the Dutch page stays wrong | `translatedFrom` hash and the "English changed" warning |
| Deployment too big for Vercel's free plan | Dutch lessons built on first visit (§3.10) |
| Saved progress lost when switching language | Same slugs, English card ids, same glossary ids |
| This PC freezes or the commit check crawls | At most 2 agents, no full builds on B, larger commit batches |
| An AI-banned Dutch source gets into a session | Term list made without them; owner reads Dutch sources by hand |
| Dutch reads like a translation | Style guide, reviewer, owner spot check, guide improved after the pilot |

## 10. Decisions the owner makes (my recommendation in bold)

- **D1** Do Phase 0 only, or the full Dutch site? **Phase 0 now in any case; decide on the full site after trying Phase 0.**
- **D2** Addresses: **`/nl/…` with English slugs** (or Dutch slugs, which break shared progress and need redirects).
- **D3** **"je"** or "u".
- **D4** Decimal comma: **comma in text and formulas on Dutch pages, thin space for thousands**.
- **D5** Titles of MIT lectures and sources: **stay English**.
- **D6** English term in brackets at first use on a page: **yes**.
- **D7** Checking: **AI reviewer on every page, owner reads 1 in 20**.
- **D8** Vercel: **Dutch lessons built on first visit** (or prerender everything and move to Vercel Pro).
- **D9** Dutch PhET simulations (PhET publishes `_nl` versions; about 130 MB more): **later, after the High School is translated**.
- **D10** Models for translator and reviewer: **as in TASKS.md rule 10 at the time** (now Opus for both, with Fable samples).
- **D11** Homepage hint for Dutch browsers: **yes, a small bar, no automatic redirect**.
- **D12** Glossary in Dutch: **yes** (it is where VWO readers will look up words).
- **D13** `/wonder`: **the owner translates it, or it stays English**.
- **D14** The split 60/40 and the year assignment of §7.5: **as proposed, revisited after the pilot**.
- **D15** Account A's computer: confirm its RAM (§7.1 assumes 16 GB) and that it runs the 3 agents and every full build. **Yes, as in the problem-set run.**
- **D16** Agents per account (§7.3): **A at most 3 (2 translators + 1 reviewer), B at most 2 (1 translator + 1 reviewer)**, the same limits as the problem-set run.
