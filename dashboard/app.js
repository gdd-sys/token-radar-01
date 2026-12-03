// Token Launch Radar — board view, detail view and filters. No network: all data comes
// from window.RADAR, written by main.ts from the sealed snapshot. Sorting and filtering
// run in the page; the detail panel is driven by ?slug=<slug> or by clicking a row.
(function () {
  'use strict';
  var D = window.RADAR;
  if (!D || !D.rows) { document.getElementById('rows').innerHTML = '<tr><td colspan="8">No radar data loaded.</td></tr>'; return; }
  var $ = function (id) { return document.getElementById(id); };
  var fmt$ = function (n) {
    if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
    if (n >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'K';
    return '$' + n;
  };
  var fmtPct = function (v) { return v === null || v === undefined ? '—' : (v > 0 ? '+' : '') + v.toFixed(1) + '%'; };
  var fmtAge = function (d) {
    if (d === null || d === undefined) return '—';
    if (d < 365) return d + 'd';
    return (d / 365).toFixed(1) + 'y';
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var maxV = D.rows.length ? D.rows[0].implied_value_usd : 1;

  // ---- header, stats, model, live, comparables ----
  $('meta').innerHTML = 'Snapshot <b>' + esc(D.as_of) + '</b> · DefiLlama<br>Floor <b>' + fmt$(D.floor_usd) +
    '</b> · Model <b>' + esc(D.model_version) + '</b> · Market median mcap/TVL <b>' + D.market_median_multiple + '×</b>';
  var top = D.rows[0];
  $('stats').innerHTML =
    stat(fmt$(top ? top.implied_value_usd : 0), 'Top implied value' + (top ? ' — ' + esc(top.name) : '')) +
    stat(D.watchlist_size, 'Protocols on the watchlist') +
    stat(D.board_size, 'Protocols ranked (' + D.early_size + ' early, below the floor)') +
    stat(D.live_size, 'Live-token comparables shown');
  function stat(b, s) { return '<div class="stat"><b>' + b + '</b><span>' + s + '</span></div>'; }

  $('model').innerHTML = '<h2 class="sec">How the implied value is worked out</h2>' +
    '<p>Each pre-token protocol is priced like the tokens of live protocols in the same line of business. ' +
    'The market&rsquo;s own multiple — market cap per dollar of TVL — is measured per category from the ' +
    'live-token protocols in this snapshot, and applied to the protocol&rsquo;s TVL. No protocol name is special-cased.</p>' +
    '<p class="formula">implied = TVL × <b>category multiple</b> × growth × maturity × breadth<br>' +
    'category multiple = median mcap/TVL of live tokens in the category (≥3 live, else market median ' + D.market_median_multiple +
    '×), clamped to 0.02–1.5× &nbsp;·&nbsp; growth = 1 + clamp(7d %, −50, +100) × 0.5 &nbsp;·&nbsp; maturity = 0.7 + min(age, 4y)/4y × 0.3 &nbsp;·&nbsp; breadth = 1 + 0.03 × extra chains (max 1.15×)</p>' +
    '<p class="mut">The board separates the two kinds of protocol: ranked rows record no token; the live-token ' +
    'table below shows the market&rsquo;s own values and is never mixed into the ranking.</p>';

  $('live').innerHTML = '<h2 class="sec">Live tokens — the comparables the multiples come from</h2>' +
    '<table class="mini"><thead><tr><th>Protocol</th><th>Category</th><th class="num">TVL</th><th class="num">Market cap</th><th class="num">mcap / TVL</th></tr></thead><tbody>' +
    D.live.map(function (p) {
      return '<tr><td><b>' + esc(p.name) + '</b></td><td>' + esc(p.category || '—') + '</td><td class="num">' + fmt$(p.tvl_usd) +
        '</td><td class="num">' + fmt$(p.mcap_usd || 0) + '</td><td class="num">' + (p.multiple === null ? '—' : p.multiple + '×') + '</td></tr>';
    }).join('') + '</tbody></table>';

  $('comps').innerHTML = '<h2 class="sec">Category multiples used</h2>' +
    '<table class="mini"><thead><tr><th>Category</th><th class="num">Live tokens counted</th><th class="num">Median mcap / TVL</th></tr></thead><tbody>' +
    D.comparables.map(function (c) {
      return '<tr><td>' + esc(c.category) + '</td><td class="num">' + c.n + '</td><td class="num">' + c.median_multiple + '×</td></tr>';
    }).join('') + '</tbody></table><p class="mut">Categories with fewer than 3 live tokens use the market median of ' +
    D.market_median_multiple + '×.</p>';

  // ---- filters ----
  var cats = {}, chains = {};
  D.rows.forEach(function (r) { if (r.category) cats[r.category] = 1; r.chains.forEach(function (c) { chains[c] = 1; }); });
  Object.keys(cats).sort().forEach(function (c) { $('cat').appendChild(opt(c, c)); });
  Object.keys(chains).sort().forEach(function (c) { $('chain').appendChild(opt(c, c)); });
  function opt(v, t) { var o = document.createElement('option'); o.value = v; o.textContent = t; return o; }

  var params = new URLSearchParams(location.search);
  if (params.get('q')) $('q').value = params.get('q');
  if (params.get('cat')) $('cat').value = params.get('cat');
  if (params.get('chain')) $('chain').value = params.get('chain');
  if (params.get('mintvl')) $('mintvl').value = params.get('mintvl');
  if (params.get('watch') === '1') $('watch').checked = true;
  if (params.get('sort')) $('sort').value = params.get('sort');

  var sortKey = 'value';
  function filtered() {
    var q = $('q').value.trim().toLowerCase(), cat = $('cat').value, ch = $('chain').value,
      min = +$('mintvl').value, w = $('watch').checked;
    var out = D.rows.filter(function (r) {
      if (w && !r.on_watchlist) return false;
      if (cat && r.category !== cat) return false;
      if (ch && r.chains.indexOf(ch) < 0) return false;
      if (r.tvl_usd < min) return false;
      if (q && (r.name + ' ' + r.slug).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var s = $('sort').value;
    var by = {
      'value': function (a, b) { return b.implied_value_usd - a.implied_value_usd; },
      'value-asc': function (a, b) { return a.implied_value_usd - b.implied_value_usd; },
      'tvl': function (a, b) { return b.tvl_usd - a.tvl_usd; },
      'growth': function (a, b) { return (b.change_7d || 0) - (a.change_7d || 0); },
      'age': function (a, b) { return (b.age_days || 0) - (a.age_days || 0); }
    }[s] || by.value;
    out.sort(by);
    return out;
  }

  function render() {
    var rows = filtered();
    $('count').textContent = rows.length + ' of ' + D.rows.length + ' protocols shown';
    $('rows').innerHTML = rows.map(function (r) {
      var g = r.change_7d;
      return '<tr data-slug="' + esc(r.slug) + '">' +
        '<td>' + r.rank + '</td>' +
        '<td class="name"><b>' + esc(r.name) + '</b>' + (r.on_watchlist ? '<span class="badge">WATCHLIST</span>' : '') +
        '<small>' + esc(r.slug) + '</small></td>' +
        '<td>' + esc(r.category || '—') + '</td>' +
        '<td>' + esc(r.chains.slice(0, 3).join(', ')) + (r.chains.length > 3 ? ' +' + (r.chains.length - 3) : '') + '</td>' +
        '<td class="num">' + fmt$(r.tvl_usd) + '</td>' +
        '<td class="num ' + (g === null ? 'mut' : g >= 0 ? 'up' : 'down') + '">' + fmtPct(g) + '</td>' +
        '<td class="num">' + fmtAge(r.age_days) + '</td>' +
        '<td class="num"><b>' + fmt$(r.implied_value_usd) + '</b><div class="bar"><i style="width:' +
        Math.max(2, Math.round(100 * r.implied_value_usd / maxV)) + '%"></i></div></td></tr>';
    }).join('') || '<tr><td colspan="8">No protocols match these filters.</td></tr>';
  }

  // ---- detail view ----
  function showDetail(slug) {
    var r = null;
    D.rows.forEach(function (x) { if (x.slug === slug) r = x; });
    var el = $('detail');
    if (!r) { el.hidden = true; return; }
    var base = r.tvl_usd * r.category_multiple;
    el.hidden = false;
    el.className = 'panel detail';
    el.innerHTML = '<h2>#' + r.rank + ' ' + esc(r.name) + (r.on_watchlist ? '<span class="badge">WATCHLIST</span>' : '') + '</h2>' +
      '<p class="mut">' + esc(r.slug) + ' · ' + esc(r.category || 'Uncategorized') + ' · ' + esc(r.chains.join(', ') || '—') +
      ' · tracked since ' + esc(r.listed_at || 'unknown') + ' · records no token</p>' +
      '<div class="kv">' +
      '<div><b>' + fmt$(r.implied_value_usd) + '</b><span>Implied value</span></div>' +
      '<div><b>' + fmt$(r.tvl_usd) + '</b><span>TVL</span></div>' +
      '<div><b>' + (r.change_7d === null ? '—' : fmtPct(r.change_7d)) + '</b><span>TVL change, 7 days</span></div>' +
      '<div><b>' + fmtAge(r.age_days) + '</b><span>Tracked age</span></div></div>' +
      '<h3>How the value is built</h3><p class="formula">' + fmt$(r.tvl_usd) + ' TVL × <b>' + r.category_multiple +
      '×</b> category multiple × <b>' + r.growth_multiplier + '</b> growth × <b>' + r.maturity_multiplier +
      '</b> maturity × <b>' + r.breadth_multiplier + '</b> breadth = <b>' + fmt$(r.implied_value_usd) + '</b></p>' +
      '<p class="mut">Base before growth, maturity and breadth: ' + fmt$(Math.round(base)) + '. The category multiple is the median ' +
      'mcap/TVL of live-token protocols in ' + esc(r.category || 'the market') + '; categories with fewer than 3 live tokens use the market median of ' +
      D.market_median_multiple + '×.</p>' +
      '<h3>Farm plan — what to do, what it costs, how long it takes</h3><ol>' +
      r.farm_steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      '<p><button class="ghost" id="closeDetail" type="button">Close detail</button></p>';
    $('closeDetail').addEventListener('click', function () { el.hidden = true; selectRow(null); });
    el.scrollIntoView({ block: 'nearest' });
  }
  function selectRow(slug) {
    var trs = document.querySelectorAll('#rows tr');
    for (var i = 0; i < trs.length; i++) trs[i].classList.toggle('sel', trs[i].getAttribute('data-slug') === slug);
  }

  // ---- events ----
  ['q', 'cat', 'chain', 'mintvl', 'watch', 'sort'].forEach(function (id) {
    $(id).addEventListener('input', render);
    $(id).addEventListener('change', render);
  });
  $('reset').addEventListener('click', function () {
    $('q').value = ''; $('cat').value = ''; $('chain').value = ''; $('mintvl').value = '0';
    $('watch').checked = false; $('sort').value = 'value'; render();
  });
  $('rows').addEventListener('click', function (e) {
    var tr = e.target.closest('tr[data-slug]');
    if (!tr) return;
    selectRow(tr.getAttribute('data-slug'));
    showDetail(tr.getAttribute('data-slug'));
  });
  document.querySelectorAll('#board th').forEach(function (th) {
    th.addEventListener('click', function () {
      var map = { rank: 'value', name: 'value', category: 'value', chains: 'value', tvl: 'tvl', growth: 'growth', age: 'age', value: 'value' };
      var k = map[th.getAttribute('data-k')] || 'value';
      if ($('sort').value === k) { $('sort').value = (k === 'value') ? 'value-asc' : 'value'; }
      else $('sort').value = k;
      render();
    });
  });

  render();
  if (params.get('slug')) { selectRow(params.get('slug')); showDetail(params.get('slug')); }
})();
