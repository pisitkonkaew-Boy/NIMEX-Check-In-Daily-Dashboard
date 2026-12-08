/* NIMEX · ผลราย DC (A4 แนวตั้ง 1240×1754 → PNG ×2 = 2480×3508) · ธีม NIMEX Design Kit
   ไฟล์เดียวกันทุกระบบ (ต้นฉบับ: NIMEX-Fleet-Hub/dcpage.js) · ไม่แตะการคำนวณของระบบ รับเฉพาะผลราย DC ที่ระบบคิดไว้แล้ว
   NXDC.svg(o) → { svg, W, H }   NXDC.pages(o) → จำนวนหน้า   NXDC.png(c, scale) → Promise<Blob>
   o = { sys, kpi: { name, dim, unit: '%'|'baht'|'num'|'min', dec, dir: 1|-1, target, grade(v) → 'A'..'F' },
         period: { th, label, prev }, total: { v, pv }, rows: [{ name, v, n, pv }], logo, fontCss, page, unitN } */
(function () {
  'use strict';
  var C = { navy: '#0a2a5e', navy2: '#16478f', gold: '#d4af37', good: '#1d57b8', goodL: '#8fb8ff', bad: '#d7000f', badL: '#ff8a90', ink: '#0a2a5e', mut: '#5a6987', line: '#e6ebf3', bg: '#f4f6fa', tintG: '#eef4fe', tintB: '#fef2f2', sub: '#c9d3e6' };
  var GC = { A: ['#0a2a5e', '#d4af37'], B: ['#1d57b8', '#ffffff'], C: ['#dce8fb', '#0a2a5e'], D: ['#f6e7b8', '#5c4700'], E: ['#f6d0c2', '#7a2e12'], F: ['#d7000f', '#ffffff'] };
  var ROWS = 31;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var cx = null;
  function tw(t, size, wt) { try { if (!cx) cx = document.createElement('canvas').getContext('2d'); cx.font = (wt || 400) + ' ' + size + 'px Prompt,sans-serif'; return cx.measureText(String(t)).width; } catch (e) { return String(t).length * size * 0.56; } }
  function fit(t, size, max, wt) { t = String(t == null ? '' : t); if (tw(t, size, wt) <= max) return t; while (t.length > 1 && tw(t + '…', size, wt) > max) t = t.slice(0, -1); return t + '…'; }
  function T(x, y, s, size, w, fill, anchor) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="' + (w || 400) + '" fill="' + fill + '" text-anchor="' + (anchor || 'start') + '">' + esc(s) + '</text>'; }
  function decOf(k) { return k.dec != null ? k.dec : k.unit === '%' ? 1 : k.unit === 'min' ? 1 : 0; }
  function fmt(k, v) {
    if (v == null || !isFinite(v)) return '–';
    var d = decOf(k);
    if (k.unit === '%') return v.toFixed(d) + '%';
    if (k.unit === 'baht') { var a = Math.abs(v), s = v < 0 ? '−' : ''; return a >= 1e6 ? s + (a / 1e6).toFixed(2) + ' ลบ.' : s + a.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' บ.'; }
    if (k.unit === 'min') return v.toFixed(d) + ' นาที';
    return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function fmtD(k, d, short) {
    if (d == null || !isFinite(d)) return '';
    var ar = d > 0 ? '▲ ' : d < 0 ? '▼ ' : '', a = Math.abs(d), dd = decOf(k);
    if (k.unit === '%') return ar + a.toFixed(dd) + (short ? '' : ' pt');
    if (k.unit === 'baht') return ar + (a >= 1e6 ? (a / 1e6).toFixed(2) + ' ลบ.' : a.toLocaleString('en-US', { maximumFractionDigits: 0 }) + (short ? '' : ' บ.'));
    return ar + a.toLocaleString('en-US', { minimumFractionDigits: dd, maximumFractionDigits: dd });
  }
  function better(k, d) { if (!k.dir || d == null || !isFinite(d) || d === 0) return 0; return (k.dir < 0 ? d < 0 : d > 0) ? 1 : -1; }
  function hasT(k) { return k.target !== '' && k.target != null && isFinite(+k.target); }
  function prep(o) {
    var k = o.kpi, q = Math.pow(10, decOf(k));
    var rows = (o.rows || []).filter(function (r) { return r && r.v != null && isFinite(r.v); }).map(function (r) {
      var d = r.pv == null || !isFinite(r.pv) ? null : Math.round((r.v - r.pv) * q) / q;
      var g = k.grade ? k.grade(r.v) : '';
      return { name: String(r.name), v: r.v, n: r.n, d: d, b: better(k, d), g: g || '', st: g ? (g === 'F' ? -1 : 1) : hasT(k) ? ((k.dir < 0 ? r.v <= +k.target : r.v >= +k.target) ? 1 : -1) : 0 };
    }).sort(function (a, b) { return (b.v - a.v) * (k.dir < 0 ? -1 : 1) || (b.n || 0) - (a.n || 0); });
    var last = null, lr = 0; rows.forEach(function (r, i) { var key = fmt(k, r.v); r.rank = key === last ? lr : i + 1; last = key; lr = r.rank; });
    return rows;
  }
  function pages(o) { return Math.max(1, Math.ceil(prep(o).length / (ROWS * 2))); }
  function svg(o) {
    var W = 1240, H = 1754, k = o.kpi, rows = prep(o), n = rows.length, page = o.page || 0, np = Math.max(1, Math.ceil(n / (ROWS * 2))), P = o.period || {}, tot = o.total || {};
    var mode = k.grade ? 'g' : hasT(k) ? 't' : '';
    var s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '"><defs><style>' + (o.fontCss || '') + ' text{font-family:Prompt,sans-serif}</style>' +
      '<linearGradient id="dch" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + C.navy + '"/><stop offset="1" stop-color="#123d80"/></linearGradient>' +
      '<linearGradient id="dcc" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="' + C.navy + '"/><stop offset="1" stop-color="' + C.navy2 + '"/></linearGradient></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="' + C.bg + '"/>';
    /* หัว */
    s += '<rect width="' + W + '" height="196" fill="url(#dch)"/><rect y="196" width="' + W + '" height="6" fill="' + C.gold + '"/>';
    s += '<rect x="48" y="38" width="112" height="72" rx="10" fill="#fff"/>' + (o.logo ? '<image href="' + o.logo + '" x="56" y="44" width="96" height="60" preserveAspectRatio="xMidYMid meet"/>' : T(104, 82, 'NIMEX', 20, 700, C.navy, 'middle'));
    s += T(184, 60, fit('ผลราย DC · ' + (o.sys || '') + (k.dim ? ' · ' + k.dim : ''), 19, 600, 500), 19, 500, C.gold);
    s += '<rect x="' + (W - 48 - 380) + '" y="30" width="380" height="58" rx="12" fill="none" stroke="' + C.gold + '" stroke-width="2"/>' +
      T(W - 48 - 362, 66, P.th || '', 15, 500, C.sub) + T(W - 66, 71, fit(P.label || '', 26, 250, 700), 26, 700, C.gold, 'end');
    s += T(184, 136, fit(k.name + ' · ทุกสาขา', 42, W - 184 - 48, 700), 42, 700, '#fff');
    var crit = k.critTxt || (hasT(k) ? 'เกณฑ์ ' + (k.dir < 0 ? '≤ ' : '≥ ') + fmt(k, +k.target) : '');
    s += T(184, 174, fit((!k.dir ? 'เรียงจากมากไปน้อย' : k.dir < 0 ? 'ต่ำ = ดี' : 'สูง = ดี') + ' · เทียบทุกสาขา' + (crit ? ' · ' + crit : '') + (np > 1 ? ' · หน้า ' + (page + 1) + '/' + np : ''), 17, 640), 17, 400, C.sub);
    s += T(W - 48, 174, fit(P.prev ? 'เทียบ ' + P.prev : 'ไม่มีช่วงก่อนหน้า', 17, 360), 17, 400, C.sub, 'end');
    /* การ์ด */
    var pass = rows.filter(function (r) { return r.st > 0; }).length, fail = rows.filter(function (r) { return r.st < 0; }).length,
      up = rows.filter(function (r) { return r.b > 0; }).length, dn = rows.filter(function (r) { return r.b < 0; }).length,
      td = tot.v != null && tot.pv != null && isFinite(tot.v) && isFinite(tot.pv) ? Math.round((tot.v - tot.pv) * Math.pow(10, decOf(k))) / Math.pow(10, decOf(k)) : null, tb = better(k, td);
    var cards = [['ผลรวมทุกสาขา', fmt(k, tot.v), td == null ? 'ไม่มีช่วงก่อนหน้า' : fmtD(k, td), tb > 0 ? C.goodL : tb < 0 ? C.badL : C.sub, '#3d8bff'], ['จำนวนสาขา', String(n), '', '', C.gold]]
      .concat(mode === 'g' ? [['เกรด A', String(rows.filter(function (r) { return r.g === 'A'; }).length), 'สาขา', C.sub, '#3d8bff'], ['เกรด F', String(rows.filter(function (r) { return r.g === 'F'; }).length), 'สาขา', C.sub, C.bad]] :
        mode === 't' ? [['ผ่านเกณฑ์', pass + ' / ' + n, '', '', '#3d8bff'], ['ไม่ผ่านเกณฑ์', String(fail), 'สาขา', C.sub, C.bad]] :
        [['ดีขึ้นจากช่วงก่อน', String(up), 'สาขา', C.sub, '#3d8bff'], ['แย่ลงจากช่วงก่อน', String(dn), 'สาขา', C.sub, C.bad]]);
    cards.forEach(function (cd, i) {
      var x = 48 + i * 290, y = 226, w = 274, h = 118, red = i === 3 && mode && +cd[1] > 0;
      s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="16" fill="url(#dcc)"/><path d="M' + x + ' ' + (y + h - 6) + 'H' + (x + w) + 'V' + (y + h - 16) + 'Q' + (x + w) + ' ' + (y + h) + ' ' + (x + w - 16) + ' ' + (y + h) + 'H' + (x + 16) + 'Q' + x + ' ' + (y + h) + ' ' + x + ' ' + (y + h - 16) + 'Z" fill="' + cd[4] + '"/>' +
        T(x + 20, y + 34, cd[0], 17, 500, C.gold) + T(x + 20, y + 84, fit(cd[1], 38, cd[2] ? 140 : 234, 700), 38, 700, red ? C.badL : '#fff') +
        (cd[2] ? T(x + w - 18, y + 84, fit(cd[2], 15, 110, 600), 15, 600, cd[3], 'end') : '');
    });
    /* ดีที่สุด 5 / ควรดู 5 */
    [[rows.slice(0, 5), k.dir ? 'ดีที่สุด 5 สาขา' : 'มากที่สุด 5 สาขา', C.gold, C.good], [rows.slice(Math.max(5, n - 5)).reverse(), k.dir ? 'ควรดูมากที่สุด 5 สาขา' : 'น้อยที่สุด 5 สาขา', C.bad, k.dir ? C.bad : C.ink]].forEach(function (bx, j) {
      var x = 48 + j * 582, y = 368, w = 562, h = 290;
      s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="16" fill="#fff" stroke="' + C.line + '"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="5" rx="2" fill="' + bx[2] + '"/>' +
        '<circle cx="' + (x + 30) + '" cy="' + (y + 42) + '" r="6" fill="' + bx[3] + '"/>' + T(x + 46, y + 50, bx[1], 21, 700, C.ink);
      if (!bx[0].length) s += T(x + w / 2, y + 160, n ? 'จำนวนสาขาไม่พอจัดอันดับ' : 'ไม่มีข้อมูลแยกราย DC', 17, 400, C.mut, 'middle');
      bx[0].forEach(function (r, i) {
        var yy = y + 100 + i * 41;
        s += T(x + 24, yy, String(r.rank), 16, 400, C.mut) + T(x + 64, yy, fit(r.name, 18, 280, 600), 18, 600, C.ink) +
          T(x + 420, yy, r.d == null ? '' : fit(fmtD(k, r.d), 14, 90, 600), 14, 600, r.b > 0 ? C.good : r.b < 0 ? C.bad : C.mut, 'end') +
          T(x + w - 22, yy, fmt(k, r.v), 20, 700, bx[3], 'end') + (i < 4 ? '<line x1="' + (x + 22) + '" x2="' + (x + w - 22) + '" y1="' + (yy + 14) + '" y2="' + (yy + 14) + '" stroke="' + C.line + '"/>' : '');
      });
    });
    /* ตาราง */
    var chunk = rows.slice(page * ROWS * 2, (page + 1) * ROWS * 2), per = Math.min(ROWS, Math.ceil(chunk.length / 2)) || 1, y0 = 684, rh = 30,
      vx = mode ? 428 : 420, dw = mode ? 66 : 120, dh = k.unit === '%' && !mode ? 'เทียบ (pt)' : 'เทียบ';
    [chunk.slice(0, per), chunk.slice(per)].forEach(function (col, j) {
      var x = 48 + j * 582, w = 562;
      if (!col.length && j) return;
      s += '<rect x="' + x + '" y="' + y0 + '" width="' + w + '" height="' + (40 + Math.max(1, col.length) * rh) + '" rx="12" fill="#fff" stroke="' + C.line + '"/>' +
        '<path d="M' + x + ' ' + (y0 + 40) + 'V' + (y0 + 12) + 'Q' + x + ' ' + y0 + ' ' + (x + 12) + ' ' + y0 + 'H' + (x + w - 12) + 'Q' + (x + w) + ' ' + y0 + ' ' + (x + w) + ' ' + (y0 + 12) + 'V' + (y0 + 40) + 'Z" fill="' + C.navy + '"/>' +
        T(x + 14, y0 + 27, '#', 14, 600, C.gold) + T(x + 50, y0 + 27, 'สาขา', 14, 600, C.gold) + T(x + 320, y0 + 27, o.unitN || 'จำนวน', 14, 600, C.gold, 'end') +
        T(x + vx, y0 + 27, 'ผล', 14, 600, C.gold, 'end') + (mode ? T(x + 466, y0 + 27, mode === 'g' ? 'เกรด' : 'เกณฑ์', 14, 600, C.gold, 'middle') : '') + T(x + w - 12, y0 + 27, dh, 14, 600, C.gold, 'end');
      col.forEach(function (r, i) {
        var gi = page * ROWS * 2 + j * per + i, top = gi < 5, bot = gi >= n - 5 && n > 10, yy = y0 + 40 + i * rh, ty = yy + 20, ac = !k.dir ? C.ink : top ? C.good : bot ? C.bad : C.ink;
        if (k.dir && (top || bot)) s += '<rect x="' + (x + 1) + '" y="' + yy + '" width="' + (w - 2) + '" height="' + rh + '" fill="' + (top ? C.tintG : C.tintB) + '"/><rect x="' + (x + 1) + '" y="' + yy + '" width="4" height="' + rh + '" fill="' + ac + '"/>';
        s += T(x + 14, ty, String(r.rank), 14, 700, ac) + T(x + 50, ty, fit(r.name, 15, 200, 600), 15, 600, C.ink) +
          T(x + 320, ty, r.n == null ? '' : Math.round(r.n).toLocaleString('en-US'), 14, 400, C.mut, 'end') + T(x + vx, ty, fmt(k, r.v), 15, 700, ac, 'end');
        if (mode === 'g' && r.g) { var gc = GC[r.g] || ['#8a96a8', '#fff']; s += '<rect x="' + (x + 452) + '" y="' + (yy + 5) + '" width="28" height="20" rx="6" fill="' + gc[0] + '"/>' + T(x + 466, yy + 19.5, r.g, 13, 700, gc[1], 'middle'); }
        else if (mode === 't') s += '<rect x="' + (x + 440) + '" y="' + (yy + 5) + '" width="52" height="20" rx="6" fill="' + (r.st > 0 ? C.good : C.bad) + '"/>' + T(x + 466, yy + 19.5, r.st > 0 ? 'ผ่าน' : 'ไม่ผ่าน', 12, 600, '#fff', 'middle');
        s += T(x + w - 12, ty, r.d == null ? '–' : fit(fmtD(k, r.d, true), 13, dw, 600), 13, 600, r.b > 0 ? C.good : r.b < 0 ? C.bad : C.mut, 'end');
        if (i < col.length - 1) s += '<line x1="' + (x + 6) + '" x2="' + (x + w - 6) + '" y1="' + (yy + rh) + '" y2="' + (yy + rh) + '" stroke="' + C.line + '"/>';
      });
      if (!col.length) s += T(x + w / 2, y0 + 62, 'ไม่มีข้อมูลแยกราย DC', 15, 400, C.mut, 'middle');
    });
    /* ท้าย */
    s += '<rect x="48" y="' + (H - 58) + '" width="' + (W - 96) + '" height="2" fill="' + C.gold + '"/>' +
      T(48, H - 26, fit('NIMEX Express · ผลราย DC · ' + (P.label || '') + ' · ' + n + ' สาขา · ' + (k.dir ? 'เรียงจากดีไปควรดู' : 'เรียงจากมากไปน้อย') + ' · น้ำเงิน = ดีขึ้น แดง = แย่ลง' + (o.note ? ' · ' + o.note : ''), 14, 860), 14, 400, C.mut) +
      T(W - 48, H - 26, fit(o.sys || '', 14, 260, 600), 14, 600, C.ink, 'end');
    return { svg: s + '</svg>', W: W, H: H };
  }
  function png(c, scale) {
    scale = scale || 2;
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(new Blob([c.svg], { type: 'image/svg+xml' })), im = new Image();
      im.onload = function () { setTimeout(function () { var cv = document.createElement('canvas'); cv.width = c.W * scale; cv.height = c.H * scale; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u); cv.toBlob(function (b) { b ? res(b) : rej(new Error('png')); }, 'image/png'); }, 120); };
      im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('svg')); };
      im.src = u;
    });
  }
  /* ส่งออกทุกหน้าของ KPI ที่เลือก: 1 หน้า = PNG เดียว, หลายหน้า = ZIP (ต้องมี JSZip) */
  function many(list, scale) {
    var out = [];
    list.forEach(function (o) { var np = pages(o); for (var i = 0; i < np; i++) out.push({ name: (o.file || 'DC') + (np > 1 ? '_' + (i + 1) : ''), c: svg(Object.assign({}, o, { page: i })) }); });
    return out.reduce(function (ch, x) { return ch.then(function (acc) { return png(x.c, scale).then(function (b) { acc.push({ name: x.name + '.png', blob: b }); return acc; }); }); }, Promise.resolve([]));
  }
  /* กล่องปุ่มในหน้าแชร์/ส่งออก: NXDC.ui(ที่วาง, { kpis: [[key, ชื่อ]], build(keys) → [o], save(name, blob), stamp(), say(msg), where: 'after'|'append' }) */
  function zipLib() { return window.JSZip ? Promise.resolve(window.JSZip) : new Promise(function (res, rej) { var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'; s.onload = function () { res(window.JSZip); }; s.onerror = function () { rej(new Error('lib')); }; document.head.appendChild(s); }); }
  function ui(host, cfg) {
    if (!host) return null;
    var old = document.getElementById('nxdc-box'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'nxdc-box';
    d.style.cssText = 'display:grid;gap:8px;border:1.5px solid #d4af37;border-radius:12px;padding:12px;margin-top:8px';
    d.innerHTML = '<b>ผลราย DC · A4 แนวตั้ง</b><p class="say" style="margin:0">ทุกสาขาเรียงจากดีไปควรดู ตามตัวกรองบนหน้า · 1 หน้าต่อ 1 ตัวชี้วัด · น้ำเงิน = ดีขึ้น แดง = แย่ลง</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><select id="nxdc-k" aria-label="ตัวชี้วัด" style="padding:8px;border:1px solid var(--line,#dbe3f0);border-radius:9px;background:var(--panel,#fff);color:var(--ink,#0b1f3f);min-width:220px">' +
      (cfg.kpis.length > 1 ? '<option value="*">ทุกตัวชี้วัด (ZIP)</option>' : '') + cfg.kpis.map(function (k) { return '<option value="' + esc(k[0]) + '">' + esc(k[1]) + '</option>'; }).join('') +
      '</select><button type="button" class="btn" id="nxdc-go">ผลราย DC (PNG)</button></div>';
    if (cfg.where === 'append') host.appendChild(d); else host.after(d);
    var say = cfg.say || function () {};
    d.querySelector('#nxdc-go').onclick = function () {
      var b = this, sel = d.querySelector('#nxdc-k').value, keys = sel === '*' ? cfg.kpis.map(function (k) { return k[0]; }) : [sel], st = cfg.stamp ? cfg.stamp() : 'NIMEX';
      b.disabled = true; say('กำลังสร้างผลราย DC…');
      Promise.resolve(document.fonts && document.fonts.ready).then(function () { return cfg.build(keys); }).then(function (L) { return many(L, 2); }).then(function (out) {
        if (!out.length) throw new Error('empty');
        if (out.length === 1) return cfg.save(st + '-' + out[0].name, out[0].blob);
        return zipLib().then(function (Z) { var z = new Z(); out.forEach(function (f) { z.file(st + '-' + f.name, f.blob); }); return z.generateAsync({ type: 'blob' }); }).then(function (bl) { return cfg.save(st + '-DC-Pages.zip', bl); });
      }).then(function () { say('สร้างผลราย DC แล้ว'); }).catch(function (e) { console.error(e); say(e && e.message === 'empty' ? 'ไม่มีข้อมูลราย DC ในช่วงที่เลือก' : 'สร้างผลราย DC ไม่สำเร็จ'); }).then(function () { b.disabled = false; });
    };
    return d;
  }
  window.NXDC = { svg: svg, pages: pages, png: png, many: many, ui: ui, fmt: fmt, V: 1 };
})();
