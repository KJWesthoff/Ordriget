// Læselejren: opvarmning med lytte- og læseopgaver (tre slags d, find blødt d,
// rigtige ord eller vrøvl, billedkryds og "hvad sker der?").
import { W, H, text, sprite, heroCanvas, petCanvas, buildBattleBg, ambient, shadow, glow } from '../gfx.js';
import { h, btn, setPanel, hud, dialog, keyboard } from '../ui.js';
import { save, persist } from '../state.js';
import { music, sfx, speak, canSay, stopSpeech } from '../audio.js';
import { shuffle } from '../learn.js';
import { parseEntry } from '../data/words.js';
import { ask, correction } from '../quiz.js';
import { burst } from '../fx.js';
import { grantRewards } from '../flow.js';
import { D_KINDS, D_WORDS, D_STORIES, RHYMES, CROSSWORDS, SCENES, STATIONS, WARMUP_INTRO, storySentences } from '../data/warmup.js';

const clean = t => t.replace(/[*»«"!?.,:]/g, '');
const fill = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter(x => x != null && x !== false));
const later = ms => new Promise(r => setTimeout(r, ms));
const say = t => save.settings.voice && speak(t);
const sayBtn = (t, title = 'Hør') => (save.settings.voice && canSay(t) ? h('button', { class: 'icon-btn', onclick: () => say(t), title }, '🔊') : null);
const continueBtn = (label = 'Videre ▶') => new Promise(res => setPanelTail(btn(label, res, 'primary big')));
let tailHolder = null;
function setPanelTail(el) { if (tailHolder) tailHolder.replaceChildren(el); }

// hvilken slags d har et ord (bruges til forklaringer i historie-opgaven)
function dKind(word) {
  const w = word.toLowerCase();
  for (const [k, list] of Object.entries(D_WORDS)) if (list.some(p => p.replace(/[[\]]/g, '') === w)) return k;
  if (w.startsWith('d')) return 'hard';
  if (/[nlr]d/.test(w)) return 'silent';
  return null;
}

export class WarmupScene {
  constructor(o) { this.o = o; }
  async enter() {
    music('village');
    hud({ noMenu: true });
    this.bg = buildBattleBg('meadow');
    save.warm ||= {};
    if (!save.seen.warmup) {
      save.seen.warmup = true; persist();
      await dialog(WARMUP_INTRO);
    }
    this.hub();
  }
  exit() { stopSpeech(); }

  hub() {
    stopSpeech();
    hud({ noMenu: true });
    setPanel(
      h('div', { class: 'area-name center' }, '🔥 Læselejren'),
      h('div', { class: 'small dim center' }, 'Opvarmning: lyt, læs og find ordene'),
      h('div', { class: 'warm-list' }, STATIONS.map(s => {
        const st = save.warm[s.id];
        const stars = st ? '⭐'.repeat(st.stars) + '☆'.repeat(3 - st.stars) : '';
        return h('button', { class: 'node-card warm', onclick: () => { sfx('select'); this.play(s.id); } },
          h('div', { class: 'big-ico' }, s.icon),
          h('div', { class: 'grow' }, h('div', { class: 'node-name' }, s.name, ' ', h('span', { class: 'stars' }, stars)), h('div', { class: 'node-desc' }, s.desc)));
      })),
      btn('🗺️ Tilbage til kortet', () => this.o.onEnd(), 'act magic'),
    );
  }

  header(s, extra) {
    return h('div', { class: 'b-head' }, h('span', {}, s.icon + ' ' + s.name), extra ? h('span', {}, extra) : null);
  }

  async play(id) {
    const s = STATIONS.find(x => x.id === id);
    const st = save.warm[id] || (save.warm[id] = { plays: 0, stars: 0 });
    const r = await this[id](s, st.plays);
    st.plays++;
    const frac = r.total ? r.correct / r.total : 0;
    const stars = frac >= 0.95 ? 3 : frac >= 0.75 ? 2 : frac >= 0.5 ? 1 : 0;
    const first = stars > st.stars;
    st.stars = Math.max(st.stars, stars);
    persist();
    sfx(stars >= 2 ? 'victory' : 'coin');
    burst(W / 2, 90, '#f8b800', 20, 60);
    const xp = 6 + r.correct * 2, gold = 3 + r.correct + (first ? 10 * stars : 0);
    setPanel(
      h('div', { class: 'area-name center' }, s.icon + ' ' + s.name),
      h('div', { class: 'praise' }, '⭐'.repeat(stars) + '☆'.repeat(3 - stars)),
      h('p', { class: 'center' }, `${r.correct} af ${r.total} rigtige`),
      h('p', { class: 'center small' }, `+${xp} XP · +${gold} guld` + (first ? ' (ny rekord!)' : '')),
      btn('↻ En gang til', () => this.play(id), 'act primary'),
      btn('🔥 Tilbage til lejren', () => this.hub(), 'act'),
    );
    await grantRewards({ xp, gold });
  }

  // ---------- 1 · Tre slags d ----------
  async dsort(s) {
    const pick = k => shuffle(D_WORDS[k]).slice(0, k === 'hard' ? 3 : 4).map(p => ({ p, k }));
    let items = shuffle([...pick('hard'), ...pick('soft'), ...pick('silent')]);
    const total = items.length; let correct = 0;
    const missed = [];
    for (let n = 0; n < items.length; n++) {
      const it = items[n], retry = n >= total;
      const ok = await this.dsortOne(s, it, retry ? 'Prøv igen' : `${n + 1}/${total}`);
      if (ok && !retry) correct++;
      if (!ok && !retry) missed.push(it);
      if (n === total - 1) items = items.concat(missed);
    }
    return { correct, total };
  }
  dsortOne(s, it, prog) {
    return new Promise(resolve => {
      const word = it.p.replace(/[[\]]/g, '');
      const [pre, post] = it.p.split('[d]');
      const wordEl = h('div', { class: 'word big' }, pre, h('span', { class: 'dmark' }, 'd'), post);
      let done = false;
      const btns = Object.entries(D_KINDS).map(([k, d]) => h('button', { class: 'btn act dkind', onclick: () => choose(k, btns[Object.keys(D_KINDS).indexOf(k)]) },
        h('span', { class: 'big-ico' }, d.icon), h('span', {}, h('b', {}, d.name[0].toUpperCase() + d.name.slice(1)), h('small', {}, ' – som i ' + d.ex))));
      tailHolder = h('div');
      setPanel(this.header(s, prog),
        h('div', { class: 'q-top' }, h('div', { class: 'q-label' }, 'Hvilket d hører du?'), sayBtn(word)),
        wordEl, h('div', { class: 'actions col' }, btns), tailHolder);
      say(word);
      const choose = async (k, b) => {
        if (done) return; done = true;
        const ok = k === it.k;
        b.classList.add(ok ? 'good' : 'bad');
        if (!ok) btns[Object.keys(D_KINDS).indexOf(it.k)].classList.add('good');
        sfx(ok ? 'correct' : 'wrong');
        if (ok) { await later(650); resolve(true); return; }
        tailHolder.replaceChildren(h('div', { class: 'tip' }, `💡 "${word}" har ${D_KINDS[it.k].name}. ` + D_KINDS[it.k].tip));
        tailHolder.append(btn('Videre ▶', () => resolve(false), 'primary big'));
      };
    });
  }

  // ---------- 2 · Find blødt d i historien ----------
  dstory(s, plays) {
    return new Promise(resolve => {
      const story = D_STORIES[plays % D_STORIES.length];
      const toks = story.text.split(/\s+/).map(t => ({ t: t.replace('*', ''), soft: t.includes('*'), on: false }));
      const need = toks.filter(x => x.soft).length;
      const sentences = storySentences(story);
      let done = false;
      const area = h('div');
      const render = () => {
        const chosen = toks.filter(x => x.on).length;
        fill(area,
          this.header(s, story.title),
          h('div', { class: 'q-top' }, h('div', { class: 'q-label' }, `Tryk på alle ${need} ord med blødt d (som i "blad")`), sayBtn(sentences, 'Læs historien højt')),
          h('div', { class: 'story' }, toks.map(x => h('button', {
            class: 'tok' + (x.on ? ' on' : '') + (done ? (x.on && x.soft ? ' good' : x.on ? ' bad' : x.soft ? ' miss' : '') : ''),
            onclick: () => { if (done) return; sfx('type'); x.on = !x.on; render(); },
          }, x.t))),
          done ? null : h('div', { class: 'q-msg' }, `Valgt: ${chosen}`),
          done ? null : btn('✔ Tjek', check, 'primary big'),
          done ? feedback() : null,
        );
      };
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
      const check = () => {
        if (done) return;
        if (!toks.some(x => x.on)) { sfx('wrong'); return; }
        done = true;
        const perfect = toks.every(x => x.on === x.soft);
        sfx(perfect ? 'correct' : 'wrong');
        render();
      };
      setPanel(area);
      render();
    });
  }

  // ---------- 3 · Rigtige ord eller vrøvl? ----------
  rhyme(s, plays) {
    return new Promise(resolve => {
      const fam = RHYMES[plays % RHYMES.length];
      const items = shuffle([...shuffle(fam.real).slice(0, 6).map(t => ({ t, ok: true })), ...shuffle(fam.fake).slice(0, 4).map(t => ({ t, ok: false }))]).map(x => ({ ...x, on: false }));
      const need = items.filter(x => x.ok).length;
      let done = false;
      const area = h('div');
      const render = () => {
        fill(area,
          this.header(s, 'Rim på ' + fam.end),
          h('div', { class: 'q-top' }, h('div', { class: 'q-label' }, `Tryk på de ${need} RIGTIGE ord. Resten er vrøvleord!`)),
          h('div', { class: 'note' }, items.map(x => h('button', {
            class: 'chip' + (x.on ? ' on' : '') + (done ? (x.on === x.ok ? ' good' : ' bad') : ''),
            onclick: () => { if (done) return; sfx('type'); x.on = !x.on; render(); },
          }, x.t))),
          done ? h('p', { class: 'center' }, items.filter(x => x.on === x.ok).length + ' af ' + items.length + ' rigtige. ' + (items.some(x => x.on !== x.ok) ? 'Røde ord blev sorteret forkert.' : '')) : h('div', { class: 'q-msg' }, `Valgt: ${items.filter(x => x.on).length}`),
          done ? h('div', { class: 'tip' }, '💡 Rigtige ord: ' + items.filter(x => x.ok).map(x => x.t).join(', ') + '.') : null,
          done ? btn('Videre ▶', () => resolve({ correct: items.filter(x => x.on === x.ok).length, total: items.length }), 'primary big')
            : btn('✔ Tjek', check, 'primary big'),
        );
      };
      const check = () => {
        if (done) return;
        if (!items.some(x => x.on)) { sfx('wrong'); return; }
        done = true;
        sfx(items.every(x => x.on === x.ok) ? 'correct' : 'wrong');
        render();
      };
      setPanel(area);
      render();
    });
  }

  // ---------- 4 · Billedkryds ----------
  async cross(s, plays) {
    const cw = CROSSWORDS[plays % CROSSWORDS.length];
    const found = [];
    let correct = 0;
    for (let i = 0; i < cw.clues.length; i++) {
      const [emoji, word, clue, at] = cw.clues[i];
      const typed = await this.crossOne(s, cw, found, emoji, word, clue, at, i);
      if (typed === word) correct++;
      else await correction(parseEntry(word, 'warm'), { typed });
      found.push(word[at]);
    }
    sfx('victory');
    say(cw.code);
    setPanel(this.header(s, 'Kodeordet'),
      h('div', { class: 'emoji-big' }, cw.clues.map(c => c[0]).join(' ')),
      h('div', { class: 'sec center' }, 'Kodeordet er:'),
      h('div', { class: 'word big' }, cw.code.toUpperCase()),
      tailHolder = h('div'));
    await continueBtn();
    return { correct, total: cw.clues.length };
  }
  crossOne(s, cw, found, emoji, word, clue, at, i) {
    return new Promise(resolve => {
      let typed = '', done = false;
      const slots = h('div', { class: 'slots' });
      const msg = h('div', { class: 'q-msg' });
      const draw = st => slots.replaceChildren(...[...word].map((c, k) => h('span', {
        class: 'ls' + (k === at ? ' code' : '') + (st ? (typed[k] === c ? ' good' : ' bad') : k === typed.length ? ' cur' : ''),
      }, typed[k] || '')));
      const codeRow = h('div', { class: 'coderow' }, [...cw.code].map((c, k) => h('span', { class: 'ls code small' + (k < found.length ? ' good' : '') }, found[k] || String(k + 1))));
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
      setPanel(this.header(s, `${i + 1}/${cw.clues.length}`),
        codeRow,
        h('div', { class: 'q-top' }, h('div', { class: 'q-label' }, 'Hvad er det? Det gule felt er et bogstav i kodeordet.'), sayBtn(clue, 'Læs ledetråden')),
        h('div', { class: 'emoji-big' }, emoji),
        h('div', { class: 'sentence' }, clue),
        slots, msg, kb);
    });
  }

  // ---------- 5 · Hvad sker der? ----------
  async scene(s) {
    const picks = shuffle(SCENES).slice(0, 4);
    let correct = 0;
    for (let i = 0; i < picks.length; i++) {
      const [emoji, sentence, target] = picks[i];
      const prog = `${i + 1}/${picks.length}`;
      if (await this.buildSentence(s, prog, emoji, sentence)) correct++;
      const blanked = sentence.split(' ').map(t => (clean(t).toLowerCase() === target ? t.replace(clean(t), '___') : t)).join(' ');
      const w = parseEntry(target + ';' + blanked, 'warm');
      const r = await ask({ type: 'type', w }, { header: h('div', {}, this.header(s, prog), h('div', { class: 'emoji-big small' }, emoji)), label: 'Stav det svære ord' });
      if (r.correct) correct++;
      else await correction(w, { typed: r.typed });
    }
    return { correct, total: picks.length * 2 };
  }
  buildSentence(s, prog, emoji, sentence) {
    return new Promise(resolve => {
      const words = sentence.split(' ');
      let tiles = shuffle(words.map((t, k) => ({ t, k, used: false })));
      if (tiles.every((x, k) => x.k === k)) tiles = tiles.reverse();
      const built = [];
      let done = false;
      const area = h('div');
      const render = st => {
        fill(area,
          this.header(s, prog),
          h('div', { class: 'q-top' }, h('div', { class: 'q-label' }, 'Hvad sker der? Byg sætningen.'), sayBtn(sentence, 'Læs sætningen')),
          h('div', { class: 'emoji-big' }, emoji),
          h('div', { class: 'built' + (st ? (st === 'ok' ? ' good' : ' bad') : '') }, built.length ? built.map((x, k) => h('button', {
            class: 'wtile in', onclick: () => { if (done) return; built.splice(k, 1); x.used = false; render(); },
          }, x.t)) : h('span', { class: 'dim' }, 'Tryk på ordene i den rigtige rækkefølge')),
          h('div', { class: 'tiles' }, tiles.map(x => h('button', {
            class: 'wtile' + (x.used ? ' used' : ''), disabled: x.used ? true : null,
            onclick: () => { if (done || x.used) return; sfx('type'); x.used = true; built.push(x); render(); if (built.length === words.length) check(); },
          }, x.t))),
          st === 'bad' ? [h('div', { class: 'tip' }, '💡 Sådan: ' + sentence), btn('Videre ▶', () => resolve(false), 'primary big')] : null,
        );
      };
      const check = () => {
        done = true;
        const ok = built.map(x => x.t).join(' ') === sentence;
        sfx(ok ? 'correct' : 'wrong');
        render(ok ? 'ok' : 'bad');
        if (ok) { say(sentence); setTimeout(() => resolve(true), 1200); }
      };
      setPanel(area);
      render();
    });
  }

  draw(ctx, t) {
    ctx.drawImage(this.bg, 0, 0, W, H);
    ambient(ctx, 'meadow', t);
    // bål
    const fx = 128, fy = 150;
    glow(ctx, fx, fy - 6, 26 + Math.sin(t * 7) * 3, 'rgba(248,160,40,0.25)');
    ctx.fillStyle = '#503000'; ctx.fillRect(fx - 12, fy + 2, 24, 4); ctx.fillStyle = '#ac7c00'; ctx.fillRect(fx - 9, fy, 18, 3);
    for (let i = 0; i < 5; i++) {
      const fh = 8 + Math.round(Math.abs(Math.sin(t * 9 + i * 1.7)) * 9);
      ctx.fillStyle = i % 2 ? '#f8b800' : '#d82800';
      ctx.fillRect(fx - 8 + i * 3, fy - fh, 3, fh);
    }
    ctx.fillStyle = '#fce0a8'; ctx.fillRect(fx - 1, fy - 6 - Math.round(Math.abs(Math.sin(t * 6)) * 4), 2, 4);
    // helten og Ulla
    shadow(ctx, 84, 159, 14, 3);
    ctx.drawImage(heroCanvas(save.look), 60, 112 + Math.round(Math.sin(t * 2.5)), 48, 48);
    if (save.look.pet) { const pc = petCanvas(save.look.pet); if (pc) ctx.drawImage(pc, 40, 142 + Math.round(Math.sin(t * 5) * 2), 16, 16); }
    shadow(ctx, 176, 159, 10, 2);
    ctx.drawImage(sprite('owl'), 162, 128 + Math.round(Math.sin(t * 3) * 2), 28, 28);
    text(ctx, 'Læselejren', W / 2, 8, { size: 8, align: 'center', color: '#fce0a8' });
  }
}
