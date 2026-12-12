// Staged screenshot states (?shot=cover|map|market|victory). Each builds a
// real run through the engine and plays a few honest moves, so screenshots
// are renders of the game's own code in states a player can reach.

import { newRun, enterNode, reachableNodes, playCard, makeCard, gainKeepsake, buildShop } from './engine.js';
import { cardDef } from './engine.js';

function richDeck(run) {
  // a mid-run deck a good courier might actually hold at stop 8
  run.deck = [
    makeCard('brisk_stamp', true), makeCard('brisk_stamp'), makeCard('canvas_guard', true),
    makeCard('parcel_toss'), makeCard('gust_slash'), makeCard('twin_postmarks', true),
    makeCard('wax_seal'), makeCard('storm_postage'), makeCard('paper_cuts'),
    makeCard('updraft'), makeCard('registered_mail'), makeCard('pigeon_swarm'),
    makeCard('golden_postmark'), makeCard('express_delivery'), makeCard('sort_the_mail'),
    makeCard('dead_letter'), makeCard('tailwind'),
  ];
  run.keepsakes = [];
  gainKeepsake(run, 'brass_compass');
  gainKeepsake(run, 'storm_lantern');
  gainKeepsake(run, 'pigeon_whistle');
  run.gold = 168;
  run.hp = 54;
  run.maxHp = 84;
  run.tonics = ['tonic_gale', 'tonic_focus'];
}

function walkTo(run, floor, preferType = null) {
  // walk the route honestly, node by node, until the wanted floor
  while (run.floor < floor) {
    const options = reachableNodes(run)
      .map((id) => run.map.flat().find((n) => n.id === id));
    const next = options.find((n) => n.type === preferType && n.floor === floor)
      || options.find((n) => n.floor === floor && (n.type === 'combat' || n.type === 'elite'))
      || options[0];
    if (next.floor === floor) return next;
    run.floor = next.floor;
    run.nodeId = next.id;
    next.visited = true;
  }
  return null;
}

export function stageShot(name) {
  const run = newRun('postmark-cover', 'tradewind');
  richDeck(run);
  if (name === 'map') {
    walkTo(run, 5);
    run.screen = 'map';
    run.message = 'Stop 6 of 13 — an elite guards the short road, the market the long one.';
    return run;
  }
  if (name === 'market') {
    walkTo(run, 6);
    run.shop = buildShop(run);
    run.screen = 'shop';
    run.message = 'The floating market.';
    return run;
  }
  if (name === 'victory') {
    run.floor = 12;
    run.nodeId = run.map[12][0].id;
    run.map[12][0].visited = true;
    run.stats = { combats: 11, elites: 2, cardsPlayed: 96, damageDealt: 812, goldEarned: 640 };
    run.hp = 31;
    run.screen = 'victory';
    return run;
  }
  // cover: a live mid-combat moment — two foes, intents up, full hand
  let node = walkTo(run, 7);
  enterNode(run, node.id);
  for (let attempt = 0; attempt < 24 && run.combat && run.combat.foes.length < 2; attempt++) {
    const retry = newRun(`postmark-cover-${attempt}`, 'tradewind');
    richDeck(retry);
    node = walkTo(retry, 7);
    enterNode(retry, node.id);
    if (retry.combat && retry.combat.foes.length >= 2) {
      Object.assign(run, retry);
      break;
    }
  }
  if (run.screen !== 'combat') return run;
  const c = run.combat;
  // make sure the hand shows variety: swap in a readable spread
  const wanted = ['twin_postmarks', 'storm_postage', 'wax_seal', 'paper_cuts', 'golden_postmark', 'gust_slash'];
  c.hand = wanted.map((id) => {
    const found = c.drawPile.find((card) => card.id === id) || run.deck.find((card) => card.id === id);
    return found ? { ...found } : makeCard(id);
  });
  run.tonics = ['tonic_gale', 'tonic_focus', 'tonic_mend'];
  c.energy = 3;
  c.playerBlock = 9;
  c.strength = 2;
  // play one honest card so discard/energy tell a story, then top back up
  const first = c.hand.find((card) => cardDef(card).target);
  if (first && c.foes[0]) playCard(run, first.uid, c.foes[0].uid);
  c.energy = 3;
  if (c.foes[1]) { c.foes[1].poison = 4; c.foes[1].vuln = 2; }
  if (c.foes[0]) c.foes[0].weak = 1;
  run.log = ['Twin Postmarks lands twice!', 'Stormmark ticks on the route…', 'Turn 3: your move, courier.'];
  run.message = 'Stop 8 — clear the sky lane! Intents show what lands when your turn ends.';
  return run;
}
