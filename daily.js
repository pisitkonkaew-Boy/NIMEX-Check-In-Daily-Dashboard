/* NIMEX Check-in Daily — รายงานประจำวัน 2 อินโฟกราฟิกแนวตั้ง (กว้าง 1080 สูงตามจำนวนรายการ)
   1) สรุปราย DC   2) ทะเบียนที่มีค่าปรับ
   ใช้วันล่าสุดของช่วงที่เลือก (โหมดวัน = วันที่เลือก) เทียบวันเดียวกันของสัปดาห์ก่อน */
(function () {
'use strict';
var W = 1080, NAVY = '#0a2a5e', GOLD = '#d4af37', GOLD2 = '#f0d57a', INK = '#0b1f3f', MUTE = '#55657f', LINE = '#dde4f0', BG = '#eef2f9';
var GOOD = '#1d57b8', BAD = '#b8334a';
var COL = { on: '#1d57b8', lt: '#b8860b', wp: '#2f8f8f', ab: '#b8334a' };
var ST = { on: 'ตรงเวลา', lt: 'สาย', ab: 'ไม่ Check in', wp: 'Check in ไม่ตรงจุด' };
var SNAME = { lt: 'สาย', wp: 'ไม่ตรงจุด', ab: 'ไม่ Check in' };
var REG_ORDER = ['BKK', 'กลาง', 'ตะวันออก', 'ตะวันตก', 'เหนือ', 'อีสาน', 'ใต้'];

function E(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function nf(v) { return Number.isFinite(v) ? Math.round(v).toLocaleString('en-US') : '–'; }
function p1(v) { return Number.isFinite(v) ? v.toFixed(1) + '%' : '–'; }
function cut(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function T(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.fs || 16) + '" font-weight="' + (o.fw || 400) + '" fill="' + (o.c || INK) + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + '>' + E(s) + '</text>'; }
function R(x, y, w, h, c, rx) { return '<rect x="' + x + '" y="' + y + '" width="' + Math.max(0, w) + '" height="' + Math.max(0, h) + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + c + '"/>'; }
function zmap() { var c = (window.CID && CID.getShare && CID.getShare()) || {}; return window.CID_ZMAP || c.zmap || {}; }
function regionOf(dc) { var z = zmap()[String(dc).split(' ')[0]]; if (!z) return 'ไม่ระบุ'; return /^เหนือ/.test(z) ? 'เหนือ' : /^อีสาน/.test(z) ? 'อีสาน' : /^ใต้/.test(z) ? 'ใต้' : z; }
var MC = null;
function tw(t, fs, fw) { try { if (!MC) MC = document.createElement('canvas').getContext('2d'); MC.font = (fw || 400) + ' ' + fs + 'px Prompt'; return MC.measureText(t).width; } catch (e) { return String(t).length * fs * 0.55; } }
function key(st) { for (var k in ST) if (ST[k] === st) return k; return ''; }
function vt(s) { return String(s || '-').replace(/^\s*\d+\s+/, ''); }
function utc(iso) { var p = iso.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
function isoOf(t) { return new Date(t).toISOString().slice(0, 10); }
function thLong(iso) { return new Date(utc(iso)).toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); }
function thShort(iso) { return new Date(utc(iso)).toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); }

function stats(rows) {
  var c = { on: 0, lt: 0, ab: 0, wp: 0 }, f = { lt: 0, ab: 0, wp: 0 }, fine = 0, cars = new Set(), fc = new Set();
  rows.forEach(function (r) { var k = key(r.status); if (k) c[k]++; if (f[k] != null) f[k] += r.fine || 0; fine += r.fine || 0; cars.add(r.plate || r.code); if (r.fine > 0) fc.add(r.plate || r.code); });
  var n = rows.length;
  return { n: n, c: c, f: f, fine: fine, cars: cars.size, fineCars: fc.size, on: n ? c.on / n * 100 : NaN, waived: rows.filter(function (r) { return r.waived; }).length };
}
function pick() {
  var all = (typeof visibleResults === 'function' ? visibleResults() : S.results) || [];
  var c = window.cidCompare ? cidCompare() : null, d = c && !c.empty && c.to;
  if (!d) { var ds = all.map(function (r) { return r.dateISO; }).sort(); d = ds[ds.length - 1]; }
  if (!d) return null;
  var pd = isoOf(utc(d) - 7 * 864e5);
  var cur = all.filter(function (r) { return r.dateISO === d; }), prev = all.filter(function (r) { return r.dateISO === pd; });
  var m0 = d.slice(0, 8) + '01', month = all.filter(function (r) { return r.dateISO >= m0 && r.dateISO <= d; });
  return { d: d, pd: pd, cur: cur, prev: prev.length ? prev : null, month: month, m0: m0 };
}

/* ---------- ส่วนร่วม: หัว KPI ท้าย ---------- */
function header(logo, title, P, h) {
  var s = R(0, 0, W, h, NAVY) + R(0, h - 5, W, 5, GOLD);
  s += R(32, 30, 168, 72, '#fff', 12) + (logo ? '<image href="' + logo + '" x="42" y="37" width="148" height="58" preserveAspectRatio="xMidYMid meet"/>' : '');
  s += T(224, 62, 'รายงานประจำวัน · Check-in Daily', { fs: 19, fw: 500, c: GOLD2 });
  s += T(224, 104, title, { fs: 36, fw: 600, c: '#fff' });
  s += T(32, 150, thLong(P.d), { fs: 24, fw: 600, c: '#fff' });
  s += T(W - 32, 150, P.prev ? 'เทียบ ' + thShort(P.pd) + ' (วันเดียวกันสัปดาห์ก่อน)' : 'ไม่มีข้อมูลสัปดาห์ก่อนให้เทียบ', { fs: 16, c: '#cfdcf2', a: 'end' });
  return s;
}
function deltaTxt(cur, prev, kind, dir) {
  if (!Number.isFinite(prev)) return { t: '', c: '#cfdcf2' };
  var d = cur - prev;
  if (Math.abs(d) < (kind === 'pct' ? 0.05 : 0.5)) return { t: '= เท่าเดิม', c: '#cfdcf2' };
  if (!dir) return { t: (d > 0 ? '▲ ' : '▼ ') + nf(Math.abs(d)), c: '#cfdcf2' };
  var good = dir > 0 ? d > 0 : d < 0;
  var txt = (d > 0 ? '▲ ' : '▼ ') + (kind === 'pct' ? Math.abs(d).toFixed(1) + ' จุด' : nf(Math.abs(d)) + (kind === 'baht' ? ' บาท' : ''));
  return { t: txt, c: good ? '#8fb8ff' : '#ff9aac' };
}
function kpiGrid(y, items) {
  var gap = 16, cw = (W - 64 - gap * 2) / 3, ch = 128, s = '';
  items.forEach(function (k, i) {
    var x = 32 + (i % 3) * (cw + gap), yy = y + Math.floor(i / 3) * (ch + gap), dl = deltaTxt(k.v, k.pv, k.kind, k.dir);
    s += R(x, yy, cw, ch, NAVY, 14) + R(x, yy + ch - 6, cw, 6, k.bar || GOLD, 3);
    s += T(x + 20, yy + 34, k.l, { fs: 17, fw: 500, c: GOLD2 });
    if (k.lines) {   /* การ์ดรายการ เช่น สาเหตุของค่าปรับ */
      k.lines.forEach(function (L, j) { var ly = yy + 62 + j * 24; s += R(x + 20, ly - 12, 12, 12, L[0], 3) + T(x + 40, ly, L[1], { fs: 15, c: '#fff' }) + T(x + cw - 18, ly, L[2], { fs: 15, fw: 600, c: L[3] ? '#fff' : '#8ea3c4', a: 'end' }); });
      return;
    }
    s += '<text x="' + (x + 20) + '" y="' + (yy + 86) + '" font-size="40" font-weight="600" fill="#fff">' + E(k.txt) + (k.unit ? '<tspan font-size="17" font-weight="400" fill="#cfdcf2" dx="8">' + E(k.unit) + '</tspan>' : '') + '</text>';
    s += T(x + cw - 18, yy + 34, k.sub || '', { fs: 14, c: '#cfdcf2', a: 'end' });
    if (dl.t) s += T(x + 20, yy + 112, dl.t, { fs: 15, fw: 600, c: dl.c });
  });
  return { s: s, h: Math.ceil(items.length / 3) * (ch + gap) - gap };
}
function footer(y, note) {
  return R(0, y, W, 56, NAVY) + T(32, y + 34, note, { fs: 14, c: '#cfdcf2' }) + T(W - 32, y + 34, 'NIMEX Fleet Hub', { fs: 16, fw: 600, c: GOLD2, a: 'end' });
}
function mixBar(x, y, w, h, st) {
  var s = '', xx = x, n = st.n || 1;
  ['on', 'lt', 'wp', 'ab'].forEach(function (k) { var ww = st.c[k] / n * w; if (ww > 0) { s += R(xx, y, ww, h, COL[k]); xx += ww; } });
  return s;
}
function legendRow(y, st) {
  var s = '', x = 32, items = [['on', 'ตรงเวลา'], ['lt', 'สาย'], ['wp', 'ไม่ตรงจุด'], ['ab', 'ไม่ Check in']];
  items.forEach(function (it) {
    var t = it[1] + ' ' + nf(st.c[it[0]]) + ' (' + p1(st.n ? st.c[it[0]] / st.n * 100 : NaN) + ')';
    s += R(x, y - 13, 16, 16, COL[it[0]], 4) + T(x + 24, y + 1, t, { fs: 16 }); x += 40 + t.length * 9.6;
  });
  return s;
}

/* ---------- 1) สรุปราย DC ---------- */
function dcSvg(logo) {
  var P = pick(); if (!P) return null;
  var S0 = stats(P.cur), SP = P.prev ? stats(P.prev) : null, s = '', y = 0;
  var HH = 176; s += header(logo, 'สรุปผล Check-in ราย DC', P, HH); y = HH + 24;
  var g = kpiGrid(y, [
    { l: 'รถที่ต้อง Check-in', txt: nf(S0.n), unit: 'คัน', v: S0.n, pv: SP && SP.n, kind: 'n', dir: 0, sub: new Set(P.cur.map(function (r) { return r.dc; })).size + ' DC' },
    { l: '% ตรงเวลา', txt: p1(S0.on), v: S0.on, pv: SP && SP.on, kind: 'pct', dir: 1, bar: COL.on },
    { l: 'ค่าปรับรวม', txt: nf(S0.fine), unit: 'บาท', v: S0.fine, pv: SP && SP.fine, kind: 'baht', dir: -1, bar: BAD },
    { l: 'มาสาย', txt: nf(S0.c.lt), unit: 'คัน', v: S0.c.lt, pv: SP && SP.c.lt, kind: 'n', dir: -1, bar: COL.lt, sub: nf(S0.f.lt) + ' บาท' },
    { l: 'Check in ไม่ตรงจุด', txt: nf(S0.c.wp), unit: 'คัน', v: S0.c.wp, pv: SP && SP.c.wp, kind: 'n', dir: -1, bar: COL.wp, sub: nf(S0.f.wp) + ' บาท' },
    { l: 'ไม่ Check in', txt: nf(S0.c.ab), unit: 'คัน', v: S0.c.ab, pv: SP && SP.c.ab, kind: 'n', dir: -1, bar: COL.ab, sub: nf(S0.f.ab) + ' บาท' }
  ]);
  s += g.s; y += g.h + 26;
  s += mixBar(32, y, W - 64, 22, S0); y += 46; s += legendRow(y, S0); y += 30;

  /* ตาราง: จัดกลุ่มตามภาค เรียง % ตรงเวลาต่ำสุดก่อนในแต่ละภาค */
  var cols = [{ l: 'DC', x: 48 }, { l: 'คัน', x: 440, a: 'end' }, { l: '% ตรงเวลา', x: 470 }, { l: 'สาย', x: 712, a: 'end' }, { l: 'ไม่ตรงจุด', x: 816, a: 'end' }, { l: 'ไม่ CI', x: 900, a: 'end' }, { l: 'ค่าปรับ', x: W - 48, a: 'end' }];
  var byDc = new Map(); P.cur.forEach(function (r) { var a = byDc.get(r.dc); if (!a) byDc.set(r.dc, a = []); a.push(r); });
  var regs = new Map(); byDc.forEach(function (a, dc) { var rg = regionOf(dc), L = regs.get(rg); if (!L) regs.set(rg, L = []); var st = stats(a); st.dc = dc; L.push(st); });
  var order = REG_ORDER.filter(function (r) { return regs.has(r); }).concat(Array.from(regs.keys()).filter(function (r) { return REG_ORDER.indexOf(r) < 0; }));
  var rh = 38, th = 44;
  s += R(32, y, W - 64, th, NAVY, 10);
  cols.forEach(function (c) { s += T(c.x, y + 29, c.l, { fs: 16, fw: 600, c: GOLD2, a: c.a }); });
  y += th;
  order.forEach(function (rg) {
    var L = regs.get(rg).sort(function (a, b) { return a.on - b.on || b.fine - a.fine; }), all = [];
    L.forEach(function (st) { all = all.concat(byDc.get(st.dc)); });
    var RS = stats(all);
    s += R(32, y, W - 64, 40, '#dbe6f7') + R(32, y, 6, 40, NAVY);
    s += T(48, y + 27, (rg === 'ไม่ระบุ' ? 'ไม่ระบุภาค' : 'ภาค' + (rg === 'BKK' ? ' BKK' : rg)) + ' · ' + L.length + ' DC', { fs: 17, fw: 600, c: NAVY });
    s += T(440, y + 27, nf(RS.n), { fs: 16, fw: 600, c: NAVY, a: 'end' }) + T(470, y + 27, p1(RS.on), { fs: 16, fw: 600, c: NAVY });
    s += T(712, y + 27, nf(RS.c.lt), { fs: 16, fw: 600, c: NAVY, a: 'end' }) + T(816, y + 27, nf(RS.c.wp), { fs: 16, fw: 600, c: NAVY, a: 'end' }) + T(900, y + 27, nf(RS.c.ab), { fs: 16, fw: 600, c: NAVY, a: 'end' });
    s += T(W - 48, y + 27, nf(RS.fine), { fs: 16, fw: 600, c: NAVY, a: 'end' });
    y += 40;
    L.forEach(function (st, i) {
      s += R(32, y, W - 64, rh, i % 2 ? '#f6f8fc' : '#fff');
      s += T(48, y + 25, cut(st.dc, 28), { fs: 16 });
      s += T(440, y + 25, nf(st.n), { fs: 16, a: 'end' });
      s += R(470, y + 12, 130, 14, '#e6ebf3', 7) + R(470, y + 12, 130 * (st.on || 0) / 100, 14, COL.on, 7);
      s += T(608, y + 25, p1(st.on), { fs: 15, fw: 600, c: st.on < 100 ? INK : COL.on });
      var cell = function (x, v, c) { return T(x, y + 25, v ? nf(v) : '–', { fs: 16, fw: v ? 600 : 400, c: v ? c : '#b4bfd1', a: 'end' }); };
      s += cell(712, st.c.lt, COL.lt) + cell(816, st.c.wp, COL.wp) + cell(900, st.c.ab, COL.ab);
      s += T(W - 48, y + 25, st.fine ? nf(st.fine) : '–', { fs: 16, fw: st.fine ? 600 : 400, c: st.fine ? BAD : '#b4bfd1', a: 'end' });
      y += rh;
    });
  });
  s += R(32, y, W - 64, 2, NAVY); y += 2;
  s += R(32, y, W - 64, 46, '#fff') + T(48, y + 31, 'รวมทั้งหมด', { fs: 18, fw: 600 }) + T(440, y + 31, nf(S0.n), { fs: 17, fw: 600, a: 'end' }) + T(470, y + 31, p1(S0.on), { fs: 17, fw: 600, c: COL.on });
  s += T(712, y + 31, nf(S0.c.lt), { fs: 17, fw: 600, c: COL.lt, a: 'end' }) + T(816, y + 31, nf(S0.c.wp), { fs: 17, fw: 600, c: COL.wp, a: 'end' }) + T(900, y + 31, nf(S0.c.ab), { fs: 17, fw: 600, c: COL.ab, a: 'end' }) + T(W - 48, y + 31, nf(S0.fine), { fs: 17, fw: 600, c: BAD, a: 'end' });
  y += 46 + 24;
  s += footer(y, '1 คัน = 1 รายการ Check-in · % ตรงเวลา = ตรงเวลา ÷ คันทั้งหมด · ค่าปรับหลัง Waive · เรียง DC ที่ % ตรงเวลาต่ำสุดก่อนในแต่ละภาค'); y += 56;
  return { svg: wrap(W, y, R(0, 0, W, y, BG) + s), W: W, H: y, d: P.d };
}

/* ---------- 2) ทะเบียนที่มีค่าปรับ ---------- */
function detail(r) {
  var k = key(r.status), dm = Number(r.diffMin), km = Number(r.distanceKm);
  if (k === 'lt') return 'นัด ' + (r.configStart || '–') + ' · เข้า ' + (r.checkinTime || '–') + (Number.isFinite(dm) ? ' · ช้า ' + dm + ' น.' : '');
  if (k === 'wp') return 'เข้า ' + (r.checkinTime || '–') + (Number.isFinite(km) ? ' · ห่าง ' + km.toFixed(2) + ' กม.' : '');
  if (k === 'ab') return 'นัด ' + (r.configStart || '–') + ' · ไม่ Check-in';
  return r.status || '';
}
function plateSvg(logo) {
  var P = pick(); if (!P) return null;
  var fined = P.cur.filter(function (r) { return r.fine > 0; }), S0 = stats(P.cur), SP = P.prev ? stats(P.prev) : null, s = '', y = 0;
  var HH = 176; s += header(logo, 'ทะเบียนที่มีค่าปรับ', P, HH); y = HH + 24;
  var fc = function (rows, k) { return new Set(rows.filter(function (r) { return r.fine > 0 && key(r.status) === k; }).map(function (r) { return r.plate || r.code; })).size; };
  /* สะสมตั้งแต่วันที่ 1 ของเดือนถึงวันรายงาน (ราย DC + ทะเบียน) */
  var MN = new Date(utc(P.d)).toLocaleDateString('th-TH', { month: 'short', timeZone: 'UTC' }), MD = +P.d.slice(8);
  var cum = new Map(), cumDc = new Map(), cumFine = 0;
  P.month.forEach(function (r) {
    if (!(r.fine > 0)) return; cumFine += r.fine;
    var k = r.dc + '|' + (r.plate || r.code), c = cum.get(k); if (!c) cum.set(k, c = { dc: r.dc, plate: r.plate || r.code, vt: r.vehicleType, n: 0, fine: 0, today: false, last: '' });
    c.n++; c.fine += r.fine; if (r.dateISO === P.d) c.today = true; if (r.dateISO > c.last) c.last = r.dateISO;
    cumDc.set(r.dc, (cumDc.get(r.dc) || 0) + r.fine);
  });
  var mLabel = (MD > 1 ? '1–' + MD + ' ' : MD + ' ') + MN;
  var g = kpiGrid(y, [
    { l: 'คันที่มีค่าปรับ', txt: nf(S0.fineCars), unit: 'คัน', v: S0.fineCars, pv: SP && SP.fineCars, kind: 'n', dir: -1, bar: BAD, sub: new Set(fined.map(function (r) { return r.dc; })).size + ' DC' },
    { l: 'ค่าปรับรวม', txt: nf(S0.fine), unit: 'บาท', v: S0.fine, pv: SP && SP.fine, kind: 'baht', dir: -1, bar: BAD, sub: 'สะสม ' + mLabel + ' ' + nf(cumFine) },
    { l: 'สาเหตุของค่าปรับ', bar: GOLD, lines: ['lt', 'wp', 'ab'].map(function (k) { var n = fc(P.cur, k); return [COL[k], SNAME[k], n ? n + ' คัน · ' + nf(S0.f[k]) + ' บาท' : '–', n]; }) }
  ]);
  s += g.s; y += g.h + 30;
  if (!fined.length) {
    s += R(32, y, W - 64, 120, '#fff', 14) + T(W / 2, y + 70, '🎉 วันนี้ไม่มีทะเบียนที่มีค่าปรับ', { fs: 26, fw: 600, c: COL.on, a: 'middle' }); y += 144;
  } else {
    var byDc = new Map(); fined.forEach(function (r) { var a = byDc.get(r.dc); if (!a) byDc.set(r.dc, a = []); a.push(r); });
    var dcs = Array.from(byDc.keys()).map(function (dc) { var a = byDc.get(dc); return { dc: dc, rows: a, fine: a.reduce(function (t, r) { return t + r.fine; }, 0) }; })
      .sort(function (a, b) { return b.fine - a.fine || b.rows.length - a.rows.length; });
    var rh = 40, CX = 846;   /* คอลัมน์ "สะสม" */
    s += T(52, y + 4, 'ทะเบียน', { fs: 13, fw: 600, c: MUTE }) + T(178, y + 4, 'ประเภทรถ', { fs: 13, fw: 600, c: MUTE }) + T(372, y + 4, 'สาเหตุ / รายละเอียด', { fs: 13, fw: 600, c: MUTE }) + T(CX, y + 4, 'สะสม ' + mLabel, { fs: 13, fw: 600, c: MUTE, a: 'middle' }) + T(W - 52, y + 4, 'วันนี้', { fs: 13, fw: 600, c: MUTE, a: 'end' });
    y += 14;
    dcs.forEach(function (G) {
      var rg = regionOf(G.dc);
      s += R(32, y, W - 64, 48, NAVY, 10);
      s += T(52, y + 32, cut(G.dc, 30), { fs: 19, fw: 600, c: '#fff' });
      if (rg !== 'ไม่ระบุ') { var gw = tw(rg, 14, 600) + 28, tx = 52 + tw(cut(G.dc, 30), 19, 600) + 14; s += R(tx, y + 12, gw, 26, GOLD, 13) + T(tx + gw / 2, y + 31, rg, { fs: 14, fw: 600, c: NAVY, a: 'middle' }); }
      var tt = 'วันนี้ ' + G.rows.length + ' คัน · ' + nf(G.fine) + ' บาท';
      s += T(W - 52, y + 32, tt, { fs: 18, fw: 600, c: GOLD2, a: 'end' });
      s += T(W - 52 - tw(tt, 18, 600) - 18, y + 32, 'สะสม ' + nf(cumDc.get(G.dc) || 0) + ' บาท ·', { fs: 14, c: '#cfdcf2', a: 'end' });
      y += 48;
      G.rows.sort(function (a, b) { return b.fine - a.fine || String(a.plate).localeCompare(String(b.plate)); }).forEach(function (r, i) {
        var k = key(r.status), last = i === G.rows.length - 1;
        s += R(32, y, W - 64, rh, i % 2 ? '#f6f8fc' : '#fff');
        s += T(52, y + 27, r.plate || r.code, { fs: 17, fw: 600 });
        s += T(178, y + 27, cut(vt(r.vehicleType), 19), { fs: 14, c: MUTE });
        var lab = SNAME[k] || r.status, cw = tw(lab, 14, 600) + 24, cx = 372;
        s += R(cx, y + 9, cw, 24, COL[k] || MUTE, 12) + T(cx + cw / 2, y + 26, lab, { fs: 14, fw: 600, c: '#fff', a: 'middle' });
        s += T(cx + cw + 12, y + 27, cut(detail(r), 34), { fs: 14.5 });
        var C = cum.get(r.dc + '|' + (r.plate || r.code)) || { n: 1, fine: r.fine }, hot = C.n >= 3, pw = 128;
        s += R(CX - pw / 2, y + 7, pw, 26, hot ? '#fde3e8' : '#eef2f9', 13) + T(CX, y + 26, C.n + ' ครั้ง · ' + nf(C.fine), { fs: 14.5, fw: 600, c: hot ? BAD : NAVY, a: 'middle' });
        s += T(W - 52, y + 27, nf(r.fine), { fs: 17, fw: 600, c: BAD, a: 'end' });
        y += rh;
        if (last) { s += R(32, y, W - 64, 4, BG); }
      });
      y += 16;
    });
    s += R(32, y, W - 64, 56, '#fff', 12) + R(32, y, 6, 56, BAD) + T(52, y + 36, 'รวม ' + nf(S0.fineCars) + ' คัน จาก ' + dcs.length + ' DC', { fs: 19, fw: 600 }) + T(W - 52, y + 36, nf(S0.fine) + ' บาท', { fs: 22, fw: 600, c: BAD, a: 'end' });
    y += 56 + 24;
  }
  /* ทะเบียนค่าปรับสะสมสูงสุดของเดือน (รวมคันที่วันนี้ไม่โดนปรับ) */
  var top = Array.from(cum.values()).sort(function (a, b) { return b.fine - a.fine || b.n - a.n; }).slice(0, 10);
  if (top.length) {
    s += R(32, y, W - 64, 52, NAVY, 10) + T(52, y + 34, '🏆 ทะเบียนค่าปรับสะสมสูงสุด ' + mLabel + ' ' + (+P.d.slice(0, 4) + 543), { fs: 20, fw: 600, c: '#fff' }) + T(W - 52, y + 34, 'รวมทั้งเดือน ' + nf(cumFine) + ' บาท', { fs: 16, fw: 600, c: GOLD2, a: 'end' });
    y += 52;
    var mx = top[0].fine || 1;
    top.forEach(function (c, i) {
      s += R(32, y, W - 64, 42, i % 2 ? '#f6f8fc' : '#fff');
      s += R(48, y + 8, 28, 26, i < 3 ? GOLD : '#dbe6f7', 13) + T(62, y + 27, i + 1, { fs: 15, fw: 600, c: NAVY, a: 'middle' });
      s += T(92, y + 28, c.plate, { fs: 17, fw: 600 }) + T(230, y + 28, cut(c.dc, 24), { fs: 15, c: MUTE });
      s += R(540, y + 14, 220, 14, '#e6ebf3', 7) + R(540, y + 14, 220 * c.fine / mx, 14, BAD, 7);
      s += T(780, y + 28, c.n + ' ครั้ง', { fs: 15, fw: 600 });
      if (c.today) s += R(862, y + 9, 66, 24, '#fde3e8', 12) + T(895, y + 26, 'วันนี้', { fs: 13, fw: 600, c: BAD, a: 'middle' });
      s += T(W - 52, y + 28, nf(c.fine), { fs: 17, fw: 600, c: BAD, a: 'end' });
      y += 42;
    });
    y += 24;
  }
  s += footer(y, 'แสดงเฉพาะรายการที่มีค่าปรับหลัง Waive · สะสม = ตั้งแต่วันที่ 1 ของเดือนถึงวันรายงาน (ไม่นับวันอาทิตย์) · 3 ครั้งขึ้นไปเน้นสีแดง'); y += 56;
  return { svg: wrap(W, y, R(0, 0, W, y, BG) + s), W: W, H: y, d: P.d };
}

function fontCss() { var out = [], seen = {}; [].forEach.call(document.querySelectorAll('style'), function (st) { (st.textContent.match(/@font-face\s*\{[^}]*\}/g) || []).forEach(function (f) { if (f.indexOf('Prompt') >= 0 && !seen[f]) { seen[f] = 1; out.push(f); } }); }); return out.join('\n'); }
function wrap(w, h, body) { return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" font-family="Prompt, sans-serif"><defs><style>' + fontCss() + ' text{font-family:Prompt,sans-serif}</style></defs>' + body + '</svg>'; }

window.cidDaily = { dcSvg: dcSvg, plateSvg: plateSvg, pick: pick };
})();
