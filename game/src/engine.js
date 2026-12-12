// Postmark Ascent engine: the run, the route map, and turn-based card combat.
// Pure state transitions — rendering lives in render.js, input in main.js.
// Every random draw comes from the run's seeded Rng, so a seed replays a run.

import { CARD_LIBRARY, STARTER_DECK, REWARD_POOL, FOE_LIBRARY, ENCOUNTERS,
  KEEPSAKES, TONICS, MISHAPS, DIFFICULTIES, ROUTE_FLOORS } from './data.js';
import { Rng } from './random.js';

let uidCounter = 1;
export function makeCard(id, upgraded = false) {
  return { uid: uidCounter++, id, upgraded };
}
export function cardDef(card) {
  const base = CARD_LIBRARY[card.id];
  return card.upgraded && base.up ? { ...base, ...base.up } : base;
}
export function cardName(card) {
  return CARD_LIBRARY[card.id].name + (card.upgraded ? '+' : '');
}

export function newRun(seedText, difficultyId) {
  const diff = DIFFICULTIES.find((d) => d.id === difficultyId) || DIFFICULTIES[1];
  const run = {
    seedText, diff, rng: new Rng(seedText),
    screen: 'map', // map | combat | reward | shop | rest | mishap | victory | defeat
    hp: 72, maxHp: 72, gold: diff.startGold,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    keepsakes: [], tonics: ['tonic_mend'],
    floor: -1, nodeId: null, map: null,
    combat: null, reward: null, shop: null, mishap: null,
    log: [], floaters: [], stats: { combats: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0 },
    message: 'Choose your first stop on the route.',
  };
  run.map = buildRoute(run.rng);
  return run;
}

// --- the route ---------------------------------------------------------------
// Floors of stops; each stop links to 1-3 stops on the next floor. The last
// floor is the Grand Censor alone. Types are dealt so every run offers a mix.
export function buildRoute(rng) {
  const floors = [];
  for (let f = 0; f < ROUTE_FLOORS; f++) {
    if (f === ROUTE_FLOORS - 1) {
      floors.push([{ id: `f${f}n0`, floor: f, type: 'boss', x: 0.5, links: [] }]);
      continue;
    }
    const count = f === 0 ? 3 : rng.int(3, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({ id: `f${f}n${i}`, floor: f, type: 'combat', x: (i + 0.5) / count, links: [] });
    }
    floors.push(nodes);
  }
  for (let f = 0; f < ROUTE_FLOORS - 1; f++) {
    const here = floors[f];
    const next = floors[f + 1];
    for (const node of here) {
      const sorted = next.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      const linkCount = next.length === 1 ? 1 : rng.int(1, Math.min(2, next.length));
      node.links = sorted.slice(0, linkCount).map((n) => n.id);
    }
    // guarantee every next-floor stop is reachable from somewhere
    for (const target of next) {
      if (!here.some((n) => n.links.includes(target.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.links.push(target.id);
      }
    }
  }
  // deal stop types: floor 0 is always a fair fight; elites live mid-route;
  // a rest stop is guaranteed before the boss.
  for (let f = 1; f < ROUTE_FLOORS - 1; f++) {
    for (const node of floors[f]) {
      const roll = rng.next();
      if (f >= 4 && f <= 9 && roll < 0.16) node.type = 'elite';
      else if (roll < 0.34) node.type = 'mishap';
      else if (roll < 0.46) node.type = 'shop';
      else if (roll < 0.58) node.type = 'rest';
      else node.type = 'combat';
    }
  }
  const preBoss = floors[ROUTE_FLOORS - 2];
  preBoss[Math.floor(preBoss.length / 2)].type = 'rest';
  if (!floors.flat().some((n) => n.type === 'shop')) floors[3][0].type = 'shop';
  if (!floors.flat().some((n) => n.type === 'elite')) floors[6][0].type = 'elite';
  return floors;
}

export function reachableNodes(run) {
  if (run.floor < 0) return run.map[0].map((n) => n.id);
  const current = run.map[run.floor].find((n) => n.id === run.nodeId);
  return current ? current.links : [];
}

export function enterNode(run, nodeId) {
  const node = run.map.flat().find((n) => n.id === nodeId);
  if (!node || !reachableNodes(run).includes(nodeId)) return false;
  run.floor = node.floor;
  run.nodeId = node.id;
  node.visited = true;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
  } else if (node.type === 'shop') {
    run.shop = buildShop(run);
    run.screen = 'shop';
    run.message = 'The floating market. Spend wisely, courier.';
  } else if (node.type === 'rest') {
    run.screen = 'rest';
    run.message = 'A waystation. Mend, or sharpen a letter.';
  } else {
    run.mishap = { ...run.rng.pick(MISHAPS), resolved: null };
    run.screen = 'mishap';
    run.message = run.mishap.title;
  }
  return true;
}

// --- combat ------------------------------------------------------------------
function encounterFor(run, type) {
  if (type === 'boss') return ENCOUNTERS.boss[0];
  if (type === 'elite') return run.rng.pick(ENCOUNTERS.elite);
  const tier = run.floor <= 3 ? 'early' : run.floor <= 7 ? 'mid' : 'late';
  return run.rng.pick(ENCOUNTERS[tier]);
}

export function startCombat(run, type) {
  const foeIds = encounterFor(run, type);
  const foes = foeIds.map((id) => {
    const def = FOE_LIBRARY[id];
    const hp = Math.round(run.rng.int(def.hp[0], def.hp[1]) * run.diff.foeHp);
    return {
      uid: uidCounter++, id, name: def.name, art: def.art, hue: def.hue,
      hp, maxHp: hp, block: 0, strength: 0, weak: 0, vuln: 0, poison: 0,
      moves: run.rng.shuffle(def.moves), moveIndex: 0, intent: null,
      elite: !!def.elite, boss: !!def.boss, flash: 0,
    };
  });
  run.combat = {
    type, foes, turn: 0, energy: 0, maxEnergy: 3, energyNext: 0,
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    playerBlock: 0, strength: 0, weak: 0, vuln: 0,
    powerBlock: 0, powerDraw: 0, firstCardFree: run.keepsakes.includes('inkwell'),
    selected: null, busy: false,
  };
  if (run.keepsakes.includes('brass_compass')) run.combat.playerBlock += 6;
  if (run.keepsakes.includes('storm_lantern')) run.combat.strength += 1;
  for (const foe of foes) rollIntent(run, foe);
  run.screen = 'combat';
  run.message = type === 'boss' ? 'The Grand Censor stamps: DENIED. Deliver anyway.'
    : type === 'elite' ? 'An elite blocks the route!'
    : 'Foes on the route! Play cards, then end your turn.';
  beginPlayerTurn(run, true);
}

function rollIntent(run, foe) {
  const move = foe.moves[foe.moveIndex % foe.moves.length];
  foe.moveIndex++;
  foe.intent = { kind: move[0], amount: move[1] || 0, times: move[2] || 1 };
}

export function intentText(run, foe) {
  const it = foe.intent;
  if (!it) return '';
  const dmg = Math.max(0, Math.floor((it.amount + foe.strength) * (foe.weak > 0 ? 0.75 : 1) * run.diff.foeDmg));
  switch (it.kind) {
    case 'attack': return `⚔ ${dmg}`;
    case 'attack_multi': return `⚔ ${dmg}×${it.times}`;
    case 'defend': return `⛨ ${it.amount}`;
    case 'buff': return `↑ +${it.amount} Str`;
    case 'debuff_weak': return `✒ Weak ${it.amount}`;
    case 'debuff_vuln': return `✒ Vuln ${it.amount}`;
    case 'poison': return `☣ Storm ${it.amount}`;
    case 'steal': return `◎ Steal ${it.amount}g`;
    default: return it.kind;
  }
}

export function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  c.playerBlock = first ? c.playerBlock : 0;
  c.energy = c.maxEnergy + c.energyNext + (first && run.keepsakes.includes('heavy_satchel') ? 1 : 0);
  c.energyNext = 0;
  if (c.powerBlock) c.playerBlock += c.powerBlock;
  const drawCount = 5 + c.powerDraw + (first && run.keepsakes.includes('pigeon_whistle') ? 1 : 0);
  drawCards(run, drawCount);
  if (c.weak > 0) c.weak = Math.max(0, c.weak - 1);
}

export function drawCards(run, count) {
  const c = run.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = run.rng.shuffle(c.discardPile);
      c.discardPile = [];
      log(run, 'Discard shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function log(run, text) {
  run.log.unshift(text);
  if (run.log.length > 7) run.log.length = 7;
}

function floater(run, side, uid, text, cls) {
  run.floaters.push({ id: uidCounter++, side, uid, text, cls, born: Date.now() });
  if (run.floaters.length > 14) run.floaters.shift();
}

function damageFoe(run, foe, raw, source) {
  if (foe.hp <= 0) return 0;
  let amount = raw;
  if (source === 'card') {
    amount += run.combat.strength;
    if (run.combat.weak > 0) amount = Math.floor(amount * 0.75);
  }
  if (foe.vuln > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(foe.block, amount);
  foe.block -= blocked;
  const dealt = amount - blocked;
  foe.hp -= dealt;
  foe.flash = Date.now();
  run.stats.damageDealt += dealt;
  floater(run, 'foe', foe.uid, dealt > 0 ? `-${dealt}` : 'blocked', dealt > 0 ? 'dmg' : 'blk');
  if (foe.hp <= 0) log(run, `${foe.name} is stamped out of the sky!`);
  return dealt;
}

function damagePlayer(run, raw) {
  const c = run.combat;
  let amount = raw;
  if (run.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(c.playerBlock, amount);
  c.playerBlock -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  floater(run, 'player', 0, dealt > 0 ? `-${dealt}` : 'blocked', dealt > 0 ? 'hurt' : 'blk');
  return dealt;
}

function applyFx(run, fx, target) {
  const c = run.combat;
  const alive = () => c.foes.filter((f) => f.hp > 0);
  let killedByThis = false;
  for (const [kind, amount] of fx) {
    switch (kind) {
      case 'dmg': if (target) { const was = target.hp; damageFoe(run, target, amount, 'card'); if (was > 0 && target.hp <= 0) killedByThis = true; } break;
      case 'dmg_all': for (const f of alive()) damageFoe(run, f, amount, 'card'); break;
      case 'dmg_random': { const pool = alive(); if (pool.length) damageFoe(run, run.rng.pick(pool), amount, 'card'); } break;
      case 'dmg_block': { const pool = alive(); if (pool.length) damageFoe(run, run.rng.pick(pool), c.playerBlock, 'card'); } break;
      case 'block': c.playerBlock += amount; floater(run, 'player', 0, `+${amount} ⛨`, 'blk'); break;
      case 'draw': drawCards(run, amount); break;
      case 'energy': c.energy += amount; break;
      case 'energy_next': c.energyNext += amount; break;
      case 'heal': run.hp = Math.min(run.maxHp, run.hp + amount); floater(run, 'player', 0, `+${amount} HP`, 'heal'); break;
      case 'strength': c.strength += amount; floater(run, 'player', 0, `+${amount} Str`, 'buff'); break;
      case 'weak': if (target) { target.weak += amount; floater(run, 'foe', target.uid, `Weak ${amount}`, 'debuff'); } break;
      case 'vuln': if (target) { target.vuln += amount; floater(run, 'foe', target.uid, `Vuln ${amount}`, 'debuff'); } break;
      case 'vuln_all': for (const f of alive()) f.vuln += amount; break;
      case 'poison': if (target) { target.poison += amount; floater(run, 'foe', target.uid, `Storm ${amount}`, 'debuff'); } break;
      case 'poison_all': for (const f of alive()) f.poison += amount; break;
      case 'power_block': c.powerBlock += amount; break;
      case 'power_draw': c.powerDraw += amount; break;
      case 'gold_on_kill': if (killedByThis) { run.gold += amount; run.stats.goldEarned += amount; log(run, `Dead letter pays ${amount} gold.`); } break;
      default: break;
    }
  }
}

export function cardCost(run, card) {
  const c = run.combat;
  if (c && c.firstCardFree) return 0;
  return cardDef(card).cost;
}

export function playCard(run, cardUid, targetUid = null) {
  const c = run.combat;
  if (!c || run.screen !== 'combat') return { ok: false, why: 'no combat' };
  const index = c.hand.findIndex((card) => card.uid === cardUid);
  if (index < 0) return { ok: false, why: 'not in hand' };
  const card = c.hand[index];
  const def = cardDef(card);
  const cost = cardCost(run, card);
  if (cost > c.energy) return { ok: false, why: 'not enough energy' };
  let target = null;
  if (def.target) {
    target = c.foes.find((f) => f.uid === targetUid && f.hp > 0) || c.foes.find((f) => f.hp > 0);
    if (!target) return { ok: false, why: 'no target' };
  }
  c.energy -= cost;
  c.firstCardFree = false;
  c.hand.splice(index, 1);
  run.stats.cardsPlayed++;
  log(run, `You play ${cardName(card)}${target ? ` on ${target.name}` : ''}.`);
  applyFx(run, def.fx, target);
  if (def.kind === 'power' || def.exhaust) c.exhaustPile.push(card);
  else c.discardPile.push(card);
  c.selected = null;
  checkCombatEnd(run);
  return { ok: true };
}

export function useTonic(run, index) {
  const id = run.tonics[index];
  if (!id || run.screen !== 'combat') return false;
  run.tonics.splice(index, 1);
  log(run, `You drink ${TONICS[id].name}.`);
  applyFx(run, TONICS[id].fx, null);
  checkCombatEnd(run);
  return true;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || run.screen !== 'combat') return;
  c.discardPile.push(...c.hand);
  c.hand = [];
  c.selected = null;
  // foes act on their shown intents
  for (const foe of c.foes) {
    if (foe.hp <= 0) continue;
    if (foe.poison > 0) {
      foe.hp -= foe.poison;
      floater(run, 'foe', foe.uid, `-${foe.poison} ☣`, 'dmg');
      foe.poison = Math.max(0, foe.poison - 1);
      if (foe.hp <= 0) { log(run, `Stormmark finishes ${foe.name}.`); continue; }
    }
    foe.block = 0;
    const it = foe.intent;
    const hit = Math.max(0, Math.floor((it.amount + foe.strength) * (foe.weak > 0 ? 0.75 : 1) * run.diff.foeDmg));
    switch (it.kind) {
      case 'attack': damagePlayer(run, hit); log(run, `${foe.name} hits you.`); break;
      case 'attack_multi': for (let i = 0; i < it.times; i++) damagePlayer(run, hit); log(run, `${foe.name} strikes ${it.times} times.`); break;
      case 'defend': foe.block += it.amount; floater(run, 'foe', foe.uid, `+${it.amount} ⛨`, 'blk'); break;
      case 'buff': foe.strength += it.amount; floater(run, 'foe', foe.uid, `+${it.amount} Str`, 'buff'); break;
      case 'debuff_weak': c.weak += it.amount; floater(run, 'player', 0, `Weak ${it.amount}`, 'debuff'); break;
      case 'debuff_vuln': run.vuln += it.amount; floater(run, 'player', 0, `Vuln ${it.amount}`, 'debuff'); break;
      case 'poison': run.hp -= it.amount; floater(run, 'player', 0, `-${it.amount} ☣`, 'hurt'); break;
      case 'steal': { const taken = Math.min(run.gold, it.amount); run.gold -= taken; floater(run, 'player', 0, `-${taken}g`, 'hurt'); } break;
      default: break;
    }
    if (foe.weak > 0) foe.weak--;
    if (foe.vuln > 0) foe.vuln--;
    rollIntent(run, foe);
    if (run.hp <= 0) break;
  }
  if (run.vuln > 0) run.vuln--;
  if (checkCombatEnd(run)) return;
  beginPlayerTurn(run);
  log(run, `Turn ${c.turn}: your move, courier.`);
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (run.hp <= 0) {
    run.hp = 0;
    run.screen = 'defeat';
    run.message = 'The satchel falls. The route forgets your name.';
    return true;
  }
  if (c && c.foes.every((f) => f.hp <= 0)) {
    run.stats.combats++;
    if (c.type === 'elite') run.stats.elites++;
    if (run.keepsakes.includes('canvas_wings')) run.hp = Math.min(run.maxHp, run.hp + 4);
    if (c.type === 'boss') {
      run.screen = 'victory';
      run.message = 'Delivered! The Grand Censor lets the mail through.';
      return true;
    }
    const gold = run.rng.int(14, 26) + (c.type === 'elite' ? 40 : 0)
      + (run.keepsakes.includes('lucky_stamp') ? 12 : 0);
    run.gold += gold;
    run.stats.goldEarned += gold;
    run.reward = {
      gold,
      cards: dealRewardCards(run, c.type === 'elite'),
      keepsake: c.type === 'elite' ? dealKeepsake(run) : null,
      tonic: run.tonics.length < 3 && run.rng.chance(0.4) ? run.rng.pick(Object.keys(TONICS)) : null,
    };
    if (run.reward.tonic) run.tonics.push(run.reward.tonic);
    run.screen = 'reward';
    run.message = 'Route cleared! Choose a card for your deck.';
    return true;
  }
  return false;
}

function dealRewardCards(run, elite) {
  const picks = [];
  const guard = new Set();
  while (picks.length < 3) {
    const roll = run.rng.next();
    const rarity = elite ? (roll < 0.45 ? 'rare' : 'uncommon')
      : roll < 0.62 ? 'common' : roll < 0.9 ? 'uncommon' : 'rare';
    const pool = REWARD_POOL.filter((id) => CARD_LIBRARY[id].rarity === rarity && !guard.has(id));
    if (!pool.length) continue;
    const id = run.rng.pick(pool);
    guard.add(id);
    picks.push(makeCard(id));
  }
  return picks;
}

function dealKeepsake(run) {
  const pool = Object.keys(KEEPSAKES).filter((id) => !run.keepsakes.includes(id));
  return pool.length ? run.rng.pick(pool) : null;
}

export function claimRewardCard(run, cardUid) {
  if (run.screen !== 'reward') return;
  if (cardUid) {
    const card = run.reward.cards.find((c) => c.uid === cardUid);
    if (card) { run.deck.push(card); log(run, `${cardName(card)} joins your deck.`); }
  }
  if (run.reward.keepsake) gainKeepsake(run, run.reward.keepsake);
  run.reward = null;
  run.combat = null;
  run.screen = 'map';
  run.message = 'Back to the route. Pick the next stop.';
}

export function gainKeepsake(run, id) {
  if (!id || run.keepsakes.includes(id)) return;
  run.keepsakes.push(id);
  if (id === 'wax_heart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  log(run, `Keepsake gained: ${KEEPSAKES[id].name}.`);
}

// --- shop, rest, mishaps ------------------------------------------------------
export function buildShop(run) {
  const cards = dealRewardCards(run, false).map((card) => ({
    card, price: { common: 48, uncommon: 78, rare: 128 }[CARD_LIBRARY[card.id].rarity] + run.rng.int(-6, 10),
    sold: false,
  }));
  const keepsakeId = dealKeepsake(run);
  return {
    cards,
    keepsake: keepsakeId ? { id: keepsakeId, price: 150, sold: false } : null,
    tonic: { id: run.rng.pick(Object.keys(TONICS)), price: 52, sold: false },
    removePrice: 75, removed: false,
  };
}

export function buyShopCard(run, index) {
  const item = run.shop.cards[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.deck.push(item.card);
  return true;
}
export function buyShopKeepsake(run) {
  const item = run.shop.keepsake;
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  gainKeepsake(run, item.id);
  return true;
}
export function buyShopTonic(run) {
  const item = run.shop.tonic;
  if (!item || item.sold || run.gold < item.price || run.tonics.length >= 3) return false;
  run.gold -= item.price;
  item.sold = true;
  run.tonics.push(item.id);
  return true;
}
export function shopRemoveCard(run, cardUid) {
  if (run.shop.removed || run.gold < run.shop.removePrice) return false;
  const i = run.deck.findIndex((c) => c.uid === cardUid);
  if (i < 0) return false;
  run.gold -= run.shop.removePrice;
  run.shop.removed = true;
  run.deck.splice(i, 1);
  return true;
}

export function restHeal(run) {
  const amount = Math.floor(run.maxHp * 0.3);
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return amount;
}
export function restUpgrade(run, cardUid) {
  const card = run.deck.find((c) => c.uid === cardUid && !c.upgraded);
  if (!card) return false;
  card.upgraded = true;
  return true;
}

export function resolveMishap(run, choiceIndex) {
  const mishap = run.mishap;
  const choice = mishap.choices[choiceIndex];
  if (!choice || mishap.resolved) return null;
  if (choice.needGold && run.gold < choice.needGold) return null;
  let outcome = '';
  switch (choice.fx) {
    case 'mishap_card_hurt': {
      run.hp = Math.max(1, run.hp - 6);
      const card = dealRewardCards(run, false)[0];
      run.deck.push(card);
      outcome = `Inside: ${cardName(card)} — now in your deck. The tube's seal burns your fingers (-6 HP).`;
      break;
    }
    case 'mishap_heal': run.hp = Math.min(run.maxHp, run.hp + 10); outcome = 'The pigeon coos, circles once, and is gone. You feel lighter (+10 HP).'; break;
    case 'mishap_heal_big': run.hp = Math.min(run.maxHp, run.hp + 14); outcome = 'You nap in the lee of the shrine (+14 HP).'; break;
    case 'mishap_heal_small': run.hp = Math.min(run.maxHp, run.hp + 6); outcome = '"Fly safe." (+6 HP)'; break;
    case 'mishap_gold': run.gold += 35; run.stats.goldEarned += 35; outcome = "A finder's fee was tucked under the twine (+35 gold)."; break;
    case 'mishap_gold_hurt': run.gold += 70; run.stats.goldEarned += 70; run.hp = Math.max(1, run.hp - 8); outcome = 'Coins! And a very rude branch (-8 HP, +70 gold).'; break;
    case 'mishap_upgrade': {
      const pool = run.deck.filter((c) => !c.upgraded);
      if (pool.length) { const card = run.rng.pick(pool); card.upgraded = true; outcome = `The shrine wind gilds ${cardName(card)}.`; }
      else outcome = 'Every letter already shines.';
      break;
    }
    case 'mishap_keepsake': {
      run.gold -= choice.needGold;
      const id = dealKeepsake(run);
      if (id) { gainKeepsake(run, id); outcome = `The shrine gives back: ${KEEPSAKES[id].name}.`; }
      else outcome = 'The shrine keeps your coins and its counsel.';
      break;
    }
    case 'mishap_remove': outcome = 'choose-remove'; break;
    case 'mishap_tonic': {
      if (run.tonics.length < 3) { const id = run.rng.pick(Object.keys(TONICS)); run.tonics.push(id); outcome = `She presses a ${TONICS[id].name} into your hand.`; }
      else outcome = 'Your tonic belt is full; she shrugs.';
      break;
    }
    default: outcome = 'You fly on. The route is long.';
  }
  mishap.resolved = outcome;
  return outcome;
}

export function leaveToMap(run) {
  run.shop = null;
  run.mishap = null;
  run.combat = null;
  run.screen = 'map';
  run.message = 'Pick the next stop on the route.';
}

export function runScore(run) {
  const base = run.floor * 120 + run.stats.combats * 90 + run.stats.elites * 250
    + run.gold * 2 + run.deck.length * 15 + (run.screen === 'victory' ? 1500 + run.hp * 10 : 0);
  return Math.round(base * run.diff.scoreMul);
}
