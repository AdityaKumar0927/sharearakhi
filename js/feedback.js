/* sharearakhi — feedback corner (no backend: opens a pre-filled email) */
(function () {
  'use strict';

  var FEEDBACK_EMAIL = 'adityaagangania@gmail.com';
  var EMOJIS = ['❤️', '👍', '😊', '✨', '🥺'];

  var fab = document.createElement('button');
  fab.className = 'fb-fab';
  fab.type = 'button';
  fab.setAttribute('aria-label', 'Share feedback');
  fab.setAttribute('aria-expanded', 'false');
  fab.textContent = '❤️';

  var panel = document.createElement('div');
  panel.className = 'fb-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Feedback');
  panel.innerHTML =
    '<div class="fb-form">' +
      '<h3>How does this feel?</h3>' +
      '<p class="fb-sub">A word from you keeps the thread warm.</p>' +
      '<div class="fb-emojis" role="group" aria-label="Pick a reaction">' +
        EMOJIS.map(function (e, i) {
          return '<button type="button" class="fb-emoji" data-emoji="' + e + '" aria-label="React with ' + e + '" aria-pressed="false">' + e + '</button>';
        }).join('') +
      '</div>' +
      '<textarea class="fb-text" maxlength="600" placeholder="Tell us what warmed you — or what tangled…"></textarea>' +
      '<button type="button" class="btn btn-primary fb-send">Send it with love</button>' +
    '</div>' +
    '<div class="fb-thanks" hidden>' +
      '<span class="big">🪢</span>' +
      '<h3>Thank you</h3>' +
      '<p class="fb-sub">Your note means more than you know.</p>' +
    '</div>';

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  var picked = '';

  fab.addEventListener('click', function () {
    var open = panel.classList.toggle('open');
    fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    fab.textContent = open ? '✕' : '❤️';
  });

  document.addEventListener('click', function (e) {
    if (panel.classList.contains('open') && !panel.contains(e.target) && e.target !== fab) {
      panel.classList.remove('open');
      fab.setAttribute('aria-expanded', 'false');
      fab.textContent = '❤️';
    }
  });

  panel.querySelectorAll('.fb-emoji').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var was = btn.classList.contains('picked');
      panel.querySelectorAll('.fb-emoji').forEach(function (b) {
        b.classList.remove('picked');
        b.setAttribute('aria-pressed', 'false');
      });
      if (!was) {
        btn.classList.add('picked');
        btn.setAttribute('aria-pressed', 'true');
        picked = btn.getAttribute('data-emoji');
      } else {
        picked = '';
      }
    });
  });

  panel.querySelector('.fb-send').addEventListener('click', function () {
    var text = panel.querySelector('.fb-text').value.trim();
    if (!picked && !text) {
      panel.querySelector('.fb-text').focus();
      return;
    }
    var subject = 'sharearakhi feedback ' + (picked || '🪢');
    var body = (picked ? picked + '\n\n' : '') + text +
      '\n\n—\nsent from ' + location.origin + location.pathname;
    location.href = 'mailto:' + FEEDBACK_EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
    panel.querySelector('.fb-form').hidden = true;
    panel.querySelector('.fb-thanks').hidden = false;
    setTimeout(function () {
      panel.classList.remove('open');
      fab.setAttribute('aria-expanded', 'false');
      fab.textContent = '❤️';
      setTimeout(function () {
        panel.querySelector('.fb-form').hidden = false;
        panel.querySelector('.fb-thanks').hidden = true;
        panel.querySelector('.fb-text').value = '';
        picked = '';
        panel.querySelectorAll('.fb-emoji').forEach(function (b) {
          b.classList.remove('picked');
          b.setAttribute('aria-pressed', 'false');
        });
      }, 400);
    }, 2600);
  });
})();
