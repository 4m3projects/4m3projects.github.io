"use strict";

(() => {
  const form = document.getElementById("local-player-form");
  if (!form) return;
  const key = "4m3-local-players-v1";
  const seats = 8;
  const en = document.documentElement.lang === "en";
  const status = form.querySelector("[data-local-player-status]");
  const cleanName = name => typeof name === "string"
    ? name.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, "").trim().slice(0, 26).replace(/[\ud800-\udbff]$/, "").trim()
    : "";
  const cleanFigure = figure => typeof figure === "string" && /^[a-z0-9-]{1,60}$/.test(figure) ? figure : "";
  const emptySeat = () => ({name: "", figure: ""});

  function readPlayers() {
    const raw = localStorage.getItem(key);
    if (raw === null) return [];
    let snapshot;
    try { snapshot = JSON.parse(raw); } catch { return []; }
    if (snapshot?.version !== undefined && snapshot.version !== 1) throw new Error("Unsupported local player defaults");
    if (snapshot?.version !== 1 || !Array.isArray(snapshot.players)) return [];
    return snapshot.players.slice(0, seats).map(player => ({
      name: cleanName(player?.name), figure: cleanFigure(player?.figure),
    }));
  }

  const dirty = new Set();
  const inputs = Array.from({length: seats}, (_, index) => {
    const label = document.createElement("label");
    label.className = "inline-profile-name";
    label.textContent = (en ? "Player " : "Spieler ") + (index + 1);
    const input = document.createElement("input");
    input.type = "text";
    input.name = "player-" + (index + 1);
    input.dataset.seat = String(index + 1);
    input.autocomplete = "off";
    input.maxLength = 26;
    label.append(input);
    form.querySelector(index < 2 ? "[data-local-player-primary]" : "[data-local-player-more]").append(label);
    input.addEventListener("input", () => {
      dirty.add(index);
      status.textContent = "";
    });
    return input;
  });
  form.hidden = false;

  function reportFailure() {
    status.textContent = en
      ? "These defaults could not be saved or loaded in this browser."
      : "Die Vorgaben konnten in diesem Browser nicht gespeichert oder geladen werden.";
  }
  function refresh(players) {
    inputs.forEach((input, index) => {
      if (!dirty.has(index)) input.value = players[index]?.name ?? "";
    });
  }
  function reload() {
    try { refresh(readPlayers()); } catch { reportFailure(); }
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    try {
      // Merge only edited names into the latest snapshot. Keep unedited seats
      // and the figures set by games, including a figure on an unnamed seat.
      const players = readPlayers();
      if (dirty.size) {
        for (const index of dirty) {
          while (players.length <= index) players.push(emptySeat());
          players[index].name = cleanName(inputs[index].value);
        }
        localStorage.setItem(key, JSON.stringify({version: 1, players}));
      }
      dirty.clear();
      refresh(players);
      status.textContent = en ? "Defaults saved." : "Vorgaben gespeichert.";
    } catch { reportFailure(); }
  });
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) reload();
  });
  window.addEventListener("pageshow", reload);
  reload();
})();
