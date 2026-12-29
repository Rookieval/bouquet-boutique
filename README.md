<p align="center">
  <img src="docs/banner.svg" alt="Bouquet Boutique: flowers and a note for a faraway friend" width="100%">
</p>

<p align="center">
  Build a hand-drawn 3D bouquet, write a note, and send both as a link.
</p>

<p align="center">
  <a href="https://rookieval.github.io/bouquet-boutique/"><img src="https://img.shields.io/badge/%F0%9F%8C%BC_Make_a_bouquet-c33965?style=for-the-badge" alt="Make a bouquet"></a>
</p>

---

<h2 align="center">🌷 How it works</h2>

<table align="center">
  <tr>
    <th>1 · Pick your flowers</th>
    <th>2 · Write a note</th>
    <th>3 · Send a present</th>
  </tr>
  <tr>
    <td><img src="docs/build.png" alt="Arranging flowers in a gingham wrap" width="250"></td>
    <td><img src="docs/note.png" alt="Writing a note and choosing the envelope" width="250"></td>
    <td><img src="docs/gift.png" alt="A gingham gift box with a pink bow" width="250"></td>
  </tr>
</table>

<h2 align="center">🎀 What's inside</h2>

- 🌼 **7 flowers**, including our marigold, and **3 kinds of greenery**
- ✋ Add, drag, turn, resize, delete and undo, with orbit and zoom
- 🧺 Wrapping papers, ribbons, accessories and backgrounds
- 💌 Custom envelope, letter paper, wax seal and lettering
- 🎁 Your friend opens a gift box, then breaks the seal to read your note

> [!NOTE]
> Anyone with a link can read its note: it is encoded, not encrypted.
> Names are typed by the sender and aren't verified. Only open gifts from people you trust.

<h2 align="center">🍓 Under the wrapping</h2>

- **No build step or backend.** Plain HTML, CSS and JavaScript, with Three.js and the fonts kept in `vendor/`, hosted on GitHub Pages.
- **Procedural art.** Flowers and papers are drawn in code, so the app loads no model or image files.
- **The link is the database.** The gift is JSON, deflate-compressed and base64url-encoded after `#`, which the browser does not send to the server. Incoming values are clamped and text is inserted with `textContent`.
- **Undo** keeps whole JSON snapshots, which is simple and cheap because the state is small.

| File in `js/` | What it does |
| --- | --- |
| `flower`, `decor`, `patterns` | Draw the flowers, extras and papers |
| `main` | Editing and controls |
| `history` | Undo |
| `envelope`, `unwrap`, `share` | Your friend's experience |

<p align="center">♡</p>
