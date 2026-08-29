/* sharearakhi — the share-a-rakhi flow */
(function () {
  'use strict';

  var MAX_SECONDS = 20;

  var state = {
    design: 'gulaab',
    audioB64: null,
    audioMime: null,
    audioSecs: 0
  };

  var $ = function (id) { return document.getElementById(id); };

  /* ---------- step 1: design picker ---------- */
  var grid = $('miniGrid');
  grid.innerHTML = Rakhi.DESIGNS.map(function (d) {
    return '<button type="button" class="mini-card" role="radio" aria-checked="false" data-id="' + d.id + '">' +
      '<div class="art">' + Rakhi.render(d) + '</div>' +
      '<b>' + d.name + '</b><i>' + d.title + '</i></button>';
  }).join('');

  function selectDesign(id) {
    var d = Rakhi.get(id);
    if (!d) { return; }
    state.design = id;
    grid.querySelectorAll('.mini-card').forEach(function (c) {
      var on = c.getAttribute('data-id') === id;
      c.classList.toggle('sel', on);
      c.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    Rakhi.renderInto($('previewArt'), id, { threads: true });
    $('previewName').textContent = d.name;
    $('previewTitle').textContent = d.title;
    $('previewMeaning').textContent = d.meaning;
    hideShareBox();
  }

  grid.addEventListener('click', function (e) {
    var card = e.target.closest('.mini-card');
    if (card) { selectDesign(card.getAttribute('data-id')); }
  });

  /* ---------- step 2: words ---------- */
  function updatePreviewText() {
    var to = $('toName').value.trim();
    var fr = $('fromName').value.trim();
    var m = $('message').value.trim();
    $('previewTo').textContent = to ? 'For ' + to + ',' : '';
    $('previewFrom').textContent = fr ? '— ' + fr : '';
    var snippet = m.length > 140 ? m.slice(0, 140) + '…' : m;
    $('previewMsg').textContent = snippet || (state.audioB64 ? '🎙️ a voice note, tied in' : '');
    $('charCount').textContent = String($('message').value.length);
  }

  ['toName', 'fromName', 'message'].forEach(function (id) {
    $(id).addEventListener('input', function () { updatePreviewText(); hideShareBox(); });
  });

  /* ---------- step 2: voice ---------- */
  var recorder = null;
  var recTimerId = null;
  var voiceUrl = null;

  function pickMime() {
    if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) { return ''; }
    var options = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    for (var i = 0; i < options.length; i++) {
      if (MediaRecorder.isTypeSupported(options[i])) { return options[i]; }
    }
    return '';
  }

  function fmtSecs(s) {
    return Math.floor(s / 60) + ':' + ('0' + Math.floor(s % 60)).slice(-2);
  }

  function stopRecording() {
    if (recorder && recorder.state !== 'inactive') { recorder.stop(); }
  }

  function clearVoice() {
    state.audioB64 = null;
    state.audioMime = null;
    state.audioSecs = 0;
    if (voiceUrl) { URL.revokeObjectURL(voiceUrl); voiceUrl = null; }
    $('voicePreview').hidden = true;
    $('voiceNote').hidden = true;
    updatePreviewText();
    hideShareBox();
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
    $('voiceField').innerHTML = '<label>…or your voice</label>' +
      '<p class="hint">This browser cannot record audio — your written words will carry it all.</p>';
  } else {
    $('recBtn').addEventListener('click', function () {
      if (recorder && recorder.state === 'recording') { stopRecording(); return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        var mime = pickMime();
        var opts = { audioBitsPerSecond: 16000 };
        if (mime) { opts.mimeType = mime; }
        recorder = new MediaRecorder(stream, opts);
        var chunks = [];
        var started = Date.now();

        recorder.ondataavailable = function (e) { if (e.data && e.data.size) { chunks.push(e.data); } };
        recorder.onstop = function () {
          stream.getTracks().forEach(function (t) { t.stop(); });
          clearInterval(recTimerId);
          $('recBtn').classList.remove('recording');
          $('recBtn').textContent = '🎙️ Re-record';
          $('recTimer').hidden = true;
          $('recDot').hidden = true;

          var blob = new Blob(chunks, { type: recorder.mimeType || mime || 'audio/webm' });
          state.audioSecs = Math.min(MAX_SECONDS, Math.round((Date.now() - started) / 1000));
          var reader = new FileReader();
          reader.onload = function () {
            var dataUrl = String(reader.result);
            var comma = dataUrl.indexOf(',');
            state.audioB64 = dataUrl.slice(comma + 1);
            state.audioMime = blob.type;
            if (voiceUrl) { URL.revokeObjectURL(voiceUrl); }
            voiceUrl = URL.createObjectURL(blob);
            $('voiceAudio').src = voiceUrl;
            $('voicePreview').hidden = false;
            $('voiceNote').hidden = false;
            updatePreviewText();
            hideShareBox();
          };
          reader.readAsDataURL(blob);
        };

        recorder.start();
        $('recBtn').classList.add('recording');
        $('recBtn').textContent = '⏹ Stop';
        $('recTimer').hidden = false;
        $('recDot').hidden = false;
        var t0 = Date.now();
        recTimerId = setInterval(function () {
          var s = (Date.now() - t0) / 1000;
          $('recTimer').textContent = fmtSecs(s);
          if (s >= MAX_SECONDS) { stopRecording(); }
        }, 200);
      }).catch(function () {
        $('weaveError').hidden = true;
        alert('We could not reach your microphone — your written words will carry it all.');
      });
    });

    $('voiceRemove').addEventListener('click', function () {
      clearVoice();
      $('recBtn').textContent = '🎙️ Record';
    });
  }

  /* ---------- step 3: weave the link ---------- */
  function hideShareBox() { $('shareBox').hidden = true; }

  $('weaveBtn').addEventListener('click', function () {
    var to = $('toName').value.trim();
    var fr = $('fromName').value.trim();
    var m = $('message').value.trim();
    var err = $('weaveError');

    if (!to || !fr) {
      err.textContent = 'Tell us who it is for, and who it is from — names matter on a rakhi.';
      err.hidden = false;
      return;
    }
    if (!m && !state.audioB64) {
      err.textContent = 'Weave something in first — a few words, or a few spoken seconds.';
      err.hidden = false;
      return;
    }
    err.hidden = true;

    var payload = { v: 1, d: state.design, to: to, fr: fr };
    if (m) { payload.m = m; }
    if (state.audioB64) {
      payload.a = state.audioB64;
      payload.am = state.audioMime;
      payload.as = state.audioSecs;
    }

    Payload.encode(payload).then(function (packed) {
      var base = new URL('open.html', location.href).href;
      var link = base + '#r=' + packed;
      $('shareLink').value = link;
      $('shareBox').hidden = false;

      var d = Rakhi.get(state.design);
      var shareText = '🪢 A rakhi for you, ' + to + ' — woven with love. Untie it here: ';
      $('waBtn').href = 'https://wa.me/?text=' + encodeURIComponent(shareText + link);
      $('mailBtn').href = 'mailto:?subject=' + encodeURIComponent('A rakhi for you, ' + to + ' 🪢') +
        '&body=' + encodeURIComponent(shareText + '\n\n' + link);
      $('previewBtn').href = link;

      var note = 'The ' + d.name + ' rakhi is woven in. ';
      if (link.length > 8000) {
        note += 'This link is long (it carries your voice) — WhatsApp, Telegram and email carry it beautifully.';
      } else {
        note += 'Nothing is stored anywhere — the whole rakhi lives in this link.';
      }
      $('linkNote').textContent = note;

      var nb = $('nativeShareBtn');
      if (navigator.share) {
        nb.hidden = false;
        nb.onclick = function () {
          navigator.share({ title: 'A rakhi for ' + to, text: shareText, url: link }).catch(function () {});
        };
      }
      $('shareBox').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }).catch(function () {
      err.textContent = 'Something tangled while weaving the link. Please try again.';
      err.hidden = false;
    });
  });

  $('copyBtn').addEventListener('click', function () {
    var input = $('shareLink');
    var done = function () {
      $('copyBtn').textContent = 'Copied ❤';
      setTimeout(function () { $('copyBtn').textContent = 'Copy'; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(input.value).then(done, function () {
        input.select(); document.execCommand('copy'); done();
      });
    } else {
      input.select(); document.execCommand('copy'); done();
    }
  });

  /* ---------- init ---------- */
  var pre = new URLSearchParams(location.search).get('design');
  selectDesign(pre && Rakhi.get(pre) ? pre : 'gulaab');
  updatePreviewText();
})();
