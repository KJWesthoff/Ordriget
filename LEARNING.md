# The learning design and why

## Who it's for

He is a native Danish *speaker* who learned to *read and write* in English (TK through 5th grade). His spoken
Danish is fine. What needs work is mapping Danish sounds to Danish letters, where his instinct is the English
spelling system. That leads to two kinds of errors:

1. **Danish-internal traps.** These are the same ones Danish children struggle with, because Danish spelling is
   one of the least sound-predictable in Europe. A 2005 study of Danish 4th–6th graders found vowels and double
   consonants to be the main sources of error, with predictability of the spelling strongly affecting
   performance (Juul).
2. **Cross-language transfer.** He reaches for an English letter pattern (c/k, w/v, ph/f, x/ks, sh, oo, -y). Studies
   of bilingual children (mostly Spanish–English) show exactly this: children spell contrastive vowels and
   patterns using the rules of the language they learned to write first.

## How the game uses this

| Area | Focus | Why |
|---|---|---|
| Engdalen | e / æ / i | Many words *sound* like æ but are spelled e (hest, seks); the "a-family" tip (mand → mænd) |
| Skyggeskoven | ø / y / u | Short y sounds like ø (bygge, kys), short u sounds like o (hund). Neither ø nor y-as-vowel exists in English |
| Kysten | å / o | Short o sounds like å (sove, ost, godt) |
| Bjergene | silent letters | hv-, hj-, d after n/l/r, silent g/v |
| Isslottet | present-tense -r, double consonants | The classic "nutids-r" (lærer/lære), using Dansk Sprognævn's swap test ("spiser"), plus kat → katten |
| Vrøvls Tårn | English traps | k not c, v not w, f not ph, ks not x, sk/sj not sh, -ie not -y, plus the exceptions (cykel, cirkus) |

Every word also has its English equivalent, shown as a **bridge** (`EN sister → søster`) when he makes a
mistake. This is contrastive analysis: the difference between the two languages is named explicitly instead of
left for him to discover.

## Læselejren (warm-up)

A separate camp, reached from the map ("🔥 Læselejren"), with listening and reading tasks modelled on the kinds of
assignments he found hard in his Danish reading workbook. All words, stories and clues are written for this game.

| Station | What he does | Why |
|---|---|---|
| Tre slags d | Hears and reads a word, decides if the d is hard (dør), soft (blad) or silent (and) | He mixed these up, e.g. *pinde* as soft and *åbnede* as silent. Tip: soft d sounds like English "th" in "the" |
| Find blødt d | Taps every soft-d word in a short story; hard- and silent-d words are traps | He found 4 of 12, and counted silent-d words |
| Rigtige ord eller vrøvl? | Picks the real words in a rhyme family (-ikke, -inde, -ække, -ugle) | Reading real words vs. nonsense words |
| Billedkryds | Spells the word for an emoji and a written clue; one letter from each word builds a code word | Picture-to-spelling recall (sæbe, ræv, snegl …) |
| Hvad sker der? | Builds a sentence from word tiles, then spells its tricky word | His sentence writing had *valter* (vælter), *mysik* (musik) |

Each station gives stars (best result is kept), XP and gold. There's no time pressure and no monsters.

The same task types are also mixed into the main game, so it isn't the same kind of question every time:

| Where | What |
|---|---|
| Battles: **Ordfælde** (word trap) | Now and then (at most once per monster, never in boss fights) the monster springs a surprise: "Hvilket d?", find the nonsense word, an emoji riddle, or a sentence with a fake tile. Solving it gives a free hit and energy; failing lets the monster strike |
| Battles: **Sætningshug** 🧱 | New sword technique (level 3, 1 energy): build the word's own example sentence from tiles. One tile is the word misspelled (*hæst*), so it's still a spelling question and counts in the spaced repetition |
| Rune doors | Each door now has one reading rune (tre slags d, rim, billedkryds or find blødt d) plus spelling runes drawn from a bigger pool that includes sentence building |
| Jernkisten | Gets a fourth lock: Sætningslåsen (build the sentence) |
A good routine is one Læselejren station before a battle, starting with *Tre slags d*. The d rules here (hard first,
soft after a vowel, silent after n/l/r) are a simplification; casual speech varies, so words with unclear
pronunciation (*havde*, *sagde*, *med*, *ned*) are left out. Change the lists in `js/data/warmup.js` to match
what his teacher uses.

## Research-backed mechanics

- **Retrieval practice with immediate corrective feedback.** Spelling a word from memory beats copying or
  "rainbow writing", and in a study of 5th graders the benefit held after 4 days, but *only* when immediate
  corrective feedback was given. So every wrong answer is followed by the correct word with the tricky letters
  highlighted, a rule tip, and the English bridge.
- **Se – Dæk – Skriv – Tjek (Look, Cover, Write, Check).** After a mistake he has to look at the word, then it is
  hidden and he types it from memory. That's a second retrieval, not a copy.
- **Spaced repetition (Leitner boxes).** Each word moves up a box when he spells it correctly without a hint, and
  then comes back after 1, 3, 7, 14 and 30 days. A miss sends it back to box 0. Missed words also return 3
  questions later in the same battle (expanding retrieval). Spacing and retrieval reliably improve learning and
  work even better combined.
- **Morphology and patterns over word lists.** Danish children above the earliest stages spell using units
  larger than single sounds, and direct training in fixed spelling patterns helped 3rd graders spell *new*
  words. So each area teaches one pattern, and the tips explain the rule (a-family, hv-question words, the
  "spiser" test, short vowel + more letters → double consonant).
- **Dictation (diktat).** With a Danish voice installed, the magic attacks read the word and a sentence aloud, and
  he spells the whole word. This is the strongest exercise, and it's rewarded with the most damage.
- **Difficulty ladder.** Choosing a letter (sword) → choosing the correct spelling → spelling the whole word
  (fire) → correcting a misspelling (lightning). Easier modes build confidence, and the harder ones carry
  bigger rewards.
- **No time pressure.** Speed isn't rewarded, only accuracy and streaks. Losing a battle keeps all XP earned.
- **Little and often.** The daily treasure chest in the Training Tower rewards a short session every day.

## Suggestions outside the game

- Put his weekly school spelling list into **Egne ord** (custom words).
- Have him read Danish books aloud, then occasionally dictate a sentence from the page.
- When he writes, praise the English-to-Danish "translation" as a skill ("you knew it was *kage*, not *cake*").
  The game's story is built around the same message: two languages are a superpower, not a weakness.

## Sources

- Juul, H. (2005). *Knowledge of context-sensitive spellings as a component of spelling competence: Evidence
  from Danish.* Applied Psycholinguistics. https://www.cambridge.org/core/product/6B201A7D519F86DBB49FA45AEFF665B6
- Dansk Sprognævn: *Sådan staver vi*. https://dsn.dk/wp-content/uploads/2021/01/Saadan.staver.vi_.pdf
- Dansk Sprognævn: *R-problemer* (nutids-r). https://test.dsn.dk/wp-content/uploads/2021/01/R-problemer.pdf
- EMU: inspiration catalogues on sound-based and morphology-based spelling strategies.
  https://emu.dk/sites/default/files/2024-05/gsk_ordblindhed_gul%20gruppe_inspirationskatalog_Morfologisk%20inspirerede%20strategier.pdf
- Veber Nielsen, A.-M. (2016). PhD thesis on orthographic learning in Danish children.
  https://videnomlaesning.dk/media/1920/phd_2016_veber_nielsen.pdf
- Retrieval practice and spelling in children. https://link.springer.com/article/10.1007/s10648-015-9330-6
- Spacing and retrieval practice review. https://www.nature.com/articles/s44159-022-00089-1.pdf
- Bilingual spelling transfer (Spanish–English). https://link.springer.com/10.1007/s11145-022-10356-5
- Lex.dk: *det danske skriftsprog* (short i/y/u pronounced e/ø/å). https://lex.dk/det_danske_skriftsprog
