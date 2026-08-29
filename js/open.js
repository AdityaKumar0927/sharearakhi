/* sharearakhi — the recipient's unfurl */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* the wrapped bundle shown on arrival */
  function bundleSvg() {
    return '<svg viewBox="0 0 160 160" role="img" aria-label="A wrapped rakhi">' +
      '<circle cx="80" cy="80" r="56" fill="#ffdce6"/>' +
      '<circle cx="80" cy="80" r="56" fill="none" stroke="#f7b6c9" stroke-width="2"/>' +
      '<path d="M24 80 Q80 62 136 80" fill="none" stroke="#c22b4a" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M80 24 Q62 80 80 136" fill="none" stroke="#d9536f" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M24 80 Q80 62 136 80" fill="none" stroke="#d9a441" stroke-width="1.6" stroke-dasharray="3 8" stroke-linecap="round"/>' +
      '<circle cx="80" cy="74" r="13" fill="#b3223f" stroke="#d9a441" stroke-width="2.5"/>' +
      '<path d="M69 70 Q62 58 72 54 Q80 52 78 62Z" fill="#d9536f"/>' +
      '<path d="M91 70 Q98 58 88 54 Q80 52 82 62Z" fill="#c22b4a"/>' +
      '<circle cx="80" cy="74" r="3.4" fill="#fdf4f6"/>' +
      '</svg>';
  }

  $('bundle').innerHTML = bundleSvg();
  var tangledBundle = document.querySelector('.tangled .bundle');
  if (tangledBundle) { tangledBundle.innerHTML = bundleSvg(); }

  function showTangled() {
    $('arrival').hidden = true;
    $('scene').hidden = true;
    $('tangled').hidden = false;
  }

  var hash = location.hash || '';
  var m = hash.match(/#r=(.+)$/);
  if (!m) { showTangled(); return; }

  Payload.decode(m[1]).then(function (p) {
    if (!p || !p.to || !p.fr || (!p.m && !p.a)) { showTangled(); return; }
    var design = Rakhi.get(p.d) || Rakhi.DESIGNS[0];

    document.title = 'A rakhi for ' + p.to + ' — sharearakhi';
    $('arrivalSub').innerHTML = 'For <b>' + esc(p.to) + '</b> — from <b>' + esc(p.fr) + '</b>, woven with love.';

    $('untieBtn').addEventListener('click', function () { untie(p, design); });
  }).catch(showTangled);

  function esc(s) {
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  function untie(p, design) {
    $('arrival').hidden = true;
    var scene = $('scene');
    scene.hidden = false;

    var stage = $('stageArt');
    Rakhi.renderInto(stage, design, { threads: true, label: design.name + ' rakhi from ' + p.fr });
    stage.classList.add('unfurl');

    $('msgTo').textContent = 'For ' + p.to + ',';
    $('msgText').textContent = p.m || '';
    $('msgText').hidden = !p.m;
    $('msgFrom').textContent = '— ' + p.fr + ', with love';
    $('msgMeaning').innerHTML = '<b>' + design.name + ' · ' + design.title + '</b><br>' + design.meaning;

    if (p.a) { setupVoice(p); }

    var bloomMs = reduced ? 0 : 3000;
    setTimeout(function () {
      $('msgCard').classList.add('show');
      setTimeout(function () { $('afterActions').classList.add('show'); }, reduced ? 0 : 500);
    }, bloomMs);

    if (!reduced) { setTimeout(confetti, 1100); }

    var back = $('sendBackBtn');
    back.href = 'create.html?design=' + design.id;
  }

  /* ---------- voice note ---------- */
  function setupVoice(p) {
    var bytes;
    try {
      var bin = atob(p.a);
      bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) { bytes[i] = bin.charCodeAt(i); }
    } catch (e) { return; }

    var blob = new Blob([bytes], { type: p.am || 'audio/webm' });
    var url = URL.createObjectURL(blob);
    var audio = new Audio(url);
    var box = $('voiceBox');
    var play = $('voicePlay');
    var eq = $('eq');
    box.hidden = false;
    if (p.as) { $('voiceTime').textContent = '0:' + ('0' + p.as).slice(-2); }

    play.addEventListener('click', function () {
      if (audio.paused) { audio.play(); } else { audio.pause(); }
    });
    audio.addEventListener('play', function () {
      play.textContent = '❚❚';
      eq.classList.add('playing');
    });
    audio.addEventListener('pause', function () {
      play.textContent = '▶';
      eq.classList.remove('playing');
    });
    audio.addEventListener('ended', function () {
      play.textContent = '▶';
      eq.classList.remove('playing');
      audio.currentTime = 0;
    });
    audio.addEventListener('timeupdate', function () {
      var t = Math.floor(audio.currentTime);
      $('voiceTime').textContent = '0:' + ('0' + t).slice(-2);
    });
  }

  /* ---------- petal confetti ---------- */
  function confetti() {
    var host = $('confetti');
    var colors = ['#f9a8c0', '#ffd3e0', '#e86a92', '#b3d7ef', '#fdf0f4', '#e6c37c'];
    for (var i = 0; i < 20; i++) {
      var el = document.createElement('div');
      el.className = 'confetti-petal';
      var size = 10 + Math.random() * 12;
      el.style.left = (Math.random() * 100) + '%';
      el.style.animationDuration = (4.5 + Math.random() * 4) + 's';
      el.style.animationDelay = (Math.random() * 1.6) + 's';
      el.innerHTML = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 20 20">' +
        '<path d="M10 1 C15 5 16 12 10 19 C4 12 5 5 10 1Z" fill="' +
        colors[Math.floor(Math.random() * colors.length)] + '" opacity="0.85"/></svg>';
      host.appendChild(el);
    }
    setTimeout(function () { host.innerHTML = ''; }, 11000);
  }
})();
