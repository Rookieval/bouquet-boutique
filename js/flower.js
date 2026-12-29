// Procedural flowers and greenery: flat colour plus a brown "pencil" outline.
const INK = 0x9a5a4a;
const flat = color => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
const ball = (r, color) => new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), flat(color));

function drawn(shape, color, cup = 0) {
  const lift = p => p.setZ(cup * (p.x * p.x + p.y * p.y));
  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) pos.setZ(i, lift(v.fromBufferAttribute(pos, i)).z);
  const mesh = new THREE.Mesh(geo, flat(color));
  const edge = shape.getPoints(10).map(p => lift(new THREE.Vector3(p.x, p.y, 0)));
  mesh.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(edge), new THREE.LineBasicMaterial({ color: INK })));
  return mesh;
}
function petal(l, w) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(w, l * 0.3, w * 1.1, l, 0, l);
  s.bezierCurveTo(-w * 1.1, l, -w, l * 0.3, 0, 0);
  return s;
}

// layers: [count, length, width, colour, cup]; centre: [dot count, colour]
const PLANTS = [
  { name: 'Cosmos', layers: [[8, .72, .27, 0xf59aae, .3]], centre: [14, 0xf6cf45] },
  { name: 'Rose', layers: [[6, .55, .4, 0xd9567c, .8], [5, .42, .32, 0xe77395, 1.5], [4, .26, .22, 0xc33965, 3]] },
  { name: 'Daisy', layers: [[18, .65, .09, 0xfffdf6, .2]], centre: [26, 0xf6cf45] },
  { name: 'Tulip', layers: [[3, .72, .4, 0xf58f7c, 1.6], [3, .66, .32, 0xf9a892, 2]] },
  { name: 'Ranunculus', layers: [[10, .5, .24, 0xfbc7a0, .6], [8, .36, .2, 0xf8b48c, 1.3], [6, .22, .14, 0xf2a077, 2.5]] },
  { name: 'Lily', layers: [[6, .9, .22, 0xfbe3ec, .25]], centre: [6, 0xc9774f] },
  { name: 'Eucalyptus', green: [9, .28, .2, 0xa9c4a2] },
  { name: 'Fern', green: [18, .42, .08, 0x8fae55] },
  { name: 'Baby’s breath', green: [22, 0, 0, 0xffffff] },
  // Added last so the numbers saved in existing gift links stay the same.
  { name: 'Marigold', layers: [[14, .62, .22, 0xf28c18, .35], [13, .52, .21, 0xfaa61a, .8], [11, .42, .19, 0xf28c18, 1.4], [9, .31, .17, 0xfaa61a, 2.4], [6, .2, .13, 0xfbbc2c, 4]] }
];

function createPlant(type) {
  const p = PLANTS[type], group = new THREE.Group(), head = new THREE.Group();
  (p.layers || []).forEach(([n, l, w, color, cup], layer) => {
    for (let i = 0; i < n; i++) {
      const m = drawn(petal(l, w), color, cup);
      m.rotation.z = (i / n) * Math.PI * 2 + layer * 0.5;
      m.position.z = layer * 0.04 + (i % 2) * 0.012;
      head.add(m);
    }
  });
  if (p.centre) for (let i = 0; i < p.centre[0]; i++) {
    const d = ball(.045, p.centre[1]), a = i * 2.4, r = .035 * Math.sqrt(i);
    d.position.set(Math.cos(a) * r, Math.sin(a) * r, .1);
    head.add(d);
  }
  if (p.green) {
    const [n, l, w, color] = p.green;
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, y = -1 + (i / n) * 1.4;
      const m = l ? drawn(petal(l, w), color) : ball(.06, color);
      if (l) { m.position.set(0, y, 0); m.rotation.z = -side * 1.1; }
      else m.position.set(Math.sin(i * 2.4) * .45, Math.cos(i * 1.7) * .4, Math.sin(i) * .2);
      head.add(m);
    }
  }
  head.add(new THREE.Mesh(new THREE.SphereGeometry(.55), new THREE.MeshBasicMaterial({ visible: false })));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.86, .022, 6, 48), flat(0xc33965));
  head.add(ring);
  const stem = new THREE.Mesh(new THREE.BufferGeometry(), flat(0x8fa95a));
  group.add(head, stem);
  group.userData = { head, stem, ring, key: '' };
  return group;
}

// Stems meet at the tie point (0,0,0); heads sit on a gentle dome.
function placePlant(group, f, selected) {
  const { head, stem, ring } = group.userData;
  ring.visible = selected;
  head.scale.setScalar(f.s);
  const y = 3 - .25 * (f.x * f.x + f.z * f.z);
  head.position.set(f.x, y, f.z);
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(f.x * .5, PLANTS[f.t].green ? .1 : .8, f.z * .5 + .6).normalize());
  head.rotateZ(f.r);
  const key = f.x + ',' + f.z;
  if (key === group.userData.key) return;
  group.userData.key = key;
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(),
    new THREE.Vector3(f.x * .1, y * .6, f.z * .1), head.position.clone());
  stem.geometry.dispose();
  stem.geometry = new THREE.TubeGeometry(curve, 16, .035, 5);
}
