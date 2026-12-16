// Boot, keyboard turns, and the four screenshot states. A shot preset
// only arranges a real game state (seed, place, gear, phase) and lets the
// normal renderer draw it: nothing is composited or faked.
import { createGame, move, rest, choose, dropOldest } from "./game.js";
import { render } from "./render.js";

const els = {
  map: document.querySelector("#map"),
  panel: document.querySelector("#panel"),
  overlay: document.querySelector("#overlay"),
  status: document.querySelector("#status"),
};

const params = new URLSearchParams(location.search);
const shot = params.get("shot") ?? location.hash.replace("#shot=", "");
let seed = Number(params.get("seed")) || 8;
let game = createGame(seed);

function arrangeShot(name) {
  if (name === "encounter") {
    game.player.x = 3; game.player.y = 10;
    game.pack = ["ice axe", "spear"];
    game.rations = 2;
    game.player.hp = 8;
    game.turn = 41;
    game.wolves = [{ x: 6, y: 10, hp: 3, kind: "wolf", awake: true }];
    game.log = [
      "Pine cover underfoot, wolf scent on the wind.",
      "You chose axe and spear over the rope. Now it matters.",
    ];
    move(game, 1, 0);
    move(game, 1, 0);
  } else if (name === "return") {
    game.player.x = 30; game.player.y = 10;
    game.pack = ["rope", "spear"];
    game.rations = 1;
    game.player.hp = 7;
    game.turn = 96;
    game.questDone = true;
    game.phase = "return";
    game.beast = null;
    game.grid[game.shrine.y][game.shrine.x] = ".";
    for (let y = 0; y < game.grid.length; y += 1) {
      for (let x = 0; x < game.grid[y].length; x += 1) {
        if (game.grid[y][x] === "b") game.grid[y][x] = "~";
      }
    }
    for (const [x, y] of [[18, 16], [19, 16], [20, 17], [33, 15], [17, 9]]) {
      game.grid[y][x] = "R";
    }
    game.wolves = [
      { x: 10, y: 17, hp: 3, kind: "wolf", awake: true },
      { x: 26, y: 3, hp: 3, kind: "wolf", awake: true },
      { x: 38, y: 12, hp: 3, kind: "wolf", awake: false },
    ];
    game.log = [
      "Quest done. THE PASS HAS CHANGED behind you.",
      "Bridge washed out, rockfall seals the ice shortcut.",
      "Your rope is now the way home. Wolves are out.",
    ];
  } else if (name === "end") {
    game.player.x = 1; game.player.y = 2;
    game.pack = ["rope", "spear"];
    game.rations = 1;
    game.player.hp = 6;
    game.turn = 121;
    game.questDone = true;
    game.phase = "return";
    game.beast = null;
    game.over = "won";
    game.log = ["West gate. The pass lets you go. You win."];
  } else if (name === "start") {
    game.log = [
      `Seed ${seed}. One @, nine regions, one quest.`,
      game.quest.clue,
      "Pack holds 3 tools: axe, lantern, spear, rope, salt. Choose.",
    ];
  }
}

if (shot) arrangeShot(shot);
render(game, els);

const MOVES = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
  W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0],
};

addEventListener("keydown", (event) => {
  const key = event.key;
  if (game.encounter && ["1", "2", "3", "4"].includes(key)) {
    choose(game, key);
  } else if (key === "r" || key === "R") {
    game = createGame(seed);
  } else if (key === "n" || key === "N") {
    seed = Math.floor(Math.random() * 90000) + 1;
    game = createGame(seed);
  } else if (key === "." || key === " ") {
    rest(game);
  } else if (key === "x" || key === "X") {
    dropOldest(game);
  } else if (MOVES[key]) {
    move(game, ...MOVES[key]);
  } else {
    return;
  }
  event.preventDefault();
  render(game, els);
});
