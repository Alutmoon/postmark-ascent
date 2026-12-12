// Postmark Ascent rendering: state -> HTML. Input is delegated in main.js via
// data-action attributes; this file never mutates the run.

import { CARD_LIBRARY, KEEPSAKES, TONICS, ROUTE_FLOORS } from './data.js';
import { cardDef, cardName, cardCost, intentText, reachableNodes, runScore } from './engine.js';
import { isMuted } from './audio.js';

export const NODE_ART = {
  combat: { icon: '⚔', label: 'FIGHT' },
  elite: { icon: '♛', label: 'ELITE' },
  shop: { icon: '◎', label: 'MARKET' },
  rest: { icon: '☾', label: 'WAYSTATION' },
  mishap: { icon: '?', label: 'MISHAP' },
  boss: { icon: '✉', label: 'GRAND CENSOR' },
};

function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

// Foe portraits: simple layered SVG shapes, one silhouette per kind of foe.
export function foeArt(kind, hue, size = 150) {
  const body = `hsl(${hue} 62% 58%)`;
  const dark = `hsl(${hue} 55% 38%)`;
  const light = `hsl(${hue} 75% 78%)`;
  const eyes = (x1, x2, y, angry = true) => `
    <circle cx="${x1}" cy="${y}" r="7" fill="#fff"/><circle cx="${x2}" cy="${y}" r="7" fill="#fff"/>
    <circle cx="${x1}" cy="${y + 1}" r="3.4" fill="#173f3a"/><circle cx="${x2}" cy="${y + 1}" r="3.4" fill="#173f3a"/>
    ${angry ? `<path d="M${x1 - 10} ${y - 13} L${x1 + 9} ${y - 6}" stroke="#173f3a" stroke-width="4" stroke-linecap="round"/>
    <path d="M${x2 + 10} ${y - 13} L${x2 - 9} ${y - 6}" stroke="#173f3a" stroke-width="4" stroke-linecap="round"/>` : ''}`;
  const mouth = (y, w = 26) => `<path d="M${75 - w / 2} ${y} Q75 ${y + 10} ${75 + w / 2} ${y}" stroke="#173f3a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  let inner = '';
  switch (kind) {
    case 'gale': inner = `<path d="M25 95 Q15 45 70 30 Q125 18 128 62 Q130 95 92 100 Q60 104 62 82 Q64 64 82 66" fill="${body}"/>
      <path d="M30 112 Q70 96 122 108" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/>${eyes(58, 94, 58)}${mouth(80, 22)}`; break;
    case 'pirate': inner = `<ellipse cx="75" cy="88" rx="46" ry="44" fill="${body}"/>
      <path d="M28 62 Q75 22 122 62 L112 70 Q75 44 38 70 Z" fill="#3a2a20"/>
      <rect x="58" y="26" width="34" height="22" rx="5" fill="#3a2a20"/><text x="75" y="43" font-size="16" text-anchor="middle" fill="#ffd9a8">✉</text>
      <circle cx="56" cy="84" r="11" fill="#173f3a"/>${eyes(94, 94, 84)}${mouth(108, 30)}`; break;
    case 'blob': inner = `<path d="M30 122 Q22 70 48 52 Q58 26 84 34 Q118 42 120 84 Q122 118 104 126 Q70 134 30 122Z" fill="${body}"/>
      <circle cx="52" cy="66" r="9" fill="${light}"/><circle cx="98" cy="96" r="7" fill="${light}"/>${eyes(60, 92, 80, false)}${mouth(102, 18)}`; break;
    case 'golem': inner = `<rect x="32" y="42" width="86" height="84" rx="12" fill="${body}"/>
      <rect x="44" y="54" width="62" height="40" rx="8" fill="${light}"/>
      <text x="75" y="84" font-size="26" text-anchor="middle" fill="${dark}" font-weight="900">✦</text>
      <rect x="18" y="62" width="16" height="48" rx="8" fill="${dark}"/><rect x="116" y="62" width="16" height="48" rx="8" fill="${dark}"/>${eyes(60, 90, 112)}`; break;
    case 'kite': inner = `<path d="M75 14 L122 66 L75 132 L28 66 Z" fill="${body}"/>
      <path d="M75 14 L75 132 M28 66 L122 66" stroke="${dark}" stroke-width="4"/>
      <path d="M75 132 q-14 12 2 16" stroke="${dark}" stroke-width="4" fill="none"/>${eyes(60, 90, 58)}${mouth(82, 20)}`; break;
    case 'hail': inner = `<path d="M75 16 L112 62 L96 126 L54 126 L38 62 Z" fill="${body}"/>
      <path d="M75 16 L75 126 M38 62 L112 62" stroke="${light}" stroke-width="4"/>${eyes(60, 90, 74)}${mouth(98, 20)}`; break;
    case 'wraith': inner = `<path d="M38 128 Q30 52 75 30 Q120 52 112 128 L96 112 L82 128 L68 112 L54 128 Z" fill="${body}" opacity=".92"/>
      <ellipse cx="58" cy="70" rx="8" ry="12" fill="#173f3a"/><ellipse cx="92" cy="70" rx="8" ry="12" fill="#173f3a"/>
      <ellipse cx="75" cy="96" rx="9" ry="13" fill="#173f3a"/>`; break;
    case 'rook': inner = `<path d="M42 126 L48 58 L34 58 L34 30 L54 30 L54 44 L66 44 L66 30 L84 30 L84 44 L96 44 L96 30 L116 30 L116 58 L102 58 L108 126 Z" fill="${body}"/>
      <text x="75" y="102" font-size="30" text-anchor="middle" fill="#fff">⚡</text>${eyes(60, 90, 70)}`; break;
    case 'postmaster': inner = `<ellipse cx="75" cy="92" rx="48" ry="42" fill="${body}"/>
      <rect x="40" y="30" width="70" height="16" rx="6" fill="#2c1e3f"/><rect x="52" y="6" width="46" height="30" rx="6" fill="#2c1e3f"/>
      <text x="75" y="28" font-size="17" text-anchor="middle" fill="#ffd9a8">♛</text>
      <path d="M52 108 Q75 122 98 108 L92 126 Q75 134 58 126Z" fill="${light}"/>${eyes(58, 92, 80)}${mouth(100, 24)}`; break;
    case 'leviathan': inner = `<path d="M14 104 Q30 52 84 44 Q132 40 138 78 Q140 104 110 110 Q136 122 118 132 Q70 142 30 128 Q8 120 14 104Z" fill="${body}"/>
      <path d="M40 58 L56 34 L66 56 M84 48 L104 28 L110 52" fill="${dark}"/>${eyes(104, 128, 76)}${mouth(98, 22)}`; break;
    case 'censor': inner = `<rect x="30" y="34" width="90" height="96" rx="14" fill="#3a1530"/>
      <rect x="42" y="48" width="66" height="52" rx="8" fill="#fdf6e3"/>
      <text x="75" y="72" font-size="15" text-anchor="middle" fill="#b02a1e" font-weight="900">DENIED</text>
      <text x="75" y="92" font-size="19" text-anchor="middle" fill="#b02a1e">✉ ✕</text>
      <path d="M30 52 L8 30 M120 52 L142 30" stroke="#3a1530" stroke-width="11" stroke-linecap="round"/>${eyes(58, 92, 116)}`; break;
    default: inner = `<circle cx="75" cy="82" r="48" fill="${body}"/>${eyes(58, 92, 74)}${mouth(98)}`;
  }
  return `<svg class="art" width="${size}" height="${size}" viewBox="0 0 150 150" role="img">${inner}</svg>`;
}

export function courierArt(size = 150) {
  return `<svg class="art" width="${size}" height="${size}" viewBox="0 0 150 150" role="img">
    <path d="M18 78 Q52 40 78 66 Q46 66 30 92Z" fill="#0e7c7b"/>
    <path d="M132 78 Q98 40 72 66 Q104 66 120 92Z" fill="#0a5c5b"/>
    <ellipse cx="75" cy="96" rx="34" ry="38" fill="#e4572e"/>
    <rect x="52" y="84" width="46" height="34" rx="7" fill="#8a5a2b"/>
    <rect x="52" y="84" width="46" height="12" rx="6" fill="#6e4520"/>
    <text x="75" y="112" font-size="17" text-anchor="middle" fill="#ffd9a8">✉</text>
    <circle cx="75" cy="52" r="24" fill="#f2c49b"/>
    <path d="M50 48 Q75 22 100 48 L104 38 Q75 14 46 38Z" fill="#0e7c7b"/>
    <rect x="44" y="44" width="62" height="8" rx="4" fill="#0a5c5b"/>
    <circle cx="66" cy="54" r="3.4" fill="#173f3a"/><circle cx="84" cy="54" r="3.4" fill="#173f3a"/>
    <path d="M66 64 Q75 70 84 64" stroke="#173f3a" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M58 132 l-6 12 M92 132 l6 12" stroke="#173f3a" stroke-width="7" stroke-linecap="round"/>
  </svg>`;
}

export function cardHtml(run, card, opts = {}) {
  const def = cardDef(card);
  const cost = opts.showCost === false ? def.cost : (run && run.combat ? cardCost(run, card) : def.cost);
  const afford = !run || !run.combat || cost <= run.combat.energy;
  const cls = ['card', `rarity-${def.rarity}`,
    opts.selected ? 'selected' : '', afford ? '' : 'unaffordable'].join(' ');
  return `<div class="${cls}" data-action="${opts.action || 'card'}" data-uid="${card.uid}"
      title="${esc(def.text)}">
    <div class="cost">${cost}</div>
    <div class="cname">${esc(cardName(card))}</div>
    <div class="cart" style="background:linear-gradient(150deg,hsl(${def.hue} 68% 62%),hsl(${def.hue} 62% 42%))">${def.art}</div>
    <div class="ckind">${def.kind} · ${def.rarity}</div>
    <div class="ctext">${esc(def.text)}</div>
    ${def.exhaust ? '<div class="exhaust-tag">EXHAUST</div>' : ''}
    ${opts.keyHint ? `<div class="key-hint">[${opts.keyHint}]</div>` : ''}
  </div>`;
}

function statusChips(list) {
  return `<div class="status-row">${list.filter((s) => s[1] > 0)
    .map((s) => `<span class="status ${s[2]}">${s[0]} ${s[1]}</span>`).join('')}</div>`;
}

function topBar(state) {
  const run = state.run;
  if (!run) {
    return `<div class="topbar"><span class="brand">✉ POSTMARK <span class="stamp-dot">ASCENT</span></span>
      <span class="spacer"></span>
      <button class="icon-btn" data-action="mute" title="Sound (M)">${isMuted() ? '🔇' : '🔊'}</button></div>`;
  }
  const keeps = run.keepsakes.map((id) =>
    `<span class="keepsake" title="${esc(KEEPSAKES[id].name)} — ${esc(KEEPSAKES[id].text)}">${KEEPSAKES[id].art}</span>`).join('');
  return `<div class="topbar">
    <span class="brand">✉ POSTMARK <span class="stamp-dot">ASCENT</span></span>
    <span class="pill hp" title="Health">♥ ${run.hp}/${run.maxHp}</span>
    <span class="pill gold" title="Gold">◎ ${run.gold}</span>
    <span class="pill" title="Route progress">⌖ Stop ${Math.max(0, run.floor + 1)}/${ROUTE_FLOORS}</span>
    <button class="pill" data-action="view-deck" title="View your deck">▦ Deck ${run.deck.length}</button>
    <span class="keepsakes">${keeps}</span>
    <span class="spacer"></span>
    <span class="pill" title="Run seed · difficulty">${esc(run.seedText)} · ${run.diff.name}</span>
    <button class="icon-btn" data-action="help" title="How to play (H)">?</button>
    <button class="icon-btn" data-action="mute" title="Sound (M)">${isMuted() ? '🔇' : '🔊'}</button>
    <button class="icon-btn" data-action="pause" title="Pause (Esc)">⏸</button>
  </div>`;
}

function titleScreen(state) {
  const diffs = state.difficulties.map((d) => `
    <div class="diff-card ${state.difficulty === d.id ? 'sel' : ''}" data-action="difficulty" data-id="${d.id}">
      <h3>${d.name}</h3><p>${d.blurb}</p><p>Start gold ${d.startGold} · score ×${d.scoreMul}</p>
    </div>`).join('');
  const best = state.best ? `<div class="seed-line">Best run: <b>${state.best.score}</b> pts
    ${state.best.won ? '· delivered ✉' : ''} · seed ${esc(state.best.seed)}</div>` : '';
  return `<div class="title-wrap">
    <div class="postmark">SKY POST<br>✉<br>EST. TODAY</div>
    <div class="game-title">POSTMARK ASCENT</div>
    <div class="game-sub">One courier, one satchel of cards, thirteen stops of storm and
      parcel pirates between you and the Grand Censor. Build your deck as you climb —
      every letter you keep is a choice the wind will test.</div>
    <div class="diff-row">${diffs}</div>
    <button class="btn primary big" data-action="start">▶ Start the route</button>
    <div class="seed-line">Seed <input id="seed-input" value="${esc(state.seedText)}" maxlength="32">
      <button class="pill" data-action="reroll-seed">↻ new seed</button></div>
    <div class="howto"><span>🖱 Click a stop, click a card, click a foe</span>
      <span><kbd>1</kbd>–<kbd>9</kbd> play card</span><span><kbd>E</kbd> end turn</span>
      <span><kbd>Esc</kbd> pause</span><span><kbd>M</kbd> mute</span></div>
    ${best}
  </div>`;
}

function mapScreen(run) {
  const reach = new Set(reachableNodes(run));
  const floors = run.map.length;
  const pos = (node) => ({ x: node.x * 100, y: 96 - (node.floor / (floors - 1)) * 92 });
  let edges = '';
  for (const floor of run.map) for (const node of floor) {
    const a = pos(node);
    for (const linkId of node.links) {
      const target = run.map.flat().find((n) => n.id === linkId);
      const b = pos(target);
      const hot = node.id === run.nodeId || (run.floor < 0 && node.floor === 0);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        stroke="${hot ? '#e4572e' : '#0e7c7b'}" stroke-width="${hot ? 0.55 : 0.35}"
        stroke-dasharray="1.6 1.2" opacity="${hot ? 0.95 : 0.55}"/>`;
    }
  }
  const nodes = run.map.flat().map((node) => {
    const p = pos(node);
    const art = NODE_ART[node.type];
    const cls = ['map-node', node.type,
      node.id === run.nodeId ? 'current' : node.visited ? 'visited' : '',
      reach.has(node.id) ? 'reachable' : 'locked'].join(' ');
    return `<div class="${cls}" style="left:${p.x}%;top:${p.y}%"
      ${reach.has(node.id) ? `data-action="node" data-id="${node.id}"` : ''}
      title="${art.label}">${art.icon}<span class="node-label">${art.label}</span></div>`;
  }).join('');
  return `<div class="banner">🗺 The route — ${ROUTE_FLOORS} stops to the Grand Censor</div>
    <div class="objective">${esc(run.message)} Glowing stops are reachable; dashed lines show the road ahead.</div>
    <div class="map-wrap">
      <div class="route-map"><svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges}</svg>${nodes}</div>
      <div class="map-legend"><span>⚔ Fight</span><span>♛ Elite (keepsake!)</span><span>◎ Market</span>
        <span>☾ Waystation (heal / upgrade)</span><span>? Mishap</span><span>✉ Boss — win the run</span></div>
    </div>`;
}

function routeStrip(run) {
  const dots = run.map.map((floor, i) => {
    const type = floor[0].type === 'boss' ? 'boss' : '';
    const cls = i < run.floor ? 'done' : i === run.floor ? 'now' : '';
    return `<span class="dot ${cls} ${type}" title="Stop ${i + 1}"></span>`;
  }).join('');
  return `<div class="route-strip" title="Route progress">ROUTE ${dots} ✉</div>`;
}

function combatScreen(run) {
  const c = run.combat;
  const selected = c.hand.find((card) => card.uid === c.selected);
  const needTarget = selected && cardDef(selected).target;
  const foes = c.foes.map((foe) => {
    const calm = !foe.intent.kind.startsWith('attack');
    const floaters = run.floaters.filter((f) => f.side === 'foe' && f.uid === foe.uid)
      .map((f) => `<span class="floater ${f.cls}" style="left:38%;top:6%">${esc(f.text)}</span>`).join('');
    return `<div class="foe ${foe.hp <= 0 ? 'dead' : ''} ${needTarget && foe.hp > 0 ? 'targetable' : ''}
        ${Date.now() - foe.flash < 340 ? 'flash' : ''}" data-action="foe" data-uid="${foe.uid}">
      ${foe.hp > 0 ? `<div class="intent ${calm ? 'calm' : ''}" title="Intent: what this foe will do when you end your turn">${intentText(run, foe)}</div>` : ''}
      ${foeArt(foe.art, foe.hue, foe.boss ? 190 : 152)}
      ${floaters}
      <div class="nameplate"><div class="fname">${esc(foe.name)}${foe.elite ? ' ♛' : ''}</div>
        <div class="hpbar"><div class="fill" style="width:${Math.max(0, foe.hp / foe.maxHp * 100)}%"></div>
        <div class="hptext">♥ ${Math.max(0, foe.hp)}/${foe.maxHp}</div></div>
        ${statusChips([['⛨', foe.block, 'block'], ['Str', foe.strength, 'buff'],
          ['Weak', foe.weak, 'debuff'], ['Vuln', foe.vuln, 'debuff'], ['☣ Storm', foe.poison, 'poison']])}
      </div></div>`;
  }).join('');
  const playerFloaters = run.floaters.filter((f) => f.side === 'player')
    .map((f) => `<span class="floater ${f.cls}" style="left:34%;top:2%">${esc(f.text)}</span>`).join('');
  const hand = c.hand.map((card, i) => cardHtml(run, card,
    { selected: card.uid === c.selected, keyHint: i + 1 })).join('');
  const tonics = [0, 1, 2].map((i) => {
    const id = run.tonics[i];
    return id
      ? `<button class="tonic" data-action="tonic" data-index="${i}" title="${esc(TONICS[id].name)} — ${esc(TONICS[id].text)}">${TONICS[id].art}</button>`
      : '<div class="tonic empty"></div>';
  }).join('');
  const logLines = run.log.slice(0, 5).map((l) => `<div>${esc(l)}</div>`).join('');
  return `<div class="banner">${needTarget ? '🎯 Choose a foe for ' + esc(cardName(selected)) + ' — or click the card again to cancel'
      : esc(run.message)}</div>
  <div class="objective">Objective: clear the stop, grow your deck, deliver the mail at stop ${ROUTE_FLOORS}. Intents show what each foe does next.</div>
  <div class="arena">
    <div class="combat-log">${logLines || '<div>The wind holds its breath…</div>'}</div>
    ${routeStrip(run)}
    <div class="island courier">${courierArt(158)}${playerFloaters}
      <div class="nameplate"><div class="fname">You, the Courier</div>
        <div class="hpbar"><div class="fill" style="width:${run.hp / run.maxHp * 100}%"></div>
        <div class="hptext">♥ ${run.hp}/${run.maxHp}</div></div>
        ${statusChips([['⛨', c.playerBlock, 'block'], ['Str', c.strength, 'buff'],
          ['Weak', c.weak, 'debuff'], ['Vuln', run.vuln, 'debuff'],
          ['⛨/turn', c.powerBlock, 'buff'], ['+draw', c.powerDraw, 'buff']])}
      </div></div>
    <div class="foes">${foes}</div>
  </div>
  <div class="hand-zone">
    <div class="pile"><div class="stack" title="Draw pile">${c.drawPile.length}</div>DECK</div>
    <div class="energy-orb" title="Energy: spend it on cards, refills each turn">
      <div class="num">${c.energy}/${c.maxEnergy}</div><div class="lbl">ENERGY</div></div>
    <div class="hand">${hand || '<div class="objective">Hand empty — end your turn.</div>'}</div>
    <div class="tonics">${tonics}<div class="pile">TONICS</div></div>
    <div class="pile discard"><div class="stack" title="Discard pile">${c.discardPile.length}</div>DISCARD</div>
    <div class="pile exhaust"><div class="stack" title="Exhausted cards">${c.exhaustPile.length}</div>EXHAUST</div>
    <div class="end-turn"><div class="turn-label">TURN ${c.turn}</div>
      <button class="btn primary" data-action="end-turn">End turn ➤</button></div>
  </div>`;
}

function rewardScreen(run) {
  const r = run.reward;
  const cards = r.cards.map((card) => cardHtml(run, card, { action: 'reward-card', showCost: false })).join('');
  const extras = [
    `<span class="pill gold">◎ +${r.gold} gold</span>`,
    r.keepsake ? `<span class="pill">Keepsake: ${KEEPSAKES[r.keepsake].art} ${esc(KEEPSAKES[r.keepsake].name)} — ${esc(KEEPSAKES[r.keepsake].text)}</span>` : '',
    r.tonic ? `<span class="pill">Tonic: ${TONICS[r.tonic].art} ${esc(TONICS[r.tonic].name)}</span>` : '',
  ].join(' ');
  return `<div class="panel-wrap"><div class="panel">
    <div class="big-art">✉</div><h2>Route cleared!</h2>
    <p>${extras}</p><p style="margin:8px 0 14px">Add one card to your deck — or skip and keep it lean.</p>
    <div class="card-row">${cards}</div>
    <p style="margin-top:16px"><button class="btn" data-action="reward-skip">Skip — keep the deck lean</button></p>
  </div></div>`;
}

function shopScreen(state) {
  const run = state.run;
  const shop = run.shop;
  if (state.shopRemoving) {
    const cards = run.deck.map((card) => cardHtml(run, card, { action: 'shop-remove-card', showCost: false })).join('');
    return `<div class="panel-wrap"><div class="panel"><h2>Burn a letter</h2>
      <p>Choose a card to remove forever (${shop.removePrice} gold). Thinner decks draw their best cards more often.</p>
      <div class="deck-grid">${cards}</div>
      <p><button class="btn" data-action="shop-cancel-remove">Never mind</button></p></div></div>`;
  }
  const cards = shop.cards.map((item, i) => `<div class="shop-item ${item.sold ? 'sold' : ''}">
    ${cardHtml(run, item.card, { action: 'shop-card', showCost: false })}
    <div class="price-tag">◎ ${item.price} gold</div>
    <button class="btn teal" data-action="shop-buy" data-index="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>Buy</button></div>`).join('');
  const keep = shop.keepsake ? `<div class="shop-item ${shop.keepsake.sold ? 'sold' : ''}">
    <div class="card rarity-rare" style="cursor:default"><div class="cname">${esc(KEEPSAKES[shop.keepsake.id].name)}</div>
    <div class="cart" style="background:linear-gradient(150deg,#e9a13b,#b02a1e)">${KEEPSAKES[shop.keepsake.id].art}</div>
    <div class="ckind">keepsake</div><div class="ctext">${esc(KEEPSAKES[shop.keepsake.id].text)}</div></div>
    <div class="price-tag">◎ ${shop.keepsake.price} gold</div>
    <button class="btn teal" data-action="shop-buy-keepsake" ${shop.keepsake.sold || run.gold < shop.keepsake.price ? 'disabled' : ''}>Buy</button></div>` : '';
  const tonic = `<div class="shop-item ${shop.tonic.sold ? 'sold' : ''}">
    <div class="card" style="cursor:default"><div class="cname">${esc(TONICS[shop.tonic.id].name)}</div>
    <div class="cart" style="background:linear-gradient(150deg,#9b7ede,#5b3ea8)">${TONICS[shop.tonic.id].art}</div>
    <div class="ckind">tonic</div><div class="ctext">${esc(TONICS[shop.tonic.id].text)}</div></div>
    <div class="price-tag">◎ ${shop.tonic.price} gold</div>
    <button class="btn teal" data-action="shop-buy-tonic" ${shop.tonic.sold || run.gold < shop.tonic.price || run.tonics.length >= 3 ? 'disabled' : ''}>Buy</button></div>`;
  return `<div class="panel-wrap"><div class="panel">
    <h2>◎ The Floating Market</h2>
    <p>You have <b>${run.gold} gold</b>. Cards, a keepsake, a tonic — and the brazier for letters you'd rather forget.</p>
    <div class="card-row" style="margin-top:12px">${cards}${keep}${tonic}</div>
    <p style="margin-top:16px; display:flex; gap:10px; justify-content:center">
      <button class="btn" data-action="shop-remove" ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>
        🔥 Remove a card (${shop.removePrice}g)</button>
      <button class="btn primary" data-action="leave">Leave ➤</button></p>
  </div></div>`;
}

function restScreen(state) {
  const run = state.run;
  if (state.restUpgrading) {
    const cards = run.deck.map((card) => cardHtml(run, card,
      { action: card.upgraded ? 'noop' : 'rest-upgrade-card', showCost: false })).join('');
    return `<div class="panel-wrap"><div class="panel"><h2>Sharpen a letter</h2>
      <p>Choose a card to upgrade permanently (upgraded cards show a +).</p>
      <div class="deck-grid">${cards}</div>
      <p><button class="btn" data-action="rest-cancel">Never mind</button></p></div></div>`;
  }
  const heal = Math.floor(run.maxHp * 0.3);
  return `<div class="panel-wrap"><div class="panel">
    <div class="big-art">☾</div><h2>The Waystation</h2>
    <p>A kettle, a cot, a whetstone for paper. The route waits — but only for one kindness.</p>
    <div class="choice-col" style="margin:16px auto 0">
      <button class="btn choice-btn" data-action="rest-heal"><span>🛏 Rest</span><small>Heal ${heal} HP (${run.hp}/${run.maxHp})</small></button>
      <button class="btn choice-btn" data-action="rest-upgrade"><span>✒ Sharpen</span><small>Upgrade a card forever</small></button>
    </div></div></div>`;
}

function mishapScreen(state) {
  const run = state.run;
  const m = run.mishap;
  if (state.mishapRemoving) {
    const cards = run.deck.map((card) => cardHtml(run, card, { action: 'mishap-remove-card', showCost: false })).join('');
    return `<div class="panel-wrap"><div class="panel"><h2>Burn a letter</h2>
      <p>Choose a card to remove from your deck forever.</p>
      <div class="deck-grid">${cards}</div></div></div>`;
  }
  if (m.resolved && m.resolved !== 'choose-remove') {
    return `<div class="panel-wrap"><div class="panel">
      <div class="big-art">${m.art}</div><h2>${esc(m.title)}</h2><p>${esc(m.resolved)}</p>
      <p style="margin-top:16px"><button class="btn primary" data-action="leave">Fly on ➤</button></p>
    </div></div>`;
  }
  const choices = m.choices.map((choice, i) => `
    <button class="btn choice-btn" data-action="mishap-choice" data-index="${i}"
      ${choice.needGold && run.gold < choice.needGold ? 'disabled' : ''}>
      <span>${esc(choice.label)}</span><small>${esc(choice.hint)}</small></button>`).join('');
  return `<div class="panel-wrap"><div class="panel">
    <div class="big-art">${m.art}</div><h2>${esc(m.title)}</h2><p>${esc(m.body)}</p>
    <div class="choice-col" style="margin:16px auto 0">${choices}</div>
  </div></div>`;
}

function endScreen(run, won) {
  const deckList = run.deck.map((card) => cardName(card)).join(' · ');
  return `<div class="panel-wrap"><div class="panel">
    <div class="big-art">${won ? '✉★' : '☁'}</div>
    <h2>${won ? 'Delivered!' : 'The satchel falls…'}</h2>
    <p>${won ? 'The Grand Censor stamps your route APPROVED and the sky post sings.'
             : `You reached stop ${run.floor + 1} of ${ROUTE_FLOORS}. The wind keeps your letters.`}</p>
    <div class="stats-row" style="margin:16px 0">
      <div class="stat-box"><div class="v">${runScore(run)}</div><div class="k">Score</div></div>
      <div class="stat-box"><div class="v">${run.floor + 1}/${ROUTE_FLOORS}</div><div class="k">Stops</div></div>
      <div class="stat-box"><div class="v">${run.stats.combats}</div><div class="k">Fights won</div></div>
      <div class="stat-box"><div class="v">${run.stats.cardsPlayed}</div><div class="k">Cards played</div></div>
      <div class="stat-box"><div class="v">${run.deck.length}</div><div class="k">Deck size</div></div>
      <div class="stat-box"><div class="v">${run.keepsakes.length}</div><div class="k">Keepsakes</div></div>
    </div>
    <p style="font-size:13px">Seed <b>${esc(run.seedText)}</b> · ${run.diff.name}<br>Final deck: ${esc(deckList)}</p>
    <p style="margin-top:16px; display:flex; gap:10px; justify-content:center">
      <button class="btn primary big" data-action="again">↻ New route</button>
      <button class="btn big" data-action="to-title">Title</button></p>
  </div></div>`;
}

function overlays(state) {
  let html = '';
  if (state.paused) {
    html += `<div class="overlay"><div class="panel"><h2>⏸ Paused</h2>
      <p>The wind waits with you.</p>
      <div class="choice-col" style="margin:16px auto 0">
        <button class="btn primary" data-action="resume">▶ Resume</button>
        <button class="btn" data-action="restart-run">↻ Restart this seed</button>
        <button class="btn" data-action="to-title">Abandon run → title</button>
      </div></div></div>`;
  }
  if (state.helpOpen) {
    html += `<div class="overlay"><div class="panel" style="max-width:640px"><h2>How to deliver</h2>
      <div class="help-grid">
        <p>🗺 <b>The route:</b> 13 stops of branching paths. Fights grow your deck, elites drop keepsakes,
        markets sell power, waystations heal or upgrade, mishaps gamble. Stop 13 is the Grand Censor.</p>
        <p>⚔ <b>Combat:</b> you have <b>3 Energy</b> a turn and draw 5 cards. Click a card (or press
        <kbd>1</kbd>–<kbd>9</kbd>); targeted cards then ask you to click a foe. <kbd>E</kbd> ends the turn.</p>
        <p>🎯 <b>Intents:</b> the badge over each foe is exactly what it will do when your turn ends —
        block the big hits, race the buffs, punish the debuffs.</p>
        <p>⛨ <b>Block</b> soaks damage and fades at your next turn. <b>Weak</b> cuts attack damage by 25%,
        <b>Vulnerable</b> raises damage taken by 50%, <b>Stormmark ☣</b> ticks down each foe turn,
        <b>Strength</b> adds to every hit.</p>
        <p>▦ <b>Deckbuilding:</b> a lean deck draws its best cards more often. Skipping rewards and
        burning starter cards at markets is often the strongest play.</p>
      </div>
      <p style="margin-top:14px"><button class="btn primary" data-action="help-close">Got it</button></p>
    </div></div>`;
  }
  if (state.deckOpen && state.run) {
    const cards = state.run.deck.slice()
      .sort((a, b) => CARD_LIBRARY[a.id].name.localeCompare(CARD_LIBRARY[b.id].name))
      .map((card) => cardHtml(state.run, card, { action: 'noop', showCost: false })).join('');
    html += `<div class="overlay"><div class="panel" style="max-width:980px">
      <h2>▦ Your deck (${state.run.deck.length} cards)</h2>
      <div class="deck-grid">${cards}</div>
      <p><button class="btn primary" data-action="deck-close">Close</button></p></div></div>`;
  }
  return html;
}

export function renderApp(state) {
  let body = '';
  if (!state.run) body = titleScreen(state);
  else {
    switch (state.run.screen) {
      case 'map': body = mapScreen(state.run); break;
      case 'combat': body = combatScreen(state.run); break;
      case 'reward': body = rewardScreen(state.run); break;
      case 'shop': body = shopScreen(state); break;
      case 'rest': body = restScreen(state); break;
      case 'mishap': body = mishapScreen(state); break;
      case 'victory': body = endScreen(state.run, true); break;
      case 'defeat': body = endScreen(state.run, false); break;
      default: body = mapScreen(state.run);
    }
  }
  return `<div class="clouds"></div>${topBar(state)}<div class="stage">${body}</div>${overlays(state)}`;
}
