/* ============================================================
   sharearakhi — share-link payload codec
   The whole rakhi (design, names, message, voice note) is woven
   into the link itself: JSON → deflate → base64url. No servers.
   Prefix "1~" = deflate-compressed, "0~" = plain (old browsers).
   ============================================================ */
(function (root) {
  'use strict';

  function bytesToB64url(bytes) {
    var bin = '';
    var CHUNK = 0x8000;
    for (var i = 0; i < bytes.length; i += CHUNK) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64urlToBytes(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) { s += '='; }
    var bin = atob(s);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) { bytes[i] = bin.charCodeAt(i); }
    return bytes;
  }

  function pipe(bytes, TransformCtor, mode) {
    var stream = new Blob([bytes]).stream().pipeThrough(new TransformCtor(mode));
    return new Response(stream).arrayBuffer().then(function (buf) {
      return new Uint8Array(buf);
    });
  }

  function encode(obj) {
    var json = JSON.stringify(obj);
    var raw = new TextEncoder().encode(json);
    if (typeof CompressionStream !== 'undefined') {
      try {
        /* some older engines have CompressionStream but not 'deflate-raw' —
           the constructor throws synchronously, so fall through to plain */
        return pipe(raw, CompressionStream, 'deflate-raw').then(function (packed) {
          return '1~' + bytesToB64url(packed);
        });
      } catch (e) { /* fall through */ }
    }
    return Promise.resolve('0~' + bytesToB64url(raw));
  }

  function decode(str) {
    try {
      var mode = str.slice(0, 2);
      var body = str.slice(2);
      if (mode === '0~') {
        var raw = b64urlToBytes(body);
        return Promise.resolve(JSON.parse(new TextDecoder().decode(raw)));
      }
      if (mode !== '1~') { return Promise.reject(new Error('unknown payload format')); }
      if (typeof DecompressionStream === 'undefined') {
        return Promise.reject(new Error('this browser cannot unwrap the rakhi'));
      }
      return pipe(b64urlToBytes(body), DecompressionStream, 'deflate-raw').then(function (raw) {
        return JSON.parse(new TextDecoder().decode(raw));
      });
    } catch (err) {
      return Promise.reject(err);
    }
  }

  root.Payload = {
    encode: encode,
    decode: decode,
    bytesToB64url: bytesToB64url,
    b64urlToBytes: b64urlToBytes
  };
})(typeof window !== 'undefined' ? window : globalThis);
