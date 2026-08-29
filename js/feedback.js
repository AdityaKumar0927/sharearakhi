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
        EMOJIS.map(function (e) {
          return '<button type="button" class="fb-emoji" data-emoji="' + e + '" aria-label="React with ' + e + '" aria-pressed="false">' + e + '</button>';
        }).join('') +
      '</div>' +
      '<textarea class="fb-text" maxlength="600" placeholder="Tell us what warmed you — or what tangled…"></textarea>' +
      '<button type="button" class="btn btn-primary fb-send">Send it with love</button>' +
    '</div>' +
    '<div class="fb-thanks" hidden>' +
      '<span class="big">💌</span>' +
      '<h3>Almost there</h3>' +
      '<p class="fb-sub">Your email app should have opened with your note — press send there and it reaches us. Your words are kept here in case it didn’t.</p>' +
    '</div>';

  document.body.appendChild(fab);
  document.body.appendChild(panel);
  if ('inert' in panel) { panel.inert = true; }

  var picked = '';

  function setOpen(open) {
    panel.classList.toggle('open', open);
    if ('inert' in panel) { panel.inert = !open; }
    fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    fab.textContent = open ? '✕' : '❤️';
    if (open) {
      panel.querySelector('.fb-form').hidden = false;
      panel.querySelector('.fb-thanks').hidden = true;
    }
  }

  fab.addEventListener('click', function () {
    setOpen(!panel.classList.contains('open'));
  });

  document.addEventListener('click', function (e) {
    if (panel.classList.contains('open') && !panel.contains(e.target) && e.target !== fab) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('open')) {
      setOpen(false);
      fab.focus();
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
    /* the note is deliberately NOT cleared — mailto may not have worked,
       and their words should still be here if they come back */
    panel.querySelector('.fb-form').hidden = true;
    panel.querySelector('.fb-thanks').hidden = false;
  });
})();
