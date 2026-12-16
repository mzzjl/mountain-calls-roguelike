// Turn rules. One keyboard move is one turn: wolves hunt, cold bites,
// and an ordinary wolf encounter pauses the game for a real choice with
// printed costs — fight, feed, flee or hide — instead of a dice roll
// the player never agreed to.
import { buildWorld, regionOf } from "./world.js";

export const TOOLS = {
  a: "ice axe", r: "rope", "/": "spear", s: "salt pouch", l: "lantern",
};
const PACK_LIMIT = 3;

export function createGame(seed) {
  const world = buildWorld(seed);
  const game = {
    seed,
    grid: world.grid,
    quest: world.quest,
    shrine: world.shrine,
    wolves: world.wolves,
    beast: world.quest.id === "beast"
      ? { x: world.shrine.x, y: world.shrine.y, hp: 5, kind: "beast" }
      : null,
    player: { x: world.start.x, y: world.start.y, hp: 10, maxHp: 10 },
    pack: [],
    rations: 2,
    turn: 0,
    phase: "outbound",
    questDone: false,
    over: null,
    encounter: null,
    metWolves: new Set(),
    log: [
      `Seed ${seed}. Quest: ${world.quest.title}.`,
      world.quest.clue,
      "Pack holds 3 tools. Choose what the mountain demands.",
    ],
  };
  return game;
}

function say(game, line) {
  game.log.push(line);
  game.log = game.log.slice(-4);
}

function tile(game, x, y) {
  return game.grid[y]?.[x] ?? "#";
}

function has(game, tool) {
  return game.pack.includes(tool);
}

function hurt(game, amount, why) {
  game.player.hp -= amount;
  say(game, `${why} (-${amount} HP)`);
  if (game.player.hp <= 0) {
    game.player.hp = 0;
    game.over = "dead";
    say(game, "The pass keeps you. Death ends the run.");
  }
}

function foeAt(game, x, y) {
  if (game.beast && game.beast.x === x && game.beast.y === y) return game.beast;
  return game.wolves.find((w) => w.x === x && w.y === y) ?? null;
}

function finishQuest(game, how) {
  game.questDone = true;
  game.phase = "return";
  if (game.beast) game.beast = null;
  game.grid[game.shrine.y][game.shrine.x] = ".";
  // The pass changes behind you: the bridge washes out, rockfall seals
  // the ice shortcut, the river rises and fresh wolves come down.
  for (let y = 0; y < game.grid.length; y += 1) {
    for (let x = 0; x < game.grid[y].length; x += 1) {
      if (game.grid[y][x] === "b") game.grid[y][x] = "~";
    }
  }
  for (const [x, y] of [[18, 16], [19, 16], [20, 17], [33, 15], [17, 9]]) {
    if (tile(game, x, y) !== "@") game.grid[y][x] = "R";
  }
  game.wolves.push(
    { x: 10, y: 17, hp: 3, kind: "wolf", awake: true },
    { x: 26, y: 3, hp: 3, kind: "wolf", awake: true },
  );
  say(game, how);
  say(game, game.quest.done);
  say(game, "THE PASS HAS CHANGED: bridge gone, rockfall down, wolves out.");
}

function settleShrine(game) {
  const { quest } = game;
  if (quest.id === "relic") {
    if (!has(game, "lantern")) {
      say(game, "Too dark to find the relic. The clue said: carry light.");
      hurt(game, 1, "You grope in the shrine dark and cut your hand");
      return;
    }
    finishQuest(game, "Lantern high, you lift the Sun Relic from its niche.");
  } else if (quest.id === "curse") {
    if (!has(game, "salt pouch")) {
      say(game, "The curse stone hums. Bare hands will not break it.");
      hurt(game, 2, "The curse bites back");
      return;
    }
    game.pack = game.pack.filter((t) => t !== "salt pouch");
    finishQuest(game, "You scatter the salt by hand. The curse lets go.");
  }
}

function openEncounter(game, foe) {
  const spear = has(game, "spear");
  const inPines = tile(game, game.player.x, game.player.y) === "T";
  game.encounter = {
    foe,
    title: foe.kind === "beast" ? "THE PASS BEAST BLOCKS THE SHRINE"
      : "A WOLF CUTS YOU OFF",
    options: [
      {
        key: "1", label: spear ? "Fight with the spear" : "Fight bare-handed",
        cost: spear ? "2 damage, it may hit back for 1-2"
          : "1 damage, it will hit back for 1-2",
      },
      {
        key: "2", label: "Throw a ration",
        cost: game.rations > 0
          ? `-1 ration (have ${game.rations}), it eats and leaves you be`
          : "no rations left",
      },
      {
        key: "3", label: "Back away slowly",
        cost: "lose ground, the cold takes 1 HP, it keeps hunting",
      },
      {
        key: "4", label: "Hide in the pines",
        cost: inPines ? "you are in cover: it loses your scent"
          : "needs pine cover (T) under your feet",
      },
    ],
  };
}

export function choose(game, key) {
  if (!game.encounter || game.over) return;
  const foe = game.encounter.foe;
  const inPines = tile(game, game.player.x, game.player.y) === "T";
  if (key === "1") {
    const damage = has(game, "spear") ? 2 : 1;
    foe.hp -= damage;
    say(game, `You hit the ${foe.kind} for ${damage}. (${Math.max(0, foe.hp)} HP left)`);
    if (foe.hp <= 0) {
      if (foe.kind === "beast") finishQuest(game, "The beast falls and the pass is quiet.");
      else {
        game.wolves = game.wolves.filter((w) => w !== foe);
        say(game, "The wolf flees into the pines, beaten.");
      }
      game.encounter = null;
    } else {
      hurt(game, foe.kind === "beast" ? 2 : 1, `The ${foe.kind} hits back`);
      if (game.over) game.encounter = null;
    }
  } else if (key === "2") {
    if (game.rations <= 0) { say(game, "No rations to throw."); return; }
    game.rations -= 1;
    if (foe.kind === "beast") {
      finishQuest(game, "It takes the meal and lumbers off the pass, fed and done.");
    } else {
      game.wolves = game.wolves.filter((w) => w !== foe);
      say(game, "The wolf eats. You walk on, one ration poorer, unbitten.");
    }
    game.encounter = null;
  } else if (key === "3") {
    game.player.x = Math.max(1, game.player.x - 2);
    hurt(game, 1, "You back into the wind");
    foe.awake = true;
    game.encounter = null;
  } else if (key === "4") {
    if (!inPines) { say(game, "No pine cover here. Pick another way."); return; }
    foe.awake = false;
    foe.x = Math.min(46, foe.x + 3);
    say(game, "Still as bark. The wolf loses your scent and drifts east.");
    game.encounter = null;
  } else {
    return;
  }
  endTurn(game);
}

function pickup(game, x, y) {
  const here = tile(game, x, y);
  if (TOOLS[here]) {
    if (game.pack.length >= PACK_LIMIT) {
      say(game, `Pack full (3/3): the ${TOOLS[here]} stays. Press X to drop your oldest tool.`);
      return;
    }
    game.pack.push(TOOLS[here]);
    game.grid[y][x] = ".";
    say(game, `Took the ${TOOLS[here]}. Pack ${game.pack.length}/3: ${game.pack.join(", ")}.`);
  } else if (here === "f") {
    game.rations += 1;
    game.grid[y][x] = ".";
    say(game, `Found a ration. Rations: ${game.rations}.`);
  } else if (here === "+") {
    game.player.hp = Math.min(game.player.maxHp, game.player.hp + 3);
    game.grid[y][x] = ".";
    say(game, "Mountain herbs. +3 HP.");
  }
}

export function move(game, dx, dy) {
  if (game.over || game.encounter) return;
  const nx = game.player.x + dx;
  const ny = game.player.y + dy;
  const target = tile(game, nx, ny);
  const foe = foeAt(game, nx, ny);
  if (foe) { openEncounter(game, foe); return; }
  if (nx === game.shrine.x && ny === game.shrine.y && !game.questDone) {
    settleShrine(game);
    endTurn(game);
    return;
  }
  if (target === "#" || target === "R") {
    say(game, target === "R" ? "Rockfall. The way you came is gone." : "Solid rock.");
    return;
  }
  if (target === "=" && !has(game, "ice axe")) {
    hurt(game, 1, "No ice axe: you slide back down the icefall");
    endTurn(game);
    return;
  }
  if (target === ":" && !has(game, "rope")) {
    say(game, "A chasm. Without a rope, take the long way south.");
    return;
  }
  game.player.x = nx;
  game.player.y = ny;
  if (target === "~") {
    if (has(game, "rope")) say(game, "Rope belayed, you ford the river dry-ish.");
    else hurt(game, 2, "The river is snowmelt and spite");
  }
  if (target === "," ) say(game, "Scree rattles underfoot. Wolves hear that.");
  if (target === ">") {
    if (game.questDone) {
      game.over = "won";
      say(game, "West gate. The pass lets you go. You win.");
      return;
    }
    say(game, "The west gate. Not yet: the quest is unsettled.");
  }
  pickup(game, nx, ny);
  endTurn(game);
}

export function rest(game) {
  if (game.over || game.encounter) return;
  const here = tile(game, game.player.x, game.player.y);
  if (here === "^" && game.rations > 0) {
    game.rations -= 1;
    game.player.hp = Math.min(game.player.maxHp, game.player.hp + 3);
    say(game, "Campfire, hot food, dry socks. +3 HP, -1 ration.");
  } else if (here === "^") {
    game.player.hp = Math.min(game.player.maxHp, game.player.hp + 1);
    say(game, "You warm your hands. +1 HP. Food would help more.");
  } else {
    say(game, "You wait, watching the pass.");
  }
  endTurn(game);
}

export function dropOldest(game) {
  if (!game.pack.length || game.over) return;
  const dropped = game.pack.shift();
  const glyph = Object.keys(TOOLS).find((g) => TOOLS[g] === dropped);
  const here = tile(game, game.player.x, game.player.y);
  if (here === "." || here === "T") game.grid[game.player.y][game.player.x] = glyph;
  say(game, `Dropped the ${dropped}. Pack ${game.pack.length}/3.`);
}

function endTurn(game) {
  if (game.over) return;
  game.turn += 1;
  const noisy = tile(game, game.player.x, game.player.y) === ",";
  for (const wolf of game.wolves) {
    const dist = Math.abs(wolf.x - game.player.x) + Math.abs(wolf.y - game.player.y);
    if (dist <= 6 || noisy) wolf.awake = true;
    if (!wolf.awake) continue;
    if (dist === 1) {
      if (tile(game, game.player.x, game.player.y) === "T") {
        say(game, "Pine cover breaks the wolf's lunge.");
      } else {
        hurt(game, 1, "A wolf snaps at your leg");
        if (game.over) return;
      }
      continue;
    }
    if (game.turn % 2 === 0 || noisy) {
      const stepX = Math.sign(game.player.x - wolf.x);
      const stepY = Math.sign(game.player.y - wolf.y);
      const tries = Math.abs(game.player.x - wolf.x) > Math.abs(game.player.y - wolf.y)
        ? [[stepX, 0], [0, stepY]] : [[0, stepY], [stepX, 0]];
      for (const [dx, dy] of tries) {
        const nx = wolf.x + dx;
        const ny = wolf.y + dy;
        const t = tile(game, nx, ny);
        if (t !== "#" && t !== "R" && !foeAt(game, nx, ny)
          && !(nx === game.player.x && ny === game.player.y)) {
          wolf.x = nx;
          wolf.y = ny;
          break;
        }
      }
    }
    const now = Math.abs(wolf.x - game.player.x) + Math.abs(wolf.y - game.player.y);
    if (now <= 2 && !game.metWolves.has(wolf) && !game.encounter) {
      game.metWolves.add(wolf);
      openEncounter(game, wolf);
    }
  }
  if (game.turn % 14 === 0 && tile(game, game.player.x, game.player.y) !== "^") {
    hurt(game, 1, "The mountain cold gets into your bones");
  }
  if (game.phase === "return" && game.turn % 9 === 0
    && tile(game, game.player.x, game.player.y) !== "T") {
    game.player.x = Math.max(1, game.player.x - 1);
    say(game, "A return-leg gust shoves you west. Pines would shelter you.");
  }
}

export function describe(game) {
  const region = regionOf(game.player.x, game.player.y);
  return {
    region: `${region.index}/9 ${region.name}`,
    quest: game.quest.title + (game.questDone ? " — DONE, return west" : ""),
    clue: game.quest.clue,
    phase: game.phase === "return" ? "RETURN — the pass has changed" : "Outbound",
  };
}
