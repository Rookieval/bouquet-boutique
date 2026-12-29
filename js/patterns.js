// Original repeating papers, drawn once on canvas and shared by wrap, box, envelope and letter.
const PAPERS = ['Gingham', 'Polka dot', 'Kraft', 'Stripes', 'Strawberry', 'Ladybird', 'Candy stripe', 'Sunny'];
const tiles = [];
function tile(i) {
  if (tiles[i]) return tiles[i];
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const fill = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const dot = (col, x, y, r, ry = r) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill(); };
  const flower = (x, y, col, r) => { for (let k = 0; k < 5; k++) dot(col, x + Math.cos(k * 1.26) * r, y + Math.sin(k * 1.26) * r, r * .7); dot('#f6cf45', x, y, r * .55); };
  fill(['#fff4f6', '#8ecbe0', '#d8b48a', '#fffaf3', '#fbf7e6', '#e4f0bd', '#ee7890', '#f9b64a'][i], 0, 0, 128, 128);
  if (i === 0) for (let p = 0; p < 128; p += 32) { fill('#e5688866', p, 0, 16, 128); fill('#e5688866', 0, p, 128, 16); }
  if (i === 1) for (let x = 16; x < 128; x += 32) for (let y = 16; y < 128; y += 32) dot('#f7e35a', x, y, 7);
  if (i === 2) for (let n = 0; n < 160; n++) fill('#c09468', n * 47 % 128, n * 71 % 128, 3, 3);
  if (i === 3) for (let x = 0; x < 128; x += 64) fill('#94bbdf', x, 0, 24, 128);
  if (i === 4) {
    for (const [x, y] of [[36, 40], [100, 104]]) {
      dot('#d13b62', x, y, 17, 20); dot('#8fa94f', x - 7, y - 19, 11, 5); dot('#8fa94f', x + 7, y - 19, 11, 5);
      for (let k = 0; k < 6; k++) dot('#ffe9a8', x - 8 + (k % 3) * 8, y - 4 + (k > 2) * 11, 1.5);
    }
    flower(98, 34, '#f28aa5', 7); flower(34, 102, '#a8ded0', 7);
  }
  if (i === 5) {
    for (const [x, y] of [[34, 34], [98, 96]]) {
      dot('#2d1f1d', x, y - 15, 10, 8); dot('#d83a30', x, y, 15, 18); fill('#2d1f1d', x - 1, y - 16, 2, 34);
      for (const [a, b] of [[-7, -5], [7, -5], [-7, 8], [7, 8]]) dot('#2d1f1d', x + a, y + b, 3.5);
    }
    flower(96, 30, '#fff', 8); flower(30, 98, '#fff', 8);
  }
  if (i === 6) [['#fff', 0, 14], ['#a8d5c8', 24, 28], ['#cfe476', 66, 18], ['#fff', 96, 8], ['#a8d5c8', 112, 10]].forEach(([col, y, h]) => fill(col, 0, y, 128, h));
  if (i === 7) { g.strokeStyle = '#fdd98a'; g.lineWidth = 4; for (const [x, y] of [[32, 32], [96, 96]]) { g.beginPath(); for (let t = 0; t < 14; t += .3) g.lineTo(x + Math.cos(t) * t * 1.8, y + Math.sin(t) * t * 1.8); g.stroke(); } flower(96, 30, '#e5546c', 7); flower(30, 96, '#e5546c', 7); }
  return (tiles[i] = c);
}
function paper(i, rx = 5, ry = 2) {
  const t = new THREE.CanvasTexture(tile(i));
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  return t;
}
