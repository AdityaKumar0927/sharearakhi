/* ============================================================
   sharearakhi — parametric rakhi renderer
   Every rakhi is drawn live as layered SVG: petal rings, bead
   garlands, rickrack, lace, gem cores, braided threads.
   25 designs, each with a name and a meaning.
   ============================================================ */
(function (root) {
  'use strict';

  var uidCounter = 0;

  /* ---------- shared colours ---------- */
  var LP1 = '#ffd3e0', LP2 = '#ffc0d3', LP3 = '#f9a8c0';
  var P1  = '#f490ae', P2  = '#e86a92', PD  = '#d9536f';
  var R1  = '#d9536f', R2  = '#c22b4a', R3  = '#b3223f', RD = '#8f1631';
  var W1  = '#fffdfd', W2  = '#fdf0f4';
  var B1  = '#d8ecfa', B2  = '#b3d7ef', B3  = '#8fc2e6', BD = '#6fa8cc';
  var G   = '#d9a441', GD  = '#b8862f', GL  = '#e6c37c';
  var PEARL = '#fdf4f6';

  /* ---------- helpers ---------- */
  function N(v) { return Math.round(v * 100) / 100; }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function escAttr(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* shade('#rrggbb', 0.2) lightens 20%, shade(c, -0.2) darkens 20% */
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    var t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round((t - r) * p) + r;
    g = Math.round((t - g) * p) + g;
    b = Math.round((t - b) * p) + b;
    return '#' + (0x1000000 + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function polar(cx, cy, r, deg) {
    var a = (deg - 90) * Math.PI / 180;
    return [N(cx + r * Math.cos(a)), N(cy + r * Math.sin(a))];
  }

  /* ---------- petal path (drawn pointing up, rotated by wrapper) ---------- */
  function petalPath(cx, cy, r0, r1, w, shape) {
    var yb = cy - r0, yt = cy - r1, h = r1 - r0;
    if (shape === 'pointed') {
      return 'M' + N(cx) + ' ' + N(yb) +
        ' Q' + N(cx - w) + ' ' + N(yb - h * 0.38) + ' ' + N(cx) + ' ' + N(yt) +
        ' Q' + N(cx + w) + ' ' + N(yb - h * 0.38) + ' ' + N(cx) + ' ' + N(yb) + 'Z';
    }
    if (shape === 'lotus') {
      return 'M' + N(cx) + ' ' + N(yb) +
        ' C' + N(cx - w) + ' ' + N(yb - h * 0.18) + ' ' + N(cx - w * 0.95) + ' ' + N(yb - h * 0.70) + ' ' + N(cx) + ' ' + N(yt) +
        ' C' + N(cx + w * 0.95) + ' ' + N(yb - h * 0.70) + ' ' + N(cx + w) + ' ' + N(yb - h * 0.18) + ' ' + N(cx) + ' ' + N(yb) + 'Z';
    }
    if (shape === 'teardrop') {
      return 'M' + N(cx) + ' ' + N(yb) +
        ' C' + N(cx - w * 1.05) + ' ' + N(yb - h * 0.30) + ' ' + N(cx - w * 0.72) + ' ' + N(yb - h * 0.74) + ' ' + N(cx) + ' ' + N(yt) +
        ' C' + N(cx + w * 0.72) + ' ' + N(yb - h * 0.74) + ' ' + N(cx + w * 1.05) + ' ' + N(yb - h * 0.30) + ' ' + N(cx) + ' ' + N(yb) + 'Z';
    }
    /* round (default) */
    return 'M' + N(cx) + ' ' + N(yb) +
      ' C' + N(cx - w) + ' ' + N(yb - h * 0.15) + ' ' + N(cx - w) + ' ' + N(yt + h * 0.30) + ' ' + N(cx) + ' ' + N(yt) +
      ' C' + N(cx + w) + ' ' + N(yt + h * 0.30) + ' ' + N(cx + w) + ' ' + N(yb - h * 0.15) + ' ' + N(cx) + ' ' + N(yb) + 'Z';
  }

  /* ---------- layer painters ---------- */
  function paintPetals(d, uid, li, cx, cy, R, L) {
    var n = L.n, r0 = L.r0 * R, r1 = L.r1 * R, rot = L.rot || 0;
    var wf = L.wf || (L.shape === 'pointed' ? 0.36 : L.shape === 'teardrop' ? 0.48 : 0.44);
    var w = (2 * Math.PI * r1 / n) * wf;
    var step = 360 / n;
    var defs = '', body = '';
    for (var k = 0; k < 2; k++) {
      var c = L.f[k % L.f.length];
      defs += '<linearGradient id="' + uid + 'p' + li + k + '" gradientUnits="userSpaceOnUse" ' +
        'x1="' + N(cx) + '" y1="' + N(cy - r0) + '" x2="' + N(cx) + '" y2="' + N(cy - r1) + '">' +
        '<stop offset="0" stop-color="' + shade(c, 0.22) + '"/>' +
        '<stop offset="0.55" stop-color="' + c + '"/>' +
        '<stop offset="1" stop-color="' + shade(c, -0.16) + '"/></linearGradient>';
    }
    var path = petalPath(cx, cy, r0, r1, w, L.shape);
    var veinC = shade(L.f[1] || L.f[0], -0.3);
    var strokeC = L.stroke || shade(L.f[0], -0.28);
    for (var i = 0; i < n; i++) {
      var a = rot + i * step;
      body += '<g class="rk-petal" style="--i:' + i + '" transform="rotate(' + N(a) + ' ' + N(cx) + ' ' + N(cy) + ')"><g class="rk-petal-in">' +
        '<path d="' + path + '" fill="url(#' + uid + 'p' + li + (i % 2) + ')" stroke="' + strokeC + '" stroke-width="1.1" stroke-opacity="0.85"/>';
      if (L.vein !== false) {
        body += '<path d="M' + N(cx) + ' ' + N(cy - r0 - 2) + ' L' + N(cx) + ' ' + N(cy - r1 + (r1 - r0) * 0.22) + '" ' +
          'stroke="' + veinC + '" stroke-width="1" stroke-opacity="0.35" fill="none"/>';
      }
      if (L.tips) {
        body += '<circle cx="' + N(cx) + '" cy="' + N(cy - r1 + 3.5) + '" r="2.6" fill="' + (L.tips === 'gold' ? GL : PEARL) + '" stroke="' + shade(L.tips === 'gold' ? GL : PEARL, -0.25) + '" stroke-width="0.7"/>';
      }
      body += '</g></g>';
    }
    return { defs: defs, body: '<g class="rk-ring rk-ring-petals rk-ring-' + li + '">' + body + '</g>' };
  }

  function paintRays(d, uid, li, cx, cy, R, L) {
    var n = L.n, r0 = L.r0 * R, r1 = L.r1 * R;
    var t = (2 * Math.PI * r0 / n) * 0.34;
    var body = '';
    for (var i = 0; i < n; i++) {
      var c = L.f[i % L.f.length];
      body += '<g class="rk-ray" style="--i:' + i + '" transform="rotate(' + N(i * 360 / n) + ' ' + N(cx) + ' ' + N(cy) + ')">' +
        '<polygon points="' + N(cx - t) + ',' + N(cy - r0) + ' ' + N(cx + t) + ',' + N(cy - r0) + ' ' + N(cx) + ',' + N(cy - r1) + '" ' +
        'fill="' + c + '" stroke="' + shade(c, -0.22) + '" stroke-width="0.6"/></g>';
    }
    return { defs: '', body: '<g class="rk-ring rk-ring-rays rk-ring-' + li + '">' + body + '</g>' };
  }

  function paintZigzag(d, uid, li, cx, cy, R, L) {
    var n = L.n || 20, r0 = L.r0 * R, r1 = L.r1 * R, pts = [];
    for (var i = 0; i < n; i++) {
      var pk = polar(cx, cy, r1, i * 360 / n);
      var vl = polar(cx, cy, r0, (i + 0.5) * 360 / n);
      pts.push(pk[0] + ',' + pk[1], vl[0] + ',' + vl[1]);
    }
    return { defs: '', body: '<polygon class="rk-ring rk-zigzag rk-ring-' + li + '" points="' + pts.join(' ') + '" ' +
      'fill="' + L.f[0] + '" stroke="' + shade(L.f[0], -0.25) + '" stroke-width="1" fill-opacity="0.95"/>' };
  }

  function paintScallop(d, uid, li, cx, cy, R, L) {
    var n = L.n || 18, r = L.r * R;
    var br = (2 * Math.PI * r / n) * 0.52;
    var body = '';
    for (var i = 0; i < n; i++) {
      var p = polar(cx, cy, r, i * 360 / n);
      body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + N(br) + '" fill="' + L.f[0] + '" ' +
        'stroke="' + (L.stroke || shade(L.f[0], -0.15)) + '" stroke-width="1"/>';
    }
    return { defs: '', body: '<g class="rk-ring rk-scallop rk-ring-' + li + '">' + body + '</g>' };
  }

  function paintBeads(d, uid, li, cx, cy, R, L) {
    var n = L.n, r = L.r * R, s = (L.s || 0.045) * R;
    var defs = '', body = '';
    for (var k = 0; k < 2; k++) {
      var c = L.f[k % L.f.length];
      defs += '<radialGradient id="' + uid + 'b' + li + k + '" cx="0.35" cy="0.32" r="0.85">' +
        '<stop offset="0" stop-color="' + shade(c, 0.5) + '"/>' +
        '<stop offset="0.55" stop-color="' + c + '"/>' +
        '<stop offset="1" stop-color="' + shade(c, -0.28) + '"/></radialGradient>';
    }
    for (var i = 0; i < n; i++) {
      var p = polar(cx, cy, r, i * 360 / n);
      body += '<g class="rk-bead" style="--i:' + i + '">' +
        '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + N(s) + '" fill="url(#' + uid + 'b' + li + (i % 2) + ')"/>' +
        '<circle cx="' + N(p[0] - s * 0.3) + '" cy="' + N(p[1] - s * 0.32) + '" r="' + N(s * 0.26) + '" fill="#ffffff" opacity="0.6"/></g>';
    }
    return { defs: defs, body: '<g class="rk-ring rk-ring-' + li + '">' + body + '</g>' };
  }

  function paintDots(d, uid, li, cx, cy, R, L) {
    var n = L.n, r = L.r * R, s = (L.s || 0.022) * R;
    var body = '';
    for (var i = 0; i < n; i++) {
      var p = polar(cx, cy, r, (L.rot || 0) + i * 360 / n);
      body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + N(s) + '" fill="' + L.f[0] + '" opacity="0.9"/>';
    }
    return { defs: '', body: '<g class="rk-ring rk-dots rk-ring-' + li + '">' + body + '</g>' };
  }

  function paintLace(d, uid, li, cx, cy, R, L) {
    var r = L.r * R;
    return { defs: '', body:
      '<g class="rk-ring rk-lace rk-ring-' + li + '">' +
      '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(r) + '" fill="none" stroke="' + L.f[0] + '" ' +
      'stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0.1 7.5"/>' +
      '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(r - 4.5) + '" fill="none" stroke="' + L.f[0] + '" stroke-width="1" opacity="0.45"/>' +
      '</g>' };
  }

  function paintRing(d, uid, li, cx, cy, R, L) {
    return { defs: '', body: '<circle class="rk-ring rk-ring-' + li + '" cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(L.r * R) + '" ' +
      'fill="none" stroke="' + L.f[0] + '" stroke-width="' + (L.w || 2.5) + '"/>' };
  }

  function paintDisc(d, uid, li, cx, cy, R, L) {
    var defs = '<radialGradient id="' + uid + 'd' + li + '" cx="0.42" cy="0.4" r="0.9">' +
      '<stop offset="0" stop-color="' + shade(L.f[0], 0.12) + '"/>' +
      '<stop offset="1" stop-color="' + shade(L.f[0], -0.08) + '"/></radialGradient>';
    return { defs: defs, body: '<circle class="rk-ring rk-disc rk-ring-' + li + '" cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(L.r * R) + '" ' +
      'fill="url(#' + uid + 'd' + li + ')"' + (L.stroke ? ' stroke="' + L.stroke + '" stroke-width="1.4"' : '') + '/>' };
  }

  var PAINTERS = {
    petals: paintPetals, rays: paintRays, zigzag: paintZigzag, scallop: paintScallop,
    beads: paintBeads, dots: paintDots, lace: paintLace, ring: paintRing, disc: paintDisc
  };

  /* ---------- star polygon ---------- */
  function starPoints(cx, cy, rOut, rIn, p, rot) {
    var pts = [];
    for (var i = 0; i < p * 2; i++) {
      var r = (i % 2 === 0) ? rOut : rIn;
      var pt = polar(cx, cy, r, (rot || 0) + i * 180 / p);
      pts.push(pt[0] + ',' + pt[1]);
    }
    return pts.join(' ');
  }

  /* ---------- cores ---------- */
  function paintCore(d, uid, cx, cy, R) {
    var C = d.core, r = C.r * R, defs = '', body = '';
    var f0 = C.f ? C.f[0] : P2, f1 = C.f ? (C.f[1] || shade(f0, -0.35)) : RD;

    function gemDefs() {
      defs += '<radialGradient id="' + uid + 'core" cx="0.4" cy="0.36" r="0.95">' +
        '<stop offset="0" stop-color="' + shade(f0, 0.3) + '"/>' +
        '<stop offset="0.55" stop-color="' + f0 + '"/>' +
        '<stop offset="1" stop-color="' + f1 + '"/></radialGradient>';
    }
    function goldRim(rr) {
      return '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(rr) + '" fill="none" stroke="' + G + '" stroke-width="2.6"/>' +
             '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(rr + 2.6) + '" fill="none" stroke="' + GD + '" stroke-width="0.9" opacity="0.7"/>';
    }
    function highlight(rr) {
      return '<ellipse cx="' + N(cx - rr * 0.3) + '" cy="' + N(cy - rr * 0.38) + '" rx="' + N(rr * 0.34) + '" ry="' + N(rr * 0.2) + '" ' +
        'fill="#ffffff" opacity="0.5" transform="rotate(-24 ' + N(cx) + ' ' + N(cy) + ')"/>';
    }

    if (C.t === 'gem') {
      gemDefs();
      body += goldRim(r + 3);
      body += '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(r) + '" fill="url(#' + uid + 'core)"/>';
      body += '<polygon points="' + starPoints(cx, cy, r * 0.82, r * 0.4, 6, 0) + '" fill="#ffffff" opacity="0.14"/>';
      if (C.star) {
        body += '<polygon points="' + starPoints(cx, cy, r * 0.66, r * 0.3, C.p || 5, 0) + '" fill="' + (C.sf || GL) + '" ' +
          'stroke="' + GD + '" stroke-width="0.9" opacity="0.95"/>';
      }
      body += highlight(r);
      body += '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(r * 0.12) + '" fill="' + PEARL + '" stroke="' + GD + '" stroke-width="0.8"/>';
    } else if (C.t === 'pearl') {
      defs += '<radialGradient id="' + uid + 'core" cx="0.38" cy="0.34" r="0.95">' +
        '<stop offset="0" stop-color="#ffffff"/>' +
        '<stop offset="0.6" stop-color="' + PEARL + '"/>' +
        '<stop offset="1" stop-color="' + shade(f0, -0.12) + '"/></radialGradient>';
      body += goldRim(r + 3);
      body += '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(r) + '" fill="url(#' + uid + 'core)"/>';
      for (var pd = 0; pd < 10; pd++) {
        var pp0 = polar(cx, cy, r * 0.6, pd * 36);
        body += '<circle cx="' + pp0[0] + '" cy="' + pp0[1] + '" r="' + N(r * 0.06) + '" fill="' + G + '" opacity="0.75"/>';
      }
      body += '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(r * 0.3) + '" fill="none" stroke="' + GL + '" stroke-width="1.2" opacity="0.8"/>';
      body += highlight(r);
    } else if (C.t === 'flower') {
      gemDefs();
      var np = C.p || 7, w = (2 * Math.PI * r / np) * 0.46;
      var pp = petalPath(cx, cy, r * 0.22, r, w, 'round');
      body += goldRim(r + 3);
      body += '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(r) + '" fill="' + shade(f1, 0.5) + '"/>';
      for (var i = 0; i < np; i++) {
        body += '<g transform="rotate(' + N(i * 360 / np) + ' ' + N(cx) + ' ' + N(cy) + ')">' +
          '<path d="' + pp + '" fill="url(#' + uid + 'core)" stroke="' + shade(f1, -0.15) + '" stroke-width="0.8"/></g>';
      }
      body += '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(r * 0.3) + '" fill="' + PEARL + '" stroke="' + G + '" stroke-width="1.6"/>';
    } else if (C.t === 'star') {
      gemDefs();
      body += goldRim(r + 3);
      body += '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(r) + '" fill="url(#' + uid + 'core)"/>';
      body += '<polygon points="' + starPoints(cx, cy, r * 0.78, r * 0.34, C.p || 5, 0) + '" fill="' + (C.sf || GL) + '" ' +
        'stroke="' + GD + '" stroke-width="1"/>';
      body += '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(r * 0.14) + '" fill="' + PEARL + '" stroke="' + GD + '" stroke-width="0.8"/>';
      body += highlight(r);
    } else if (C.t === 'spiral') {
      body += goldRim(r + 3);
      body += '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(r) + '" fill="' + shade(f0, 0.55) + '"/>';
      var path = '', turns = 2.6, steps = 90;
      for (var j = 0; j <= steps; j++) {
        var th = turns * 2 * Math.PI * j / steps;
        var rr = r * 0.88 * j / steps;
        var x = cx + rr * Math.cos(th), y = cy + rr * Math.sin(th);
        path += (j === 0 ? 'M' : 'L') + N(x) + ' ' + N(y);
      }
      body += '<path d="' + path + '" fill="none" stroke="' + f1 + '" stroke-width="2.2" stroke-linecap="round"/>';
      body += '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(r * 0.1) + '" fill="' + G + '"/>';
    } else { /* mandala */
      gemDefs();
      body += goldRim(r + 3);
      body += '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(r) + '" fill="url(#' + uid + 'core)"/>';
      for (var m = 0; m < 12; m++) {
        var mp = polar(cx, cy, r * 0.72, m * 30);
        body += '<circle cx="' + mp[0] + '" cy="' + mp[1] + '" r="' + N(r * 0.07) + '" fill="' + PEARL + '" opacity="0.95"/>';
      }
      body += '<polygon points="' + starPoints(cx, cy, r * 0.48, r * 0.2, 6, 0) + '" fill="' + GL + '" stroke="' + GD + '" stroke-width="0.9"/>';
      body += '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(r * 0.09) + '" fill="' + RD + '"/>';
    }
    return { defs: defs, body: '<g class="rk-core">' + body + '</g>' };
  }

  /* ---------- sparkles ---------- */
  function sparklePath(x, y, s) {
    return 'M' + N(x) + ' ' + N(y - s) +
      ' C' + N(x + s * 0.14) + ' ' + N(y - s * 0.14) + ' ' + N(x + s * 0.14) + ' ' + N(y - s * 0.14) + ' ' + N(x + s) + ' ' + N(y) +
      ' C' + N(x + s * 0.14) + ' ' + N(y + s * 0.14) + ' ' + N(x + s * 0.14) + ' ' + N(y + s * 0.14) + ' ' + N(x) + ' ' + N(y + s) +
      ' C' + N(x - s * 0.14) + ' ' + N(y + s * 0.14) + ' ' + N(x - s * 0.14) + ' ' + N(y + s * 0.14) + ' ' + N(x - s) + ' ' + N(y) +
      ' C' + N(x - s * 0.14) + ' ' + N(y - s * 0.14) + ' ' + N(x - s * 0.14) + ' ' + N(y - s * 0.14) + ' ' + N(x) + ' ' + N(y - s) + 'Z';
  }

  function paintSparkles(cx, cy, R) {
    var angles = [18, 72, 150, 208, 262, 330];
    var sizes = [6.5, 4.5, 5.5, 4, 6, 4.8];
    var body = '';
    for (var i = 0; i < angles.length; i++) {
      var p = polar(cx, cy, R * 1.1, angles[i]);
      body += '<path class="rk-sparkle" style="--i:' + i + '" d="' + sparklePath(p[0], p[1], sizes[i]) + '" fill="' + GL + '" opacity="0.9"/>';
    }
    return body;
  }

  /* ---------- threads ---------- */
  function paintThreads(d, uid, cx, cy, R, W) {
    var tc = d.thread || R2;
    var dark = shade(tc, -0.3), lite = shade(tc, 0.18);
    var endX = 62, ty = cy;
    var route = 'M' + N(cx - R * 0.24) + ' ' + N(ty) +
      ' C' + N(cx - R * 1.7) + ' ' + N(ty - 40) + ' ' + N(endX + 210) + ' ' + N(ty + 46) + ' ' + N(endX + 82) + ' ' + N(ty - 6) +
      ' C' + N(endX + 46) + ' ' + N(ty - 20) + ' ' + N(endX + 18) + ' ' + N(ty + 8) + ' ' + N(endX) + ' ' + N(ty + 2);

    function cordSide() {
      var s = '<g class="rk-cord">' +
        '<path class="rk-cord-draw" pathLength="1" d="' + route + '" fill="none" stroke="' + dark + '" stroke-width="7.5" stroke-linecap="round"/>' +
        '<path class="rk-cord-draw" pathLength="1" d="' + route + '" fill="none" stroke="' + tc + '" stroke-width="4.6" stroke-linecap="round"/>' +
        '<path class="rk-cord-dash" d="' + route + '" fill="none" stroke="' + lite + '" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="6 8" opacity="0.85"/>' +
        '<path class="rk-cord-dash" d="' + route + '" fill="none" stroke="' + G + '" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="2.5 11" opacity="0.9"/>';
      /* beads threaded on the cord */
      s += '<circle class="rk-cord-bead" cx="' + N(endX + 108) + '" cy="' + N(ty + 9) + '" r="6.5" fill="' + G + '" stroke="' + GD + '" stroke-width="1"/>' +
           '<circle class="rk-cord-bead" cx="' + N(endX + 88) + '" cy="' + N(ty - 4) + '" r="5" fill="' + PEARL + '" stroke="' + shade(PEARL, -0.2) + '" stroke-width="1"/>';
      /* tassel */
      var tx = endX, k;
      s += '<g class="rk-tassel">';
      for (k = 0; k < 7; k++) {
        var dx = (k - 3) * 7.5, dy = 42 + 7 * Math.sin(k * 2.1);
        s += '<path d="M' + N(tx) + ' ' + N(ty + 4) + ' Q' + N(tx + dx * 0.5) + ' ' + N(ty + dy * 0.6) + ' ' + N(tx + dx) + ' ' + N(ty + dy) + '" ' +
          'fill="none" stroke="' + (k % 2 ? tc : dark) + '" stroke-width="3.4" stroke-linecap="round"/>';
      }
      s += '<rect x="' + N(tx - 7) + '" y="' + N(ty - 4) + '" width="14" height="12" rx="3.5" fill="' + G + '" stroke="' + GD + '" stroke-width="1"/>';
      s += '</g></g>';
      return s;
    }

    return '<g class="rk-threads">' +
      cordSide() +
      '<g transform="translate(' + W + ' 0) scale(-1 1)">' + cordSide() + '</g>' +
      '</g>';
  }

  /* ============================================================
     the 25 designs
     ============================================================ */
  var DESIGNS = [
    { id: 'gulaab', name: 'Gulaab', title: 'Rose of the Heart',
      meaning: 'For the love that blooms in every season.',
      thread: R2,
      layers: [
        { t: 'petals', shape: 'round', n: 12, r0: 0.50, r1: 1.00, f: [LP1, P1], tips: 'pearl' },
        { t: 'petals', shape: 'round', n: 12, r0: 0.38, r1: 0.72, f: [P2, PD], rot: 15 },
        { t: 'beads', n: 24, r: 0.45, f: [G, PEARL], s: 0.04 },
        { t: 'disc', r: 0.36, f: [W2], stroke: GL }
      ],
      core: { t: 'gem', r: 0.29, f: [P2, RD] } },

    { id: 'kamal', name: 'Kamal', title: 'Lotus of Dawn',
      meaning: 'For beginnings that rise soft and sure.',
      thread: P2,
      layers: [
        { t: 'petals', shape: 'lotus', n: 8, r0: 0.45, r1: 1.00, f: [W2, LP1] },
        { t: 'petals', shape: 'lotus', n: 8, r0: 0.36, r1: 0.78, f: [LP2, P1], rot: 22.5 },
        { t: 'dots', n: 16, r: 0.42, f: [G], s: 0.026 },
        { t: 'disc', r: 0.34, f: [W1], stroke: GL }
      ],
      core: { t: 'flower', r: 0.28, f: [P1, P2], p: 7 } },

    { id: 'suraj', name: 'Suraj', title: 'Golden Sun',
      meaning: 'For warmth that reaches every corner.',
      thread: R3,
      layers: [
        { t: 'rays', n: 28, r0: 0.55, r1: 1.00, f: [G, R2] },
        { t: 'petals', shape: 'pointed', n: 14, r0: 0.40, r1: 0.68, f: [R1, R2] },
        { t: 'beads', n: 20, r: 0.37, f: [G, R2], s: 0.036 },
        { t: 'disc', r: 0.30, f: [GL], stroke: GD }
      ],
      core: { t: 'gem', r: 0.24, f: [GL, GD] } },

    { id: 'chandni', name: 'Chandni', title: 'Moonlight Pearl',
      meaning: 'For calm that arrives like moonrise.',
      thread: B3,
      layers: [
        { t: 'scallop', n: 20, r: 0.94, f: [W1], stroke: B2 },
        { t: 'petals', shape: 'round', n: 16, r0: 0.45, r1: 0.90, f: [W1, B1] },
        { t: 'lace', r: 0.42, f: [B3] },
        { t: 'beads', n: 18, r: 0.36, f: [PEARL, B2], s: 0.036 }
      ],
      core: { t: 'pearl', r: 0.27, f: [B2] } },

    { id: 'morpankh', name: 'Mor Pankh', title: 'Peacock Whisper',
      meaning: 'For grace that never asks to be noticed.',
      thread: BD,
      layers: [
        { t: 'petals', shape: 'teardrop', n: 12, r0: 0.48, r1: 1.00, f: [B2, P1], tips: 'pearl' },
        { t: 'zigzag', n: 18, r0: 0.36, r1: 0.47, f: [B1] },
        { t: 'dots', n: 24, r: 0.32, f: [G], s: 0.02 }
      ],
      core: { t: 'gem', r: 0.26, f: [B3, BD], star: true, p: 6, sf: GL } },

    { id: 'bandhan', name: 'Bandhan', title: 'The Sacred Knot',
      meaning: 'For the knot that time cannot loosen.',
      thread: R3,
      layers: [
        { t: 'petals', shape: 'pointed', n: 16, r0: 0.50, r1: 1.00, f: [R2, R3] },
        { t: 'zigzag', n: 20, r0: 0.40, r1: 0.52, f: [G] },
        { t: 'beads', n: 24, r: 0.36, f: [R1, PEARL], s: 0.034 }
      ],
      core: { t: 'mandala', r: 0.28, f: [R2, RD] } },

    { id: 'phoolbagh', name: 'Phool Bagh', title: 'Garden of Vows',
      meaning: 'For promises planted and kept.',
      thread: P2,
      layers: [
        { t: 'petals', shape: 'round', n: 10, r0: 0.52, r1: 1.00, f: [P1, LP1] },
        { t: 'petals', shape: 'round', n: 10, r0: 0.40, r1: 0.76, f: [W2, LP2], rot: 18 },
        { t: 'beads', n: 20, r: 0.37, f: [G, P2], s: 0.036 }
      ],
      core: { t: 'flower', r: 0.28, f: [P2, PD], p: 6 } },

    { id: 'sitara', name: 'Sitara', title: 'Little Star',
      meaning: 'For the one who answers your night sky.',
      thread: B3, sparkles: true,
      layers: [
        { t: 'petals', shape: 'pointed', n: 10, r0: 0.50, r1: 1.00, f: [B1, W1] },
        { t: 'dots', n: 20, r: 0.44, f: [G], s: 0.022 },
        { t: 'disc', r: 0.37, f: [B1], stroke: B3 }
      ],
      core: { t: 'star', r: 0.29, f: [W1, B2], p: 5, sf: B3 } },

    { id: 'dhaaga', name: 'Dhaaga', title: 'Thread of Time',
      meaning: 'For threads that grow softer, stronger, with the years.',
      thread: R1,
      layers: [
        { t: 'lace', r: 0.96, f: [P2] },
        { t: 'petals', shape: 'round', n: 14, r0: 0.48, r1: 0.90, f: [LP2, P1] },
        { t: 'beads', n: 28, r: 0.42, f: [G, PEARL], s: 0.03 },
        { t: 'disc', r: 0.36, f: [W2], stroke: GL }
      ],
      core: { t: 'spiral', r: 0.29, f: [P1, PD] } },

    { id: 'meethiyaad', name: 'Meethi Yaad', title: 'Sweet Memory',
      meaning: 'For the childhood we still carry.',
      thread: P1,
      layers: [
        { t: 'petals', shape: 'round', n: 12, r0: 0.50, r1: 1.00, f: [LP1, W2], tips: 'pearl' },
        { t: 'scallop', n: 14, r: 0.44, f: [LP2] },
        { t: 'dots', n: 18, r: 0.34, f: [P1], s: 0.022 }
      ],
      core: { t: 'flower', r: 0.27, f: [LP2, P1], p: 8 } },

    { id: 'rani', name: 'Rani', title: 'Crimson Queen',
      meaning: 'For the sister who rules gently.',
      thread: RD, sparkles: true,
      layers: [
        { t: 'petals', shape: 'pointed', n: 14, r0: 0.50, r1: 1.00, f: [R3, RD] },
        { t: 'rays', n: 28, r0: 0.42, r1: 0.55, f: [G, GL] },
        { t: 'beads', n: 22, r: 0.37, f: [G, RD], s: 0.034 }
      ],
      core: { t: 'gem', r: 0.28, f: [R2, RD], star: true, p: 6 } },

    { id: 'badal', name: 'Badal', title: 'Soft Cloud',
      meaning: 'For comfort that asks no questions.',
      thread: B2,
      layers: [
        { t: 'scallop', n: 16, r: 0.93, f: [W1], stroke: B2 },
        { t: 'petals', shape: 'round', n: 12, r0: 0.46, r1: 0.90, f: [W1, B1] },
        { t: 'lace', r: 0.40, f: [B2] },
        { t: 'beads', n: 16, r: 0.34, f: [PEARL, B1], s: 0.036 }
      ],
      core: { t: 'pearl', r: 0.26, f: [B1] } },

    { id: 'kesar', name: 'Kesar', title: 'Saffron Kiss',
      meaning: 'For blessings warm as saffron milk.',
      thread: G,
      layers: [
        { t: 'petals', shape: 'teardrop', n: 14, r0: 0.50, r1: 1.00, f: [GL, R1] },
        { t: 'zigzag', n: 18, r0: 0.40, r1: 0.50, f: [G] },
        { t: 'dots', n: 20, r: 0.35, f: [R2], s: 0.022 }
      ],
      core: { t: 'gem', r: 0.28, f: [GL, R3] } },

    { id: 'motimala', name: 'Moti Mala', title: 'Pearl Garland',
      meaning: 'For moments strung together, none forgotten.',
      thread: P2,
      layers: [
        { t: 'beads', n: 26, r: 0.93, f: [PEARL, G], s: 0.055 },
        { t: 'petals', shape: 'round', n: 12, r0: 0.45, r1: 0.85, f: [LP1, P1] },
        { t: 'beads', n: 20, r: 0.40, f: [PEARL, P2], s: 0.032 },
        { t: 'disc', r: 0.34, f: [W2], stroke: GL }
      ],
      core: { t: 'pearl', r: 0.27, f: [LP2] } },

    { id: 'chakra', name: 'Chakra', title: 'Wheel of Care',
      meaning: 'For protection that circles you always.',
      thread: R2,
      layers: [
        { t: 'rays', n: 24, r0: 0.60, r1: 1.00, f: [G, R2] },
        { t: 'ring', r: 0.56, f: [GD], w: 2.5 },
        { t: 'zigzag', n: 16, r0: 0.42, r1: 0.54, f: [R1] },
        { t: 'beads', n: 16, r: 0.36, f: [G, PEARL], s: 0.034 }
      ],
      core: { t: 'star', r: 0.28, f: [R2, RD], p: 8, sf: GL } },

    { id: 'genda', name: 'Genda', title: 'Marigold Morning',
      meaning: 'For festivals, laughter, and open doors.',
      thread: R1,
      layers: [
        { t: 'petals', shape: 'round', n: 18, r0: 0.55, r1: 1.00, f: [GL, P1] },
        { t: 'petals', shape: 'round', n: 18, r0: 0.42, r1: 0.78, f: [P2, R1], rot: 10 },
        { t: 'dots', n: 18, r: 0.36, f: [G], s: 0.024 }
      ],
      core: { t: 'gem', r: 0.29, f: [GL, R2] } },

    { id: 'barfi', name: 'Barfi', title: 'Sugared Rose',
      meaning: 'For sweetness shared in halves.',
      thread: P1,
      layers: [
        { t: 'scallop', n: 18, r: 0.93, f: [LP2] },
        { t: 'petals', shape: 'round', n: 8, r0: 0.45, r1: 0.90, f: [W1, LP1], wf: 0.5 },
        { t: 'zigzag', n: 14, r0: 0.36, r1: 0.46, f: [P1] }
      ],
      core: { t: 'gem', r: 0.27, f: [LP2, P2] } },

    { id: 'ambar', name: 'Ambar', title: 'Sky Promise',
      meaning: 'For the distance that means nothing.',
      thread: B3, sparkles: true,
      layers: [
        { t: 'petals', shape: 'lotus', n: 10, r0: 0.50, r1: 1.00, f: [B1, W1] },
        { t: 'petals', shape: 'lotus', n: 10, r0: 0.40, r1: 0.76, f: [B2, B1], rot: 18 },
        { t: 'dots', n: 16, r: 0.36, f: [PEARL], s: 0.026 }
      ],
      core: { t: 'gem', r: 0.28, f: [B2, BD] } },

    { id: 'veer', name: 'Veer', title: 'Brave Heart',
      meaning: 'For the brother who stands like a wall.',
      thread: RD,
      layers: [
        { t: 'petals', shape: 'pointed', n: 12, r0: 0.52, r1: 1.00, f: [R3, RD], wf: 0.42 },
        { t: 'ring', r: 0.48, f: [G], w: 3 },
        { t: 'beads', n: 12, r: 0.41, f: [G, R2], s: 0.05 }
      ],
      core: { t: 'mandala', r: 0.29, f: [R3, RD] } },

    { id: 'jugnu', name: 'Jugnu', title: 'Firefly Glow',
      meaning: 'For light that finds you in the dark.',
      thread: R2, sparkles: true,
      layers: [
        { t: 'lace', r: 0.95, f: [GL] },
        { t: 'petals', shape: 'teardrop', n: 12, r0: 0.48, r1: 0.90, f: [P2, R1] },
        { t: 'dots', n: 24, r: 0.40, f: [GL], s: 0.02 }
      ],
      core: { t: 'gem', r: 0.29, f: [GL, R3] } },

    { id: 'mishri', name: 'Mishri', title: 'Crystal Sweet',
      meaning: 'For words that melt before they end.',
      thread: B2, sparkles: true,
      layers: [
        { t: 'petals', shape: 'pointed', n: 16, r0: 0.50, r1: 1.00, f: [W1, B1] },
        { t: 'dots', n: 22, r: 0.44, f: [B2], s: 0.02 },
        { t: 'beads', n: 18, r: 0.37, f: [PEARL, B2], s: 0.032 }
      ],
      core: { t: 'star', r: 0.28, f: [W1, B1], p: 6, sf: B3 } },

    { id: 'shvetkamal', name: 'Shvet Kamal', title: 'White Lotus',
      meaning: 'For peace you carry into every room.',
      thread: GL,
      layers: [
        { t: 'petals', shape: 'lotus', n: 12, r0: 0.48, r1: 1.00, f: [W1, W2], stroke: GL },
        { t: 'petals', shape: 'lotus', n: 12, r0: 0.38, r1: 0.74, f: [W2, LP1], rot: 15 },
        { t: 'dots', n: 18, r: 0.34, f: [G], s: 0.022 }
      ],
      core: { t: 'flower', r: 0.27, f: [W2, LP2], p: 6 } },

    { id: 'laali', name: 'Laali', title: 'Blush of Love',
      meaning: 'For the blush of being known completely.',
      thread: P2,
      layers: [
        { t: 'petals', shape: 'round', n: 14, r0: 0.50, r1: 1.00, f: [LP2, P1], tips: 'pearl' },
        { t: 'scallop', n: 14, r: 0.45, f: [LP1] },
        { t: 'beads', n: 20, r: 0.38, f: [P2, PEARL], s: 0.032 }
      ],
      core: { t: 'gem', r: 0.28, f: [P1, R1] } },

    { id: 'sneh', name: 'Sneh', title: 'Tender Affection',
      meaning: 'For tenderness that needs no occasion.',
      thread: P1,
      layers: [
        { t: 'petals', shape: 'teardrop', n: 10, r0: 0.50, r1: 1.00, f: [LP1, B1] },
        { t: 'petals', shape: 'round', n: 10, r0: 0.40, r1: 0.74, f: [W2, LP2], rot: 18 },
        { t: 'dots', n: 16, r: 0.35, f: [B2], s: 0.024 }
      ],
      core: { t: 'pearl', r: 0.26, f: [LP1] } },

    { id: 'amarprem', name: 'Amar Prem', title: 'Eternal Love',
      meaning: 'For the vow that outlives everything.',
      thread: R3, sparkles: true,
      layers: [
        { t: 'petals', shape: 'lotus', n: 16, r0: 0.55, r1: 1.00, f: [R1, R2], tips: 'pearl' },
        { t: 'petals', shape: 'round', n: 16, r0: 0.42, r1: 0.80, f: [P1, LP2], rot: 11 },
        { t: 'zigzag', n: 22, r0: 0.35, r1: 0.44, f: [G] },
        { t: 'beads', n: 32, r: 0.31, f: [G, PEARL], s: 0.026 },
        { t: 'disc', r: 0.27, f: [W2], stroke: GL }
      ],
      core: { t: 'gem', r: 0.22, f: [R2, RD], star: true, p: 6 } }
  ];

  var BY_ID = {};
  DESIGNS.forEach(function (d) { BY_ID[d.id] = d; });

  /* ============================================================
     render
     ============================================================ */
  function render(idOrDesign, opts) {
    opts = opts || {};
    var d = typeof idOrDesign === 'string' ? BY_ID[idOrDesign] : idOrDesign;
    if (!d) { d = DESIGNS[0]; }
    var uid = 'rk' + (uidCounter++).toString(36) + '-';

    var threads = !!opts.threads;
    var VW = threads ? 1000 : 300;
    var VH = threads ? 340 : 300;
    var cx = VW / 2, cy = VH / 2;
    var R = threads ? 128 : 124;

    var defs = '', body = '';

    if (threads) { body += paintThreads(d, uid, cx, cy, R, VW); }

    /* soft halo behind the medallion */
    defs += '<radialGradient id="' + uid + 'halo"><stop offset="0" stop-color="#ffffff" stop-opacity="0.9"/>' +
      '<stop offset="0.7" stop-color="' + shade(d.thread || P1, 0.75) + '" stop-opacity="0.35"/>' +
      '<stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>';

    var med = '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(R * 1.16) + '" fill="url(#' + uid + 'halo)"/>';

    for (var i = 0; i < d.layers.length; i++) {
      var L = d.layers[i];
      var painter = PAINTERS[L.t];
      if (!painter) { continue; }
      var out = painter(d, uid, i, cx, cy, R, L);
      defs += out.defs;
      med += out.body;
    }

    var core = paintCore(d, uid, cx, cy, R);
    defs += core.defs;
    med += core.body;

    if (d.sparkles) { med += paintSparkles(cx, cy, R); }

    defs += '<filter id="' + uid + 'sh" x="-30%" y="-30%" width="160%" height="160%">' +
      '<feDropShadow dx="0" dy="5" stdDeviation="9" flood-color="#8f1631" flood-opacity="0.16"/></filter>';

    body += '<g class="rk-medallion" filter="url(#' + uid + 'sh)">' + med + '</g>';

    var attrs = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + VW + ' ' + VH + '" ' +
      'class="rk-svg' + (opts.className ? ' ' + escAttr(opts.className) : '') + '"';
    if (opts.decorative) {
      attrs += ' aria-hidden="true" focusable="false"';
    } else {
      var label = (opts.label || (d.name + ' rakhi — ' + d.title));
      attrs += ' role="img" aria-label="' + escAttr(label) + '"';
    }
    if (opts.width) { attrs += ' width="' + opts.width + '"'; }
    if (opts.height) { attrs += ' height="' + opts.height + '"'; }

    return '<svg ' + attrs + '><defs>' + defs + '</defs>' + body + '</svg>';
  }

  function renderInto(el, idOrDesign, opts) {
    if (!el) { return; }
    el.innerHTML = render(idOrDesign, opts);
  }

  root.Rakhi = {
    DESIGNS: DESIGNS,
    get: function (id) { return BY_ID[id] || null; },
    render: render,
    renderInto: renderInto
  };
})(typeof window !== 'undefined' ? window : globalThis);
