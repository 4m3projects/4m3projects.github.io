"use strict";

(() => {
  const panel = document.querySelector("[data-local-profiles]");
  if (!panel) return;
  const en = document.documentElement.lang === "en";
  const t = (de, eng) => en ? eng : de;
  const get = selector => panel.querySelector(selector);
  const form = get("form");
  const field = get("input[name=name]");
  const profileList = get("[data-local-profiles-list]");
  const empty = get("[data-local-profiles-empty]");
  const status = get("[data-local-profiles-status]");
  const add = get("[data-add-local-profile]");
  const remove = get("[data-delete-local-profile]");
  const confirmation = get("[data-local-profile-confirm]");
  const picker = get("[data-local-figure-picker]");
  const figureList = get("[data-local-figure-list]");
  const figureStatus = get("[data-local-figure-status]");
  const search = get("[data-local-figure-search]");
  const preview = get("[data-local-figure-preview]");
  const figureLabel = get("[data-local-figure-label]");
  const key = "4m3-local-player-profiles-v1";
  const base = "/spiele-assets/figuren/";
  const idPattern = /^[a-z0-9][a-z0-9-]{0,62}$/;
  const figurePattern = /^[a-z0-9-]{1,60}$/;
  const cleanName = name => typeof name === "string"
    ? name.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, "").trim().slice(0, 26).replace(/[\ud800-\udbff]$/, "").trim()
    : "";
  const cleanFigure = value => typeof value === "string" && figurePattern.test(value) ? value : "";
  let active = null, figure = "", nameDirty = false, figureDirty = false, lastTrigger = null;
  let catalog = null, pending = null;

  const self = "__self__";
  const personalKey = "4m3-player-profile-v1";

  function ownProfile() {
    try {
      const current = localStorage.getItem(personalKey);
      const data = JSON.parse(current ?? localStorage.getItem("4m3-schlag-profile-v1"));
      const name = cleanName(data?.name), figure = cleanFigure(data?.figure);
      return name || figure ? {id: self, name: name || t("Mein Spielerprofil", "My player profile"), figure} : null;
    } catch { return null; }
  }
  function validOrder(order, profiles, own) {
    const known = new Set([...(own ? [self] : []), ...profiles.map(profile => profile.id)]);
    return [...(Array.isArray(order) ? order : []), ...known].filter(id => known.delete(id));
  }
  function read() {
    const raw = localStorage.getItem(key);
    const value = raw === null ? {version: 1, profiles: []} : JSON.parse(raw);
    if (value?.version !== 1 || !Array.isArray(value.profiles)) throw new Error("Unsupported local profiles");
    const seen = new Set();
    const profiles = value.profiles.flatMap(profile => {
      const id = profile?.id, name = cleanName(profile?.name);
      if (typeof id !== "string" || !idPattern.test(id) || !name || seen.has(id)) return [];
      seen.add(id);
      return [{id, name, figure: cleanFigure(profile.figure)}];
    });
    const own = ownProfile();
    return {profiles, own, order: validOrder(value.order, profiles, own)};
  }
  function write(snapshot) {
    const {profiles, own} = snapshot;
    const order = validOrder(snapshot.order, profiles, own);
    localStorage.setItem(key, JSON.stringify({version: 1, profiles, order}));
    return {...snapshot, order};
  }
  function showFailure() {
    status.textContent = t("Die Profile konnten in diesem Browser nicht geladen oder gespeichert werden.", "This browser could not load or save profiles.");
  }
  function character(id) {
    return catalog && Object.hasOwn(catalog, id) ? catalog[id] : null;
  }
  function imageFor(entry, size) {
    const img = document.createElement("img");
    img.src = base + entry.file;
    img.loading = "lazy";
    img.decoding = "async";
    img.width = img.height = size;
    img.alt = "";
    return img;
  }
  function nameOf(entry) {
    return entry[en ? "en" : "de"];
  }
  function drawProfiles({profiles, own, order}) {
    empty.textContent = profiles.length ? "" : t("Noch keine Mitspielerprofile gespeichert.", "No other player profiles yet.");
    const focus = document.activeElement;
    const restoreId = focus?.dataset.editLocalProfile;
    const restoreMove = focus?.dataset.localProfileMove ? [focus.closest("[data-local-profile]")?.dataset.localProfile, focus.dataset.localProfileMove] : null;
    const known = new Map(profiles.map(profile => [profile.id, profile]));
    if (own) known.set(self, own);
    profileList.replaceChildren(...order.map((id, index) => {
      const profile = known.get(id);
      const item = document.createElement("li"), name = document.createElement("strong");
      item.dataset.localProfile = id;
      const number = document.createElement("span");
      number.textContent = String(index + 1);
      number.className = "local-profile-position";
      const chosen = character(profile.figure);
      item.append(number);
      if (chosen) item.append(imageFor(chosen, 36));
      const info = document.createElement("div");
      name.textContent = profile.name;
      info.append(name);
      if (id === self || chosen) {
        const description = document.createElement("small");
        description.textContent = id === self ? t("Eigenes Profil", "Your own profile") : nameOf(chosen);
        info.append(description);
      }
      const actions = document.createElement("div");
      actions.className = "local-profile-actions";
      if (id !== self) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "site-control";
        button.textContent = t("Bearbeiten", "Edit");
        button.setAttribute("aria-label", t("Profil bearbeiten: ", "Edit profile: ") + profile.name);
        button.dataset.editLocalProfile = id;
        button.addEventListener("click", () => edit(id, button));
        actions.append(button);
      }
      for (const [direction, arrow, boundary] of [["up", "↑", index === 0], ["down", "↓", index === order.length - 1]]) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "site-control local-profile-move";
        button.dataset.localProfileMove = direction;
        const label = direction === "up" ? t("Nach oben: ", "Move up: ") : t("Nach unten: ", "Move down: ");
        button.setAttribute("aria-label", label + profile.name);
        button.title = label + profile.name;
        button.textContent = arrow;
        button.disabled = boundary;
        button.addEventListener("click", () => moveProfile(id, direction));
        actions.append(button);
      }
      item.append(info, actions);
      return item;
    }));
    if (restoreId) profileList.querySelector('[data-edit-local-profile="' + restoreId + '"]')?.focus({preventScroll:true});
    if (restoreMove?.[0]) {
      const row = profileList.querySelector('[data-local-profile="' + restoreMove[0] + '"]');
      const preferred = row?.querySelector('[data-local-profile-move="' + restoreMove[1] + '"]:not(:disabled)');
      (preferred ?? row?.querySelector('[data-local-profile-move]:not(:disabled)') ?? add).focus({preventScroll:true});
    }
  }
  function moveProfile(id, direction) {
    try {
      const snapshot = read();
      const position = snapshot.order.indexOf(id);
      const next = position + (direction === "up" ? -1 : 1);
      if (position < 0 || next < 0 || next >= snapshot.order.length) return;
      [snapshot.order[position], snapshot.order[next]] = [snapshot.order[next], snapshot.order[position]];
      drawProfiles(write(snapshot));
      const row = profileList.querySelector('[data-local-profile="' + id + '"]');
      const preferred = row?.querySelector('[data-local-profile-move="' + direction + '"]:not(:disabled)');
      (preferred ?? row?.querySelector('[data-local-profile-move]:not(:disabled)') ?? add).focus({preventScroll:true});
      status.textContent = t("Reihenfolge gespeichert.", "Order saved.");
    } catch { showFailure(); }
  }
  function refresh() {
    try {
      const values = read();
      drawProfiles(values);
      if (!catalog && !pending && (values.own?.figure || values.profiles.some(value => value.figure))) void loadCatalog();
    } catch { showFailure(); }
  }
  function showSelected() {
    const entry = character(figure);
    preview.hidden = !entry;
    if (entry) preview.src = base + entry.file;
    else preview.removeAttribute("src");
    figureLabel.textContent = entry ? nameOf(entry)
      : figure ? t("Gespeicherte Spielfigur", "Saved character") : t("Keine Figur ausgewählt", "No character selected");
    for (const button of figureList.querySelectorAll("[data-local-profile-figure]")) {
      button.setAttribute("aria-pressed", String(button.dataset.localProfileFigure === figure));
    }
  }
  function choose(id) {
    figure = id;
    figureDirty = true;
    showSelected();
    picker.open = false;
    picker.querySelector("summary").focus();
  }
  function drawFigures() {
    const match = search.value.trim().toLocaleLowerCase();
    const shown = Object.entries(catalog ?? {}).filter(([id, entry]) =>
      !match || [id, entry.de, entry.en].some(label => label.toLocaleLowerCase().includes(match)));
    const build = (id, name, entry) => {
      const item = document.createElement("li"), button = document.createElement("button");
      button.type = "button";
      button.dataset.localProfileFigure = id;
      if (entry) button.append(imageFor(entry, 72));
      button.append(document.createTextNode(name));
      button.addEventListener("click", () => choose(id));
      item.append(button);
      return item;
    };
    figureList.replaceChildren(build("", t("Ohne Figur", "No character")), ...shown.map(([id, entry]) => build(id, nameOf(entry), entry)));
    figureStatus.textContent = catalog ? (
      shown.length ? shown.length + t(" Figuren", " characters") : t("Keine passenden Figuren.", "No matching characters.")
    ) : "";
    showSelected();
  }
  function loadCatalog() {
    if (catalog) return Promise.resolve();
    if (pending) return pending;
    if (picker.open) figureStatus.textContent = t("Figuren werden geladen…", "Loading characters…");
    pending = fetch(base + "katalog.json").then(response => {
      if (!response.ok) throw Error(response.status);
      return response.json();
    }).then(data => {
      catalog = Object.fromEntries(Object.entries(data).filter(([id, entry]) =>
        figurePattern.test(id) && typeof entry?.de === "string" && typeof entry.en === "string"
        && typeof entry.file === "string" && /^[a-z0-9-]+\.(?:svg|webp)$/.test(entry.file)));
      refresh();
      if (picker.open) drawFigures();
      else if (!form.hidden) showSelected();
    }).catch(() => {
      if (picker.open) figureStatus.textContent = t("Figuren konnten nicht geladen werden.", "Could not load characters.");
    }).finally(() => { pending = null; });
    return pending;
  }
  function edit(id, trigger) {
    try {
      const existing = id === null ? null : read().profiles.find(profile => profile.id === id);
      if (id !== null && !existing) return refresh();
      active = id;
      lastTrigger = trigger;
      field.value = existing?.name ?? "";
      field.setCustomValidity("");
      figure = existing?.figure ?? "";
      nameDirty = figureDirty = false;
      picker.open = false;
      search.value = "";
      confirmation.hidden = true;
      remove.hidden = !existing;
      status.textContent = "";
      form.hidden = false;
      showSelected();
      field.focus();
      if (figure && !catalog) void loadCatalog();
    } catch { showFailure(); }
  }
  function close(returnId = active) {
    form.hidden = true;
    picker.open = false;
    confirmation.hidden = true;
    active = null;
    const target = returnId ? profileList.querySelector('[data-edit-local-profile="' + returnId + '"]') : lastTrigger;
    (target?.isConnected ? target : add).focus({preventScroll:true});
  }
  function newId(profiles) {
    // All public 4M3 games are served over HTTPS; the fallback also supports a local preview.
    let id;
    do {
      id = globalThis.crypto?.randomUUID?.() ?? ("player-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2));
    } while (profiles.some(profile => profile.id === id));
    return id;
  }
  add.addEventListener("click", () => edit(null, add));
  get("[data-cancel-local-profile]").addEventListener("click", () => close());
  remove.addEventListener("click", () => {
    confirmation.hidden = false;
    get("[data-confirm-local-profile-delete]").focus();
  });
  get("[data-cancel-local-profile-delete]").addEventListener("click", () => { confirmation.hidden = true; remove.focus(); });
  get("[data-confirm-local-profile-delete]").addEventListener("click", () => {
    if (!active || confirmation.hidden) return;
    try {
      const snapshot = read();
      snapshot.profiles = snapshot.profiles.filter(profile => profile.id !== active);
      drawProfiles(write(snapshot));
      close();
      status.textContent = t("Profil gelöscht.", "Profile deleted.");
    } catch { showFailure(); }
  });
  field.addEventListener("input", () => { nameDirty = true; field.setCustomValidity(""); status.textContent = ""; });
  picker.addEventListener("toggle", () => {
    if (!picker.open) return;
    drawFigures();
    if (!catalog) void loadCatalog();
  });
  search.addEventListener("input", drawFigures);
  form.addEventListener("submit", event => {
    event.preventDefault();
    try {
      const snapshot = read(), all = snapshot.profiles, existing = active ? all.find(profile => profile.id === active) : null;
      if (active && !existing) {
        status.textContent = t("Dieses Profil wurde in einem anderen Tab gelöscht.", "This profile was deleted in another tab.");
        return;
      }
      const updatedName = !existing || nameDirty ? cleanName(field.value) : existing.name;
      if (!updatedName) {
        field.setCustomValidity(t("Gib einen Spielernamen ein.", "Enter a player name."));
        field.reportValidity();
        return;
      }
      const saved = {id: existing?.id ?? newId(all), name: updatedName, figure: !existing || figureDirty ? figure : existing.figure};
      if (existing) all[all.indexOf(existing)] = saved;
      else all.push(saved);
      drawProfiles(write(snapshot));
      close(saved.id);
      status.textContent = t("Profil gespeichert.", "Profile saved.");
    } catch { showFailure(); }
  });
  window.addEventListener("storage", event => {
    if (event.key !== key && event.key !== personalKey && event.key !== "4m3-schlag-profile-v1" && event.key !== null) return;
    refresh();
    if (form.hidden || !active) return;
    try {
      const latest = read().profiles.find(profile => profile.id === active);
      if (!latest) return;
      if (!nameDirty) field.value = latest.name;
      if (!figureDirty) figure = latest.figure;
      showSelected();
    } catch { showFailure(); }
  });
  document.querySelector("#inline-game-profile")?.addEventListener("submit", refresh);
  panel.hidden = false;
  refresh();
})();
