/* sharearakhi — landing page behaviour */
(function () {
  'use strict';

  /* hero rakhi */
  var hero = document.getElementById('heroArt');
  if (hero) {
    Rakhi.renderInto(hero, 'amarprem', { label: 'Amar Prem rakhi — Eternal Love' });
  }

  /* drifting petals in the hero */
  var petalHost = document.getElementById('heroPetals');
  if (petalHost) {
    var colors = ['#f9a8c0', '#ffd3e0', '#b3d7ef', '#e86a92', '#fdf0f4'];
    for (var i = 0; i < 9; i++) {
      var s = document.createElement('div');
      s.className = 'hero-petal';
      var size = 12 + (i % 4) * 5;
      s.style.left = (4 + i * 11) + '%';
      s.style.animationDuration = (11 + (i * 2.7) % 9) + 's';
      s.style.animationDelay = (-(i * 1.9)) + 's';
      s.innerHTML = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 20 20">' +
        '<path d="M10 1 C15 5 16 12 10 19 C4 12 5 5 10 1Z" fill="' + colors[i % colors.length] + '" opacity="0.85"/></svg>';
      petalHost.appendChild(s);
    }
  }

  /* phrase marquee — duplicated once for a seamless loop */
  var phrases = [
    'Woven with love',
    'A silent vow made tangible',
    'Every knot, a promise',
    'Every thread, a memory',
    'Tied here, felt everywhere',
    'Distance cannot cut this thread',
    'A blessing you can hold',
    'The heart remembers every knot'
  ];
  var track = document.getElementById('phrasesTrack');
  if (track) {
    var html = phrases.map(function (p) {
      return '<span>' + p + '</span><span class="dot">✿</span>';
    }).join('');
    track.innerHTML = html + html;
  }

  /* essence card icons — tiny live rakhis */
  document.querySelectorAll('[data-rakhi]').forEach(function (el) {
    Rakhi.renderInto(el, el.getAttribute('data-rakhi'), { decorative: true });
  });

  /* gallery */
  var grid = document.getElementById('galleryGrid');
  if (grid) {
    var cards = Rakhi.DESIGNS.map(function (d) {
      return '<a class="card rakhi-card reveal" href="create.html?design=' + d.id + '" aria-label="Send the ' + d.name + ' rakhi">' +
        '<div class="art">' + Rakhi.render(d, { decorative: true }) + '</div>' +
        '<h3>' + d.name + '</h3>' +
        '<span class="title">' + d.title + '</span>' +
        '<p class="meaning">' + d.meaning + '</p>' +
        '<span class="btn btn-soft send">Send this one</span>' +
        '</a>';
    });
    grid.innerHTML = cards.join('');
  }

  /* scroll reveal */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('shown');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('shown'); });
  }
})();
