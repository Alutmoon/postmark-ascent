// Postmark Ascent — input, screen flow and sound wiring.
// The engine owns the rules; render.js owns the pixels; this file owns clicks.

import { DIFFICULTIES } from './data.js';
import { newRun, enterNode, playCard, endTurn, useTonic, claimRewardCard,
  buyShopCard, buyShopKeepsake, buyShopTonic, shopRemoveCard, restHeal,
  restUpgrade, resolveMishap, leaveToMap, cardDef, runScore } from './engine.js';
import { renderApp } from './render.js';
import { sfx, toggleMute } from './audio.js';
import { Rng, randomSeedText } from './random.js';
import { stageShot } from './shots.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seedRng = new Rng(`seed-${Date.now()}`);

const state = {
  run: null,
  difficulties: DIFFICULTIES,
  difficulty: 'tradewind',
  seedText: randomSeedText(seedRng),
  paused: false, helpOpen: false, deckOpen: false,
  shopRemoving: false, restUpgrading: false, mishapRemoving: false,
  best: loadBest(),
};

function loadBest() {
  try { return JSON.parse(localStorage.getItem('postmark-best') || 'null'); }
  catch { return null; }
}
function saveBest(run) {
  const entry = { score: runScore(run), won: run.screen === 'victory', seed: run.seedText };
  if (!state.best || entry.score > state.best.score) {
    state.best = entry;
    try { localStorage.setItem('postmark-best', JSON.stringify(entry)); } catch { /* ignore */ }
  }
}

function draw() {
  app.innerHTML = renderApp(state);
  const seedInput = document.getElementById('seed-input');
  if (seedInput) {
    seedInput.addEventListener('change', () => {
      state.seedText = seedInput.value.trim() || state.seedText;
    });
  }
  // floaters fade on their own; prune them so re-renders stay clean
  if (state.run) {
    const now = Date.now();
    state.run.floaters = state.run.floaters.filter((f) => now - f.born < 1100);
  }
}

function startRun() {
  const seedInput = document.getElementById('seed-input');
  if (seedInput && seedInput.value.trim()) state.seedText = seedInput.value.trim();
  state.run = newRun(state.seedText, state.difficulty);
  state.paused = false;
  state.shopRemoving = state.restUpgrading = state.mishapRemoving = false;
  sfx.bell();
  draw();
}

function afterAction(beforeScreen) {
  const run = state.run;
  if (run && (run.screen === 'victory' || run.screen === 'defeat') && beforeScreen !== run.screen) {
    saveBest(run);
    if (run.screen === 'victory') sfx.win(); else sfx.lose();
  }
  draw();
}

function tryPlayCard(uid) {
  const run = state.run;
  const c = run.combat;
  const card = c.hand.find((x) => x.uid === uid);
  if (!card) return;
  const def = cardDef(card);
  if (def.target && c.foes.filter((f) => f.hp > 0).length > 1 && c.selected !== uid) {
    c.selected = uid;
    sfx.click();
    draw();
    return;
  }
  const before = run.screen;
  const target = c.foes.find((f) => f.hp > 0);
  const result = playCard(run, uid, target ? target.uid : null);
  if (result.ok) {
    if (def.kind === 'attack') sfx.slash();
    else if (def.kind === 'power') sfx.bell();
    else sfx.playCard();
    if (run.screen === 'reward') sfx.coin();
  } else {
    run.message = result.why === 'not enough energy'
      ? 'Not enough Energy for that card.' : run.message;
    sfx.hurt();
  }
  afterAction(before);
}

const actions = {
  'difficulty': (el) => { state.difficulty = el.dataset.id; sfx.click(); draw(); },
  'reroll-seed': () => { state.seedText = randomSeedText(seedRng); sfx.click(); draw(); },
  'start': () => startRun(),
  'again': () => { state.seedText = randomSeedText(seedRng); startRun(); },
  'to-title': () => { state.run = null; state.paused = false; sfx.click(); draw(); },
  'mute': () => { toggleMute(); draw(); },
  'help': () => { state.helpOpen = true; draw(); },
  'help-close': () => { state.helpOpen = false; draw(); },
  'pause': () => { if (state.run) { state.paused = true; draw(); } },
  'resume': () => { state.paused = false; draw(); },
  'restart-run': () => {
    const { seedText, diff } = state.run;
    state.run = newRun(seedText, diff.id);
    state.paused = false;
    draw();
  },
  'view-deck': () => { state.deckOpen = true; draw(); },
  'deck-close': () => { state.deckOpen = false; draw(); },
  'node': (el) => {
    const before = state.run.screen;
    if (enterNode(state.run, el.dataset.id)) {
      sfx.draw();
      if (state.run.screen === 'combat') sfx.thunder();
    }
    afterAction(before);
  },
  'card': (el) => tryPlayCard(Number(el.dataset.uid)),
  'foe': (el) => {
    const run = state.run;
    const c = run.combat;
    if (c && c.selected) {
      const before = run.screen;
      const result = playCard(run, c.selected, Number(el.dataset.uid));
      if (result.ok) { sfx.stamp(); if (run.screen === 'reward') sfx.coin(); }
      afterAction(before);
    }
  },
  'end-turn': () => {
    const before = state.run.screen;
    const hpBefore = state.run.hp;
    endTurn(state.run);
    if (state.run.hp < hpBefore) sfx.hurt(); else sfx.turn();
    afterAction(before);
  },
  'tonic': (el) => {
    const before = state.run.screen;
    if (useTonic(state.run, Number(el.dataset.index))) sfx.heal();
    afterAction(before);
  },
  'reward-card': (el) => { claimRewardCard(state.run, Number(el.dataset.uid)); sfx.coin(); draw(); },
  'reward-skip': () => { claimRewardCard(state.run, null); sfx.click(); draw(); },
  'shop-buy': (el) => { if (buyShopCard(state.run, Number(el.dataset.index))) sfx.coin(); draw(); },
  'shop-buy-keepsake': () => { if (buyShopKeepsake(state.run)) sfx.bell(); draw(); },
  'shop-buy-tonic': () => { if (buyShopTonic(state.run)) sfx.coin(); draw(); },
  'shop-remove': () => { state.shopRemoving = true; draw(); },
  'shop-cancel-remove': () => { state.shopRemoving = false; draw(); },
  'shop-remove-card': (el) => {
    if (shopRemoveCard(state.run, Number(el.dataset.uid))) { sfx.stamp(); state.shopRemoving = false; }
    draw();
  },
  'rest-heal': () => { restHeal(state.run); sfx.heal(); leaveToMap(state.run); draw(); },
  'rest-upgrade': () => { state.restUpgrading = true; draw(); },
  'rest-cancel': () => { state.restUpgrading = false; draw(); },
  'rest-upgrade-card': (el) => {
    if (restUpgrade(state.run, Number(el.dataset.uid))) {
      sfx.bell(); state.restUpgrading = false; leaveToMap(state.run);
    }
    draw();
  },
  'mishap-choice': (el) => {
    const outcome = resolveMishap(state.run, Number(el.dataset.index));
    if (outcome === 'choose-remove') state.mishapRemoving = true;
    else if (outcome) sfx.coin();
    draw();
  },
  'mishap-remove-card': (el) => {
    const run = state.run;
    const i = run.deck.findIndex((c) => c.uid === Number(el.dataset.uid));
    if (i >= 0) {
      const [gone] = run.deck.splice(i, 1);
      run.mishap.resolved = `The brazier takes ${gone.id.replaceAll('_', ' ')}. Your deck breathes easier.`;
      state.mishapRemoving = false;
      sfx.stamp();
    }
    draw();
  },
  'leave': () => { leaveToMap(state.run); sfx.click(); draw(); },
  'noop': () => {},
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el, event);
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { toggleMute(); draw(); return; }
  if (key === 'h') { state.helpOpen = !state.helpOpen; draw(); return; }
  if (key === 'escape') {
    if (state.helpOpen) state.helpOpen = false;
    else if (state.deckOpen) state.deckOpen = false;
    else if (state.run && state.run.combat && state.run.combat.selected) state.run.combat.selected = null;
    else if (state.run) state.paused = !state.paused;
    draw();
    return;
  }
  if (!state.run || state.paused) {
    if (key === 'enter' && !state.run) startRun();
    return;
  }
  const run = state.run;
  if (run.screen === 'combat') {
    if (key === 'e' || key === ' ') { event.preventDefault(); actions['end-turn'](); return; }
    const n = Number(key);
    if (n >= 1 && n <= 9 && run.combat.hand[n - 1]) tryPlayCard(run.combat.hand[n - 1].uid);
  } else if (key === 'enter') {
    const primary = app.querySelector('.btn.primary');
    if (primary) primary.click();
  }
});

// screenshot staging + a small debug handle for automated play-tests
const shot = params.get('shot');
if (shot) {
  state.run = stageShot(shot);
}
window.__postmark = { state, startRun, draw };
draw();
