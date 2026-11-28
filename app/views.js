// HTML for each page, built from the deal data. Every value is escaped before it goes into the page.

import { percentOff, savings, score, verdict } from './score.js';

const escape = (s) => String(s).replace(/[&<>\"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) =>
  n % 1 === 0 ? `$${n.toLocaleString('en-US')}` : `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const day = (iso) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

export function card(d) {
  const v = verdict(d);
  return `<article class="card">
  <div class="card-top"><span class="badge badge-${v.tone}">${v.label} · ${score(d)}</span><span class="off">−${percentOff(d)}%</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s> <span class="save">save ${usd(savings(d))}</span></p>
  <p class="note">${escape(d.note)}</p>
  <p class="checked">Checked ${day(d.checked)}</p>
  <p class="go"><a href="${escape(d.url)}" rel="noopener" target="_blank">See it at ${escape(d.store)} →</a></p>
</article>`;
}

export function grid(deals) {
  if (deals.length === 0) return '<p class="empty">No deal matches those filters. Loosen one and the board refills.</p>';
  return `<div class="grid">${deals.map(card).join('')}</div>`;
}

export function controls(deals, state) {
  const cats = [...new Set(deals.map((d) => d.category))].sort();
  const stores = [...new Set(deals.map((d) => d.store))].sort();
  const chip = (value, label, active) =>
    `<button type="button" class="chip${active ? ' on' : ''}" data-cat="${escape(value)}">${escape(label)}</button>`;
  return `<section class="controls" aria-label="Search and filters">
  <label class="search">Search deals <input type="search" id="q" value="${escape(state.q)}" placeholder="AirPods, TV, Dyson…"></label>
  <div class="chips" role="group" aria-label="Category">${chip('', 'All', state.cat === '')}${cats.map((c) => chip(c, c, state.cat === c)).join('')}</div>
  <label>Store <select id="store"><option value="">All stores</option>${stores
    .map((s) => `<option value="${escape(s)}"${state.store === s ? ' selected' : ''}>${escape(s)}</option>`)
    .join('')}</select></label>
  <label>Min. discount <select id="min">${[0, 20, 30, 40, 50, 60]
    .map((m) => `<option value="${m}"${state.min === m ? ' selected' : ''}>${m === 0 ? 'Any' : `${m}%+ off`}</option>`)
    .join('')}</select></label>
  <label>Sort <select id="sort">${[
    ['score', 'Best deal score'],
    ['off', 'Biggest % off'],
    ['save', 'Most $ saved'],
    ['low', 'Price: low to high'],
    ['high', 'Price: high to low'],
  ]
    .map(([v, l]) => `<option value="${v}"${state.sort === v ? ' selected' : ''}>${l}</option>`)
    .join('')}</select></label>
</section>`;
}

export function list(deals, state, shown) {
  const avg = Math.round(deals.reduce((a, d) => a + percentOff(d), 0) / deals.length);
  const storeCount = new Set(deals.map((d) => d.store)).size;
  return `<h1>Black Friday deals, checked by hand</h1>
<p class="lede">${deals.length} real Black Friday and Cyber Monday deals across ${storeCount} stores, average ${avg}% off. Every price was read on 28 Nov 2026 from the source named on its card — and every card says plainly whether the cut is real.</p>
${controls(deals, state)}
<p class="count" id="count">${shown.length} of ${deals.length} deals shown</p>
<div id="results">${grid(shown)}</div>`;
}

export function deal(d) {
  const v = verdict(d);
  return `<p><a href="#/">&larr; All deals</a></p>
<h1>${escape(d.title)}</h1>
<p><span class="badge badge-${v.tone}">${v.label} · score ${score(d)}/100</span> <span class="off">−${percentOff(d)}%</span></p>
<p class="price big">${usd(d.price)} <s>${usd(d.was)}</s> <span class="save">you save ${usd(savings(d))}</span></p>
<dl>
  <dt>Store</dt><dd>${escape(d.store)}</dd>
  <dt>Category</dt><dd>${escape(d.category)}</dd>
  <dt>Price checked</dt><dd>${day(d.checked)}</dd>
  <dt>Read in</dt><dd>${escape(d.source)}</dd>
  <dt>Verdict</dt><dd>${escape(d.note)}</dd>
</dl>
<p class="go"><a class="button" href="${escape(d.url)}" rel="noopener" target="_blank">See it at ${escape(d.store)} →</a></p>
<p class="fine">Prices move fast this weekend — the store page has the final word.</p>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
