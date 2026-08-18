/* Enhanced compare page logic — loaded after app.js */
function _yc(r) {
  if (r.year_change == null) return null;
  return Math.abs(r.year_change) <= 2 ? r.year_change * 100 : r.year_change;
}
function _cmpTable(rows, metrics) {
  return `<div class="bg-surf border border-app rounded-xl overflow-x-auto">
    <table class="w-full text-sm"><thead class="bg-surf2 text-muted text-xs uppercase"><tr>
      <th class="text-left px-3 py-2 sticky left-0 bg-surf2">Metric</th>
      ${rows.map(r => `<th class="text-right px-3 py-2 font-mono text-brand-400">${r.symbol}</th>`).join('')}
    </tr></thead><tbody>
      ${metrics.map(([lab, fn]) => `<tr class="border-b border-app hover:bg-surf2/40">
        <td class="px-3 py-2 text-muted text-xs sticky left-0 bg-surf">${lab}</td>
        ${rows.map(r => { const v = fn(r); return `<td class="px-3 py-2 text-right font-mono text-xs">${v == null || v === '' ? '—' : v}</td>`; }).join('')}
      </tr>`).join('')}
    </tbody></table></div>`;
}

async function runComparePage() {
  const sel = state.compareSelected || [];
  const out = $('cmp-out');
  if (!out) return;
  if (!sel.length) { out.innerHTML = '<p class="text-muted text-sm">Select at least one stock.</p>'; return; }
  out.innerHTML = '<div class="flex justify-center py-10"><div class="loader"></div></div>';
  document.querySelectorAll('.cmp-tab-btn').forEach(b => {
    b.classList.toggle('bg-brand-600', b.dataset.ctab === state.compareTab);
    b.classList.toggle('text-white', b.dataset.ctab === state.compareTab);
  });
  const symbols = sel.map(s => s.symbol).join(',');
  const exchanges = sel.map(s => s.exchange_code || '').join(',');
  try {
    const d = await fetchJSON(`${API}/compare?symbols=${encodeURIComponent(symbols)}&exchanges=${encodeURIComponent(exchanges)}`);
    const rows = d.rows || [];
    state._cmpRows = rows;
    const tab = state.compareTab || 'overview';
    const palette = ['#0ea5e9', '#34d399', '#a78bfa', '#fbbf24', '#f87171'];

    if (tab === 'overview') {
      out.innerHTML = `<div class="space-y-4">
        ${_cmpTable(rows, [
          ['Name', r => r.name || r.symbol],
          ['Price', r => r.price != null ? fmtNum(r.price) : null],
          ['Currency', r => r.currency || null],
          ['Market Cap', r => r.market_cap != null ? fmtNum(r.market_cap) : null],
          ['1Y Change %', r => { const y = _yc(r); return y != null ? y.toFixed(2) + '%' : null; }],
          ['P/E (TTM)', r => r.pe != null ? Number(r.pe).toFixed(2) : null],
          ['Forward P/E', r => r.forward_pe != null ? Number(r.forward_pe).toFixed(2) : null],
          ['P/B', r => r.pb != null ? Number(r.pb).toFixed(2) : null],
          ['EPS', r => r.eps != null ? Number(r.eps).toFixed(3) : null],
          ['Beta', r => r.beta != null ? Number(r.beta).toFixed(2) : null],
          ['Div Yield', r => r.dividend_yield != null ? (Number(r.dividend_yield) * 100).toFixed(2) + '%' : null],
          ['Sector', r => r.sector || null],
          ['Live data', r => r.available ? 'Yes' : 'Partial'],
        ])}
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="bg-surf border border-app rounded-xl p-4"><h4 class="text-xs font-semibold mb-2">Market cap</h4>
            <div class="chart-box" style="height:240px"><canvas id="cmp-ov-mcap"></canvas></div></div>
          <div class="bg-surf border border-app rounded-xl p-4"><h4 class="text-xs font-semibold mb-2">Price level</h4>
            <div class="chart-box" style="height:240px"><canvas id="cmp-ov-price"></canvas></div></div>
        </div></div>`;
      setTimeout(() => {
        if ($('cmp-ov-mcap')) { destroyChart('cmpOvMcap'); charts.cmpOvMcap = new Chart($('cmp-ov-mcap'), {
          type: 'bar', data: { labels: rows.map(r => r.symbol), datasets: [{ data: rows.map(r => r.market_cap), backgroundColor: palette, borderRadius: 6 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8' } } } }
        }); }
        if ($('cmp-ov-price')) { destroyChart('cmpOvPrice'); charts.cmpOvPrice = new Chart($('cmp-ov-price'), {
          type: 'bar', data: { labels: rows.map(r => r.symbol), datasets: [{ data: rows.map(r => r.price), backgroundColor: palette, borderRadius: 6 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8' } } } }
        }); }
      }, 40);
    } else if (tab === 'market') {
      out.innerHTML = `<div class="space-y-4">
        ${_cmpTable(rows, [
          ['Price', r => r.price != null ? fmtNum(r.price) : null],
          ['1Y Change %', r => { const y = _yc(r); return y != null ? y.toFixed(2) + '%' : null; }],
          ['Market Cap', r => r.market_cap != null ? fmtNum(r.market_cap) : null],
          ['Beta', r => r.beta != null ? Number(r.beta).toFixed(2) : null],
          ['P/E', r => r.pe != null ? Number(r.pe).toFixed(2) : null],
          ['Forward P/E', r => r.forward_pe != null ? Number(r.forward_pe).toFixed(2) : null],
          ['P/B', r => r.pb != null ? Number(r.pb).toFixed(2) : null],
          ['EPS', r => r.eps != null ? Number(r.eps).toFixed(3) : null],
          ['Div Yield', r => r.dividend_yield != null ? (Number(r.dividend_yield) * 100).toFixed(2) + '%' : null],
          ['Sector', r => r.sector || null],
          ['Currency', r => r.currency || null],
          ['Live data', r => r.available ? 'Yes' : 'No'],
        ])}
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div class="bg-surf border border-app rounded-xl p-4"><h4 class="text-xs font-semibold mb-2">1Y return %</h4>
            <div class="chart-box" style="height:220px"><canvas id="cmp-mkt-ret"></canvas></div></div>
          <div class="bg-surf border border-app rounded-xl p-4"><h4 class="text-xs font-semibold mb-2">Beta</h4>
            <div class="chart-box" style="height:220px"><canvas id="cmp-mkt-beta"></canvas></div></div>
          <div class="bg-surf border border-app rounded-xl p-4"><h4 class="text-xs font-semibold mb-2">Market cap share</h4>
            <div class="chart-box" style="height:220px"><canvas id="cmp-mkt-pie"></canvas></div></div>
        </div></div>`;
      setTimeout(() => {
        if ($('cmp-mkt-ret')) { destroyChart('cmpMktRet'); charts.cmpMktRet = new Chart($('cmp-mkt-ret'), {
          type: 'bar', data: { labels: rows.map(r => r.symbol), datasets: [{ data: rows.map(r => _yc(r)),
            backgroundColor: rows.map(r => (_yc(r) || 0) >= 0 ? 'rgba(52,211,153,0.75)' : 'rgba(248,113,113,0.75)'), borderRadius: 6 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
            scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8', callback: v => v + '%' } } } }
        }); }
        if ($('cmp-mkt-beta')) { destroyChart('cmpMktBeta'); charts.cmpMktBeta = new Chart($('cmp-mkt-beta'), {
          type: 'bar', data: { labels: rows.map(r => r.symbol), datasets: [{ data: rows.map(r => r.beta), backgroundColor: palette, borderRadius: 6 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8' } } } }
        }); }
        if ($('cmp-mkt-pie')) { destroyChart('cmpMktPie'); charts.cmpMktPie = new Chart($('cmp-mkt-pie'), {
          type: 'doughnut', data: { labels: rows.map(r => r.symbol), datasets: [{ data: rows.map(r => r.market_cap || 0), backgroundColor: palette, borderWidth: 0 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', boxWidth: 10, font: { size: 10 } } } } }
        }); }
      }, 40);
    } else if (tab === 'revenue') {
      out.innerHTML = `<div class="space-y-4">
        ${_cmpTable(rows, [
          ['EPS (TTM)', r => r.eps != null ? Number(r.eps).toFixed(3) : null],
          ['P/E', r => r.pe != null ? Number(r.pe).toFixed(2) : null],
          ['Forward P/E', r => r.forward_pe != null ? Number(r.forward_pe).toFixed(2) : null],
          ['Market Cap', r => r.market_cap != null ? fmtNum(r.market_cap) : null],
          ['Price', r => r.price != null ? fmtNum(r.price) : null],
          ['1Y Change %', r => { const y = _yc(r); return y != null ? y.toFixed(2) + '%' : null; }],
          ['P/B', r => r.pb != null ? Number(r.pb).toFixed(2) : null],
          ['Div Yield', r => r.dividend_yield != null ? (Number(r.dividend_yield) * 100).toFixed(2) + '%' : null],
          ['Beta', r => r.beta != null ? Number(r.beta).toFixed(2) : null],
          ['Sector', r => r.sector || null],
          ['Name', r => r.name || null],
          ['Implied earnings (MCap/PE)', r => (r.market_cap && r.pe) ? fmtNum(r.market_cap / r.pe) : null],
        ])}
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div class="bg-surf border border-app rounded-xl p-4"><h4 class="text-xs font-semibold mb-2">EPS</h4>
            <div class="chart-box" style="height:220px"><canvas id="cmp-rev-eps"></canvas></div></div>
          <div class="bg-surf border border-app rounded-xl p-4"><h4 class="text-xs font-semibold mb-2">P/E</h4>
            <div class="chart-box" style="height:220px"><canvas id="cmp-rev-pe"></canvas></div></div>
          <div class="bg-surf border border-app rounded-xl p-4"><h4 class="text-xs font-semibold mb-2">Implied earnings</h4>
            <div class="chart-box" style="height:220px"><canvas id="cmp-rev-earn"></canvas></div></div>
        </div>
        <p class="text-xs text-muted">Statement-level revenue series live on each stock’s analysis page; compare uses valuation proxies for speed.</p>
      </div>`;
      setTimeout(() => {
        if ($('cmp-rev-eps')) { destroyChart('cmpRevEps'); charts.cmpRevEps = new Chart($('cmp-rev-eps'), {
          type: 'bar', data: { labels: rows.map(r => r.symbol), datasets: [{ data: rows.map(r => r.eps), backgroundColor: palette, borderRadius: 6 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8' } } } }
        }); }
        if ($('cmp-rev-pe')) { destroyChart('cmpRevPe'); charts.cmpRevPe = new Chart($('cmp-rev-pe'), {
          type: 'bar', data: { labels: rows.map(r => r.symbol), datasets: [{ data: rows.map(r => r.pe), backgroundColor: palette, borderRadius: 6 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8' } } } }
        }); }
        if ($('cmp-rev-earn')) { destroyChart('cmpRevEarn'); charts.cmpRevEarn = new Chart($('cmp-rev-earn'), {
          type: 'bar', data: { labels: rows.map(r => r.symbol), datasets: [{ data: rows.map(r => (r.market_cap && r.pe) ? r.market_cap / r.pe : null), backgroundColor: palette, borderRadius: 6 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8' } } } }
        }); }
      }, 40);
    } else if (tab === 'ratios') {
      out.innerHTML = `<div class="space-y-4">
        ${_cmpTable(rows, [
          ['P/E (TTM)', r => r.pe != null ? Number(r.pe).toFixed(2) : null],
          ['Forward P/E', r => r.forward_pe != null ? Number(r.forward_pe).toFixed(2) : null],
          ['Price / Book', r => r.pb != null ? Number(r.pb).toFixed(2) : null],
          ['EPS', r => r.eps != null ? Number(r.eps).toFixed(3) : null],
          ['Beta', r => r.beta != null ? Number(r.beta).toFixed(2) : null],
          ['Dividend Yield', r => r.dividend_yield != null ? (Number(r.dividend_yield) * 100).toFixed(2) + '%' : null],
          ['Market Cap', r => r.market_cap != null ? fmtNum(r.market_cap) : null],
          ['Price', r => r.price != null ? fmtNum(r.price) : null],
          ['1Y Change %', r => { const y = _yc(r); return y != null ? y.toFixed(2) + '%' : null; }],
          ['Sector', r => r.sector || null],
          ['Earnings yield %', r => r.pe ? (100 / r.pe).toFixed(2) + '%' : null],
          ['Name', r => r.name || null],
        ])}
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="bg-surf border border-app rounded-xl p-4"><h4 class="text-xs font-semibold mb-2">P/E vs P/B</h4>
            <div class="chart-box" style="height:260px"><canvas id="cmp-ratio-scatter"></canvas></div></div>
          <div class="bg-surf border border-app rounded-xl p-4"><h4 class="text-xs font-semibold mb-2">Yield & beta</h4>
            <div class="chart-box" style="height:260px"><canvas id="cmp-ratio-multi"></canvas></div></div>
        </div></div>`;
      setTimeout(() => {
        if ($('cmp-ratio-scatter')) { destroyChart('cmpRatioScatter'); charts.cmpRatioScatter = new Chart($('cmp-ratio-scatter'), {
          type: 'scatter',
          data: { datasets: rows.map((r, i) => ({ label: r.symbol, data: [{ x: r.pe || 0, y: r.pb || 0 }], backgroundColor: palette[i % palette.length], pointRadius: 8 })) },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#94a3b8' } } },
            scales: { x: { title: { display: true, text: 'P/E', color: '#94a3b8' }, ticks: { color: '#94a3b8' } },
                      y: { title: { display: true, text: 'P/B', color: '#94a3b8' }, ticks: { color: '#94a3b8' } } } }
        }); }
        if ($('cmp-ratio-multi')) { destroyChart('cmpRatioMulti'); charts.cmpRatioMulti = new Chart($('cmp-ratio-multi'), {
          type: 'bar',
          data: { labels: rows.map(r => r.symbol), datasets: [
            { label: 'Div yield %', data: rows.map(r => r.dividend_yield != null ? Number(r.dividend_yield) * 100 : null), backgroundColor: 'rgba(52,211,153,0.7)' },
            { label: 'Beta', data: rows.map(r => r.beta), backgroundColor: 'rgba(14,165,233,0.7)' },
          ]},
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#94a3b8', boxWidth: 10 } } },
            scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8' } } } }
        }); }
      }, 40);
    } else {
      const scored = rows.map(r => {
        let score = 50;
        const notes = [];
        const y = _yc(r);
        if (y != null) { score += Math.max(-15, Math.min(15, y / 4)); notes.push(y >= 0 ? `Positive 1Y return (${y.toFixed(1)}%).` : `Negative 1Y return (${y.toFixed(1)}%).`); }
        if (r.pe != null && r.pe > 0 && r.pe < 25) { score += 8; notes.push('P/E in moderate range.'); }
        else if (r.pe != null && r.pe > 40) { score -= 5; notes.push('Elevated P/E — growth must justify.'); }
        if (r.pb != null && r.pb > 0 && r.pb < 3) { score += 5; notes.push('P/B not stretched.'); }
        if (r.dividend_yield != null && r.dividend_yield > 0.01) { score += 4; notes.push('Pays a meaningful dividend.'); }
        if (r.beta != null && r.beta < 1) { score += 3; notes.push('Beta below market — relatively defensive.'); }
        else if (r.beta != null && r.beta > 1.4) { score -= 3; notes.push('High beta — more volatile than market.'); }
        if (!r.available) { score -= 10; notes.push('Live data incomplete.'); }
        score = Math.max(0, Math.min(100, Math.round(score)));
        return { ...r, _score: score, _notes: notes };
      }).sort((a, b) => b._score - a._score);

      out.innerHTML = `<div class="space-y-4">
        <div class="bg-surf border border-app rounded-xl p-4">
          <h3 class="font-semibold mb-1">Comparative decision board</h3>
          <p class="text-xs text-muted mb-3">Composite screen from performance, valuation, yield, risk and data completeness. Not investment advice.</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            ${scored.map((r, i) => `
              <div class="border border-app rounded-xl p-4 ${i === 0 ? 'ring-1 ring-brand-500/50 bg-brand-500/5' : 'bg-surf2/30'}">
                <div class="flex items-center justify-between">
                  <span class="font-mono text-brand-400 font-semibold">${r.symbol}</span>
                  <span class="text-lg font-bold font-mono ${r._score >= 60 ? 'text-emerald-400' : r._score >= 45 ? 'text-amber-400' : 'text-red-400'}">${r._score}</span>
                </div>
                <div class="text-xs text-muted mt-0.5 truncate">${r.name || ''}</div>
                <div class="mt-2 h-1.5 bg-surf2 rounded-full overflow-hidden"><div class="h-full rounded-full ${r._score >= 60 ? 'bg-emerald-500' : r._score >= 45 ? 'bg-amber-500' : 'bg-red-500'}" style="width:${r._score}%"></div></div>
                <ul class="mt-2 text-[11px] text-muted space-y-0.5 list-disc pl-4">${r._notes.map(n => `<li>${n}</li>`).join('') || '<li>Limited signals</li>'}</ul>
              </div>`).join('')}
          </div>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="bg-surf border border-app rounded-xl p-4"><h4 class="text-xs font-semibold mb-2">Composite score</h4>
            <div class="chart-box" style="height:240px"><canvas id="cmp-ovl-score"></canvas></div></div>
          <div class="bg-surf border border-app rounded-xl p-4"><h4 class="text-xs font-semibold mb-2">1Y return vs P/E</h4>
            <div class="chart-box" style="height:240px"><canvas id="cmp-ovl-scatter"></canvas></div></div>
        </div>
        ${_cmpTable(scored, [
          ['Score', r => r._score],
          ['Price', r => r.price != null ? fmtNum(r.price) : null],
          ['1Y %', r => { const y = _yc(r); return y != null ? y.toFixed(1) + '%' : null; }],
          ['P/E', r => r.pe != null ? Number(r.pe).toFixed(1) : null],
          ['P/B', r => r.pb != null ? Number(r.pb).toFixed(2) : null],
          ['EPS', r => r.eps != null ? Number(r.eps).toFixed(2) : null],
          ['Beta', r => r.beta != null ? Number(r.beta).toFixed(2) : null],
          ['Div Yield', r => r.dividend_yield != null ? (Number(r.dividend_yield) * 100).toFixed(2) + '%' : null],
          ['Market Cap', r => r.market_cap != null ? fmtNum(r.market_cap) : null],
          ['Sector', r => r.sector || null],
        ])}
      </div>`;
      setTimeout(() => {
        if ($('cmp-ovl-score')) { destroyChart('cmpOvlScore'); charts.cmpOvlScore = new Chart($('cmp-ovl-score'), {
          type: 'bar', data: { labels: scored.map(r => r.symbol), datasets: [{ data: scored.map(r => r._score),
            backgroundColor: scored.map(r => r._score >= 60 ? 'rgba(52,211,153,0.8)' : r._score >= 45 ? 'rgba(251,191,36,0.8)' : 'rgba(248,113,113,0.8)'), borderRadius: 6 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
            scales: { x: { ticks: { color: '#94a3b8' } }, y: { min: 0, max: 100, ticks: { color: '#94a3b8' } } } }
        }); }
        if ($('cmp-ovl-scatter')) { destroyChart('cmpOvlScatter'); charts.cmpOvlScatter = new Chart($('cmp-ovl-scatter'), {
          type: 'scatter',
          data: { datasets: scored.map((r, i) => ({ label: r.symbol, data: [{ x: r.pe || 0, y: _yc(r) || 0 }], backgroundColor: palette[i % palette.length], pointRadius: 9 })) },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#94a3b8' } } },
            scales: { x: { title: { display: true, text: 'P/E', color: '#94a3b8' }, ticks: { color: '#94a3b8' } },
                      y: { title: { display: true, text: '1Y %', color: '#94a3b8' }, ticks: { color: '#94a3b8' } } } }
        }); }
      }, 40);
    }
  } catch (e) {
    out.innerHTML = `<p class="text-red-400 text-sm">${e.message}</p>`;
  }
}
