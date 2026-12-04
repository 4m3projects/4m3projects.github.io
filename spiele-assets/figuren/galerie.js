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
  const all = en ? 'All' : 'Alle';
  for (const [select, items] of [[category, groups], [type, types]]) {
    select.add(new Option(all, ''));
    for (const [key, name] of Object.entries(items)) select.add(new Option(label(name), key));
  }
  status.textContent = en ? 'Loading figures…' : 'Figuren werden geladen…';
  try {
    const response = await fetch(base + 'katalog.json');
    if (!response.ok) throw Error(response.status);
    const figures = Object.values(await response.json());
    const draw = () => {
      const shown = figures.filter(f => (!category.value || f.category === category.value) && (!type.value || f.gender === type.value));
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
    category.addEventListener('change', draw);
    type.addEventListener('change', draw);
    category.closest('.figure-filters').hidden = false;
    draw();
  } catch {
    status.textContent = en ? 'The figure catalogue could not be loaded.' : 'Der Figurenkatalog konnte nicht geladen werden.';
  }
})();
