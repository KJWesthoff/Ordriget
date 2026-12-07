// Læselejren (opvarmning): læse- og lydopgaver. Egne ord og tekster, inspireret af
// opgavetyper fra indskolingens læsehæfter (tre slags d, rim/vrøvleord, billedkryds,
// "hvad sker der?").

// ---------- 1 · Tre slags d ----------
// [d] markerer det d, der skal lyttes efter.
export const D_KINDS = {
  hard: { name: 'hårdt d', icon: '🚪', ex: 'dør', tip: 'Hårdt d står først i ordet: d-ør, d-ag, d-reng. Det lyder som engelsk d i "dog".' },
  soft: { name: 'blødt d', icon: '🍃', ex: 'blad', tip: 'Blødt d kommer efter en vokal: bla-d, rø-d, ga-de. Det lyder næsten som engelsk "th" i "the".' },
  silent: { name: 'stumt d', icon: '🦆', ex: 'and', tip: 'Stumt d: Efter n, l og r siger vi ikke d: man(d), gul(d), bor(d). Men det skal skrives!' },
};
export const D_WORDS = {
  hard: ['[d]ag', '[d]reng', '[d]ue', '[d]in', '[d]rage', '[d]yr', '[d]ans', '[d]ukke', '[d]røm', '[d]åse', '[d]ame', '[d]yne', '[d]atter', '[d]værg', '[d]rikke'],
  soft: ['ma[d]', 'rø[d]', 'sø[d]', 'gla[d]', 'ga[d]e', 'ba[d]e', 'u[d]e', 'si[d]e', 'ly[d]', 'hvi[d]', 'ti[d]', 'fo[d]', 'trå[d]', 'rø[d]e', 'åbne[d]e', 'spa[d]e', 'fla[d]', 'ska[d]e', 'brø[d]', 'blø[d]'],
  silent: ['man[d]', 'in[d]', 'hån[d]', 'pin[d]e', 'fin[d]e', 'san[d]', 'gul[d]', 'kol[d]', 'bor[d]', 'nor[d]', 'hun[d]', 'mun[d]', 'lan[d]', 'hol[d]e', 'kal[d]e', 'il[d]', 'vil[d]', 'or[d]', 'fjor[d]', 'span[d]', 'run[d]', 'jor[d]', 'blin[d]e'],
};

// ---------- 2 · Find blødt d i historien ----------
// Ord med blødt d står med *stjerne* – stjernen vises ikke.
export const D_STORIES = [
  {
    title: 'Drengen og hunden',
    text: 'En dag gik en *glad dreng *ud i skoven. I en *rød taske var der *mad og *brød. Bag en stor sten *sad en lille hund. Den var ikke vild. Den var *sød og *blød. Drengen gav den en *bid. Så hørte de en *lyd. En *hvid due *stod på en *spade. Nu var det *tid til at gå hjem.',
  },
  {
    title: 'På stranden',
    text: 'Mor og Sara *bader i havet. Vandet er koldt, men Sara er *glad. Bagefter spiser de *mad på en *flad sten. Sara finder en *rød krabbe i sandet. Den går *sidelæns. Mor siger: »Pas på din *fod!« Sara har en *hvid hat på. Det er en *god dag.',
  },
  {
    title: 'Ridderen og trolden',
    text: '*Ridderen *red *ud af byen på sin *hvide hest. Han kom til en *bred *flod. Under broen *boede en trold. »Gå din vej!« råbte trolden. Men helten *smilede og gav den en kage. Så blev trolden *glad, og den *lod ham gå over broen.',
  },
];

// ---------- 3 · Rigtige ord eller vrøvl? ----------
export const RHYMES = [
  { end: '-ikke', real: ['ikke', 'stikke', 'hikke', 'nikke', 'klikke', 'slikke', 'drikke', 'prikke'], fake: ['dikke', 'bikke', 'jikke', 'fikke', 'gikke'] },
  { end: '-inde', real: ['inde', 'binde', 'finde', 'vinde', 'spinde', 'kvinde', 'blinde', 'pinde', 'minde'], fake: ['ginde', 'frinde', 'sminde', 'drinde', 'jinde'] },
  { end: '-ække', real: ['række', 'trække', 'dække', 'vække', 'smække', 'lække'], fake: ['fække', 'jække', 'nække', 'prække'] },
  { end: '-ugle', real: ['ugle', 'fugle', 'kugle', 'smugle'], fake: ['rugle', 'tugle', 'nugle', 'pugle'] },
];

// ---------- 4 · Billedkryds: find kodeordet ----------
// [emoji, ord, ledetråd, plads (0-baseret) for kodebogstavet]
export const CROSSWORDS = [
  { code: 'drage', clues: [['🐶', 'hund', 'Den siger vov.', 3], ['🦊', 'ræv', 'Et rødt dyr med en busket hale.', 0], ['🍌', 'banan', 'En gul frugt, som aber kan lide.', 1], ['🐷', 'gris', 'Den er lyserød og siger øf.', 0], ['🧼', 'sæbe', 'Du vasker hænder med den.', 3]] },
  { code: 'skole', clues: [['🧀', 'ost', 'Den er gul og har huller. Mus elsker den.', 1], ['🔔', 'klokke', 'Den ringer: ding-dong!', 0], ['🐄', 'ko', 'Den giver mælk og siger muh.', 1], ['🥛', 'mælk', 'Hvid og god i et glas.', 2], ['🍎', 'æble', 'Rød eller grøn frugt fra et træ.', 3]] },
  { code: 'sværd', clues: [['🐌', 'snegl', 'Den er langsom og har et hus på ryggen.', 0], ['🦊', 'ræv', 'Et rødt dyr med en busket hale.', 2], ['👃', 'næse', 'Du lugter med den.', 1], ['🌹', 'rose', 'En rød blomst med torne.', 0], ['🚪', 'dør', 'Du åbner den for at gå ind.', 0]] },
  { code: 'trold', clues: [['🦷', 'tand', 'Du børster den hver aften.', 0], ['🍞', 'brød', 'Du kommer smør på det.', 1], ['🧀', 'ost', 'Den er gul og har huller. Mus elsker den.', 0], ['🎈', 'ballon', 'Du puster den op til en fest.', 2], ['✋', 'hånd', 'Den har fem fingre.', 3]] },
  { code: 'krone', clues: [['🍰', 'kage', 'Den er sød, og man får den til fødselsdag.', 0], ['🐸', 'frø', 'Den er grøn og hopper.', 1], ['🐄', 'ko', 'Den giver mælk og siger muh.', 1], ['🌙', 'måne', 'Den lyser på himlen om natten.', 2], ['🍎', 'æble', 'Rød eller grøn frugt fra et træ.', 3]] },
  { code: 'helt', clues: [['🐴', 'hest', 'Du kan ride på den.', 0], ['⭐', 'stjerne', 'Den blinker på himlen om natten.', 3], ['⚽', 'bold', 'Du sparker til den.', 2], ['🌳', 'træ', 'Det har grene og blade.', 0]] },
];

// ---------- 5 · Hvad sker der? ----------
// [billede, sætning, det svære ord (står i sætningen)]
export const SCENES = [
  ['🧒🧱🏰💥', 'Emil bygger et tårn, men lillebror vælter det.', 'vælter'],
  ['👧📖🎵', 'Sara læser i et blad om musik.', 'musik'],
  ['🐕🦴', 'Hunden gnaver på et stort ben.', 'hunden'],
  ['🌧️🥾', 'Det regner, så jeg tager støvler på.', 'støvler'],
  ['👧🚲💨', 'Min søster cykler hurtigt ned ad bakken.', 'cykler'],
  ['🎂🎁', 'Vi spiser kage, fordi mor har fødselsdag.', 'fødselsdag'],
  ['👴🎣🐟', 'Morfar fanger en stor fisk i søen.', 'fanger'],
  ['⚽🥅', 'Drengene spiller fodbold i frikvarteret.', 'fodbold'],
  ['🛏️😴', 'Jeg er træt og går i seng klokken otte.', 'træt'],
  ['👩‍🏫🥞', 'Læreren bager pandekager til hele klassen.', 'pandekager'],
  ['🥋👨‍👦', 'Jonas og hans far træner karate sammen.', 'træner'],
  ['🐱🌳', 'Katten klatrer op i det høje træ.', 'klatrer'],
];

export const WARMUP_INTRO = [
  ['ulla', 'Velkommen til Læselejren! Her varmer vi op, før vi drager ud på eventyr.'],
  ['ulla', 'Her er ingen monstre. Du skal lytte, læse og finde ord – ligesom i skolen, bare sjovere.'],
  ['ulla', 'Start med de tre slags d. Det er en af de sværeste ting på dansk – selv for danske børn!'],
];

export const STATIONS = [
  { id: 'dsort', icon: '🔤', name: 'Tre slags d', desc: 'Hør ordet. Er d\'et hårdt, blødt eller stumt?' },
  { id: 'dstory', icon: '📜', name: 'Find blødt d', desc: 'Læs historien og tryk på alle ord med blødt d.' },
  { id: 'rhyme', icon: '🎭', name: 'Rigtige ord eller vrøvl?', desc: 'Find de rigtige ord i rim-familien.' },
  { id: 'cross', icon: '🧩', name: 'Billedkryds', desc: 'Stav ordene til billederne og find kodeordet.' },
  { id: 'scene', icon: '🎬', name: 'Hvad sker der?', desc: 'Byg sætningen og stav det svære ord.' },
];

// Historien delt i sætninger (til oplæsning). Deler ikke midt i en replik.
export const storySentences = st => st.text.replace(/\*/g, '').split(/(?<=[.!?]«?)\s+(?=[A-ZÆØÅ»])/);

// Alle tekster, der skal kunne læses op (bruges af tools/make_audio.mjs)
export function warmupTexts() {
  const out = [];
  for (const list of Object.values(D_WORDS)) for (const p of list) out.push(p.replace(/[[\]]/g, ''));
  for (const k of Object.values(D_KINDS)) out.push(k.ex);
  for (const c of CROSSWORDS) { out.push(c.code); for (const [, w, clue] of c.clues) out.push(w, clue); }
  for (const [, s, w] of SCENES) out.push(s, w);
  for (const st of D_STORIES) out.push(...storySentences(st));
  return out;
}
