// The pass itself: a hand-shaped ASCII mountain, nine named regions in a
// 3x3 grid, with seeded quest, gear and wolves laid over the same bones.
// Ice and chasm are shortcuts, not locks: each has a longer, hungrier way
// round, so the gear you carry is a choice rather than a key hunt.
import { makeRng, shuffle } from "./rng.js";

export const WIDTH = 48;
export const HEIGHT = 21;

export const REGION_NAMES = [
  "Gate Pines", "Icefall", "High Shrine",
  "Wolf Hollow", "The Saddle", "Standing Stones",
  "River Bend", "Scree Slopes", "Beast Den",
];

export const QUESTS = [
  {
    id: "relic",
    title: "Recover the Sun Relic",
    clue: "True clue: the shrine bell is silent in the dark. Carry light.",
    need: "lantern",
    done: "The Sun Relic is in your pack. Now get back west, alive.",
  },
  {
    id: "curse",
    title: "Break the Pass Curse",
    clue: "True clue: old salt, scattered by hand, unmakes the stone's curse.",
    need: "salt",
    done: "The stone cracks and the wind drops. Head back west.",
  },
  {
    id: "beast",
    title: "Drive Out the Pass Beast",
    clue: "True clue: the beast fears a spear, but it loves a free meal more.",
    need: "spear",
    done: "The beast is gone from the pass. Head back west.",
  },
];

// # rock  T pine cover  . path  , noisy scree  = ice  : chasm
// ~ river  b bridge  ^ campfire  > west gate  * shrine (quest sets its face)
const TEMPLATE = [
  "################################################",
  "#..TT....,....#...====....#.....TT......^......*#",
  "#>....a....TT.....====....:....TT....s......TT..#",
  "#..TT......l..#...====....:..#....TT......#.....#",
  "#.....,....#......====....:.....,......#...TT..#",
  "#..f....TT....#...====....:..TT....f.......,....#",
  "###..TT.......#...====....:......#....TT....#..#",
  "#....,..../.......====....:..#.......,......TT..#",
  "#..TT......#......====....:....TT......#.......#",
  "#......^.......#..====....:......,....#....+...#",
  "#..TT....,....#...====....:..TT..........TT....#",
  "#.....TT..........====....:....#....,......#...#",
  "#..,......#.......====....:.......TT....r......#",
  "#..TT..........#..====....:..#......,....TT....#",
  "#....f....TT......====....:....TT...........#..#",
  "#..TT......,......====....:......#....TT....,...#",
  "#......TT.....#...~~~~....:..TT......,......TT.#",
  "#..,.......#......~bb~........#....TT......#...#",
  "#..TT..........#..~~~~....TT......,......f......#",
  "#....,....TT......#....#......TT......#....TT..#",
  "################################################",
];

const WOLF_DENS = [
  [8, 8], [13, 12], [24, 5], [27, 15], [38, 12], [42, 7], [30, 18],
];

export function buildWorld(seed) {
  const rng = makeRng(seed * 2654435761);
  const quest = QUESTS[seed % QUESTS.length];
  const grid = TEMPLATE.map((row) =>
    row.padEnd(WIDTH, "#").slice(0, WIDTH).split(""),
  );
  for (let x = 0; x < WIDTH; x += 1) {
    grid[0][x] = "#";
    grid[HEIGHT - 1][x] = "#";
  }
  for (let y = 0; y < HEIGHT; y += 1) {
    grid[y][0] = "#";
    grid[y][WIDTH - 1] = "#";
  }
  // The shrine wears the quest's face: relic *, curse stone O, beast B.
  const shrine = { x: 45, y: 1 };
  grid[1][44] = ".";
  grid[2][45] = ".";
  grid[shrine.y][shrine.x] = quest.id === "beast" ? "B"
    : quest.id === "curse" ? "O" : "*";
  // Seeded scatter: herbs and rations on open ground, never on a gate tile.
  let scattered = 0;
  while (scattered < 5) {
    const x = 2 + Math.floor(rng() * (WIDTH - 4));
    const y = 1 + Math.floor(rng() * (HEIGHT - 2));
    if (grid[y][x] === ".") {
      grid[y][x] = scattered % 2 ? "+" : "f";
      scattered += 1;
    }
  }
  const wolves = shuffle(rng, WOLF_DENS).slice(0, 3)
    .map(([x, y]) => ({ x, y, hp: 3, kind: "wolf", awake: false }));
  return { grid, quest, shrine, wolves, start: { x: 2, y: 2 } };
}

export function regionOf(x, y) {
  const col = Math.min(2, Math.floor(x / (WIDTH / 3)));
  const row = Math.min(2, Math.floor(y / (HEIGHT / 3)));
  const index = row * 3 + col;
  return { index: index + 1, name: REGION_NAMES[index] };
}
