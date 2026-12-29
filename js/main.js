const $ = id => document.getElementById(id);
const canvas = $('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
const view = { yaw: 0, pitch: .25, dist: 10 };

let state = {
  flowers: [],
  wrap: 0, ribbon: 0, bg: 0, extras: [0, 0, 0, 0]
};
const history = createHistory(state);
let selected = null, mode = 'menu', tab = 0, decor = null, decorKey = '';
const meshes = new Map();
const bouquet = new THREE.Group();
scene.add(bouquet);
const current = () => state.flowers.find(f => f.id === selected);

function render() {
  const d = view.dist * Math.max(1, .75 / camera.aspect);
  camera.position.set(Math.sin(view.yaw) * Math.cos(view.pitch) * d,
    1.8 + Math.sin(view.pitch) * d, Math.cos(view.yaw) * Math.cos(view.pitch) * d);
  camera.lookAt(0, 1.7, 0);
  renderer.render(scene, camera);
}

function chips(box, names, active, pick) {
  box.replaceChildren(...names.map((name, i) => {
    const b = document.createElement('button');
    b.textContent = name;
    b.setAttribute('aria-pressed', active(i));
    b.onclick = () => pick(i);
    return b;
  }));
}
function addPlant(t) {
  if (state.flowers.length >= 20) return;
  const id = Math.max(0, ...state.flowers.map(f => f.id)) + 1;
  const a = id * 2.4, r = state.flowers.length ? 1.1 : 0;
  state.flowers.push({ id, t, x: +(Math.cos(a) * r).toFixed(2), z: +(Math.sin(a) * r).toFixed(2), r: 0, s: 1 });
  selected = id;
  commit();
}
const set = (key, i) => { state[key] = i; commit(); };

function options() {
  chips($('tabs'), ['Flowers', 'Greenery', 'Wrap', 'Extras'], i => i === tab, i => { tab = i; options(); });
  const box = $('options'), off = () => false;
  if (tab < 2) {
    // Flowers or greenery, with the marigold listed first.
    const kinds = PLANTS.map((p, t) => t).filter(t => !PLANTS[t].green === (tab === 0))
      .sort((a, b) => (PLANTS[b].name === 'Marigold') - (PLANTS[a].name === 'Marigold'));
    chips(box, kinds.map(t => '+ ' + PLANTS[t].name), off, i => addPlant(kinds[i]));
  }
  if (tab === 2) {
    const n = WRAPS.length;
    chips(box, [...WRAPS, ...RIBBONS.map(r => r[0] + ' ribbon')],
      i => i < n ? i === state.wrap : i - n === state.ribbon,
      i => i < n ? set('wrap', i) : set('ribbon', i - n));
  }
  if (tab === 3) {
    const n = EXTRAS.length;
    chips(box, [...EXTRAS, ...BACKGROUNDS],
      i => i < n ? !!state.extras[i] : i - n === state.bg,
      i => { if (i < n) { state.extras[i] ^= 1; commit(); } else set('bg', i - n); });
  }
}

function sync() {
  for (const [id, mesh] of meshes) {
    const f = state.flowers.find(f => f.id === id);
    if (!f || f.t !== mesh.userData.t) { bouquet.remove(mesh); dispose(mesh); meshes.delete(id); }
  }
  for (const f of state.flowers) {
    if (!meshes.has(f.id)) {
      const mesh = createPlant(f.t);
      Object.assign(mesh.userData, { id: f.id, t: f.t });
      meshes.set(f.id, mesh);
      bouquet.add(mesh);
    }
    placePlant(meshes.get(f.id), f, mode === 'build' && f.id === selected);
  }
  const key = JSON.stringify([state.wrap, state.ribbon, state.extras]);
  if (key !== decorKey) {
    if (decor) { bouquet.remove(decor); dispose(decor); }
    bouquet.add(decor = createDecor(state));
    decorKey = key;
  }
  document.body.dataset.bg = state.bg;
  const f = current();
  $('edit').hidden = !f;
  if (f) { $('turn').value = f.r; $('size').value = f.s; }
  $('del').disabled = !f;
  $('undo').disabled = !history.canUndo;
  render();
}
function commit() { history.commit(state); options(); sync(); }

function show(next) {
  mode = next;
  for (const id of ['menu', 'build', 'note', 'gift']) $(id).hidden = id !== next;
  $('title').hidden = next === 'menu';
  selected = null;
  sync();
}
$('start').onclick = () => show('build');
$('toNote').onclick = () => show('note');
$('back').onclick = () => show('build');
$('del').onclick = () => {
  state.flowers = state.flowers.filter(f => f.id !== selected);
  selected = null;
  commit();
};
$('undo').onclick = () => {
  state = history.undo();
  if (!current()) selected = null;
  options(); sync();
};
for (const [id, prop] of [['turn', 'r'], ['size', 's']]) {
  $(id).oninput = e => { current()[prop] = +e.target.value; sync(); };
  $(id).onchange = commit;
}

// One pointer drags a plant or orbits; two pointers pinch to zoom.
const pointers = new Map(), ray = new THREE.Raycaster();
ray.params.Line.threshold = 0;
let dragging = false;
const zoom = k => { view.dist = THREE.MathUtils.clamp(view.dist * k, 6, 16); render(); };
const spread = () => { const [a, b] = [...pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
function pick(e) {
  const box = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX - box.left) / box.width * 2 - 1,
    1 - (e.clientY - box.top) / box.height * 2), camera);
  let o = ray.intersectObjects([...meshes.values()])[0]?.object;
  while (o && !o.userData.id) o = o.parent;
  return o ? o.userData.id : null;
}
canvas.onpointerdown = e => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, moved: 0 });
  if (pointers.size > 1) { if (dragging) commit(); dragging = false; return; }
  const id = mode === 'build' ? pick(e) : null;
  dragging = id !== null;
  if (dragging) { selected = id; sync(); }
};
canvas.onpointermove = e => {
  const p = pointers.get(e.pointerId);
  if (!p) return;
  const before = pointers.size === 2 ? spread() : 0;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  p.x = e.clientX; p.y = e.clientY; p.moved += Math.abs(dx) + Math.abs(dy);
  if (pointers.size === 2) return zoom(before / (spread() || before));
  if (dragging) {
    const f = current(), k = view.dist / canvas.clientHeight;
    const c = Math.cos(view.yaw), s = Math.sin(view.yaw);
    const x = f.x + (dx * c + dy * s) * k, z = f.z + (dy * c - dx * s) * k;
    const over = Math.max(1, Math.hypot(x, z) / 1.6);
    f.x = +(x / over).toFixed(2); f.z = +(z / over).toFixed(2);
    sync();
  } else {
    view.yaw -= dx * .008;
    view.pitch = THREE.MathUtils.clamp(view.pitch + dy * .006, -.1, 1.3);
    render();
  }
};
canvas.onpointerup = canvas.onpointercancel = e => {
  const p = pointers.get(e.pointerId);
  pointers.delete(e.pointerId);
  if (dragging) commit();
  else if (p && p.moved < 6 && !pointers.size) { selected = null; sync(); }
  dragging = false;
};
canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(1 + Math.sign(e.deltaY) * .08); }, { passive: false });
new ResizeObserver(() => {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  render();
}).observe(canvas);
options();
