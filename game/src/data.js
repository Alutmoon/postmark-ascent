// Postmark Ascent — every card, foe, keepsake, tonic and mishap in the sky post.
// A card is data: cost, kind, rarity, a target flag and a list of effects the
// combat engine interprets. `up` overrides fields when the card is upgraded.

export const CARD_LIBRARY = {
  // --- the starting satchel -------------------------------------------------
  brisk_stamp: { name: 'Brisk Stamp', cost: 1, kind: 'attack', rarity: 'starter', target: true,
    art: '✦', hue: 14, text: 'Deal 6 damage.', fx: [['dmg', 6]], up: { text: 'Deal 9 damage.', fx: [['dmg', 9]] } },
  canvas_guard: { name: 'Canvas Guard', cost: 1, kind: 'skill', rarity: 'starter', target: false,
    art: '⛨', hue: 190, text: 'Gain 5 Block.', fx: [['block', 5]], up: { text: 'Gain 8 Block.', fx: [['block', 8]] } },
  parcel_toss: { name: 'Parcel Toss', cost: 1, kind: 'attack', rarity: 'starter', target: true,
    art: '▣', hue: 32, text: 'Deal 4 damage. Draw 1 card.', fx: [['dmg', 4], ['draw', 1]],
    up: { text: 'Deal 6 damage. Draw 1 card.', fx: [['dmg', 6], ['draw', 1]] } },

  // --- common post ----------------------------------------------------------
  gust_slash: { name: 'Gust Slash', cost: 1, kind: 'attack', rarity: 'common', target: true,
    art: '≋', hue: 200, text: 'Deal 8 damage.', fx: [['dmg', 8]], up: { text: 'Deal 11 damage.', fx: [['dmg', 11]] } },
  twin_postmarks: { name: 'Twin Postmarks', cost: 1, kind: 'attack', rarity: 'common', target: true,
    art: '◎◎', hue: 350, text: 'Deal 4 damage twice.', fx: [['dmg', 4], ['dmg', 4]],
    up: { text: 'Deal 5 damage twice.', fx: [['dmg', 5], ['dmg', 5]] } },
  wax_seal: { name: 'Wax Seal', cost: 1, kind: 'skill', rarity: 'common', target: false,
    art: '⬣', hue: 4, text: 'Gain 7 Block. Gain 1 Energy next turn.', fx: [['block', 7], ['energy_next', 1]],
    up: { text: 'Gain 10 Block. Gain 1 Energy next turn.', fx: [['block', 10], ['energy_next', 1]] } },
  tailwind: { name: 'Tailwind', cost: 0, kind: 'skill', rarity: 'common', target: false,
    art: '➤', hue: 160, text: 'Draw 2 cards. Exhaust.', fx: [['draw', 2]], exhaust: true,
    up: { text: 'Draw 3 cards. Exhaust.', fx: [['draw', 3]] } },
  ink_splash: { name: 'Ink Splash', cost: 1, kind: 'attack', rarity: 'common', target: true,
    art: '✒', hue: 265, text: 'Deal 5 damage. Apply 2 Weak.', fx: [['dmg', 5], ['weak', 2]],
    up: { text: 'Deal 7 damage. Apply 3 Weak.', fx: [['dmg', 7], ['weak', 3]] } },
  torn_envelope: { name: 'Torn Envelope', cost: 1, kind: 'attack', rarity: 'common', target: true,
    art: '✉', hue: 45, text: 'Deal 7 damage. Apply 1 Vulnerable.', fx: [['dmg', 7], ['vuln', 1]],
    up: { text: 'Deal 9 damage. Apply 2 Vulnerable.', fx: [['dmg', 9], ['vuln', 2]] } },
  sort_the_mail: { name: 'Sort the Mail', cost: 1, kind: 'skill', rarity: 'common', target: false,
    art: '☰', hue: 90, text: 'Gain 4 Block. Draw 2 cards.', fx: [['block', 4], ['draw', 2]],
    up: { text: 'Gain 6 Block. Draw 2 cards.', fx: [['block', 6], ['draw', 2]] } },
  paper_cuts: { name: 'Paper Cuts', cost: 1, kind: 'attack', rarity: 'common', target: false,
    art: '✂', hue: 320, text: 'Deal 4 damage to ALL foes.', fx: [['dmg_all', 4]],
    up: { text: 'Deal 6 damage to ALL foes.', fx: [['dmg_all', 6]] } },
  string_and_twine: { name: 'String & Twine', cost: 1, kind: 'skill', rarity: 'common', target: true,
    art: '∿', hue: 120, text: 'Apply 3 Weak and 3 Vulnerable.', fx: [['weak', 3], ['vuln', 3]],
    up: { text: 'Apply 4 Weak and 4 Vulnerable.', fx: [['weak', 4], ['vuln', 4]] } },
  heavy_franking: { name: 'Heavy Franking', cost: 2, kind: 'attack', rarity: 'common', target: true,
    art: '▤', hue: 20, text: 'Deal 14 damage.', fx: [['dmg', 14]], up: { text: 'Deal 18 damage.', fx: [['dmg', 18]] } },

  // --- uncommon post --------------------------------------------------------
  express_delivery: { name: 'Express Delivery', cost: 0, kind: 'attack', rarity: 'uncommon', target: true,
    art: '➽', hue: 8, text: 'Deal 5 damage. Exhaust.', fx: [['dmg', 5]], exhaust: true,
    up: { text: 'Deal 8 damage. Exhaust.', fx: [['dmg', 8]] } },
  registered_mail: { name: 'Registered Mail', cost: 2, kind: 'skill', rarity: 'uncommon', target: false,
    art: '✪', hue: 210, text: 'Gain 14 Block.', fx: [['block', 14]], up: { text: 'Gain 18 Block.', fx: [['block', 18]] } },
  storm_postage: { name: 'Storm Postage', cost: 1, kind: 'attack', rarity: 'uncommon', target: true,
    art: '⚡', hue: 55, text: 'Deal 3 damage. Apply 4 Stormmark (poison).', fx: [['dmg', 3], ['poison', 4]],
    up: { text: 'Deal 3 damage. Apply 6 Stormmark.', fx: [['dmg', 3], ['poison', 6]] } },
  updraft: { name: 'Updraft', cost: 1, kind: 'power', rarity: 'uncommon', target: false,
    art: '↑', hue: 175, text: 'Gain 1 Strength.', fx: [['strength', 1]], up: { text: 'Gain 2 Strength.', fx: [['strength', 2]] } },
  courier_hustle: { name: 'Courier Hustle', cost: 1, kind: 'skill', rarity: 'uncommon', target: false,
    art: '♞', hue: 140, text: 'Gain 2 Energy. Draw 1 card. Exhaust.', fx: [['energy', 2], ['draw', 1]], exhaust: true,
    up: { cost: 0, text: 'Gain 2 Energy. Draw 1 card. Exhaust.' } },
  return_to_sender: { name: 'Return to Sender', cost: 1, kind: 'skill', rarity: 'uncommon', target: false,
    art: '↩', hue: 230, text: 'Gain 6 Block. Deal damage equal to your Block to a random foe.',
    fx: [['block', 6], ['dmg_block', 0]], up: { text: 'Gain 9 Block. Deal damage equal to your Block to a random foe.', fx: [['block', 9], ['dmg_block', 0]] } },
  dead_letter: { name: 'Dead Letter', cost: 1, kind: 'attack', rarity: 'uncommon', target: true,
    art: '☠', hue: 280, text: 'Deal 9 damage. If it kills, gain 15 gold.', fx: [['dmg', 9], ['gold_on_kill', 15]],
    up: { text: 'Deal 12 damage. If it kills, gain 20 gold.', fx: [['dmg', 12], ['gold_on_kill', 20]] } },
  pigeon_swarm: { name: 'Pigeon Swarm', cost: 2, kind: 'attack', rarity: 'uncommon', target: false,
    art: '🕊', hue: 205, text: 'Deal 3 damage to a random foe 4 times.', fx: [['dmg_random', 3], ['dmg_random', 3], ['dmg_random', 3], ['dmg_random', 3]],
    up: { text: 'Deal 3 damage to a random foe 5 times.', fx: [['dmg_random', 3], ['dmg_random', 3], ['dmg_random', 3], ['dmg_random', 3], ['dmg_random', 3]] } },
  brass_stampede: { name: 'Brass Stampede', cost: 2, kind: 'attack', rarity: 'uncommon', target: true,
    art: '♜', hue: 38, text: 'Deal 6 damage 3 times.', fx: [['dmg', 6], ['dmg', 6], ['dmg', 6]],
    up: { text: 'Deal 7 damage 3 times.', fx: [['dmg', 7], ['dmg', 7], ['dmg', 7]] } },
  second_wind: { name: 'Second Wind', cost: 1, kind: 'skill', rarity: 'uncommon', target: false,
    art: '❋', hue: 150, text: 'Heal 6 HP. Exhaust.', fx: [['heal', 6]], exhaust: true,
    up: { text: 'Heal 9 HP. Exhaust.', fx: [['heal', 9]] } },

  // --- rare post ------------------------------------------------------------
  cyclone_route: { name: 'Cyclone Route', cost: 3, kind: 'attack', rarity: 'rare', target: false,
    art: '🌀', hue: 195, text: 'Deal 12 damage to ALL foes. Draw 2 cards.', fx: [['dmg_all', 12], ['draw', 2]],
    up: { text: 'Deal 16 damage to ALL foes. Draw 2 cards.', fx: [['dmg_all', 16], ['draw', 2]] } },
  golden_postmark: { name: 'Golden Postmark', cost: 2, kind: 'power', rarity: 'rare', target: false,
    art: '★', hue: 48, text: 'At the start of your turn, gain 4 Block.', fx: [['power_block', 4]],
    up: { text: 'At the start of your turn, gain 6 Block.', fx: [['power_block', 6]] } },
  thunderclap_sort: { name: 'Thunderclap Sort', cost: 2, kind: 'attack', rarity: 'rare', target: false,
    art: '☈', hue: 260, text: 'Deal 8 damage to ALL foes. Apply 2 Vulnerable to ALL.',
    fx: [['dmg_all', 8], ['vuln_all', 2]], up: { text: 'Deal 11 damage to ALL foes. Apply 2 Vulnerable to ALL.', fx: [['dmg_all', 11], ['vuln_all', 2]] } },
  first_class: { name: 'First Class', cost: 1, kind: 'skill', rarity: 'rare', target: false,
    art: '♔', hue: 42, text: 'Draw 3 cards. Gain 1 Energy. Exhaust.', fx: [['draw', 3], ['energy', 1]], exhaust: true,
    up: { cost: 0, text: 'Draw 3 cards. Gain 1 Energy. Exhaust.' } },
  final_delivery: { name: 'Final Delivery', cost: 3, kind: 'attack', rarity: 'rare', target: true,
    art: '✈', hue: 0, text: 'Deal 28 damage. Exhaust.', fx: [['dmg', 28]], exhaust: true,
    up: { text: 'Deal 36 damage. Exhaust.', fx: [['dmg', 36]] } },
  tailwinds_forever: { name: 'Tailwinds Forever', cost: 2, kind: 'power', rarity: 'rare', target: false,
    art: '∞', hue: 165, text: 'Gain 2 Strength. Draw 1 extra card each turn.', fx: [['strength', 2], ['power_draw', 1]],
    up: { text: 'Gain 3 Strength. Draw 1 extra card each turn.', fx: [['strength', 3], ['power_draw', 1]] } },
};

export const STARTER_DECK = [
  'brisk_stamp', 'brisk_stamp', 'brisk_stamp', 'brisk_stamp',
  'canvas_guard', 'canvas_guard', 'canvas_guard', 'canvas_guard',
  'parcel_toss', 'tailwind',
];

export const REWARD_POOL = Object.keys(CARD_LIBRARY).filter((id) => CARD_LIBRARY[id].rarity !== 'starter');

// Foes of the route. `moves` is a weighted intent deck the foe cycles through
// (shuffled); intents are shown before they land so the player can plan.
export const FOE_LIBRARY = {
  gale_imp: { name: 'Gale Imp', hp: [24, 30], art: 'gale', hue: 190,
    moves: [['attack', 7], ['attack', 6], ['debuff_weak', 1], ['attack', 9]] },
  parcel_pirate: { name: 'Parcel Pirate', hp: [34, 42], art: 'pirate', hue: 18,
    moves: [['attack', 9], ['steal', 6], ['attack', 11], ['defend', 8]] },
  ink_blob: { name: 'Ink Blob', hp: [28, 36], art: 'blob', hue: 265,
    moves: [['attack', 6], ['poison', 3], ['attack', 8], ['defend', 6]] },
  stamp_golem: { name: 'Stamp Golem', hp: [46, 56], art: 'golem', hue: 36,
    moves: [['attack', 12], ['defend', 12], ['attack', 8], ['buff', 2]] },
  kite_bandit: { name: 'Kite Bandit', hp: [30, 38], art: 'kite', hue: 330,
    moves: [['attack_multi', 4, 2], ['attack', 8], ['debuff_vuln', 1], ['attack_multi', 3, 3]] },
  hail_sentry: { name: 'Hail Sentry', hp: [40, 48], art: 'hail', hue: 205,
    moves: [['attack', 10], ['defend', 10], ['attack_multi', 5, 2], ['buff', 1]] },
  fog_wraith: { name: 'Fog Wraith', hp: [36, 44], art: 'wraith', hue: 220,
    moves: [['poison', 4], ['attack', 9], ['debuff_weak', 2], ['attack', 12]] },
  thunder_rook: { name: 'Thunder Rook', hp: [52, 62], art: 'rook', hue: 52,
    moves: [['attack', 14], ['buff', 2], ['attack_multi', 6, 2], ['defend', 14]] },
  // elites
  postmaster_mirage: { name: 'The False Postmaster', hp: [92, 102], art: 'postmaster', hue: 275, elite: true,
    moves: [['attack', 14], ['debuff_weak', 2], ['attack_multi', 6, 3], ['defend', 16], ['buff', 2]] },
  storm_leviathan: { name: 'Storm Leviathan', hp: [105, 118], art: 'leviathan', hue: 200, elite: true,
    moves: [['attack', 16], ['poison', 5], ['attack_multi', 7, 2], ['defend', 18]] },
  // the boss at the top of the route
  grand_censor: { name: 'The Grand Censor', hp: [168, 168], art: 'censor', hue: 355, boss: true,
    moves: [['attack', 18], ['debuff_vuln', 2], ['attack_multi', 8, 3], ['defend', 22], ['buff', 3], ['poison', 6]] },
};

export const ENCOUNTERS = {
  early: [['gale_imp'], ['ink_blob'], ['gale_imp', 'gale_imp'], ['parcel_pirate'], ['kite_bandit']],
  mid: [['parcel_pirate', 'gale_imp'], ['stamp_golem'], ['ink_blob', 'kite_bandit'], ['hail_sentry'], ['fog_wraith', 'gale_imp']],
  late: [['thunder_rook'], ['hail_sentry', 'fog_wraith'], ['stamp_golem', 'kite_bandit'], ['fog_wraith', 'fog_wraith']],
  elite: [['postmaster_mirage'], ['storm_leviathan']],
  boss: [['grand_censor']],
};

// Keepsakes: small permanent rules that bend a run.
export const KEEPSAKES = {
  brass_compass: { name: 'Brass Compass', art: '✜', text: 'Start each combat with 6 Block.' },
  lucky_stamp: { name: 'Lucky Stamp', art: '☘', text: 'Gain 12 gold after every combat.' },
  pigeon_whistle: { name: 'Pigeon Whistle', art: '♪', text: 'Draw 1 extra card on turn 1.' },
  storm_lantern: { name: 'Storm Lantern', art: '☀', text: 'Start each combat with 1 Strength.' },
  canvas_wings: { name: 'Canvas Wings', art: '⋈', text: 'Heal 4 HP after every combat.' },
  heavy_satchel: { name: 'Heavy Satchel', art: '▦', text: 'Gain 1 extra Energy on turn 1.' },
  wax_heart: { name: 'Wax Heart', art: '♥', text: 'Raise max HP by 12 and heal 12.' },
  inkwell: { name: 'Bottomless Inkwell', art: '⬢', text: 'Your first card each combat costs 0.' },
};

export const TONICS = {
  tonic_mend: { name: 'Mending Tonic', art: '✚', text: 'Heal 14 HP.', fx: [['heal', 14]] },
  tonic_gale: { name: 'Bottled Gale', art: '≋', text: 'Deal 12 damage to ALL foes.', fx: [['dmg_all', 12]] },
  tonic_focus: { name: 'Focus Draught', art: '◎', text: 'Gain 2 Energy and draw 2 cards.', fx: [['energy', 2], ['draw', 2]] },
  tonic_guard: { name: 'Ironbark Tonic', art: '⛨', text: 'Gain 14 Block.', fx: [['block', 14]] },
  tonic_storm: { name: 'Storm Phial', art: '⚡', text: 'Apply 8 Stormmark to ALL foes.', fx: [['poison_all', 8]] },
};

export const MISHAPS = [
  { id: 'lost_pigeon', title: 'A Lost Pigeon', art: '🕊',
    body: 'A route pigeon circles you, one wing trailing twine, a sealed tube on its leg. It is not your bird. The tube is warm.',
    choices: [
      { label: 'Open the tube', hint: 'Gain a random card, lose 6 HP', fx: 'mishap_card_hurt' },
      { label: 'Free the bird', hint: 'Heal 10 HP', fx: 'mishap_heal' },
      { label: 'Send it on its way', hint: 'Gain 35 gold', fx: 'mishap_gold' },
    ] },
  { id: 'sky_shrine', title: 'The Waystation Shrine', art: '⛩',
    body: 'Old couriers left stamps pressed into the shrine post for luck. The wind here smells of rain and glue.',
    choices: [
      { label: 'Press your best stamp', hint: 'Upgrade a random card', fx: 'mishap_upgrade' },
      { label: 'Leave an offering', hint: 'Pay 40 gold, gain a keepsake', fx: 'mishap_keepsake', needGold: 40 },
      { label: 'Rest in the lee', hint: 'Heal 14 HP', fx: 'mishap_heal_big' },
    ] },
  { id: 'windfall', title: 'A Dropped Strongbox', art: '▣',
    body: 'A strongbox hangs snagged in a pine below the route, lid ajar, coins winking. The drop is not kind.',
    choices: [
      { label: 'Climb down for it', hint: 'Gain 70 gold, lose 8 HP', fx: 'mishap_gold_hurt' },
      { label: 'Mark it and fly on', hint: 'Nothing happens', fx: 'mishap_nothing' },
    ] },
  { id: 'old_courier', title: 'The Old Courier', art: '♞',
    body: '"Thin deck, long life, kid." She offers to burn one of your letters in her little brazier, no questions asked.',
    choices: [
      { label: 'Burn a card', hint: 'Remove a card from your deck', fx: 'mishap_remove' },
      { label: 'Ask for a tonic', hint: 'Gain a random tonic', fx: 'mishap_tonic' },
      { label: 'Thank her and go', hint: 'Heal 6 HP', fx: 'mishap_heal_small' },
    ] },
];

export const DIFFICULTIES = [
  { id: 'breeze', name: 'Breeze', blurb: 'A kind wind. Foes hit softer.', foeHp: 0.9, foeDmg: 0.85, startGold: 99, scoreMul: 1 },
  { id: 'tradewind', name: 'Tradewind', blurb: 'The honest route, as posted.', foeHp: 1, foeDmg: 1, startGold: 75, scoreMul: 1.5 },
  { id: 'monsoon', name: 'Monsoon', blurb: 'Storm season. Everything bites.', foeHp: 1.15, foeDmg: 1.2, startGold: 60, scoreMul: 2.2 },
];

export const ROUTE_FLOORS = 13; // floors 0..12, the last holds the Grand Censor
