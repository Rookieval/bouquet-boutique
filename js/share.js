// Share link: the whole gift lives in the URL. No backend.
// Link data: JSON, deflated, then URL-safe base64.
const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
async function encode(data) {
  const bytes = await pipe(new TextEncoder().encode(JSON.stringify(data)), new CompressionStream('deflate-raw'));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}
async function decode(text) {
  const bytes = Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(await pipe(bytes, new DecompressionStream('deflate-raw'))));
}
// Never trust a link: clamp every number and cap every string.
function clean({ b, l }) {
  const num = (v, lo, hi) => Math.min(hi, Math.max(lo, +v || 0));
  const int = (v, n) => Math.floor(num(v, 0, n - 1));
  return {
    b: {
      flowers: b.flowers.slice(0, 20).map((f, i) => ({ id: i + 1, t: int(f.t, PLANTS.length), x: num(f.x, -1.6, 1.6), z: num(f.z, -1.6, 1.6), r: num(f.r, -3.14, 3.14), s: num(f.s, .6, 1.5) })),
      wrap: int(b.wrap, PAPERS.length), ribbon: int(b.ribbon, 4), bg: int(b.bg, 4), extras: [0, 1, 2, 3].map(i => b.extras[i] ? 1 : 0)
    },
    l: { to: String(l.to).slice(0, 30), msg: String(l.msg).slice(0, 400), from: String(l.from).slice(0, 30), env: int(l.env, PAPERS.length), paper: int(l.paper, PAPERS.length), wax: int(l.wax, WAXES.length), seal: int(l.seal, SEALS.length), font: int(l.font, FONTS.length) }
  };
}

for (const id of ['to', 'msg', 'from']) $(id).oninput = e => { letter[id] = e.target.value; $('link').hidden = true; };

// is.gd sees the whole link, note included. If it fails, the long link still works.
async function shorten(long) {
  try {
    const res = await fetch('https://is.gd/create.php?format=json&url=' + encodeURIComponent(long), { signal: AbortSignal.timeout(6000) });
    return (await res.json()).shorturl || long;
  } catch { return long; }
}

$('share').onclick = async () => {
  $('share').disabled = true;
  $('link').hidden = true;
  $('status').textContent = 'Making your link…';
  const long = location.href.split('#')[0] + '#b=' + await encode({ b: state, l: letter });
  const online = location.hostname.endsWith('github.io');
  const url = online ? await shorten(long) : long;
  $('share').disabled = false;
  $('link').value = url; $('link').hidden = false;
  const note = !online ? ' Friends can only open it once the site is on GitHub Pages.' : url === long ? ' (Shortener unavailable, so this is the full link.)' : '';
  try { await navigator.clipboard.writeText(url); $('status').textContent = 'Link copied.' + note; }
  catch { $('link').select(); $('status').textContent = 'Copy the link above.' + note; }
};

$('preview').onclick = giftScreen;
$('again').onclick = () => { resetGift(); history.commit(state); options(); show('build'); };

async function open() {
  envelopeChips();
  if (!location.hash.startsWith('#b=')) return show('menu');
  try {
    const { b, l } = clean(await decode(location.hash.slice(3)));
    state = b; Object.assign(letter, l);
    for (const id of ['to', 'msg', 'from']) $(id).value = letter[id];
    envelopeChips(); giftScreen();
  } catch { show('menu'); }
}
addEventListener('hashchange', () => location.reload());
open();
