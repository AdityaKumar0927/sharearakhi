# sharearakhi 🪢

**Woven with love. A silent vow made tangible.**

sharearakhi is a digital Raksha Bandhan platform that lets you send a rakhi —
with your words or your voice tied into it — to a loved one anywhere in the world.
They receive a link; when they open it, the rakhi unfurls for them.

## The essence

A rakhi has never been about the thread. It is a promise made visible:
*I am with you. I will protect you. Distance changes nothing.*
This site carries that promise across the miles.

## Features

- **25 hand-crafted rakhi designs** — intricate, layered SVG mandalas, each with a name and a meaning
- **A message woven in** — text, or a short voice note recorded in the browser
- **The unfurl** — recipients untie the knot and watch the rakhi bloom open
- **No accounts, no server** — everything is woven into the share link itself
- **Feedback corner** — a soft place to leave a heart, a thumbs up, and a note

## Stack

Plain HTML, CSS and JavaScript. No build step. Hosted on GitHub Pages.

- `index.html` — landing page
- `create.html` — the share-a-rakhi flow
- `open.html` — the recipient's unfurl experience
- `js/rakhi.js` — parametric SVG rakhi renderer (all 25 designs)
- `js/payload.js` — share-link encoding (deflate + base64url, no backend)

## Run locally

Open `index.html` in a browser, or serve the folder:

```sh
python -m http.server 8000
```

---

*Every knot, a promise. Every thread, a memory.*
