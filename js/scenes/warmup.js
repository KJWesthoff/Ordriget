// Læselejren: opvarmning med lytte- og læseopgaver (tre slags d, find blødt d,
// rigtige ord eller vrøvl, billedkryds og "hvad sker der?").
import { W, H, text, sprite, heroCanvas, petCanvas, buildBattleBg, ambient, shadow, glow } from '../gfx.js';
import { h, btn, setPanel, hud, dialog } from '../ui.js';
import { save, persist } from '../state.js';
import { music, sfx, stopSpeech } from '../audio.js';
import { shuffle } from '../learn.js';
import { parseEntry } from '../data/words.js';
import { ask, correction } from '../quiz.js';
import { burst } from '../fx.js';
import { grantRewards } from '../flow.js';
import { clean, dItems, askD, askStory, askRhyme, askBuild, playCrossword } from '../reading.js';
import { D_STORIES, RHYMES, CROSSWORDS, SCENES, STATIONS, WARMUP_INTRO } from '../data/warmup.js';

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
    let items = dItems(3, 4, 4);
    const total = items.length, missed = [];
    let correct = 0;
    for (let n = 0; n < items.length; n++) {
      const retry = n >= total;
      const ok = await askD(this.header(s, retry ? 'Prøv igen' : `${n + 1}/${total}`), items[n]);
      if (!retry) { if (ok) correct++; else missed.push(items[n]); }
      if (n === total - 1) items = items.concat(missed);
    }
    return { correct, total };
  }

  // ---------- 2 · Find blødt d i historien ----------
  dstory(s, plays) { return askStory(this.header(s), D_STORIES[plays % D_STORIES.length]); }

  // ---------- 3 · Rigtige ord eller vrøvl? ----------
  rhyme(s, plays) { return askRhyme(this.header(s), RHYMES[plays % RHYMES.length]); }

  // ---------- 4 · Billedkryds ----------
  cross(s, plays) { return playCrossword(cw => this.header(s, cw), CROSSWORDS[plays % CROSSWORDS.length]); }

  // ---------- 5 · Hvad sker der? ----------
  async scene(s) {
    const picks = shuffle(SCENES).slice(0, 4);
    let correct = 0;
    for (let i = 0; i < picks.length; i++) {
      const [emoji, sentence, target] = picks[i];
      const prog = `${i + 1}/${picks.length}`;
      if ((await askBuild(this.header(s, prog), { emoji, sentence })).correct) correct++;
      const blanked = sentence.split(' ').map(t => (clean(t).toLowerCase() === target ? t.replace(clean(t), '___') : t)).join(' ');
      const w = parseEntry(target + ';' + blanked, 'warm');
      const r = await ask({ type: 'type', w }, { header: h('div', {}, this.header(s, prog), h('div', { class: 'emoji-big small' }, emoji)), label: 'Stav det svære ord' });
      if (r.correct) correct++;
      else await correction(w, { typed: r.typed });
    }
    return { correct, total: picks.length * 2 };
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
