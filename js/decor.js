// Wrapping paper, ribbon and accessories.
const WRAPS = PAPERS;
const RIBBONS = [['Raspberry', 0xc33965], ['Sky', 0x6f9fd0], ['Lime', 0x93ad45], ['Butter', 0xf2c230]];
const EXTRAS = ['Butterflies', 'Hearts', 'Stars', 'Pearls'];
const BACKGROUNDS = ['Green check', 'Pink dots', 'Blue sky', 'Note paper'];

function createDecor(state) {
  const group = new THREE.Group();
  const geo = new THREE.CylinderGeometry(1.15, .18, 2.4, 48, 1, true);
  const pos = geo.attributes.position, edge = [];
  for (let i = 0; i <= 48; i++) { // top row: scalloped, dipping at the front
    const a = Math.atan2(pos.getX(i), pos.getZ(i));
    pos.setY(i, 1.2 + .14 * Math.abs(Math.sin(a * 6)) - .3 * Math.cos(a));
    edge.push(new THREE.Vector3().fromBufferAttribute(pos, i));
  }
  const wrap = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: paper(state.wrap), side: THREE.DoubleSide }));
  wrap.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(edge), new THREE.LineBasicMaterial({ color: INK })));
  wrap.position.y = .7;
  group.add(wrap);

  const color = RIBBONS[state.ribbon][1];
  const band = new THREE.Mesh(new THREE.TorusGeometry(.53, .07, 8, 48), flat(color));
  band.rotation.x = Math.PI / 2; band.position.y = .35;
  group.add(band);
  for (const side of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(.22, .065, 8, 24), flat(color));
    loop.scale.y = .6; loop.position.set(side * .25, .37, .62); loop.rotation.z = side * .35;
    const tail = new THREE.Mesh(new THREE.PlaneGeometry(.14, .7), flat(color));
    tail.position.set(side * .18, -.02, .66); tail.rotation.z = side * .4;
    group.add(loop, tail);
  }

  const heart = new THREE.Shape();
  heart.moveTo(0, -.18);
  heart.bezierCurveTo(-.34, .05, -.15, .27, 0, .1);
  heart.bezierCurveTo(.15, .27, .34, .05, 0, -.18);
  const star = new THREE.Shape(Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? .07 : .17, a = i * Math.PI / 5;
    return new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r);
  }));
  const spots = [[-1.7, 3.3, .3], [1.6, 3.7, 0], [1.8, 1.9, .5], [-1.6, 1.7, .4], [.2, 4.2, -.4]];
  if (state.extras[0]) for (const [x, y, z] of spots.slice(0, 3)) {
    const fly = new THREE.Group();
    for (const a of [1, -1, 2.3, -2.3]) {
      const wing = drawn(petal(Math.abs(a) > 2 ? .2 : .3, .13), 0xb9d7f2);
      wing.rotation.z = a; fly.add(wing);
    }
    fly.position.set(x, y, z); group.add(fly);
  }
  [[heart, 0xe56888], [star, 0xfbd44c]].forEach(([shape, c], k) => {
    if (state.extras[k + 1]) spots.forEach(([x, y, z], i) => {
      const m = drawn(shape, c);
      m.position.set(k ? -x * .85 : x, k ? y - .6 : y + .2, z); m.scale.setScalar(.7 + (i % 3) * .2);
      group.add(m);
    });
  });
  if (state.extras[3]) edge.forEach(p => {
    const b = ball(.055, 0xfff8ee); b.position.copy(p).y += .7; group.add(b);
  });
  return group;
}

function dispose(obj) {
  obj.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); });
}
