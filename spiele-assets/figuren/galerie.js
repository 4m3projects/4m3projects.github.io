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
  status.textContent = en ? 'Loading figures…' : 'Figuren werden geladen…';
  try {
    const response = await fetch(base + 'katalog.json');
    if (!response.ok) throw Error(response.status);
    const figures = Object.values(await response.json());
    const draw = () => {
      const shown = figures.filter(f => (!categoryKey || f.category === categoryKey) && (!typeKey || f.gender === typeKey));
      list.replaceChildren(...shown.map(f => {
        const card = document.createElement('li'), img = document.createElement('img'), title = document.createElement('strong');
        img.alt = ''; img.width = 72; img.height = 72; img.loading = 'lazy'; img.decoding = 'async';
        img.src = base + f.file;
        title.textContent = f[en ? 'en' : 'de'];
        card.append(img, title);
        return card;
      }));
      status.textContent = shown.length ? (en ? `${shown.length} figures` : `${shown.length} Figuren`) : (en ? 'No matching figures.' : 'Keine passenden Figuren.');
    };
    const makeButtons = (group, entries, useIcons) => {
      for (const [key, name] of entries) {
        const button = document.createElement('button');
        button.type = 'button';button.textContent = label(name);
        if (useIcons) button.insertAdjacentHTML('afterbegin', figureTypeIcon(key));
        button.dataset.filter = key;
        button.addEventListener('click', () => {
          if (useIcons) {
            typeKey = typeKey === key ? '' : key;
            if (categoryKey && typeKey && !figures.some(f => f.category === categoryKey && f.gender === typeKey)) categoryKey = '';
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
    makeButtons(type, Object.entries(types), true);
    sync();
    category.closest('.figure-filters').hidden = false;
    draw();
  } catch {
    status.textContent = en ? 'The figure catalogue could not be loaded.' : 'Der Figurenkatalog konnte nicht geladen werden.';
  }
})();
