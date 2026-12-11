"use strict";

const keys = {
  theme: "4m3.theme.v1",
  youtube: "4m3.home.youtube.v1",
  playback: "4m3.home.video-playback.v1",
};
const preferences = {
  theme: ["system", "light", "dark"],
  youtube: ["off", "on"],
  playback: ["external", "internal"],
};
const settings = {};
function readSetting(name) {
  try {
    const value = localStorage.getItem(keys[name]);
    return preferences[name].includes(value) ? value : preferences[name][0];
  } catch {
    return preferences[name][0];
  }
}
function setSetting(name, value) {
  settings[name] = value;
  try { localStorage.setItem(keys[name], value); } catch { /* use the choice for this page */ }
}
for (const name of Object.keys(keys)) settings[name] = readSetting(name);
function applyTheme() {
  document.documentElement.dataset.theme = settings.theme;
}
applyTheme();

const english = document.documentElement.lang === "en";
const t = (de, en) => english ? en : de;
const homePath = t("/", "/en/");

// Shared by every modal on this website. The form closes the native dialog;
// Escape and focus trapping remain browser-managed.
function dialogHead(headingId, title) {
  const closeLabel = t("Schließen", "Close");
  return `<header class="site-dialog-head">
    <h2 id="${headingId}">${title}</h2>
    <form method="dialog"><button class="site-control site-dialog-close" type="submit"
      aria-label="${closeLabel}" title="${closeLabel}">×</button></form>
  </header>`;
}

function openSiteDialog(dialog, trigger) {
  if (dialog.open) return;
  if (typeof dialog.showModal !== "function") return;
  dialog.showModal();
  dialog.querySelector(".site-dialog-body").scrollTop = 0;
  dialog.querySelector(".site-dialog-close").focus({preventScroll: true});
  dialog.addEventListener("close", () => {
    if (!dialog.open && trigger?.isConnected) trigger.focus({preventScroll: true});
  }, {once: true});
}


document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const stickyNav = document.querySelector(".site-sticky");
  function measure(element, property) {
    if (!element) return;
    const update = () => root.style.setProperty(property, Math.ceil(element.getBoundingClientRect().height) + "px");
    update();
    if (typeof ResizeObserver === "function") new ResizeObserver(update).observe(element);
    else window.addEventListener("resize", update);
  }
  measure(stickyNav, "--site-sticky-height");
  const language = document.querySelector(".site-language");
  if (language) {
    document.addEventListener("click", event => { if (!language.contains(event.target)) language.open = false; });
    language.addEventListener("keydown", event => {
      if (event.key === "Escape" && language.open) {
        language.open = false;
        language.querySelector("summary").focus();
      }
    });
  }

  // All strings below are site-authored markup. User-visible URLs/titles are set using DOM properties.
  const utility = document.createElement("div");
  utility.innerHTML = `
    <div class="site-utilities" role="group" aria-label="${t("Seitenfunktionen", "Page controls")}"><div class="wrap site-utility-inner">
      <a class="site-control" href="${homePath}" aria-label="${t("4M3: Startseite", "4M3: Home")}" title="${t("4M3: Startseite", "4M3: Home")}">
        <strong>4M3</strong>
      </a>
      
      <button type="button" class="site-control" data-settings aria-label="${t("Einstellungen", "Settings")}" title="${t("Einstellungen", "Settings")}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.08A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.08A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.08A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.08A1.7 1.7 0 0 0 19.4 15Z"/></svg>
      </button>
    
      <button type="button" class="site-control" data-fullscreen aria-label="${t("Vollbild", "Full screen")}" title="${t("Vollbild öffnen", "Enter full screen")}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/></svg></button>
      <button type="button" class="site-control" data-share aria-label="${t("Teilen", "Share")}" title="${t("Teilen", "Share")}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/></svg>
      </button>
      </div></div>
    <button type="button" class="site-control site-fullscreen-exit" data-fullscreen-exit aria-label="${t("Vollbild beenden", "Exit full screen")}" title="${t("Vollbild beenden", "Exit full screen")}" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5"/></svg></button>
    <dialog class="site-dialog" data-panel="share" aria-labelledby="share-heading">
      ${dialogHead("share-heading", t("Seite teilen", "Share this page"))}
      <div class="site-dialog-body">
      <label for="site-share-link">${t("Link zur aktuellen Seite", "Link to this page")}</label>
      <input id="site-share-link" type="url" readonly>
      <div class="site-actions">
        <button type="button" class="site-control" data-copy>${t("Link kopieren", "Copy link")}</button>
        <button type="button" class="site-control" data-native-share hidden>${t("Weitere Apps …", "More apps…")}</button>
        <a class="site-control" data-whatsapp target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
      </div>
      <p class="site-status" role="status"></p>
      </div>
    </dialog>
    <dialog class="site-dialog" data-panel="settings" aria-labelledby="settings-heading">
      ${dialogHead("settings-heading", t("Einstellungen", "Settings"))}
      <div class="site-dialog-body">
      <fieldset><legend>${t("Spiele", "Games")}</legend>
        <div class="site-actions">
          <a class="site-control" data-inline-player-profile href="${t("/infos/projekte/spiele/", "/en/projects/games/")}#spielerprofil">${t("Mein Spielerprofil", "My player profile")}</a>
          <a class="site-control" data-inline-player-profile href="${t("/infos/projekte/spiele/", "/en/projects/games/")}#lokale-spieler">${t("Lokale Spielerprofile", "Local player profiles")}</a>
          <a class="site-control" href="${t("/infos/projekte/spiele/figuren/", "/en/projects/games/characters/")}">${t("Spielfiguren", "Game characters")}</a>
          <a class="site-control" href="/brettspiel4m3/?settings=storage&amp;lang=${english ? "en" : "de"}">${t("Speicherverwaltung", "Manage saved games")}</a>
        </div>
      </fieldset>
      <fieldset><legend>${t("Darstellung", "Appearance")}</legend>
        <label><input name="theme" type="radio" value="system"> System</label>
        <label><input name="theme" type="radio" value="light"> ${t("Hellmodus", "Light")}</label>
        <label><input name="theme" type="radio" value="dark"> ${t("Dunkelmodus", "Dark")}</label>
        <p>${t("Gilt in diesem Browser auch für Rechner4M3 und Zeit4M3.", "Also applies to Rechner4M3 and Zeit4M3 in this browser.")}</p>
      </fieldset>
      <fieldset${english ? " hidden" : ""}><legend>Vorstellungsvideos</legend>
        <label><input name="playback" type="radio" value="external"> Auf YouTube öffnen (neuer Tab)</label>
        <label><input name="playback" type="radio" value="internal"> Im Player auf dieser Seite öffnen</label>
      </fieldset>
      <fieldset${english ? " hidden" : ""}><legend>YouTube-Einbettungen</legend>
        <label><input name="youtube" type="checkbox"> YouTube-Inhalte auf dieser Website erlauben</label>
        <p>Erst wenn du die Einbettung erlaubst und ein Video im Player öffnest, verbindet sich dein Browser mit YouTube. Die Vorschaubilder stammen von 4M3.</p>
      </fieldset>
      </div>
    </dialog>
    <dialog class="site-dialog site-player" data-panel="video" aria-labelledby="player-heading">
      ${dialogHead("player-heading", "Vorstellungsvideo")}
      <div class="site-dialog-body">
      <p data-player-note>Erlaube YouTube-Inhalte, um dieses Video hier abzuspielen.</p>
      <div data-player-frame></div>
      <div class="site-actions">
        <button type="button" class="site-control" data-allow>YouTube erlauben und abspielen</button>
        <a class="site-control" data-external target="_blank" rel="noopener noreferrer">Auf YouTube ansehen ↗</a>
      </div>
      </div>
    </dialog>`;
  document.body.append(utility);
  utility.querySelectorAll("[data-inline-player-profile]").forEach(link => link.addEventListener("click", event => {
    const url = new URL(link.href);
    if (url.pathname !== location.pathname.replace(/\/index\.html$/, "/")) return;
    const target = document.getElementById(url.hash.slice(1));
    if (!target || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    utility.querySelector('[data-panel="settings"]').close();
    requestAnimationFrame(() => target.querySelector("[data-add-local-profile], input")?.focus({preventScroll:true}));
  }));
  measure(utility.querySelector(".site-utilities"), "--site-utility-height");
  root.classList.add("has-site-utilities");

  const bar = utility.querySelector(".site-utilities");
  const enter = utility.querySelector("[data-fullscreen]");
  const exit = utility.querySelector("[data-fullscreen-exit]");
  let fullscreenMode = "";
  function showFullscreen(mode) {
    fullscreenMode = mode;
    root.classList.toggle("site-focus-mode", Boolean(mode));
    bar.hidden = Boolean(mode);
    exit.hidden = !mode;
    (mode ? exit : enter).focus({preventScroll:true});
  }
  async function leaveFullscreen() {
    if (fullscreenMode === "native" && document.fullscreenElement === root) {
      try { await document.exitFullscreen(); } catch { return; }
    }
    showFullscreen("");
  }
  enter.addEventListener("click", async () => {
    if (document.fullscreenEnabled && typeof root.requestFullscreen === "function") {
      try {
        await root.requestFullscreen();
        if (document.fullscreenElement === root) return showFullscreen("native");
      } catch { /* Use the same view without native fullscreen. */ }
    }
    showFullscreen("focus");
  });
  exit.addEventListener("click", leaveFullscreen);
  document.addEventListener("fullscreenchange", () => {
    if (fullscreenMode === "native" && document.fullscreenElement !== root) showFullscreen("");
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || fullscreenMode !== "focus" || document.querySelector("dialog[open]")) return;
    event.preventDefault();
    void leaveFullscreen();
  });

  const share = utility.querySelector('[data-panel="share"]');
  const shareInput = share.querySelector("input");
  const shareStatus = share.querySelector('[role="status"]');
  const nativeShare = share.querySelector("[data-native-share]");
  const panel = utility.querySelector('[data-panel="settings"]');
  const video = utility.querySelector('[data-panel="video"]');
  const player = video.querySelector("[data-player-frame]");
  const playerNote = video.querySelector("[data-player-note]");
  const allow = video.querySelector("[data-allow]");
  let activeIntro = null;

  utility.querySelector("[data-share]").addEventListener("click", (event) => {
    shareInput.value = location.href;
    share.querySelector("[data-whatsapp]").href = "https://wa.me/?text=" + encodeURIComponent(shareInput.value);
    nativeShare.hidden = typeof navigator.share !== "function";
    shareStatus.textContent = "";
    openSiteDialog(share, event.currentTarget);
  });
  share.querySelector("[data-copy]").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(shareInput.value);
      shareStatus.textContent = t("Link kopiert.", "Link copied.");
    } catch {
      shareInput.focus();
      shareInput.select();
      shareStatus.textContent = t("Der Link ist markiert und kann manuell kopiert werden.", "The link is selected. You can copy it manually.");
    }
  });
  nativeShare.addEventListener("click", async () => {
    try {
      await navigator.share({ title: document.title, url: shareInput.value });
    } catch (error) {
      if (error.name !== "AbortError") shareStatus.textContent = t("Du kannst den Link stattdessen kopieren.", "You can copy the link instead.");
    }
  });

  function renderSettings() {
    for (const input of panel.querySelectorAll('input[type="radio"]')) {
      input.checked = settings[input.name] === input.value;
    }
    panel.querySelector('input[name="youtube"]').checked = settings.youtube === "on";
    for (const intro of intros) {
      const internal = settings.playback === "internal";
      intro.caption.textContent = internal ? "Im Player auf dieser Seite öffnen" : intro.externalCaption;
      intro.note.textContent = internal
        ? "Der Player verbindet sich erst nach Zustimmung mit YouTube."
        : intro.externalNote;
    }
  }
  utility.querySelector("[data-settings]").addEventListener("click", (event) => {
    renderSettings();
    openSiteDialog(panel, event.currentTarget);
  });
  panel.addEventListener("change", (event) => {
    const { name, type, value, checked } = event.target;
    if (!Object.hasOwn(keys, name)) return;
    const choice = type === "checkbox" ? (checked ? "on" : "off") : value;
    if (!preferences[name].includes(choice)) return;
    setSetting(name, choice);
    applyTheme();
    renderSettings();
  });

  function stopVideo() {
    player.replaceChildren();
    player.hidden = true;
    allow.hidden = false;
    playerNote.textContent = "Erlaube YouTube-Inhalte, um dieses Video hier abzuspielen.";
  }
  function loadVideo() {
    if (!activeIntro || !video.open || settings.youtube !== "on" || player.firstChild) return;
    const frame = document.createElement("iframe");
    frame.src = "https://www.youtube-nocookie.com/embed/" + activeIntro.id;
    frame.title = activeIntro.title;
    frame.allow = "encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    player.hidden = false;
    allow.hidden = true;
    playerNote.textContent = "Falls das Video im Player nicht verfügbar ist, öffne es direkt auf YouTube.";
    player.append(frame);
  }
  const intros = [];
  for (const anchor of document.querySelectorAll(".intro-video .video-link[href]")) {
    const link = new URL(anchor.href);
    const id = link.searchParams.get("v");
    const caption = anchor.querySelector("small");
    const note = anchor.closest(".intro-video").querySelector(".video-note");
    if (link.origin !== "https://www.youtube.com" || link.pathname !== "/watch" ||
        !id || !/^[A-Za-z0-9_-]{11}$/.test(id) || !caption || !note) continue;
    const title = Array.from(caption.parentElement.childNodes)
      .filter(node => node.nodeType === Node.TEXT_NODE).map(node => node.textContent).join("").trim();
    const intro = { anchor, caption, note, id, title, externalCaption: caption.textContent, externalNote: note.textContent };
    intros.push(intro);
    anchor.addEventListener("click", (event) => {
      if (settings.playback !== "internal" || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.shiftKey || event.ctrlKey || event.altKey) return;
      event.preventDefault();
      activeIntro = intro;
      video.querySelector("h2").textContent = intro.title;
      video.querySelector("[data-external]").href = anchor.href;
      stopVideo();
      openSiteDialog(video, anchor);
      loadVideo();
    });
  }
  allow.addEventListener("click", () => {
    setSetting("youtube", "on");
    loadVideo();
    video.querySelector("[data-external]").focus();
  });
  video.addEventListener("close", () => {
    if (video.open) return;
    stopVideo();
    activeIntro = null;
  });
  window.addEventListener("storage", (event) => {
    for (const name of Object.keys(keys)) {
      if (event.key === keys[name] || event.key === null) settings[name] = readSetting(name);
    }
    applyTheme();
    renderSettings();
    if (video.open && settings.youtube !== "on") stopVideo();
  });
  renderSettings();
});

document.addEventListener("DOMContentLoaded", () => {
  const overview = t("/infos/projekte/hilfe/", "/en/help/");
  const routes = new Map(english ? [
    ["/en/", ["start", "Home"]],
    ["/en/projects/", ["projects", "Projects"]],
    ["/en/projects/tools/", ["tools", "Tools"]],
    ["/en/projects/games/", ["games", "Games"]],
    ["/en/about/", ["team", "About us"]],
    ["/en/about/jens/", ["profile", "Team profiles"]],
    [overview, ["overview", "Help overview"]],
  ] : [
    ["/", ["start", "Startseite"]],
    ["/infos/projekte/", ["projects", "Projekte"]],
    ["/infos/projekte/tools/", ["tools", "Tools"]],
    ["/infos/projekte/spiele/", ["games", "Spiele"]],
    ["/infos/projekte/sticker/", ["stickers", "Sticker"]],
    ["/infos/projekte/faktenchecks/", ["factchecks", "Faktenchecks"]],
    ["/infos/projekte/musik/", ["music", "Musik"]],
    ["/infos/projekte/youtube/", ["youtube", "YouTube-Kanäle"]],
    ["/infos/projekte/weitere/", ["other", "Weitere Projekte"]],
    ["/infos/ueber-uns/", ["team", "Über uns"]],
    [overview, ["overview", "Hilfeübersicht"]],
  ]);
  const path = location.pathname.replace(/\/index\.html$/, "/").replace(/\/?$/, "/");
  const intro = Boolean(document.querySelector(".intro-video"));
  const current = english ? document.body.dataset.helpTopic : (routes.get(path)?.[0] ?? (intro ? "video" : null));
  const header = document.querySelector(".site-bar");
  if (!header || !current || typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;

  const launcher = document.createElement("button");
  launcher.className = "site-control site-help-button";
  launcher.type = "button";
  launcher.setAttribute("aria-label", t("Hilfe zu dieser Seite", "Help for this page"));
  launcher.setAttribute("aria-haspopup", "dialog");
  launcher.title = t("Hilfe zu dieser Seite", "Help for this page");
  launcher.textContent = "?";
  header.append(launcher);

  const dialog = document.createElement("dialog");
  dialog.className = "site-dialog site-help";
  dialog.setAttribute("aria-labelledby", "site-help-heading");
  dialog.innerHTML = `
    ${dialogHead("site-help-heading", t("Hilfe", "Help"))}
    <div class="site-dialog-body">
      <h3 data-help-title>${t("Hilfe", "Help")}</h3>
      <div data-help-content aria-live="polite"></div>
      <div class="site-help-links">
        <label for="site-help-topic">${t("Andere Themen dieser Website", "More topics on this website")}</label>
        <select id="site-help-topic"></select>
        <a href="${overview}">${t("Zur Hilfeübersicht", "Help overview")}</a>
      </div>
    </div>`;
  document.body.append(dialog);

  const topicLabels = new Map(Array.from(routes.values()));
  if (!english) topicLabels.set("video", "Vorstellungsvideos");
  const select = dialog.querySelector("select");
  for (const [key,label] of topicLabels) select.add(new Option(label, key));
  const heading = dialog.querySelector("[data-help-title]");
  const scroll = dialog.querySelector(".site-dialog-body");
  const body = dialog.querySelector("[data-help-content]");
  let pending;
  let revision = 0;

  function loadTopics() {
    pending ??= fetch(t("/help-topics.json?v=stickers-1", "/en/help-topics.json?v=3"), { credentials: "same-origin" })
      .then(response => {
        if (!response.ok) throw new Error("Hilfe nicht verfügbar");
        return response.json();
      })
      .catch(error => {
        pending = null; // A transient failure should not prevent retry on the next open.
        throw error;
      });
    return pending;
  }

  async function showTopic(key) {
    const attempt = ++revision;
    scroll.scrollTop = 0;
    heading.textContent = t("Hilfe: ", "Help: ") + topicLabels.get(key);
    body.textContent = t("Hilfe wird geladen …", "Loading help…");
    try {
      const topics = await loadTopics();
      if (!dialog.open || attempt !== revision) return;
      const topic = Object.hasOwn(topics, key) ? topics[key] : null;
      if (!topic || !Array.isArray(topic.paragraphs)) throw new Error("Thema nicht verfügbar");
      heading.textContent = t("Hilfe: ", "Help: ") + topic.title;
      body.replaceChildren(...topic.paragraphs.map(text => {
        const paragraph = document.createElement("p");
        paragraph.textContent = text;
        return paragraph;
      }));
    } catch {
      if (dialog.open && attempt === revision) body.textContent = t("Dieser Hilfetext konnte nicht geladen werden. Die Hilfeübersicht ist unten verlinkt.", "This topic could not load. Use the help overview below.");
    }
  }

  function openHelp() {
    if (dialog.open) return;
    select.value = current;
    openSiteDialog(dialog, launcher);
    void showTopic(current);
  }
  launcher.addEventListener("click", openHelp);
  select.addEventListener("change", () => { void showTopic(select.value); });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    revision++;
    const url = new URL(location.href);
    if (url.searchParams.get("hilfe") === "1") {
      url.searchParams.delete("hilfe");
      history.replaceState(history.state, "", url);
    }
  });
  if (new URLSearchParams(location.search).get("hilfe") === "1") openHelp();
});
