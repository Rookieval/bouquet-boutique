# Bouquet Boutique

Build a hand-drawn 3D bouquet, write a note, and send both to a faraway friend as a link.
Names are typed by the sender and aren't verified. Only open gifts from people you trust.

## Features
- 6 flowers and 3 kinds of greenery: add, drag, turn, resize, delete and undo
- Orbit and zoom with mouse or touch
- Wrapping papers, ribbons, accessories and backgrounds
- Custom envelope, letter paper, wax seal and lettering
- The friend opens a gift box, then breaks the seal to read the note

## Technical decisions
- **No build step or backend.** Plain HTML, CSS and JavaScript with Three.js and the fonts kept in `vendor/`, so GitHub Pages can host it.
- **Procedural art.** Flowers and papers are drawn in code, so there are no model or image files to load.
- **The link is the database.** The gift is JSON, deflate-compressed and base64url-encoded after `#`, which the browser does not send to the server. Incoming values are clamped and text is inserted with `textContent`.
- **Undo** keeps whole JSON snapshots, which is simple and cheap because the state is small.

Anyone with a link can read its note: it is encoded, not encrypted.

## Files
`js/`: `flower`, `decor` and `patterns` draw things; `main` handles editing and controls; `history` is undo; `envelope`, `unwrap` and `share` are the friend's experience.

## Link
https://rookieval.github.io/bouquet-boutique/
