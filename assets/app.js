'use strict';

const $ = id => document.getElementById(id);
const firstYear = 2024;
const initialUrl = new URL(location.href);

const berlinYear = Number(new Intl.DateTimeFormat('en', {
  year: 'numeric',
  timeZone: 'Europe/Berlin'
}).format(new Date()));

const requestedLanguage = initialUrl.searchParams.get('lang');

let language = ['de', 'en'].includes(requestedLanguage)
  ? requestedLanguage
  : readPreference('language') === 'en' ? 'en' : 'de';

let years = [];
let data = null;
let previous = null;
let compareUnavailable = false;
let requestId = 0;
let toastTimer;

const cache = new Map();
const darkMedia = matchMedia('(prefers-color-scheme: dark)');

/* Translations */

const translations = {
  de: {
    eyebrow: 'Offene Daten für Deutschland',
    headline: 'Sozialwerte auf einen Blick.',
    description: 'Amtlich belegte Sozial- und Steuerkennzahlen. Übersichtlich, kostenlos und maschinenlesbar.',
    year: 'Kalenderjahr',
    search: 'Kennzahlen suchen',
    placeholder: 'z. B. Mindestlohn',
    compare: 'Mit Vorjahr vergleichen',
    benefits: 'Sachbezüge',
    allowances: 'Verpflegungspauschalen',
    minimumWage: 'Mindestlohn',
    minijob: 'Minijob',
    apiTitle: 'Daten für eigene Anwendungen',
    apiDescription: 'Alle Kennzahlen stehen auch als JSON zur freien Verwendung bereit.',
    copy: 'Kopieren',
    openJson: 'JSON öffnen',
    share: 'Link zu dieser Ansicht kopieren',
    disclaimer: 'Keine Rechts- oder Steuerberatung. Maßgeblich sind die amtlichen Quellen.',
    loading: 'Jahresdaten werden geladen ...',
    error: 'Daten konnten nicht geladen werden. Bitte erneut versuchen.',
    noResults: 'Keine Kennzahlen gefunden.',
    updated: 'Datenstand',
    sources: 'Quellen und Rechtsgrundlagen',
    sourceLink: 'Rechtsgrundlage öffnen',
    noSource: 'Keine Quellenangabe vorhanden.',
    metric: 'Kennzahl',
    change: 'Änderung',
    unchanged: 'Unverändert',
    copied: 'In die Zwischenablage kopiert.',
    copyError: 'Kopieren nicht möglich. Bitte manuell kopieren.',
    shareSection: 'Abschnitt verlinken',
    perHour: 'Pro Stunde',
    perMonth: 'Pro Monat',
    perMeal: 'Pro Mahlzeit',
    perDay: 'Pro vollem Tag',
    mealLunch: 'Sachbezug Mittagessen',
    mealAllowance: 'Verpflegungspauschale',
    minijobLimit: 'Minijobgrenze',
    breakfastDay: 'Frühstück · täglich',
    breakfastMonth: 'Frühstück · monatlich',
    lunchDay: 'Mittagessen · täglich',
    lunchMonth: 'Mittagessen · monatlich',
    dinnerDay: 'Abendessen · täglich',
    dinnerMonth: 'Abendessen · monatlich',
    fullDay: 'Vollverpflegung · täglich',
    fullMonth: 'Vollverpflegung · monatlich',
    travelFull: 'Inland · 24 Stunden',
    travelHalf: 'Inland · mehr als 8 Stunden / An- und Abreise mit Übernachtung',
    grossHour: 'Brutto-Stundenlohn',
    monthLimit: 'Monatliche Verdienstgrenze',
    yearLimit: 'Jährliche Verdienstgrenze',
    future: 'Gültig ab',
    noCompare: 'Vorjahresdaten nicht verfügbar.',
    dark: 'Dunkel',
    light: 'Hell',
    themeLabel: 'Farbschema wechseln',
    languageLabel: 'Switch to English',
    valueCopy: 'Wert kopieren'
  },

  en: {
    eyebrow: 'Open data for Germany',
    headline: 'Social reference values at a glance.',
    description: 'Officially sourced social security and tax reference values. Clear, free and machine-readable.',
    year: 'Calendar year',
    search: 'Search reference values',
    placeholder: 'e.g. minimum wage',
    compare: 'Compare with previous year',
    benefits: 'Non-cash benefits',
    allowances: 'Meal allowances',
    minimumWage: 'Minimum wage',
    minijob: 'Minijob',
    apiTitle: 'Data for your applications',
    apiDescription: 'All reference values are also freely available as JSON.',
    copy: 'Copy',
    openJson: 'Open JSON',
    share: 'Copy link to this view',
    disclaimer: 'Not legal or tax advice. Official sources take precedence.',
    loading: 'Loading annual data ...',
    error: 'Data could not be loaded. Please try again.',
    noResults: 'No matching reference values.',
    updated: 'Last updated',
    sources: 'Sources and legal references',
    sourceLink: 'Open legal reference',
    noSource: 'No source reference available.',
    metric: 'Reference value',
    change: 'Change',
    unchanged: 'Unchanged',
    copied: 'Copied to clipboard.',
    copyError: 'Unable to copy. Please copy manually.',
    shareSection: 'Copy section link',
    perHour: 'Per hour',
    perMonth: 'Per month',
    perMeal: 'Per meal',
    perDay: 'Per full day',
    mealLunch: 'Lunch benefit value',
    mealAllowance: 'Meal allowance',
    minijobLimit: 'Minijob threshold',
    breakfastDay: 'Breakfast · daily',
    breakfastMonth: 'Breakfast · monthly',
    lunchDay: 'Lunch · daily',
    lunchMonth: 'Lunch · monthly',
    dinnerDay: 'Dinner · daily',
    dinnerMonth: 'Dinner · monthly',
    fullDay: 'Full board · daily',
    fullMonth: 'Full board · monthly',
    travelFull: 'Domestic · 24 hours',
    travelHalf: 'Domestic · over 8 hours / arrival and departure with overnight stay',
    grossHour: 'Gross hourly rate',
    monthLimit: 'Monthly earnings limit',
    yearLimit: 'Annual earnings limit',
    future: 'Effective from',
    noCompare: 'Previous-year data unavailable.',
    dark: 'Dark',
    light: 'Light',
    themeLabel: 'Switch color scheme',
    languageLabel: 'Auf Deutsch wechseln',
    valueCopy: 'Copy value'
  }
};

/* Data structure */

const categories = [
  {
    key: 'sachbezugswerte',
    label: 'benefits',
    rows: [
      ['fruehstueck.taeglich', 'breakfastDay'],
      ['fruehstueck.monatlich', 'breakfastMonth'],
      ['mittagessen.taeglich', 'lunchDay'],
      ['mittagessen.monatlich', 'lunchMonth'],
      ['abendessen.taeglich', 'dinnerDay'],
      ['abendessen.monatlich', 'dinnerMonth'],
      ['vollverpflegung.taeglich', 'fullDay'],
      ['vollverpflegung.monatlich', 'fullMonth']
    ]
  },
  {
    key: 'verpflegungspauschalen',
    label: 'allowances',
    rows: [
      ['inland.voller_tag', 'travelFull'],
      ['inland.halber_tag', 'travelHalf']
    ]
  },
  {
    key: 'mindestlohn',
    label: 'minimumWage',
    rows: [['brutto_stunde', 'grossHour']]
  },
  {
    key: 'minijob',
    label: 'minijob',
    rows: [
      ['verdienstgrenze_monat', 'monthLimit'],
      ['verdienstgrenze_jahr', 'yearLimit']
    ]
  }
];

const highlights = [
  ['mindestlohn.brutto_stunde', 'minimumWage', 'perHour', 2],
  ['minijob.verdienstgrenze_monat', 'minijobLimit', 'perMonth', 0],
  ['sachbezugswerte.mittagessen.taeglich', 'mealLunch', 'perMeal', 2],
  ['verpflegungspauschalen.inland.voller_tag', 'mealAllowance', 'perDay', 0]
];

/* Helpers */

function readPreference(key) {
  try {
    return localStorage.getItem('sozialwerte-' + key);
  } catch {
    return null;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem('sozialwerte-' + key, value);
  } catch {
    /* Optional preference */
  }
}

function t(key) {
  return translations[language][key] || key;
}

function getValue(object, path) {
  return path.split('.').reduce(
    (value, key) => value?.[key], object
  );
}

function node(tag, className = '', content = '') {
  const el = document.createElement(tag);

  if (className) {
    el.className = className;
  }

  el.textContent = content;
  return el;
}

function currency(value, digits = 2) {
  return new Intl.NumberFormat(
    language === 'de' ? 'de-DE' : 'en-GB',
    {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    }
  ).format(value);
}

function difference(value, before) {
  const delta = Math.round((value - before) * 100) / 100;

  return delta === 0
    ? t('unchanged')
    : (delta > 0 ? '+' : '') + currency(delta);
}

function normalize(value) {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss');
}

function apiAddress(year) {
  return new URL(
    'data/' + year + '.json',
    document.baseURI
  ).href;
}

/* Data loading */

async function fetchJSON(url) {
  const response = await fetch(url, {
    cache: 'no-cache'
  });

  if (!response.ok) {
    throw new Error('HTTP ' + response.status);
  }

  return response.json();
}

async function getYear(year) {
  if (cache.has(year)) {
    return cache.get(year);
  }

  const result = await fetchJSON(apiAddress(year));

  if (
    result.year !== year ||
    !categories.every(category =>
      category.rows.every(([path]) =>
        Number.isFinite(
          getValue(result, category.key + '.' + path)
        )
      )
    )
  ) {
    throw new Error('Invalid annual data');
  }

  cache.set(year, result);
  return result;
}

/* Shareable URLs */

function updateURL() {
  if (!data) return;

  const url = new URL(location.href);

  url.searchParams.set('jahr', data.year);
  url.searchParams.delete('year');

  if ($('compareToggle').checked) {
    url.searchParams.set('vergleich', '1');
  } else {
    url.searchParams.delete('vergleich');
  }

  url.searchParams.set('lang', language);

  const q = $('searchInput').value.trim();

  if (q) {
    url.searchParams.set('q', q);
  } else {
    url.searchParams.delete('q');
  }

  history.replaceState(null, '', url.href);
}

/* Clipboard */

function toast(message) {
  const el = $('toast');

  el.textContent = message;
  el.hidden = false;

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2500);
}

async function copyText(value) {
  try {
    if (!navigator.clipboard) {
      throw new Error('Clipboard unavailable');
    }

    await navigator.clipboard.writeText(value);
    toast(t('copied'));

  } catch {
    const field = node('textarea');

    field.value = value;
    field.style.position = 'fixed';
    field.style.opacity = '0';

    document.body.append(field);
    field.select();

    let copied = false;

    try {
      copied = document.execCommand('copy');
    } catch {
      /* Show error */
    }

    field.remove();
    toast(t(copied ? 'copied' : 'copyError'));
  }
}

/* Language and theme */

function updateThemeLabel() {
  const explicit = document.documentElement.dataset.theme;
  const dark = explicit
    ? explicit === 'dark'
    : darkMedia.matches;

  $('themeToggle').textContent = t(dark ? 'light' : 'dark');
  $('themeToggle').setAttribute('aria-label', t('themeLabel'));
}

function applyLanguage() {
  document.documentElement.lang = language;
  document.title = 'de-sozialwerte | ' + t('headline');

  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });

  $('searchInput').placeholder = t('placeholder');

  $('languageToggle').textContent =
    language === 'de' ? 'EN' : 'DE';

  $('languageToggle').setAttribute(
    'aria-label', t('languageLabel')
  );

  updateThemeLabel();
}

/* Legal references */

function sourceURL(key) {
  if (key === 'sachbezugswerte') {
    return 'https://www.gesetze-im-internet.de/svev/__2.html';
  }

  if (key === 'verpflegungspauschalen') {
    return 'https://www.gesetze-im-internet.de/estg/__9.html';
  }

  if (key === 'minijob') {
    return 'https://www.gesetze-im-internet.de/sgb_4/__8.html';
  }

  const version = data.meta?.sources?.mindestlohn
    ?.match(/MiLoV(\d+)/i);

  return version
    ? `https://www.gesetze-im-internet.de/milov${version[1]}/__1.html`
    : 'https://www.gesetze-im-internet.de/milog/';
}

/* Highlight cards */

function renderHighlights(query) {
  const summary = $('summary');

  summary.replaceChildren();
  summary.hidden = Boolean(query);

  if (query) return;

  highlights.forEach(([path, label, unit, digits], i) => {
    const value = getValue(data, path);

    const card = node(
      'article',
      'summary-card' + (i === 0 ? ' featured' : '')
    );

    card.append(
      node('span', 'summary-label', t(label)),
      node('div', 'summary-value', currency(value, digits)),
      node('div', 'summary-unit', t(unit))
    );

    if (previous) {
      card.append(
        node(
          'div',
          'summary-change',
          difference(value, getValue(previous, path))
        )
      );
    }

    summary.append(card);
  });
}

/* Data tables */

function renderSection(category, rows) {
  const section = node('section', 'section-card');
  section.id = category.key;

  const header = node('div', 'section-header');

  const share = node(
    'button',
    'button button-outline',
    t('shareSection')
  );

  share.type = 'button';

  share.addEventListener('click', () => {
    const url = new URL(location.href);

    url.searchParams.delete('q');
    url.hash = category.key;

    copyText(url.href);
  });

  header.append(
    node('h2', 'section-title', t(category.label)),
    share
  );

  const wrap = node('div', 'table-wrap');
  const table = node('table', 'data-table');
  const head = node('thead');
  const heading = node('tr');

  const headers = [t('metric'), String(data.year)];

  if (previous) {
    headers.push(String(previous.year), t('change'));
  }

  headers.push(t('copy'));

  headers.forEach(label => {
    const th = node('th', '', label);
    th.scope = 'col';
    heading.append(th);
  });

  head.append(heading);
  table.append(head);

  const body = node('tbody');

  rows.forEach(([path, label]) => {
    const key = category.key + '.' + path;
    const value = getValue(data, key);
    const row = node('tr');

    row.append(
      node('td', '', t(label)),
      node('td', 'value', currency(value))
    );

    if (previous) {
      const before = getValue(previous, key);

      row.append(
        node('td', 'value', currency(before)),
        node(
          'td',
          'delta' + (value === before ? ' unchanged' : ''),
          difference(value, before)
        )
      );
    }

    const cell = node('td');
    const button = node('button', 'copy-value', t('copy'));

    button.type = 'button';
    button.setAttribute(
      'aria-label',
      t('valueCopy') + ': ' + t(label)
    );

    button.addEventListener('click', () => {
      copyText(
        new Intl.NumberFormat(
          language === 'de' ? 'de-DE' : 'en-GB',
          {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
            useGrouping: false
          }
        ).format(value)
      );
    });

    cell.append(button);
    row.append(cell);
    body.append(row);
  });

  table.append(body);
  wrap.append(table);

  const details = node('details', 'source-details');

  details.append(
    node('summary', '', t('sources'))
  );

  const source = node('div', 'source-content');

  source.append(
    node(
      'p',
      '',
      data.meta?.sources?.[category.key] || t('noSource')
    )
  );

  const link = node('a', '', t('sourceLink'));

  link.href = sourceURL(category.key);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';

  source.append(link);
  details.append(source);

  section.append(header, wrap, details);

  return section;
}

/* Dashboard rendering */

function render() {
  if (!data) return;

  const query = normalize(
    $('searchInput').value.trim()
  );

  renderHighlights(query);

  $('dataSections').replaceChildren();

  for (const category of categories) {
    const rows = category.rows.filter(([path, label]) => {
      if (!query) return true;

      return normalize([
        translations.de[category.label],
        translations.en[category.label],
        category.key,
        translations.de[label],
        translations.en[label],
        path,
        currency(getValue(data, category.key + '.' + path))
      ].join(' ')).includes(query);
    });

    const anchor = document.querySelector(
      `.category-nav a[href="#${category.key}"]`
    );

    if (anchor) {
      anchor.hidden = rows.length === 0;
    }

    if (rows.length) {
      $('dataSections').append(
        renderSection(category, rows)
      );
    }
  }

  if (!$('dataSections').children.length) {
    $('dataSections').append(
      node('p', 'empty-state', t('noResults'))
    );
  }

  $('apiUrl').textContent = apiAddress(data.year);
  $('openApi').href = apiAddress(data.year);

  const updated = data.meta?.last_updated;
  let status = String(data.year);

  if (updated) {
    status += ' · ' + t('updated') + ': ' + updated;
  }

  if (data.year > berlinYear) {
    status += ' · ' + t('future') + ': ' + data.year + '-01-01';
  }

  if (compareUnavailable) {
    status += ' · ' + t('noCompare');
  }

  $('dataStatus').textContent = status;
  $('dataStatus').classList.remove('is-error');

  updateURL();
}

/* Year selection and comparison */

async function loadYear(year) {
  const id = ++requestId;

  $('dataStatus').textContent = t('loading');
  $('dataStatus').classList.remove('is-error');

  $('compareToggle').disabled = !years.includes(year - 1);

  if ($('compareToggle').disabled) {
    $('compareToggle').checked = false;
  }

  try {
    const current = await getYear(year);

    let comparison = null;
    let unavailable = false;

    if ($('compareToggle').checked) {
      try {
        comparison = await getYear(year - 1);
      } catch {
        unavailable = true;
      }
    }

    if (id !== requestId) return;

    data = current;
    previous = comparison;
    compareUnavailable = unavailable;

    $('yearSelect').value = String(year);

    render();

  } catch (error) {
    if (id !== requestId) return;

    console.error(error);

    $('dataStatus').textContent = t('error');
    $('dataStatus').classList.add('is-error');

    if (data) {
      $('yearSelect').value = String(data.year);
      $('compareToggle').disabled = !years.includes(data.year - 1);
      $('compareToggle').checked = Boolean(previous);
    }
  }
}

/* Initialization */

async function init() {
  const savedTheme = readPreference('theme');

  if (savedTheme === 'light' || savedTheme === 'dark') {
    document.documentElement.dataset.theme = savedTheme;
  }

  applyLanguage();

  $('searchInput').value =
    initialUrl.searchParams.get('q') || '';

  $('compareToggle').checked =
    initialUrl.searchParams.get('vergleich') === '1';

  $('yearSelect').addEventListener('change', () => {
    loadYear(Number($('yearSelect').value));
  });

  $('compareToggle').addEventListener('change', () => {
    loadYear(Number($('yearSelect').value));
  });

  $('searchInput').addEventListener('input', render);

  $('copyApi').addEventListener('click', () => {
    if (data) {
      copyText(apiAddress(data.year));
    }
  });

  $('shareLink').addEventListener('click', () => {
    if (data) {
      copyText(location.href);
    }
  });

  $('languageToggle').addEventListener('click', () => {
    language = language === 'de' ? 'en' : 'de';

    savePreference('language', language);

    applyLanguage();
    render();
  });

  $('themeToggle').addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme
      ? document.documentElement.dataset.theme === 'dark'
      : darkMedia.matches;

    document.documentElement.dataset.theme =
      dark ? 'light' : 'dark';

    savePreference(
      'theme',
      document.documentElement.dataset.theme
    );

    updateThemeLabel();
  });

  darkMedia.addEventListener('change', updateThemeLabel);

  try {
    const latest = await fetchJSON(
      new URL('data/latest.json', document.baseURI)
    );

    if (
      !Number.isInteger(latest.year) ||
      latest.year < firstYear
    ) {
      throw new Error('Invalid latest year');
    }

    years = Array.from(
      { length: latest.year - firstYear + 1 },
      (_, i) => latest.year - i
    );

    $('yearSelect').replaceChildren(
      ...years.map(year => {
        const option = node('option', '', String(year));
        option.value = String(year);
        return option;
      })
    );

    $('yearSelect').disabled = false;

    const requested = Number(
      initialUrl.searchParams.get('jahr') ||
      initialUrl.searchParams.get('year')
    );

    const selected = years.includes(requested)
      ? requested
      : years.includes(berlinYear)
        ? berlinYear
        : latest.year;

    await loadYear(selected);

    if (location.hash) {
      requestAnimationFrame(() => {
        document.getElementById(
          location.hash.slice(1)
        )?.scrollIntoView();
      });
    }

  } catch (error) {
    console.error(error);

    $('dataStatus').textContent = t('error');
    $('dataStatus').classList.add('is-error');
  }
}

init();
