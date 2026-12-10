/* P'Neung Office — ตัวละครพิกเซลแบบหัวโต (ออกแบบเอง ไม่ได้คัดลอกจากที่ไหน)
   PNO_AVATAR.sheet({shirt, hair, skin, style, acc, pants}) → { url, fw, fh, frames }
   สไปรต์ชีตแถวเดียว 16x20 ต่อเฟรม · เฟรมดูได้จาก PNO_AVATAR.FRAMES */
(function () {
  'use strict';
  var FW = 16, FH = 18;
  var FRAMES = ['f0', 'f1', 'f2', 'ft1', 'ft2', 'fz', 'fb', 'b0', 'b1', 'b2', 's0', 's1', 's2'];
  var STYLES = ['short', 'bob', 'long', 'spiky', 'bun', 'pony', 'curly', 'side'];

  function hex(c) { c = c.replace('#', ''); if (c.length === 3) c = c.replace(/./g, '$&$&'); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
  function mix(c, t, a) { var A = hex(c), B = hex(t); return 'rgb(' + A.map(function (v, i) { return Math.round(v + (B[i] - v) * a); }).join(',') + ')'; }
  function dark(c, a) { return mix(c, '#1a1028', a); }
  function light(c, a) { return mix(c, '#ffffff', a); }

  function inHead(x, y) { var dx = (x - 7.5) / 5.7, dy = (y - 5.6) / 4.75; return dx * dx + dy * dy <= 1; }
  function inPuff(x, y) { var dx = (x - 7.5) / 6.7, dy = (y - 5.2) / 5.3; return dx * dx + dy * dy <= 1; }

  /* ---------- ผม ---------- */
  // คืนค่า true ถ้าพิกเซลนี้เป็นผม (view: f หน้า / b หลัง / s ข้าง หันขวา)
  function hairAt(st, v, x, y) {
    var head = inHead(x, y);
    if (v === 'b') {
      if (head && y <= 9) return true;
      if (st === 'long' && y >= 3 && y <= 13 && x >= 2 && x <= 13) return true;
      if (st === 'bob' && y >= 3 && y <= 10 && x >= 1 && x <= 14) return true;
      if (st === 'pony' && x >= 6 && x <= 9 && y >= 8 && y <= 12 && !(y === 12 && (x === 6 || x === 9))) return true;
      if (st === 'bun' && y === 0 && x >= 6 && x <= 9) return true;
      if (st === 'curly' && inPuff(x, y) && y <= 9) return true;
      if (st === 'spiky' && y === 0 && (x === 4 || x === 7 || x === 10)) return true;
      return false;
    }
    if (v === 's') {
      var face = x >= 8 && y >= 4;
      if (st === 'curly' && inPuff(x, y) && !(x >= 9 && y >= 5)) return true;
      if (head && !face) return true;
      if (head && y === 4 && x <= 11 && st !== 'side') return true;
      if (st === 'long' && x >= 2 && x <= 6 && y >= 5 && y <= 12) return true;
      if (st === 'bob' && x >= 1 && x <= 7 && y >= 5 && y <= 10) return true;
      if (st === 'pony' && x >= 0 && x <= 2 && y >= 5 && y <= 11 && !(x === 0 && (y === 5 || y === 11))) return true;
      if (st === 'bun' && y === 0 && x >= 4 && x <= 7) return true;
      if (st === 'spiky' && y === 0 && (x === 3 || x === 6 || x === 9)) return true;
      return false;
    }
    // หน้า
    var fringe = { short: [3, 3, 3, 4, 3, 3, 4, 3, 3, 3], bob: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4], long: [4, 4, 3, 3, 2, 2, 3, 3, 4, 4], spiky: [4, 3, 4, 3, 4, 3, 4, 3, 4, 3],
      bun: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3], pony: [5, 4, 4, 3, 3, 2, 2, 2, 2, 3], curly: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4], side: [5, 5, 4, 4, 3, 2, 2, 2, 2, 2] }[st];
    var sideLen = { short: 5, bob: 9, long: 9, spiky: 5, bun: 5, pony: 6, curly: 7, side: 5 }[st];
    if (head) {
      if (x >= 3 && x <= 12 && y <= fringe[x - 3]) return true;
      if ((x <= 3 || x >= 12) && y <= sideLen) return true;
      if ((x === 2 || x === 13) && y <= sideLen + 1) return true;
    }
    if (st === 'bob' && (x === 1 || x === 14) && y >= 3 && y <= 10) return true;
    if (st === 'long' && ((x >= 1 && x <= 2) || (x >= 13 && x <= 14)) && y >= 4 && y <= 12) return true;
    if (st === 'curly' && inPuff(x, y) && !(x >= 3 && x <= 12 && y > 4) ) return true;
    if (st === 'pony' && x >= 13 && x <= 14 && y >= 4 && y <= 11) return true;
    if (st === 'bun' && y === 0 && x >= 6 && x <= 9) return true;
    if (st === 'spiky' && y === 0 && (x === 4 || x === 7 || x === 10)) return true;
    return false;
  }

  /* ---------- วาด 1 เฟรม ---------- */
  function frame(o, name) {
    var g = []; for (var y = 0; y < FH; y++) { g.push([]); for (var x = 0; x < FW; x++) g[y].push(null); }
    var v = name[0], bob = (name === 'f1' || name === 'f2' || name === 'b1' || name === 'b2' || name === 's1' || name === 's2') ? 1 : 0;
    var P = function (x, y, c) { if (x >= 0 && x < FW && y >= 0 && y < FH && c) g[y][x] = c; };
    var skin = o.skin, skinD = dark(o.skin, .18), shirt = o.shirt, shirtD = dark(o.shirt, .28), shirtL = light(o.shirt, .18),
      pants = o.pants || '#3a3f58', pantsD = dark(pants, .3), shoe = '#2a2233', hair = o.hair, hairD = dark(o.hair, .3), hairL = light(o.hair, .28);
    var hy = 0; // เลื่อนหัวตอนเดิน (ทั้งตัวเด้ง)

    /* ตัว (สั้น ๆ ให้หัวโต) : เสื้อ 11-13 · กางเกง/กระโปรง 14 · ขา 15 · รองเท้า 16 */
    var walkA = name === 'f1' || name === 'b1' || name === 's1', walkB = name === 'f2' || name === 'b2' || name === 's2';
    var girl = !!o.girl, sk = o.skirt || '#7a4bd1', skD = dark(sk, .3), skL = light(sk, .2);
    if (v === 's') {
      var a1 = walkA ? -1 : walkB ? 1 : 0;
      // ขาหลัง (เข้ม) แล้วขาหน้า
      [[8 - a1, 1], [7 + a1, 0]].forEach(function (q) {
        var lx = q[0]; P(lx, 15, girl ? (q[1] ? skinD : skin) : (q[1] ? pantsD : pants)); P(lx, 16, shoe); P(lx + 1, 16, shoe);
      });
      for (var x1 = 5; x1 <= 10; x1++) { P(x1, 11, x1 === 5 ? shirtD : shirtL); P(x1, 12, x1 === 5 ? shirtD : shirt); }
      for (var x2 = 5; x2 <= 10; x2++) P(x2, 13, girl ? (x2 === 5 ? skD : sk) : (x2 === 5 ? shirtD : shirt));
      for (var x3 = girl ? 4 : 5; x3 <= (girl ? 11 : 10); x3++) P(x3, 14, girl ? (x3 <= 5 ? skD : skL) : (x3 === 5 ? pantsD : pants));
      var sw = walkA ? 1 : walkB ? -1 : 0;
      P(7 + sw, 11, shirtD); P(7 + sw, 12, shirtD); P(7 + sw * 2, 13, skin);
    } else {
      var lift = walkA ? 'L' : walkB ? 'R' : '';
      [[5, 'L'], [9, 'R']].forEach(function (q) {
        var lx = q[0], up = lift === q[1] ? 1 : 0, lc = girl ? (q[1] === 'R' ? skinD : skin) : (q[1] === 'R' ? pantsD : pants);
        if (!up) { P(lx, 15, lc); P(lx + 1, 15, lc); }
        var sx = q[1] === 'L' ? lx - 1 : lx; P(sx, 16 - up, shoe); P(sx + 1, 16 - up, shoe); P(sx + 2, 16 - up, shoe);
        if (up) { P(sx, 16, null); P(sx + 1, 16, null); P(sx + 2, 16, null); }
      });
      for (var y1 = 11; y1 <= 13; y1++) for (var x4 = 4; x4 <= 11; x4++) {
        if (y1 === 11 && (x4 === 4 || x4 === 11)) continue;
        var cc = x4 >= 10 ? shirtD : (y1 === 11 || x4 === 4) ? shirtL : shirt;
        if (girl && y1 === 13) cc = x4 >= 10 ? skD : sk;
        P(x4, y1, cc);
      }
      if (girl) for (var x5 = 3; x5 <= 12; x5++) P(x5, 14, x5 >= 10 ? skD : skL);
      else for (var x6 = 4; x6 <= 11; x6++) P(x6, 14, x6 >= 10 ? pantsD : pants);
      if (v === 'f') { P(7, 11, skin); P(8, 11, skin); }
      var typ = name === 'ft1' ? 1 : name === 'ft2' ? 2 : 0;
      var arm = function (ax, up) { P(ax, 11 - up, shirtD); P(ax, 12 - up, ax > 7 ? shirtD : shirt); P(ax, 13 - up, skin); };
      if (typ) { arm(3, typ === 1 ? 1 : 0); arm(12, typ === 2 ? 1 : 0); }
      else { arm(3, walkA ? 1 : 0); arm(12, walkB ? 1 : 0); }
    }

    /* หัว */
    var st = o.style, face = v === 'f', side = v === 's';
    for (var y = 1; y <= 10; y++) for (var x = 1; x <= 14; x++) if (inHead(x, y)) P(x, y, (x >= 12 && v !== 's') || (v === 's' && x <= 3) ? skinD : skin);
        // ใบหน้า
    if (face) {
      var eye = '#2a2233';
      if (name === 'fz' || name === 'fb') { P(4, 7, eye); P(5, 7, eye); P(10, 7, eye); P(11, 7, eye); if (o.girl) { P(3, 6, eye); P(12, 6, eye); } }
      else {
        [4, 10].forEach(function (ex) { P(ex, 6, '#fff'); P(ex + 1, 6, eye); P(ex, 7, eye); P(ex + 1, 7, eye); });
        if (o.girl) { P(3, 6, eye); P(12, 6, eye); }
      }
      P(3, 8, '#f29a9a'); P(12, 8, '#f29a9a');
      if (name !== 'fz') { P(7, 9, dark(skin, .45)); P(8, 9, dark(skin, .45)); }
    }
    if (side) {
      var e2 = '#2a2233'; P(11, 6, '#fff'); P(11, 7, e2); P(12, 6, e2); P(12, 7, e2); if (o.girl) P(13, 5, e2); P(11, 8, '#f29a9a'); P(13, 9, dark(skin, .45));
    }
    // ผม (ไล่สี: ไฮไลต์ด้านบนซ้าย เงาด้านขวา/ล่าง)
    for (var yy = 0; yy < FH; yy++) for (var xx = 0; xx < FW; xx++) {
      if (!hairAt(st, v, xx, yy)) continue;
      var c = hair;
      if ((v === 'f' && xx >= 11) || (v === 'b' && (xx >= 11 || yy >= 9)) || (v === 's' && xx <= 3)) c = hairD;
      if (yy === 2 && xx >= 4 && xx <= 6 && v !== 's') c = hairL;
      if (v === 's' && yy === 2 && xx >= 6 && xx <= 8) c = hairL;
      if (v === 'b' && yy === 3 && xx >= 5 && xx <= 7) c = hairL;
      if ((st === 'long' || st === 'bob') && v === 'f' && yy > 10) c = hairD;
      P(xx, yy, c);
    }
    

    /* ของประจำตำแหน่ง */
    var acc = o.acc, A = '#2a2233';
    if (acc === 'glasses' && (face || side)) {
      if (face) { var GC = '#6b4a3a'; [4, 5, 10, 11].forEach(function (x) { P(x, 5, GC); P(x, 8, GC); }); [3, 6, 9, 12].forEach(function (x) { P(x, 6, GC); P(x, 7, GC); }); P(7, 6, GC); P(8, 6, GC); }
      else { var GC2 = '#6b4a3a'; P(11, 5, GC2); P(12, 5, GC2); P(11, 8, GC2); P(12, 8, GC2); P(10, 6, GC2); P(10, 7, GC2); P(13, 6, GC2); P(13, 7, GC2); P(9, 6, GC2); P(8, 6, GC2); }
    }
    if (acc === 'pencil' && (face || side)) { P(13, 3, '#f5c542'); P(14, 2, '#f5c542'); P(15, 1, '#e86a5a'); P(12, 4, '#3a3a3a'); }
    if (acc === 'headset') {
      if (v !== 's') { for (var hx = 3; hx <= 12; hx++) P(hx, 1, A); P(2, 2, A); P(13, 2, A); }
      if (face) { P(1, 6, '#e5484d'); P(1, 7, '#e5484d'); P(14, 6, '#e5484d'); P(14, 7, '#e5484d'); P(13, 8, A); P(13, 9, A); P(12, 9, '#6e7681'); }
      if (v === 'b') { P(1, 6, '#e5484d'); P(1, 7, '#e5484d'); P(14, 6, '#e5484d'); P(14, 7, '#e5484d'); }
      if (side) { for (var sx = 5; sx <= 9; sx++) P(sx, 1, A); P(6, 6, '#e5484d'); P(7, 6, '#e5484d'); P(6, 7, '#e5484d'); P(7, 7, '#e5484d'); P(8, 8, A); P(9, 9, A); P(10, 9, '#6e7681'); }
    }
    if (acc === 'cap') {
      var cc = o.accColor || '#e5484d', cd = dark(cc, .3);
      for (var cy = 0; cy <= 3; cy++) for (var cx = 2; cx <= 13; cx++) { if ((cy === 0 && (cx < 5 || cx > 10)) || (cy === 1 && (cx < 3 || cx > 12))) continue; P(cx, cy, cx >= 11 ? cd : cc); }
      if (face) { for (var bx = 3; bx <= 12; bx++) P(bx, 4, cd); P(7, 1, '#fff'); P(8, 1, '#fff'); }
      if (side) { P(13, 3, cd); P(14, 3, cd); P(15, 4, cd); P(14, 4, cd); }
      if (v === 'b') { P(7, 3, '#fff'); P(8, 3, '#fff'); }
    }
    if (acc === 'beanie') {
      var bc = o.accColor || '#3b82f6', bd = dark(bc, .3);
      for (var by2 = 0; by2 <= 3; by2++) for (var bx2 = 2; bx2 <= 13; bx2++) { if ((by2 === 0 && (bx2 < 5 || bx2 > 10)) || (by2 === 1 && (bx2 < 3 || bx2 > 12))) continue; P(bx2, by2, by2 === 3 ? bd : (bx2 % 2 ? bc : light(bc, .12))); }
      P(7, -1 + 1, '#fff'); P(8, 0, '#fff');
    }
    if (acc === 'band') {
      var rc = o.accColor || '#e5484d';
      if (face) for (var rx = 2; rx <= 13; rx++) P(rx, 3, rc);
      if (side) { for (var rx2 = 2; rx2 <= 13; rx2++) P(rx2, 3, rc); P(1, 4, rc); P(0, 5, rc); }
      if (v === 'b') { for (var rx3 = 2; rx3 <= 13; rx3++) P(rx3, 3, rc); P(7, 4, rc); P(8, 4, rc); P(6, 5, rc); P(9, 5, rc); }
    }
    if (acc === 'badge' && face) { P(5, 12, '#f5c542'); P(6, 12, '#ffe27a'); P(5, 13, '#c99a1e'); P(6, 13, '#f5c542'); }
    if (acc === 'lanyard' && face) { P(6, 11, '#e5484d'); P(9, 11, '#e5484d'); P(7, 12, '#fff'); P(8, 12, '#fff'); P(7, 13, '#dfe3ea'); P(8, 13, '#9aa4b2'); }
    if (acc === 'scarf' && v !== 'b') { for (var fx = 4; fx <= 11; fx++) P(fx, 11, o.accColor || '#f5c542'); if (face) { P(10, 12, o.accColor || '#f5c542'); } }

    /* เส้นขอบอัตโนมัติ (สีเข้มของพิกเซลข้างเคียง) */
    var out = []; for (var y4 = 0; y4 < FH; y4++) out.push(g[y4].slice());
    for (var y5 = 0; y5 < FH; y5++) for (var x5 = 0; x5 < FW; x5++) {
      if (g[y5][x5]) continue;
      var n = null;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var yy2 = y5 + d[1], xx2 = x5 + d[0]; if (!n && yy2 >= 0 && yy2 < FH && xx2 >= 0 && xx2 < FW && g[yy2][xx2]) n = g[yy2][xx2]; });
      if (n) out[y5][x5] = '#24192f';
    }
    return { px: out, bob: bob };
  }

  /* ---------- สร้างชีต ---------- */
  var cache = {};
  function sheet(o) {
    o = Object.assign({ style: 'short', skin: '#f1c27d', hair: '#3b2a20', shirt: '#3b82f6' }, o);
    var key = JSON.stringify(o); if (cache[key]) return cache[key];
    var cv = document.createElement('canvas'); cv.width = FW * FRAMES.length; cv.height = FH + 1;
    var g = cv.getContext('2d');
    FRAMES.forEach(function (name, i) {
      var f = frame(o, name), oy = f.bob ? 0 : 1;   // ตอนเดินเด้งขึ้น 1px
      if (name === 'ft2') oy = 1;
      f.px.forEach(function (row, y) { row.forEach(function (c, x) { if (c) { g.fillStyle = c; g.fillRect(i * FW + x, y + oy, 1, 1); } }); });
    });
    var r = { url: cv.toDataURL(), fw: FW, fh: FH + 1, frames: FRAMES };
    cache[key] = r; return r;
  }

  /* ตั้งชุดตามตำแหน่งงาน (ใช้ร่วมทุกเว็บ ให้จำได้ว่าใครทำอะไร) */
  var ROLE = {
    uptime: { acc: 'headset' }, ssl: { acc: 'badge' }, speed: { acc: 'band', accColor: '#ff4d4d' },
    update: { acc: 'cap', accColor: '#f59e0b' }, backup: { acc: 'beanie', accColor: '#2f9e8f' },
    domain: { acc: 'scarf', accColor: '#f5c542' }, proof: { acc: 'glasses' }, users: { acc: 'lanyard' }
  };

  window.PNO_AVATAR = { sheet: sheet, FRAMES: FRAMES, STYLES: STYLES, ROLE: ROLE, FW: FW, FH: FH + 1 };
})();
