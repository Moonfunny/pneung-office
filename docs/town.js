/* เมืองดูแลเว็บ — แต่ละเว็บคือหนึ่งร้านรอบน้ำพุ น้องแต่ละหน้าที่ยืนประจำหน้าร้าน
   พิกัดทั้งหมดเป็นพิกเซลบนภาพ town.webp (2576 x 1449) */
window.TOWN_START = function (BOOT) {
'use strict';
var STATE = BOOT.state, SITES = STATE.sites || [];
var W = 2576, H = 1449, CX = 1288, CY = 770, RUN = 230;
var $ = function (id) { return document.getElementById(id); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
var ago = function (m) { return m == null ? '-' : m < 1 ? 'เมื่อสักครู่' : m < 60 ? m + ' นาทีที่แล้ว' : m < 2880 ? Math.round(m / 60) + ' ชม.ที่แล้ว' : Math.round(m / 1440) + ' วันที่แล้ว'; };
var TH = { ok: 'ปกติ', warn: 'ต้องดู', down: 'มีปัญหา', wait: 'รอข้อมูล' };
var RANK = { down: 3, warn: 2, wait: 1, ok: 0 };
var TALK = {
  shop: ['ร้านนี้มีอะไรใหม่บ้าง', 'ขอดูหน่อยครับ', 'อันนี้เท่าไหร่', 'ลดหน่อยได้ไหม', 'ของสวยจัง', 'เดี๋ยวกลับมาซื้อนะ'],
  well: ['น้ำเย็นชื่นใจ', 'นั่งพักแป๊บนึง', 'โยนเหรียญขอพรดีกว่า', 'วันนี้อากาศดีจัง'],
  road: ['เดินเล่นหน่อย', 'ใครเห็นตะกร้าฉันไหม', 'หิวแล้ว ไปหาอะไรกิน', 'ตลาดคึกคักดีนะ'],
  chat: [['ไปไหนมา', 'เดินเล่นอยู่'], ['กินข้าวยัง', 'ยังเลย ไปกันไหม'], ['ร้านเป็นไงบ้าง', 'เรียบร้อยดี'], ['วันนี้คนเยอะเนอะ', 'ตลาดคึกคักดี'], ['เจอกันอีกแล้ว', 'เมืองมันเล็ก']]
};
var KEYS = ['uptime', 'ssl', 'speed', 'update', 'backup', 'domain', 'proof', 'users'];  // ลำดับตัวละครใน folk.webp
var frameOf = function (d, ci) { var k = KEYS.indexOf(d.key); return k < 0 ? ci % 8 : k; };

/* ---------- ร้าน: ป้าย (sx,sy) จุดยืน 8 จุด (เท้า) และรูปตัดของร้านไว้บังคนที่เดินผ่านหลัง ---------- */
var mir = function (pts) { return pts.map(function (p) { return [W - p[0], p[1]]; }); };
var RED = { s: [890, 248], z: 530, c: [[728, 345], [800, 310], [985, 252], [1012, 275], [1048, 325], [1035, 345], [1037, 480], [845, 566], [805, 545], [722, 520], [724, 475], [750, 470]],
  p: [[690, 575], [765, 612], [848, 628], [930, 602], [1012, 566], [805, 712], [890, 700], [662, 668]] };
var BLUE = { s: [600, 510], z: 880, c: [[418, 700], [430, 670], [520, 555], [603, 519], [700, 575], [692, 610], [690, 748], [600, 893], [535, 880], [505, 872], [440, 868], [440, 715]],
  p: [[752, 778], [835, 812], [718, 872], [800, 905], [632, 962], [548, 985], [462, 962], [380, 905]] };
var PURPLE = { s: [778, 920], z: 1275, c: [[638, 1010], [714, 930], [790, 930], [996, 1030], [993, 1055], [977, 1060], [977, 1245], [880, 1292], [822, 1275], [822, 1225], [760, 1200], [735, 1212], [672, 1185], [655, 1185], [652, 1045]],
  p: [[592, 1092], [582, 1184], [632, 1262], [722, 1284], [812, 1306], [935, 1332], [1015, 1300], [1062, 1205]] };
var flip = function (o) { return { s: [W - o.s[0], o.s[1]], z: o.z, c: mir(o.c), p: mir(o.p) }; };
var STALLS = {
  red: RED, green: flip(RED), blue: BLUE, yellow: flip(BLUE), purple: PURPLE, pink: flip(PURPLE),
  cream: { s: [1288, 198], z: 452, c: [[1155, 300], [1168, 207], [1410, 207], [1421, 300], [1415, 452], [1162, 452]],
    p: [[1105, 470], [1180, 508], [1255, 498], [1330, 498], [1400, 508], [1474, 470], [1132, 562], [1446, 562]] },
  orange: { s: [1288, 1046], z: 1352, c: [[1130, 1195], [1142, 1070], [1155, 1058], [1422, 1058], [1435, 1070], [1446, 1195], [1435, 1352], [1140, 1352]],
    p: [[1100, 1395], [1175, 1418], [1250, 1408], [1326, 1408], [1401, 1418], [1476, 1395], [1118, 1330], [1458, 1330]] }
};
var FOUNTAIN = [[1052, 770], [1052, 690], [1110, 620], [1200, 590], [1245, 575], [1240, 550], [1275, 505], [1300, 505], [1335, 550], [1330, 580], [1380, 590], [1460, 610], [1525, 690], [1525, 770], [1450, 860], [1320, 895], [1250, 895], [1120, 850]];
/* จับคู่สีร้านกับแบรนด์ เว็บที่ไม่รู้จักได้ร้านว่างถัดไป */
var WANT = [['nubwo', 'red'], ['egazone', 'green'], ['saru', 'cream'], ['glink', 'blue'], ['lumira', 'yellow'], ['ceflar', 'pink'], ['gms', 'purple'], ['katzuni', 'orange']];
var free = ['red', 'cream', 'green', 'blue', 'yellow', 'purple', 'orange', 'pink'], shopOf = [];
SITES.forEach(function (s, i) { WANT.forEach(function (w) { var k = free.indexOf(w[1]); if (!shopOf[i] && k >= 0 && String(s.domain).indexOf(w[0]) >= 0) { shopOf[i] = w[1]; free.splice(k, 1); } }); });
SITES.forEach(function (s, i) { if (!shopOf[i]) shopOf[i] = free.shift() || Object.keys(STALLS)[i % 8]; });

/* ---------- โครงหน้า ---------- */
$('town').innerHTML =
  '<div class="stage"><div class="view" id="view"><div class="map" id="map"><div class="ground"></div><i class="rip"></i><i class="rip"></i><i class="rip"></i><div class="veil"></div><div class="glow"></div></div></div>' +
  '<div class="hud" id="side"><button type="button" class="win" id="mini" aria-label="แผนที่ย่อ กดเพื่อเลื่อนไปจุดนั้น"></button><div class="zoom">' +
  '<button type="button" id="zin" aria-label="ซูมเข้า">+</button><button type="button" id="zout" aria-label="ซูมออก">−</button></div></div></div>' +
  '<section class="hud win" id="top"><header><h2>เมืองดูแลเว็บ P\'Neung</h2></header><div class="in"><div id="meta"></div><div id="sys" hidden></div>' +
  '<div class="cnt" id="cnt"></div><div class="acts"><button type="button" class="go" id="meet">เรียกรวมพล</button><button type="button" class="go" id="next">ไปหาน้องที่ต้องดู</button></div>' +
  '<div class="who">' + (BOOT.demo ? 'ข้อมูลตัวอย่างสำหรับดูหน้าตา · <button type="button" id="time">เปลี่ยนเวลาในเมือง</button> · <button type="button" id="out">ดูหน้าล็อกอิน</button>' : esc(BOOT.email || '') + ' <button type="button" id="out">ออกจากระบบ</button>') + '</div></div></section>' +
  '<section class="hud win" id="log"><div class="tabs" role="tablist"><button type="button" role="tab" data-t="bad">ต้องดู</button><button type="button" role="tab" data-t="shops">ทุกร้าน</button><button type="button" role="tab" data-t="help">วิธีดู</button></div><div id="logbody"></div></section>' +
  '<section class="hud win" id="dlg" role="dialog" aria-label="รายละเอียด" hidden></section>';
var view = $('view'), map = $('map'), dlg = $('dlg');
function el(tag, cls, parent, html) { var e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; (parent || map).appendChild(e); return e; }
function cut(poly, z) { var c = el('div', 'cut'), v = 'polygon(' + poly.map(function (p) { return p[0] + 'px ' + p[1] + 'px'; }).join(',') + ')'; c.style.webkitClipPath = v; c.style.clipPath = v; c.style.zIndex = z; }
cut(FOUNTAIN, 880);
Object.keys(STALLS).forEach(function (k) {
  var o = STALLS[k], g = el('i', '', map.querySelector('.glow')); cut(o.c, o.z);
  g.style.left = o.s[0] + 'px'; g.style.top = o.s[1] + 200 + 'px';
});
var signs = SITES.map(function (s, i) {
  var o = STALLS[shopOf[i]], b = el('button', 'shop'); b.type = 'button';
  b.style.left = o.s[0] + 'px'; b.style.top = o.s[1] - (i >= 8 ? 70 : 0) + 'px';
  b.onclick = function () { showSite(i, true); }; return b;
});

/* ---------- น้อง ---------- */
var agents = [], meeting = false;
SITES.forEach(function (s, si) {
  var o = STALLS[shopOf[si]];
  (s.agents || []).forEach(function (d, ci) {
    var p = o.p[ci % 8], off = (ci >= 8 ? 34 : 0) + (si >= 8 ? 22 : 0);
    var a = { id: s.id + '-' + d.key, site: s, si: si, d: d, f: frameOf(d, ci), home: [p[0] + off, p[1] + off / 2], trip: 0, path: null };
    a.el = el('div', 'folk', map, '<div class="sh"></div><div class="bd"><i class="l"></i><i class="r"></i><i class="t"></i></div><div class="z">z</div><div class="mk">!</div><div class="hit"></div><div class="nm"></div>');
    a.el.style.setProperty('--d', -(si * 5 + ci * 7) % 30 / 10 + 's');
    a.el.querySelectorAll('.bd i').forEach(function (n) { n.style.backgroundPosition = -a.f * 110 + 'px 0'; });
    if (p[0] > STALLS[shopOf[si]].s[0]) a.el.classList.add('flip');
    a.el.addEventListener('click', function () { if (!moved) showAgent(a); });
    agents.push(a); apply(a); put(a, a.home[0], a.home[1]);
  });
});
function apply(a) {
  ['ok', 'warn', 'down', 'wait'].forEach(function (s) { a.el.classList.toggle(s, s === a.d.status); });
  a.el.querySelector('.nm').textContent = a.d.name + ' ' + a.site.domain;
}
function put(a, x, y) { a.x = x; a.y = y; a.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; var z = Math.round(y / 4) * 4; if (z !== a.z) a.el.style.zIndex = a.z = z; if (a.b) a.b.style.transform = a.el.style.transform; }
function team(i) { return agents.filter(function (a) { return a.si === i; }); }
function worst(t) { return t.reduce(function (w, a) { return RANK[a.d.status] > RANK[w] ? a.d.status : w; }, 'ok'); }
function bad() { return agents.filter(function (a) { return a.d.status === 'down' || a.d.status === 'warn'; }).sort(function (a, b) { return RANK[b.d.status] - RANK[a.d.status]; }); }

/* ---------- ทางเดิน: ตารางช่องละ 32 px ในเขต PLAZA ที่ไม่ใช่ร้านหรือน้ำพุ ---------- */
var PLAZA = [[1215, 60], [1385, 60], [1420, 215], [1530, 300], [1840, 392], [1965, 370], [2120, 265], [2150, 400], [2020, 470], [2030, 585], [2200, 670], [2330, 715], [2200, 765], [2125, 800], [2105, 1000], [2080, 1165], [2030, 1235], [1840, 1295], [1530, 1345], [1490, 1435], [1085, 1435], [1046, 1345], [735, 1285], [640, 1275], [500, 1330], [440, 1290], [520, 1190], [490, 1090], [462, 1000], [455, 905], [400, 760], [330, 720], [250, 700], [350, 612], [530, 520], [500, 400], [470, 300], [560, 300], [745, 385], [1040, 305], [1155, 215]];
var BASE = {
  red: [[715, 480], [845, 580], [1050, 495], [960, 390], [790, 420]], blue: [[425, 700], [425, 885], [605, 908], [705, 755], [700, 650], [560, 640]],
  purple: [[640, 1180], [880, 1308], [992, 1245], [870, 1100], [710, 1090]], cream: [[1150, 370], [1425, 370], [1425, 466], [1150, 466]], orange: [[1128, 1245], [1448, 1245], [1448, 1362], [1128, 1362]]
};
BASE.green = mir(BASE.red); BASE.yellow = mir(BASE.blue); BASE.pink = mir(BASE.purple);
var G = 32, GW = Math.ceil(W / G), GH = Math.ceil(H / G), open = new Uint8Array(GW * GH), fields = {}, cells = [];
function inside(p, x, y) {
  for (var c = false, i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
}
function freeAt(x, y) {
  if (!inside(PLAZA, x, y) || Math.hypot((x - CX) / 275, (y - 745) / 168) < 1) return false;
  for (var k in BASE) if (inside(BASE[k], x, y)) return false; return true;
}
for (var gi = 0; gi < open.length; gi++) { var gx = gi % GW * G + 16, gy = Math.floor(gi / GW) * G + 16; if (freeAt(gx, gy)) { open[gi] = 1; cells.push(gi); } }
function xy(c) { return [c % GW * G + 16, Math.floor(c / GW) * G + 16]; }
function cellOf(x, y) {
  var c = Math.floor(y / G) * GW + Math.floor(x / G); if (open[c]) return c;
  var best = cells[0], bd = 1e9; cells.forEach(function (k) { var p = xy(k), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = k; } }); return best;
}
var NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function near(c, f) {
  var x = c % GW, y = Math.floor(c / GW);
  NB.forEach(function (n) {
    var i = x + n[0], j = y + n[1]; if (i < 0 || j < 0 || i >= GW || j >= GH || !open[j * GW + i]) return;
    if (n[0] && n[1] && !(open[y * GW + i] && open[j * GW + x])) return; f(j * GW + i, n[0] && n[1] ? 1.414 : 1);
  });
}
function field(t) {   // ระยะจากทุกช่องไปยังช่อง t (คำนวณครั้งเดียวต่อปลายทาง)
  if (fields[t]) return fields[t];
  var d = new Float32Array(open.length).fill(1e9), q = [t]; d[t] = 0;
  for (var h = 0; h < q.length; h++) near(q[h], function (n, w) { if (d[q[h]] + w < d[n] - 1e-3) { d[n] = d[q[h]] + w; q.push(n); } });
  return fields[t] = d;
}
function clear(p, q) { for (var n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 12), i = 1; i < n; i++) if (!freeAt(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n)) return false; return true; }
function route(x, y, to) {
  var c = cellOf(x, y), t = cellOf(to[0], to[1]), d = field(t), raw = [xy(c)], out = [], i = 0;
  while (c !== t) { var b = c; near(c, function (n) { if (d[n] < d[b]) b = n; }); if (b === c) break; c = b; raw.push(xy(c)); }
  while (i < raw.length - 1) { var j = Math.min(raw.length - 1, i + 14); while (j > i + 1 && !clear(raw[i], raw[j])) j--; out.push(raw[j]); i = j; }  // ตัดมุมให้เดินตรง
  if (out.length) out.pop(); out.push(to); if (!clear([x, y], out[0])) out.unshift(raw[0]); return out;
}
function ang(p) { return Math.atan2((p[1] - CY) / 300, (p[0] - CX) / 445); }
var last = 0, running = false;
function walk(a, to, v) {
  var trip = ++a.trip; a.v = v; a.dest = to;
  return new Promise(function (res) {
    if (a.done) a.done(false);
    a.path = route(a.x, a.y, to); a.done = function (ok) { a.done = null; res(ok && trip === a.trip); };
    a.el.classList.add('walk'); if (!running) { running = true; last = 0; requestAnimationFrame(tick); }
  });
}
function tick(now) {
  var dt = last ? Math.min(.05, (now - last) / 1000) : 0, any = false; last = now;
  agents.forEach(function (a) {
    if (!a.path) return; any = true;
    var hold = shown && shown.a === a && !meeting; a.el.classList.toggle('walk', !hold); if (hold) return;  // เปิดดูอยู่ ให้หยุดรอ
    var left = a.v * dt, x = a.x, y = a.y;
    while (a.path.length && left > 0) {
      var dx = a.path[0][0] - x, dy = a.path[0][1] - y, d = Math.hypot(dx, dy);
      if (Math.abs(dx) > 3) a.el.classList.toggle('flip', dx > 0);
      if (d <= left) { x += dx; y += dy; left -= d; a.path.shift(); } else { x += dx / d * left; y += dy / d * left; left = 0; }
    }
    put(a, x, y);
    if (!a.path.length) { a.path = null; a.el.classList.remove('walk'); if (a.done) a.done(true); }
  });
  if (any) requestAnimationFrame(tick); else running = false;
}
function face(a, x) { a.el.classList.toggle('flip', x > a.x); }
function goHome(a) { return walk(a, a.home, RUN).then(function (ok) { if (ok) a.el.classList.toggle('flip', a.home[0] > STALLS[shopOf[a.si]].s[0]); return ok; }); }
function say(a, text, ms, cls) {   // คำพูดลอยอยู่ชั้นบนสุด ตัวน้องยังโดนร้านบังตามจริง
  if (!text) return; if (a.b) a.b.remove();
  var b = a.b = el('div', 'sayw'); el('div', 'say ' + (cls || ''), b).textContent = text; b.style.transform = a.el.style.transform; a.el.classList.add('talk');
  setTimeout(function () { b.remove(); if (a.b === b) { a.b = null; a.el.classList.remove('talk'); } }, ms || 2800);
}
var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- ชีวิตในตลาด: น้องที่ปกติเดินเที่ยวทั้งเมือง น้องที่มีงานหรือรอข้อมูลอยู่หน้าร้าน ---------- */
var shopKeys = Object.keys(STALLS), turn = 0;
function roams(a) { return a.d.status === 'ok' && !calm; }
function spot(a) {   // เลือกที่หมายที่ไม่มีใครยืนหรือกำลังไป
  for (var i = 0; i < 24; i++) {
    var r = Math.random(), kind, p;
    if (r < .45) { kind = 'shop'; p = pick(STALLS[pick(shopKeys)].p); }
    else if (r < .62) { kind = 'well'; var t = Math.random() * 6.283; p = [CX + 335 * Math.cos(t), CY + 215 * Math.sin(t)]; }
    else { kind = 'road'; p = xy(pick(cells)); }
    p = [p[0] + Math.random() * 24 - 12, p[1] + Math.random() * 16 - 8];
    if (freeAt(p[0], p[1]) && !agents.some(function (o) { var q = o.dest || [o.x, o.y]; return o !== a && Math.hypot(q[0] - p[0], (q[1] - p[1]) * 1.4) < 72; })) return { k: kind, p: p };
  }
  return { k: 'road', p: xy(pick(cells)) };
}
var hush = 0;
function chirp(a, t) { if (Date.now() > hush) { hush = Date.now() + 900; say(a, t, 2600); } }
async function live(a) {
  if (a.alive) return; a.alive = true;
  await sleep(Math.random() * 4500);
  while (!meeting && roams(a)) {
    if (document.hidden || a.held || (shown && shown.a === a)) { await sleep(700); continue; }
    var pal = Math.random() < .22 && pick(agents.filter(function (o) { return o !== a && roams(o) && !o.path && !o.held && o.alive && Math.hypot(o.x - a.x, o.y - a.y) < 900; }));
    if (pal) {   // แวะคุยกับเพื่อน
      var dx = a.x < pal.x ? -78 : 78, to = freeAt(pal.x + dx, pal.y) ? [pal.x + dx, pal.y] : freeAt(pal.x - dx, pal.y) ? [pal.x - dx, pal.y] : null;
      if (to) {
        pal.held = true;
        try { if (await walk(a, to, a.pace)) { face(a, pal.x); face(pal, a.x); var l = pick(TALK.chat); say(a, l[0], 2000); await sleep(1900); if (!meeting) say(pal, l[1], 2200); await sleep(2600); } } finally { pal.held = false; }
        continue;
      }
    }
    var s = spot(a); if (!(await walk(a, s.p, a.pace))) continue;
    if (s.k === 'well') face(a, CX);
    if (Math.random() < .4) chirp(a, pick(TALK[s.k]));
    await sleep(1200 + Math.random() * 5200);
  }
  a.alive = false;
  if (!meeting && !a.path) { if (roams(a)) live(a); else goHome(a); }
}
agents.forEach(function (a) { a.pace = 85 + Math.random() * 65; if (roams(a)) { var s = spot(a); put(a, s.p[0], s.p[1]); live(a); } });
setInterval(function () { if (meeting || document.hidden) return; var a = pick(bad()); if (a) say(a, a.d.sh, 3000, a.d.status); }, 4600);

/* ---------- รวมพลที่น้ำพุ ---------- */
$('meet').onclick = async function () {
  var my = ++turn; meeting = !meeting; this.textContent = meeting ? 'แยกย้าย' : 'เรียกรวมพล';
  if (!meeting) { agents.forEach(function (a) { a.trip++; a.path = null; a.el.classList.remove('walk'); if (a.done) a.done(false); if (!roams(a)) goHome(a); else live(a); }); return; }
  setTab('shops'); zoomTo(fitScale()); center(CX, CY);
  /* เรียงตามมุมที่ยืนอยู่ เดินสั้นและไม่ไขว้กัน วงใน 40% วงนอก 60% */
  var key = function (a) { return (ang([a.x, a.y]) + 2.5 * Math.PI) % (2 * Math.PI); };  // เริ่มนับจากหลังน้ำพุ
  var order = agents.slice().sort(function (a, b) { return key(a) - key(b); });
  var n = order.length, rows = [[], []]; order.forEach(function (a, i) { rows[i % 5 < 2 ? 0 : 1].push(a); });
  await Promise.all([].concat.apply([], rows.map(function (r, k) {
    return r.map(function (a, i) {
      var gap = k ? 0 : .5, t = -Math.PI / 2 + gap + (i + .5) / r.length * 2 * (Math.PI - gap), rx = k ? 425 : 335, ry = k ? 285 : 205;
      return my === turn && walk(a, [CX + rx * Math.cos(t), CY + ry * Math.sin(t)], RUN + 60).then(function () { if (my === turn) face(a, CX); });
    });
  })));
  for (var i = 0; i < SITES.length && my === turn; i++) {
    var t = team(i), b = t.filter(function (a) { return a.d.status !== 'ok'; });
    if (!b.length && t[0]) say(t[0], SITES[i].domain + ' ปกติครบ ' + t.length, 2400);
    else b.slice(0, 2).forEach(function (a) { say(a, a.site.domain + ': ' + (a.d.sh || a.d.value).replace(/ zz/, ''), 2400, a.d.status); });
    await sleep(1700);
  }
};

/* ---------- หน้าต่างรายละเอียด ---------- */
var shown = null, back = null;
function openDlg(title, body) {
  dlg.innerHTML = '<header><h2>' + title + '</h2><button type="button" class="x" aria-label="ปิดหน้าต่าง">×</button></header><div class="in">' + body + '</div>';
  dlg.hidden = false; dlg.querySelector('.x').onclick = closeDlg;
}
function closeDlg() { dlg.hidden = true; shown = null; agents.forEach(function (x) { x.el.classList.remove('focus'); }); clampPan(); draw(); }
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dlg.hidden) closeDlg(); });
function bars(d) {
  var h = d.hist || []; if (!h.length) return '<p>ยังไม่มีข้อมูลย้อนหลัง</p>';
  var mx = Math.max.apply(null, h.map(function (x) { return x.v || 0; }).concat([1]));
  return '<div class="bars">' + h.map(function (x) {
    var s = x.s, t = x.v == null ? (s === 'down' ? 'ล่ม' : '-') : (Math.round(x.v * 10) / 10).toLocaleString('th-TH');
    if (d.key === 'uptime' && x.pct != null && x.pct < 100) { s = 'down'; t = x.pct + '%'; }
    return '<div><i style="height:' + Math.round((x.v == null ? 1 : x.v / mx) * 58) + 'px;background:var(--' + (RANK[s] == null ? 'wait' : s) + ')"></i><em>' + esc(t) + '</em>' + esc(String(x.d).slice(8, 10) + '/' + String(x.d).slice(5, 7)) + '</div>';
  }).join('') + '</div>';
}
function proof(d) {
  if (!d.pages || !d.pages.length) return '';
  return '<div class="proof">' + d.pages.map(function (p) {
    var t = esc(p.title || p.url || 'ไม่มีชื่อหน้า');
    return (/^https?:/.test(p.url || '') ? '<a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + t + '</a>' : t) + '<ul>' + p.issues.map(function (x) {
      return '<li><s>' + esc(x.wrong) + '</s> แก้เป็น <b>' + esc(x.fix) + '</b>' + (x.sure ? '' : ' (น่าสงสัย)') + (x.context ? '<small>“' + esc(x.context) + '”</small>' : '') + '</li>';
    }).join('') + '</ul>';
  }).join('') + '</div>';
}
var url = function (s) { return /^https?:/.test(s.url || '') ? s.url : 'https://' + s.domain; };
function showAgent(a, keep) {
  var d = a.d, x = ''; shown = { a: a };
  for (var k in (d.detail || {})) x += '<dt>' + esc(k) + '</dt><dd>' + esc(d.detail[k]) + '</dd>';
  agents.forEach(function (o) { o.el.classList.toggle('focus', o === a); });
  openDlg(esc(a.site.domain),
    '<div class="hd"><div class="pic" style="background-position:' + (-a.f * 104 - 8) + 'px 0,0 0"></div><div><h3>' + esc(d.name) + '</h3><p>' + esc(d.role) + '</p></div></div>' +
    '<div class="res"><small class="s-' + d.status + '">' + TH[d.status] + '</small>' + esc(d.value) + '</div>' +
    (d.status !== 'ok' && d.todo ? '<div class="todo"><strong>ควรทำ:</strong> ' + esc(d.todo) + '</div>' : '') + proof(d) +
    '<dl>' + x + '<dt>ข้อมูลเมื่อ</dt><dd>' + ago(d.last) + '</dd><dt>เกณฑ์</dt><dd>' + esc(d.rule) + '</dd><dt>รอบตรวจ</dt><dd>' + esc(d.sched) + '</dd></dl>' +
    '<div class="hist">7 วันล่าสุด (' + esc(d.key === 'uptime' ? 'ms เฉลี่ยต่อวัน' : d.unit) + ')' + bars(d) + '</div>' +
    '<p style="margin:14px 0 0"><button type="button" class="go" id="toshop">ดูทั้งร้าน</button></p>');
  $('toshop').onclick = function () { showSite(a.si); };
  if (!keep) focusOn(a.x, a.y - 60);
}
function showSite(i, keep) {
  shown = { i: i }; var s = SITES[i], t = team(i);
  agents.forEach(function (o) { o.el.classList.toggle('focus', o.si === i); });
  openDlg(esc(s.domain), '<p style="margin:0 0 6px"><a href="' + esc(url(s)) + '" target="_blank" rel="noopener">เปิดเว็บนี้</a></p>' + t.map(function (a, k) {
    return '<button type="button" class="row" data-k="' + k + '"><span class="av" style="background-position:' + (-a.f * 66 - 11) + 'px -3px,0 0"></span><span><strong>' + esc(a.d.name) + ' <span class="s-' + a.d.status + '">' + TH[a.d.status] + '</span></strong>' + esc(a.d.value) + '</span></button>';
  }).join(''));
  dlg.querySelectorAll('.row').forEach(function (b) { b.onclick = function () { showAgent(t[+b.dataset.k]); }; });
  if (!keep) focusOn(STALLS[shopOf[i]].s[0], STALLS[shopOf[i]].s[1] + 180);
}

/* ---------- แผงบนจอ ---------- */
var filter = 'all', tab = 'bad', tz = { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', hour12: false }, force = null;
var hm = function (ms) { return new Date(ms).toLocaleTimeString('th-TH', tz); };
function setTab(t) { tab = t; renderLog(); }
$('log').querySelectorAll('.tabs button').forEach(function (b) { b.onclick = function () { setTab(b.dataset.t); }; });
function renderLog() {
  $('log').querySelectorAll('.tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.t === tab); });
  var box = $('logbody'), list = bad();
  if (tab === 'bad') {
    box.innerHTML = list.length ? list.map(function (a, i) { return '<button type="button" class="ln" data-i="' + i + '"><span class="s-' + a.d.status + '">' + esc(a.site.domain) + ' ' + esc(a.d.name) + ':</span> ' + esc(a.d.value) + '</button>'; }).join('') : '<p>ไม่มีงานที่ต้องดู ทุกร้านปกติ</p>';
    box.querySelectorAll('.ln').forEach(function (b) { b.onclick = function () { showAgent(list[+b.dataset.i]); }; });
  } else if (tab === 'shops') {
    box.innerHTML = SITES.map(function (s, i) {
      var t = team(i), b = t.filter(function (a) { return a.d.status !== 'ok'; });
      return '<button type="button" class="ln" data-i="' + i + '"><span class="s-' + worst(t) + '">' + esc(s.domain) + ':</span> ' + (b.length ? esc(b.map(function (a) { return a.d.name + ' ' + TH[a.d.status]; }).join(', ')) : 'ปกติครบ ' + t.length + ' งาน') + '</button>';
    }).join('');
    box.querySelectorAll('.ln').forEach(function (b) { b.onclick = function () { showSite(+b.dataset.i); }; });
  } else box.innerHTML = '<p>หนึ่งร้านคือหนึ่งเว็บ กดป้ายร้านเพื่อดูทั้งเว็บ น้องของร้านนั้นจะเรืองแสง หรือกดที่น้องเพื่อดูงานนั้น</p><p>น้องที่งานปกติจะเดินเที่ยวตลาด ใครยืนหน้าร้านคือมีงานให้ดู วงเหลืองใต้เท้าคือต้องดู วงแดงคือมีปัญหา ตัวซีดที่มี z คือรอข้อมูล</p><p>ลากเพื่อเลื่อนเมือง หมุนล้อเมาส์หรือใช้สองนิ้วเพื่อซูม ฟ้าในเมืองเปลี่ยนตามเวลากรุงเทพฯ</p><p>เครื่องตรวจเช็กทุก ' + esc(STATE.interval_min || 10) + ' นาทีขณะเปิดเครื่อง หน้านี้ดึงข้อมูลใหม่ทุก ' + (BOOT.refresh || 60) + ' วินาที</p>';
}
function render() {
  var c = { ok: 0, warn: 0, down: 0, wait: 0 }; agents.forEach(function (a) { c[a.d.status]++; a.el.classList.toggle('dim', filter !== 'all' && filter !== a.d.status); });
  $('cnt').innerHTML = [['all', 'ทั้งหมด', agents.length, 'plaster'], ['ok', 'ปกติ', c.ok, 'ok'], ['warn', 'ต้องดู', c.warn, 'warn'], ['down', 'มีปัญหา', c.down, 'down'], ['wait', 'รอ', c.wait, 'wait']].map(function (x) {
    return '<button type="button" data-f="' + x[0] + '" aria-pressed="' + (filter === x[0]) + '" style="--c:var(--' + x[3] + ')"><b>' + x[2] + '</b>' + x[1] + '</button>'; }).join('');
  $('cnt').querySelectorAll('button').forEach(function (b) { b.onclick = function () { filter = filter === b.dataset.f ? 'all' : b.dataset.f; render(); }; });
  $('next').disabled = !bad().length;
  signs.forEach(function (b, i) {
    var t = team(i), w = worst(t), n = t.filter(function (a) { return a.d.status === 'warn' || a.d.status === 'down'; }).length;
    b.innerHTML = esc(SITES[i].domain) + '<b class="' + w + '">' + (n || (w === 'wait' ? 'z' : '✓')) + '</b>';
    b.setAttribute('aria-label', SITES[i].domain + ' ' + TH[w] + (n ? ' ' + n + ' งาน' : ''));
  });
  renderLog(); clock(); draw();
}
function clock() {
  var h = +new Date().toLocaleTimeString('en-GB', tz).slice(0, 2), mins = Math.round((Date.now() / 1000 - STATE.generated) / 60), off = mins > (STATE.interval_min || 10) * 3;
  map.dataset.p = force || (h < 6 || h >= 19 ? 'night' : h < 8 ? 'dawn' : h < 17 ? 'day' : 'dusk');
  $('meta').textContent = 'กรุงเทพฯ ' + hm(Date.now()) + ' น. ข้อมูลเมื่อ ' + hm(STATE.generated * 1000) + ' น.';
  $('sys').hidden = !off;
  if (off) $('sys').textContent = 'เครื่องตรวจปิดอยู่ ข้อมูลล่าสุดเมื่อ ' + ago(mins) + ' ระหว่างนี้ไม่มีการเช็กเว็บ จะกลับมาเองเมื่อเปิดเครื่องตรวจ';
}
var nx = -1;
$('next').onclick = function () { var b = bad(); if (b.length) showAgent(b[nx = (nx + 1) % b.length]); };
$('out').onclick = function () { BOOT.logout(); };
if (BOOT.demo) $('time').onclick = function () { var P = ['day', 'dusk', 'night', 'dawn']; force = P[(P.indexOf(map.dataset.p) + 1) % 4]; clock(); };

/* ---------- เลื่อนและซูม ---------- */
var S = 1, X = 0, Y = 0, moved = false, ptr = {}, pinch = 0, touched = false;
var wide = function () { return innerWidth > 760; };
function minScale() { return Math.max(view.clientWidth / W, view.clientHeight / H); }
function fitScale() { return wide() ? minScale() : Math.max(minScale(), .4); }
function clampPan() {
  var vw = view.clientWidth, vh = view.clientHeight, pr = !dlg.hidden && wide() ? 390 : 0;  // เปิดหน้าต่างขวาแล้วเลื่อนเผื่อได้
  X = Math.min(0, Math.max(vw - W * S - pr, X)); Y = Math.min(0, Math.max(vh - H * S, Y));
}
function draw() {
  map.style.transform = 'translate(' + X + 'px,' + Y + 'px) scale(' + S + ')'; map.style.setProperty('--k', Math.min(2.6, Math.max(.9, 1 / S)));
  var vw = view.clientWidth, vh = view.clientHeight, pc = function (v, t) { return (v / t * 100).toFixed(1) + '%'; };
  $('mini').innerHTML = bad().slice().reverse().map(function (a) { return '<i class="' + a.d.status + '" style="left:' + pc(a.home[0], W) + ';top:' + pc(a.home[1], H) + '"></i>'; }).join('') +
    '<u style="left:' + pc(-X / S, W) + ';top:' + pc(-Y / S, H) + ';width:' + pc(vw / S, W) + ';height:' + pc(vh / S, H) + '"></u>';
}
function zoomTo(s, px, py) {
  if (px == null) { px = view.clientWidth / 2; py = view.clientHeight / 2; }
  s = Math.max(minScale(), Math.min(1.6, s)); X = px - (px - X) * s / S; Y = py - (py - Y) * s / S; S = s; clampPan(); draw();
}
function center(x, y) { X = view.clientWidth / 2 - x * S; Y = view.clientHeight / 2 - y * S; clampPan(); draw(); }
function focusOn(x, y) {
  if (S < .8) zoomTo(wide() ? Math.max(.8, minScale()) : .62);
  var room = wide() ? (view.clientWidth + 320 - 390) / 2 : view.clientWidth / 2; X = room - x * S; Y = view.clientHeight * (wide() ? .55 : .5) - y * S; clampPan(); draw(); touched = true;
}
$('zin').onclick = function () { touched = true; zoomTo(S * 1.3); };
$('zout').onclick = function () { zoomTo(S / 1.3); };
$('mini').onclick = function (e) { var r = this.getBoundingClientRect(); if (S <= minScale() * 1.05) zoomTo(.9); touched = true; center((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H); };
view.addEventListener('wheel', function (e) { e.preventDefault(); var r = view.getBoundingClientRect(); touched = true; zoomTo(S * Math.exp(-e.deltaY * (e.deltaMode ? .04 : .0014)), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
view.addEventListener('pointerdown', function (e) { if (e.isPrimary) { ptr = {}; moved = false; } ptr[e.pointerId] = [e.clientX, e.clientY, e.clientX, e.clientY]; pinch = 0; });
addEventListener('pointermove', function (e) {
  var p = ptr[e.pointerId]; if (!p) return; var ids = Object.keys(ptr), dx = e.clientX - p[0], dy = e.clientY - p[1];
  p[0] = e.clientX; p[1] = e.clientY;
  if (Math.hypot(p[0] - p[2], p[1] - p[3]) > 6) moved = true;
  if (ids.length > 1) {
    var a = ptr[ids[0]], b = ptr[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = view.getBoundingClientRect(); moved = true;
    if (pinch) { touched = true; zoomTo(S * d / pinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); } pinch = d;
  } else if (moved) { view.classList.add('drag'); touched = true; X += dx; Y += dy; clampPan(); draw(); }
});
['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function (e) { delete ptr[e.pointerId]; pinch = 0; view.classList.remove('drag'); }); });
function home() { S = fitScale(); center(CX, CY); }
addEventListener('resize', function () { if (touched && S >= minScale()) { clampPan(); draw(); } else home(); });

/* ---------- ดึงข้อมูลใหม่ ---------- */
async function refresh() {
  if (!BOOT.fetchState) return;
  try {
    var st = await BOOT.fetchState(); if (!st || st.generated === STATE.generated) { clock(); return; }
    var same = st.sites.length === SITES.length && st.sites.every(function (s, i) { return s.id === SITES[i].id && (s.agents || []).map(function (d) { return d.key; }).join() === (SITES[i].agents || []).map(function (d) { return d.key; }).join(); });
    if (!same) { location.reload(); return; }
    STATE = st; SITES = st.sites; var n = 0;
    st.sites.forEach(function (s) { s.agents.forEach(function (d) { var a = agents[n++], was = roams(a); a.site = s; a.d = d; apply(a); if (!meeting && was !== roams(a)) { if (was) goHome(a); else live(a); } }); });
    render(); if (shown) { if (shown.a) showAgent(shown.a, true); else showSite(shown.i, true); }
  } catch (e) { $('meta').textContent = 'ดึงข้อมูลไม่สำเร็จ จะลองใหม่ในรอบถัดไป'; }
}
home(); render();
setInterval(refresh, (BOOT.refresh || 60) * 1000);
setInterval(clock, 30000);
};
