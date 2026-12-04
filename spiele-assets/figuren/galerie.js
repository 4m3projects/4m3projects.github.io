'use strict';
(async () => {
  const en = document.documentElement.lang === 'en';
  const base = '/spiele-assets/figuren/';
  const get = id => document.getElementById(id);
  const category = get('figure-category'), type = get('figure-type');
  const status = get('figure-status'), list = get('figure-list');
  const groups = {
    team: ['4M3-Team','4M3 team'], jobs: ['Berufe','Jobs'], adults: ['Erwachsene','Adults'], children: ['Kinder','Children'],
    animals: ['Tiere','Animals'], smileys: ['Smileys','Smileys'], sports: ['Sport','Sports'],
    fantasy: ['Fantasie','Fantasy'], space: ['Weltraum','Space']
  };
  const types = {female: ['Weiblich','Female'], male: ['Männlich','Male'], neutral: ['Neutral','Neutral']};
  const label = pair => pair[en ? 1 : 0];
  let categoryKey = '', typeKey = '';
  const symbols={male:'<circle cx="10" cy="14" r="5"/><path d="m14 10 6-6m-5 0h5v5"/>',female:'<circle cx="12" cy="9" r="5"/><path d="M12 14v7m-3-3h6"/>',neutral:'<circle cx="12" cy="12" r="6"/><path d="M9 12h6"/>'};
  const figureTypeIcon=id=>'<svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+symbols[id]+'</svg>';
  const tr = (de, english) => en ? english : de;
  const form = get('inline-game-profile'), picker = get('inline-figure-picker');
  const storageKey = '4m3-player-profile-v1';
  const nameInput = get('inline-profile-name'), preview = get('inline-profile-preview');
  const selectedLabel = get('inline-profile-figure'), message = get('inline-profile-status');
  const cleanName = name => typeof name === 'string' ? name.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 26).replace(/[\ud800-\udbff]$/, '').trim() : '';
  let selected = '', catalog = {}, ready = false, loading, dirtyName = false, dirtyFigure = false;
  function readProfile(){
    try {
      const current = localStorage.getItem(storageKey);
      const data = JSON.parse(current ?? localStorage.getItem('4m3-schlag-profile-v1'));
      return {name:cleanName(data?.name),figure:typeof data?.figure === 'string' && /^[a-z0-9-]{1,60}$/.test(data.figure) ? data.figure : ''};
    } catch { return {name:'',figure:''}; }
  }
  // Reuse the public team portraits in the dialog; grid and game assets stay small.
  const teamDetails = new Set(['jens', 'isa', 'kai', 'andy', 'kater']);
  const detail = get('figure-detail');
  const detailSave = get('figure-detail-save'), detailMessage = get('figure-detail-status');
  let detailId = '';
  function openFigure(id, trigger) {
    const figure = catalog[id];
    detailId = id;
    const title = label([figure.de, figure.en]);
    get('figure-detail-title').textContent = title;
    const img = get('figure-detail-image');
    const thumbnail = base + figure.file;
    const large = figure.category === 'team' && teamDetails.has(id) ? '/bilder/team/' + id + '-512.webp' : thumbnail;
    img.onerror = large === thumbnail ? null : () => {
      if (img.getAttribute('src') !== large) return;
      img.onerror = null;
      img.src = thumbnail;
    };
    img.src = large;img.alt = title;
    detailSave.hidden = readProfile().figure === id;
    detailMessage.textContent = detailSave.hidden ? tr('Das ist deine aktuelle Spielfigur.','This is your current character.') : '';
    openSiteDialog(detail, trigger);
  }
  detailSave?.addEventListener('click', () => {
    if (!detail.open || !Object.hasOwn(catalog, detailId)) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({...readProfile(),figure:detailId}));
      detailSave.hidden = true;
      detail.querySelector('.site-dialog-close').focus({preventScroll:true});
      detailMessage.textContent = tr('Als deine Spielfigur gespeichert.','Saved as your character.');
    } catch {
      detailMessage.textContent = tr('Die Spielfigur konnte in diesem Browser nicht gespeichert werden.','This browser could not save your character.');
    }
  });
  function showSelected(){
    const figure = Object.hasOwn(catalog, selected) ? catalog[selected] : null;
    preview.hidden = !figure;
    if (figure) preview.src = base + figure.file;
    else preview.removeAttribute('src');
    selectedLabel.textContent = figure ? label([figure.de,figure.en]) : selected ? tr('Gespeicherte Figur','Saved character') : tr('Keine Figur ausgewählt','No character selected');
    for (const button of list.querySelectorAll('[data-figure-choice]')) button.setAttribute('aria-pressed',String(button.dataset.figureChoice === selected));
  }
  function selectFigure(id){
    selected = id;dirtyFigure = true;showSelected();message.textContent = '';
    picker.open = false;picker.querySelector('summary').focus();
  }
  if (form) {
    const current = readProfile();
    nameInput.value = current.name;
    selected = current.figure;
    showSelected();
    form.hidden = false;
    nameInput.addEventListener('input', () => { dirtyName = true;message.textContent = ''; });
    picker.addEventListener('toggle', () => { if (picker.open) loadCatalog(); });
    window.addEventListener('storage', event => {
      if (event.key !== storageKey) return;
      const next = readProfile();
      if (!dirtyName) nameInput.value = next.name;
      if (!dirtyFigure) selected = next.figure;
      showSelected();
      if (selected) loadCatalog();
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const last = readProfile();
      const next = {name:dirtyName ? cleanName(nameInput.value) : last.name,figure:dirtyFigure ? selected : last.figure};
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
        nameInput.value = next.name;selected = next.figure;dirtyName = dirtyFigure = false;
        showSelected();message.textContent = tr('Profil gespeichert.','Profile saved.');
      } catch {
        message.textContent = tr('Das Profil konnte in diesem Browser nicht gespeichert werden.','This browser could not save your profile.');
      }
    });
  }
  function loadCatalog(){
    if (ready || loading) return loading;
    status.textContent = tr('Figuren werden geladen…','Loading figures…');
    loading = load().finally(() => { loading = null; });
    return loading;
  }
  async function load(){
   try {
    const response = await fetch(base + 'katalog.json');
    if (!response.ok) throw Error(response.status);
    catalog = await response.json();
    const figures = Object.entries(catalog);
    const draw = () => {
      const shown = figures.filter(([,f]) => (!categoryKey || f.category === categoryKey) && (!typeKey || f.gender === typeKey));
      list.replaceChildren(...shown.map(([id,f]) => {
        const card = document.createElement('li'), img = document.createElement('img'), title = document.createElement('strong');
        img.alt = ''; img.width = 72; img.height = 72; img.loading = 'lazy'; img.decoding = 'async';
        img.src = base + f.file;
        title.textContent = f[en ? 'en' : 'de'];
        if (form) {
          const choose = document.createElement('button');
          choose.type = 'button';choose.dataset.figureChoice = id;
          choose.addEventListener('click', () => selectFigure(id));
          choose.append(img, title);card.append(choose);
        } else if (detail) {
          const open = document.createElement('button');
          open.type = 'button';open.className = 'figure-detail-trigger';
          open.setAttribute('aria-haspopup','dialog');
          open.addEventListener('click', () => openFigure(id, open));
          open.append(img, title);card.append(open);
        } else card.append(img, title);
        return card;
      }));
      if (form) {
        const card = document.createElement('li'), none = document.createElement('button');
        none.type = 'button';none.dataset.figureChoice = '';
        none.textContent = tr('Ohne Figur','No character');
        none.addEventListener('click', () => selectFigure(''));
        card.append(none);list.prepend(card);showSelected();
      }
      status.textContent = shown.length ? (en ? `${shown.length} figures` : `${shown.length} Figuren`) : (en ? 'No matching figures.' : 'Keine passenden Figuren.');
    };
    const makeButtons = (group, entries, useIcons) => {
      for (const [key, name] of entries) {
        const button = document.createElement('button');
        button.type = 'button';button.textContent = label(name);
        if (useIcons && key) button.insertAdjacentHTML('afterbegin', figureTypeIcon(key));
        button.dataset.filter = key;
        button.addEventListener('click', () => {
          if (useIcons) {
            typeKey = typeKey === key ? '' : key;
            if (categoryKey && typeKey && !figures.some(([,f]) => f.category === categoryKey && f.gender === typeKey)) categoryKey = '';
          } else categoryKey = key;
          sync();draw();
        });
        group.append(button);
      }
    };
    const sync = () => {
      for (const [group, key] of [[category, categoryKey], [type, typeKey]]) {
        for (const button of group.children) button.setAttribute('aria-pressed', String(button.dataset.filter === key));
      }
    };
    makeButtons(category, [['', ['Alle Kategorien','All categories']], ...Object.entries(groups)], false);
    makeButtons(type, [['', ['Alle','All']], ...Object.entries(types)], true);
    sync();
    category.closest('.figure-filters').hidden = false;
    draw();ready = true;
   } catch {
    status.textContent = en ? 'The figure catalogue could not be loaded.' : 'Der Figurenkatalog konnte nicht geladen werden.';
   }
  }
  if (!form || selected || picker.open) loadCatalog();
})();
