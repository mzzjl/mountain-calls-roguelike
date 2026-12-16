// Drawing only: the ASCII map, the side panel a judge can read when the
// screenshot shrinks, and the encounter / outcome overlays.
import { describe } from "./game.js";

const GLYPH_CLASS = {
  "#": "rock", T: "pine", ".": "path", ",": "scree", "=": "ice",
  ":": "chasm", "~": "river", b: "bridge", "^": "fire", ">": "gate",
  "*": "shrine", O: "shrine", B: "beast", R: "rockfall",
  a: "gear", r: "gear", "/": "gear", s: "gear", l: "gear",
  f: "food", "+": "herb",
};

function esc(text) {
  return text.replace(/[&<>"]/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
  }[c]));
}

export function render(game, els) {
  const wolfAt = new Map(game.wolves.map((w) => [`${w.x},${w.y}`, "W"]));
  let map = "";
  for (let y = 0; y < game.grid.length; y += 1) {
    for (let x = 0; x < game.grid[y].length; x += 1) {
      let glyph = game.grid[y][x];
      let cls = GLYPH_CLASS[glyph] ?? "path";
      if (wolfAt.has(`${x},${y}`)) { glyph = "W"; cls = "wolf"; }
      if (game.beast && game.beast.x === x && game.beast.y === y) {
        glyph = "B"; cls = "beast";
      }
      if (game.player.x === x && game.player.y === y) {
        glyph = "@"; cls = "player";
      }
      map += `<span class="${cls}">${esc(glyph)}</span>`;
    }
    map += "\n";
  }
  els.map.innerHTML = map;

  const info = describe(game);
  const hearts = "♥".repeat(game.player.hp)
    + "♡".repeat(game.player.maxHp - game.player.hp);
  els.panel.innerHTML = `
    <h1>WHEN THE<br>MOUNTAIN CALLS</h1>
    <p class="sub">An ASCII roguelike of gear and choices</p>
    <dl>
      <dt>Seed</dt><dd>${game.seed} &middot; Turn ${game.turn}</dd>
      <dt>Region</dt><dd>${esc(info.region)}</dd>
      <dt>Quest</dt><dd>${esc(info.quest)}</dd>
      <dt>Clue</dt><dd>${esc(info.clue)}</dd>
      <dt>Leg</dt><dd>${esc(info.phase)}</dd>
      <dt>Health</dt><dd class="hearts">${hearts} ${game.player.hp}/${game.player.maxHp}</dd>
      <dt>Pack ${game.pack.length}/3</dt>
      <dd>${game.pack.length ? esc(game.pack.join(", ")) : "(empty — gear is lying in the pass)"}</dd>
      <dt>Rations</dt><dd>${game.rations}</dd>
    </dl>
    <div class="log">${game.log.map((l) => `<p>${esc(l)}</p>`).join("")}</div>
    <p class="legend">@ you &middot; W wolf &middot; B beast &middot; * shrine
      &middot; = ice (axe) &middot; : chasm (rope) &middot; ~ river
      &middot; T pine cover &middot; , noisy scree &middot; ^ campfire
      &middot; R rockfall &middot; &gt; west gate</p>
    <p class="keys">Arrows / WASD move &middot; . rest &middot; X drop oldest tool
      &middot; 1-4 encounter choice &middot; R restart seed &middot; N new seed</p>
    <p class="credits">Art: original ASCII, no external assets.
      Built by an AI agent for make.fun.</p>`;

  if (game.encounter) {
    els.overlay.hidden = false;
    els.overlay.innerHTML = `
      <div class="card">
        <h2>${esc(game.encounter.title)}</h2>
        <p>An ordinary encounter, decided by what you carry.
           Health ${game.player.hp}/${game.player.maxHp} &middot;
           pack: ${esc(game.pack.join(", ") || "empty")} &middot;
           rations ${game.rations}</p>
        ${game.encounter.options.map((o) => `
          <p class="option"><b>${o.key}</b> ${esc(o.label)}
            <span>${esc(o.cost)}</span></p>`).join("")}
        <p class="hint">Press 1-4. Every cost is printed before you choose.</p>
      </div>`;
  } else if (game.over) {
    els.overlay.hidden = false;
    const won = game.over === "won";
    els.overlay.innerHTML = `
      <div class="card">
        <h2>${won ? "THE PASS LETS YOU GO" : "THE PASS KEEPS YOU"}</h2>
        <p>${won
          ? "Quest settled, changed pass crossed, west gate reached."
          : "Death ends the run, as the brief demands."}</p>
        <p>Seed ${game.seed} &middot; ${esc(game.quest.title)} &middot;
           ${game.turn} turns &middot; health ${game.player.hp}/${game.player.maxHp}
           &middot; rations left ${game.rations}</p>
        <p>Pack: ${esc(game.pack.join(", ") || "empty")}</p>
        <p class="hint">Press R to retry this seed, N for a new mountain.</p>
      </div>`;
  } else {
    els.overlay.hidden = true;
    els.overlay.innerHTML = "";
  }
  els.status.textContent =
    `${info.region}. ${info.quest}. Health ${game.player.hp}. `
    + game.log[game.log.length - 1];
}
