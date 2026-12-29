// Letter and envelope designs, plus the opening sequence.
const WAXES = [['Cherry', '#b8283f'], ['Gold', '#c99a2e'], ['Plum', '#7a4a75'], ['Sage', '#6f8f4e']];
const SEALS = ['♥', '★', '✿', '♫', '☘', '☾'];
const FONTS = [['Handwritten', 'Gaegu'], ['Storybook', '"Mountains of Christmas"']];
const letter = { to: '', msg: '', from: '', env: 4, paper: 0, wax: 0, seal: 0, font: 0 };
const url = i => `url(${tile(i).toDataURL()})`;
let timer;

function envelopeStyle() {
  const s = $('gift').style;
  s.setProperty('--env', url(letter.env));
  s.setProperty('--sheet', url(letter.paper));
  s.setProperty('--wax', WAXES[letter.wax][1]);
  s.setProperty('--hand', FONTS[letter.font][1]);
  for (const half of document.querySelectorAll('.wax i')) half.dataset.s = SEALS[letter.seal];
}
function envelopeChips() {
  for (const [id, names, key, swatch] of [
    ['envs', PAPERS.map(p => p + ' envelope'), 'env', url],
    ['papers', PAPERS.map(p => p + ' letter'), 'paper', url],
    ['waxes', WAXES.map(w => w[0] + ' wax'), 'wax', i => WAXES[i][1]],
    ['seals', SEALS.map(s => s + ' stamp'), 'seal'],
    ['fonts', FONTS.map(f => f[0]), 'font']
  ]) {
    const box = $(id), scroll = box.scrollLeft;
    chips(box, names, i => i === letter[key], i => { letter[key] = i; $('link').hidden = true; envelopeChips(); });
    if (swatch) [...box.children].forEach((b, i) => {
      const dot = document.createElement('i');
      dot.style.background = swatch(i);
      b.prepend(dot);
    });
    box.scrollLeft = scroll;
  }
}
$('envelope').onclick = () => {
  $('envelope').classList.add('open');
  $('lTo').textContent = letter.to ? 'Dear ' + letter.to + ',' : '';
  $('lMsg').textContent = letter.msg || '♡';
  $('lFrom').textContent = letter.from ? 'Love, ' + letter.from : '';
  clearTimeout(timer);
  timer = setTimeout(() => { $('envelope').hidden = true; $('letter').hidden = false; }, 2800);
};
