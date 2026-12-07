// Læse- og lytteopgaver (fra Læselejren), som kan bruges overalt i spillet:
// tre slags d, find blødt d, rigtige ord/vrøvl, billedkryds og byg sætningen.
// Hver funktion tager `head` (fx kamp-info) som vises øverst i panelet.
import { h, btn, setPanel, keyboard } from './ui.js';
import { save } from './state.js';
import { sfx, speak, canSay } from './audio.js';
import { shuffle } from './learn.js';
import { parseEntry } from './data/words.js';
import { correction } from './quiz.js';
import { D_KINDS, D_WORDS, D_STORIES, RHYMES, CROSSWORDS, storySentences } from './data/warmup.js';

export const clean = t => t.replace(/[*»«"!?.,:]/g, '');
export const fill = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter(x => x != null && x !== false));
const later = ms => new Promise(r => setTimeout(r, ms));
export const say = t => save.settings.voice && speak(t);
export const sayBtn = (t, title = 'Hør') => (save.settings.voice && canSay(t) ? h('button', { class: 'icon-btn', onclick: () => say(t), title }, '🔊') : null);
const hintBtn = (hint, onHint) => (hint ? h('button', { class: 'icon-btn hint', onclick: onHint, disabled: hint.count() <= 0 ? true : null }, '🪶', h('small', {}, String(hint.count()))) : null);
const top = (label, ...btns) => h('div', { class: 'q-top' }, h('div', { class: 'q-label' }, label), ...btns);

// ---------- Tilfældigt indhold ----------
export const pick = a => a[Math.floor(Math.random() * a.length)];
export function dItems(nHard, nSoft, nSilent) {
  const take = (k, n) => shuffle(D_WORDS[k]).slice(0, n).map(p => ({ p, k }));
  return shuffle([...take('hard', nHard), ...take('soft', nSoft), ...take('silent', nSilent)]);
}
export const randomDItem = () => dItems(1, 1, 1)[0];
export const randomStory = () => pick(D_STORIES);
export const randomRhyme = () => pick(RHYMES);
export const randomCrossword = () => pick(CROSSWORDS);
export const randomClue = () => pick(pick(CROSSWORDS).clues);

// hvilken slags d har et ord (bruges til forklaringer)
export function dKind(word) {
  const w = word.toLowerCase();
  for (const [k, list] of Object.entries(D_WORDS)) if (list.some(p => p.replace(/[[\]]/g, '') === w)) return k;
  if (w.startsWith('d')) return 'hard';
  if (/[nlr]d/.test(w)) return 'silent';
  return null;
}

// ---------- Tre slags d: ét ord ----------
// Svarer true/false. Ved fejl vises reglen, og man trykker "Videre".
export function askD(head, it, label = 'Hvilket d hører du?') {
  return new Promise(resolve => {
    const word = it.p.replace(/[[\]]/g, '');
    const [pre, post] = it.p.split('[d]');
    const keys = Object.keys(D_KINDS);
    let done = false;
    const tail = h('div');
    const btns = keys.map(k => {
      const d = D_KINDS[k];
      return h('button', { class: 'btn act dkind', onclick: () => choose(k) },
        h('span', { class: 'big-ico' }, d.icon), h('span', {}, h('b', {}, d.name[0].toUpperCase() + d.name.slice(1)), h('small', {}, ' – som i ' + d.ex)));
    });
    setPanel(head, top(label, sayBtn(word)),
      h('div', { class: 'word big' }, pre, h('span', { class: 'dmark' }, 'd'), post),
      h('div', { class: 'actions col' }, btns), tail);
    say(word);
    async function choose(k) {
      if (done) return; done = true;
      const ok = k === it.k;
      btns[keys.indexOf(k)].classList.add(ok ? 'good' : 'bad');
      if (!ok) btns[keys.indexOf(it.k)].classList.add('good');
      sfx(ok ? 'correct' : 'wrong');
      if (ok) { await later(650); resolve(true); return; }
      fill(tail, h('div', { class: 'tip' }, `💡 "${word}" har ${D_KINDS[it.k].name}. ` + D_KINDS[it.k].tip), btn('Videre ▶', () => resolve(false), 'primary big'));
    }
  });
}

// ---------- Find blødt d i en historie ----------
export function askStory(head, story) {
  return new Promise(resolve => {
    const toks = story.text.split(/\s+/).map(t => ({ t: t.replace('*', ''), soft: t.includes('*'), on: false }));
    const need = toks.filter(x => x.soft).length;
    let done = false;
    const area = h('div');
    const render = () => fill(area,
      head,
      top(`📜 ${story.title}: tryk på alle ${need} ord med blødt d (som i "blad")`, sayBtn(storySentences(story), 'Læs historien højt')),
      h('div', { class: 'story' }, toks.map(x => h('button', {
        class: 'tok' + (x.on ? ' on' : '') + (done ? (x.on && x.soft ? ' good' : x.on ? ' bad' : x.soft ? ' miss' : '') : ''),
        onclick: () => { if (done) return; sfx('type'); x.on = !x.on; render(); },
      }, x.t))),
      done ? feedback() : [h('div', { class: 'q-msg' }, `Valgt: ${toks.filter(x => x.on).length}`), btn('✔ Tjek', check, 'primary big')],
    );
    const feedback = () => {
      const wrong = toks.filter(x => x.on && !x.soft);
      const hits = toks.filter(x => x.on && x.soft).length;
      const notes = wrong.map(x => {
        const k = dKind(clean(x.t));
        return h('li', {}, h('b', {}, clean(x.t)), k ? ` har ${D_KINDS[k].name}` + (k === 'silent' ? ' – man siger det ikke.' : k === 'hard' ? ' – det står først.' : '.') : ' har ikke blødt d.');
      });
      return [
        h('p', { class: 'center' }, `Du fandt ${hits} af ${need}.` + (wrong.length ? ` ${wrong.length} ord var forkerte.` : '')),
        toks.some(x => x.soft && !x.on) ? h('p', { class: 'small center' }, '🟨 Gule ord havde blødt d, men blev ikke valgt.') : null,
        notes.length ? h('ul', { class: 'tip' }, notes) : null,
        h('div', { class: 'tip' }, '💡 ' + D_KINDS.soft.tip),
        btn('Videre ▶', () => resolve({ correct: Math.max(0, hits - wrong.length), total: need }), 'primary big'),
      ];
    };
    function check() {
      if (done) return;
      if (!toks.some(x => x.on)) { sfx('wrong'); return; }
      done = true;
      sfx(toks.every(x => x.on === x.soft) ? 'correct' : 'wrong');
      render();
    }
    setPanel(area);
    render();
  });
}

// ---------- Rigtige ord eller vrøvl: tryk på alle rigtige ord ----------
export function askRhyme(head, fam, nReal = 6, nFake = 4) {
  return new Promise(resolve => {
    const items = shuffle([...shuffle(fam.real).slice(0, nReal).map(t => ({ t, ok: true })), ...shuffle(fam.fake).slice(0, nFake).map(t => ({ t, ok: false }))]).map(x => ({ ...x, on: false }));
    const need = items.filter(x => x.ok).length;
    let done = false;
    const area = h('div');
    const score = () => items.filter(x => x.on === x.ok).length;
    const render = () => fill(area,
      head,
      top(`🎭 Rim på ${fam.end}: tryk på de ${need} RIGTIGE ord. Resten er vrøvleord!`),
      h('div', { class: 'note' }, items.map(x => h('button', {
        class: 'chip' + (x.on ? ' on' : '') + (done ? (x.on === x.ok ? ' good' : ' bad') : ''),
        onclick: () => { if (done) return; sfx('type'); x.on = !x.on; render(); },
      }, x.t))),
      done ? [
        h('p', { class: 'center' }, `${score()} af ${items.length} rigtige. ` + (items.some(x => x.on !== x.ok) ? 'Røde ord blev sorteret forkert.' : '')),
        h('div', { class: 'tip' }, '💡 Rigtige ord: ' + items.filter(x => x.ok).map(x => x.t).join(', ') + '.'),
        btn('Videre ▶', () => resolve({ correct: score(), total: items.length }), 'primary big'),
      ] : [h('div', { class: 'q-msg' }, `Valgt: ${items.filter(x => x.on).length}`), btn('✔ Tjek', check, 'primary big')],
    );
    function check() {
      if (done) return;
      if (!items.some(x => x.on)) { sfx('wrong'); return; }
      done = true;
      sfx(score() === items.length ? 'correct' : 'wrong');
      render();
    }
    setPanel(area);
    render();
  });
}

// ---------- Find vrøvleordet (kort udgave til kamp) ----------
export function askOdd(head, fam, label = '🎭 Ét af ordene er vrøvl. Tryk på det!') {
  return new Promise(resolve => {
    const fake = pick(fam.fake);
    const items = shuffle([...shuffle(fam.real).slice(0, 3), fake]);
    let done = false;
    const tail = h('div');
    const chips = items.map(t => h('button', { class: 'chip', onclick: () => choose(t) }, t));
    setPanel(head, top(label), h('div', { class: 'note' }, chips), tail);
    async function choose(t) {
      if (done) return; done = true;
      const ok = t === fake;
      chips[items.indexOf(t)].classList.add(ok ? 'good' : 'bad');
      if (!ok) chips[items.indexOf(fake)].classList.add('good');
      sfx(ok ? 'correct' : 'wrong');
      if (ok) { await later(650); resolve(true); return; }
      fill(tail, h('div', { class: 'tip' }, `💡 "${fake}" er ikke et rigtigt ord. "${t}" er et rigtigt ord.`), btn('Videre ▶', () => resolve(false), 'primary big'));
    }
  });
}

// ---------- Billedkryds: stav ordet til billedet ----------
// Svarer med det skrevne ord. `at` = feltet, der er med i kodeordet (eller -1).
export function askClue(head, [emoji, word, clue, at = -1], extra = null, label = 'Hvad er det? Stav ordet.') {
  return new Promise(resolve => {
    let typed = '', done = false;
    const slots = h('div', { class: 'slots' });
    const msg = h('div', { class: 'q-msg' });
    const draw = st => fill(slots, [...word].map((c, k) => h('span', {
      class: 'ls' + (k === at ? ' code' : '') + (st ? (typed[k] === c ? ' good' : ' bad') : k === typed.length ? ' cur' : ''),
    }, typed[k] || '')));
    const kb = keyboard({
      onKey: c => { if (done || typed.length >= word.length) return; typed += c; draw(); },
      onBack: () => { if (done) return; typed = typed.slice(0, -1); draw(); },
      onEnter: () => {
        if (done) return;
        if (typed.length < word.length) { msg.textContent = `Ordet har ${word.length} bogstaver 🙂`; return; }
        done = true; kb.detach(); draw(true);
        const ok = typed === word;
        sfx(ok ? 'correct' : 'wrong');
        setTimeout(() => resolve(typed), ok ? 650 : 1100);
      },
    });
    draw();
    setPanel(head, extra, top(label, sayBtn(clue, 'Læs ledetråden')),
      h('div', { class: 'emoji-big' }, emoji), h('div', { class: 'sentence' }, clue), slots, msg, kb);
  });
}

// ---------- Hele billedkrydset med kodeord ----------
// headFor(label) laver hovedet for hvert skridt. Svarer { correct, total }.
export async function playCrossword(headFor, cw) {
  const found = [];
  let correct = 0;
  for (let i = 0; i < cw.clues.length; i++) {
    const clue = cw.clues[i], [, word, , at] = clue;
    const codeRow = h('div', { class: 'coderow' }, [...cw.code].map((c, k) => h('span', { class: 'ls code small' + (k < found.length ? ' good' : '') }, found[k] || String(k + 1))));
    const typed = await askClue(headFor(`${i + 1}/${cw.clues.length}`), clue, codeRow, 'Hvad er det? Det gule felt er et bogstav i kodeordet.');
    if (typed === word) correct++;
    else await correction(parseEntry(word, 'read'), { typed });
    found.push(word[at]);
  }
  sfx('victory');
  say(cw.code);
  await new Promise(res => setPanel(headFor('Kodeordet'),
    h('div', { class: 'emoji-big' }, cw.clues.map(c => c[0]).join(' ')),
    h('div', { class: 'sec center' }, 'Kodeordet er:'),
    h('div', { class: 'word big' }, cw.code.toUpperCase()),
    btn('Videre ▶', res, 'primary big')));
  return { correct, total: cw.clues.length };
}

// ---------- Byg sætningen ----------
// o: { sentence, emoji?, decoy?: { at, text }, label?, hint? }
// decoy er et ekstra, forkert stavet ord-brik, der ligner ordet på plads `at`.
// Svarer { correct, hinted, usedDecoy }.
export function askBuild(head, o) {
  return new Promise(resolve => {
    const words = o.sentence.split(' ');
    let tiles = words.map((t, k) => ({ t, k, used: false }));
    if (o.decoy) tiles.push({ t: o.decoy.text, k: -1, used: false, decoy: true });
    tiles = shuffle(tiles);
    if (tiles.every((x, k) => x.k === k)) tiles.reverse();
    const built = [];
    let done = false, hinted = false;
    const area = h('div');
    const onHint = o.hint ? () => {
      if (done || !o.hint.use()) return;
      hinted = true;
      const d = tiles.find(x => x.decoy && !x.gone);
      if (d) { d.gone = true; d.used = true; const i = built.indexOf(d); if (i >= 0) built.splice(i, 1); }
      else {
        // ret rækkefølgen til og læg det næste rigtige ord
        let i = 0; while (i < built.length && built[i].t === words[i]) i++;
        built.splice(i).forEach(x => { x.used = false; });
        const nxt = tiles.find(x => !x.used && x.t === words[i]);
        if (nxt) { nxt.used = true; built.push(nxt); }
      }
      render();
      if (built.length === words.length) check();
    } : null;
    const render = st => fill(area,
      head,
      top(o.label || 'Hvad sker der? Byg sætningen.', sayBtn(o.sentence, 'Læs sætningen'), hintBtn(o.hint, onHint)),
      o.emoji ? h('div', { class: 'emoji-big' }, o.emoji) : null,
      o.decoy && !st ? h('div', { class: 'small dim center' }, 'Pas på! Én brik er stavet forkert.') : null,
      h('div', { class: 'built' + (st ? (st === 'ok' ? ' good' : ' bad') : '') }, built.length ? built.map((x, k) => h('button', {
        class: 'wtile in' + (st === 'bad' && x.t !== words[k] ? ' wrong' : ''), onclick: () => { if (done) return; built.splice(k, 1); x.used = false; render(); },
      }, x.t)) : h('span', { class: 'dim' }, 'Tryk på ordene i den rigtige rækkefølge')),
      h('div', { class: 'tiles' }, tiles.map(x => h('button', {
        class: 'wtile' + (x.used ? ' used' : ''), disabled: x.used ? true : null,
        onclick: () => { if (done || x.used) return; sfx('type'); x.used = true; built.push(x); render(); if (built.length === words.length) check(); },
      }, x.t))),
      st === 'bad' ? [h('div', { class: 'tip' }, '💡 Sådan: ' + o.sentence), btn('Videre ▶', () => resolve(result(false)), 'primary big')] : null,
    );
    const result = correct => ({ correct, hinted, usedDecoy: built.some(x => x.decoy) });
    function check() {
      done = true;
      const ok = built.map(x => x.t).join(' ') === o.sentence;
      sfx(ok ? 'correct' : 'wrong');
      render(ok ? 'ok' : 'bad');
      if (ok) { say(o.sentence); setTimeout(() => resolve(result(true)), 1100); }
    }
    setPanel(area);
    render();
  });
}
