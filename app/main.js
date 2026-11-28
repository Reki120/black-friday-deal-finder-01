// The deal finder: a searchable, filterable board of checked Black Friday deals, plus a page per deal.
// Deals live in data.js, the verdict maths in score.js, the HTML in views.js — this file only wires them
// together. Filter state rides in the hash query (#/?cat=Audio&min=50) so a filtered board is a link.
//
//   #/            the board (search, category chips, store, min discount, sort)
//   #/deal/<id>   one deal
//
// window.__shotReady is false while a page renders and true once it is on screen, so a screenshot script
// knows when to capture.

import { deals } from './data.js';
import { percentOff, savings, score } from './score.js';
import { deal, grid, list, missing } from './views.js';

const app = document.getElementById('app');

function readState() {
  const q = new URLSearchParams(location.hash.split('?')[1] ?? '');
  return {
    q: q.get('q') ?? '',
    cat: q.get('cat') ?? '',
    store: q.get('store') ?? '',
    min: Number(q.get('min') ?? 0) || 0,
    sort: q.get('sort') ?? 'score',
  };
}

function apply(state) {
  const needle = state.q.trim().toLowerCase();
  const shown = deals.filter(
    (d) =>
      (needle === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(needle)) &&
      (state.cat === '' || d.category === state.cat) &&
      (state.store === '' || d.store === state.store) &&
      percentOff(d) >= state.min,
  );
  const by = {
    score: (a, b) => score(b) - score(a),
    off: (a, b) => percentOff(b) - percentOff(a),
    save: (a, b) => savings(b) - savings(a),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  };
  return shown.sort(by[state.sort] ?? by.score);
}

function writeHash(state) {
  const q = new URLSearchParams();
  if (state.q) q.set('q', state.q);
  if (state.cat) q.set('cat', state.cat);
  if (state.store) q.set('store', state.store);
  if (state.min) q.set('min', String(state.min));
  if (state.sort !== 'score') q.set('sort', state.sort);
  const next = `#/${q.toString() ? `?${q}` : ''}`;
  if (location.hash !== next) history.replaceState(null, '', next);
}

function renderBoard(state) {
  document.title = 'Black Friday Deal Finder';
  app.innerHTML = list(deals, state, apply(state));
  const refresh = () => {
    const shown = apply(state);
    app.querySelector('#results').innerHTML = grid(shown);
    app.querySelector('#count').textContent = `${shown.length} of ${deals.length} deals shown`;
    writeHash(state);
  };
  app.querySelector('#q').addEventListener('input', (e) => {
    state.q = e.target.value;
    refresh();
  });
  app.querySelectorAll('[data-cat]').forEach((b) =>
    b.addEventListener('click', () => {
      state.cat = b.dataset.cat;
      app.querySelectorAll('[data-cat]').forEach((x) => x.classList.toggle('on', x.dataset.cat === state.cat));
      refresh();
    }),
  );
  app.querySelector('#store').addEventListener('change', (e) => {
    state.store = e.target.value;
    refresh();
  });
  app.querySelector('#min').addEventListener('change', (e) => {
    state.min = Number(e.target.value);
    refresh();
  });
  app.querySelector('#sort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    refresh();
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Black Friday Deal Finder`;
    app.innerHTML = found ? deal(found) : missing();
  } else {
    renderBoard(readState());
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
