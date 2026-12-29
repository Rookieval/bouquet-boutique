// A closed gift box: the bouquet stays hidden until the lid comes off.
let box = null, run = 0;
function createBox() {
  const g = new THREE.Group(), W = 1.5, H = 2, Y = .4;
  const wrapping = new THREE.MeshBasicMaterial({ map: paper(state.wrap, 3, 2), side: THREE.DoubleSide });
  const ribbon = flat(RIBBONS[state.ribbon][1]);
  const plane = (w, h, m) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  const outline = geo => new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: INK }));
  const sides = [0, 1, 2, 3].map(i => {
    const a = i * Math.PI / 2, hinge = new THREE.Group(), face = plane(W * 2, H, wrapping), band = plane(.4, H, ribbon);
    hinge.position.set(Math.sin(a) * W, Y, Math.cos(a) * W);
    hinge.rotation.order = 'YXZ'; hinge.rotation.y = a;
    face.position.y = H / 2; face.add(outline(face.geometry));
    band.position.z = .012; face.add(band);
    // Shade alternate faces so the box reads as 3D.
    if (i % 2) { face.material = wrapping.clone(); face.material.color.set(0xd8d0d0); }
    hinge.add(face); g.add(hinge);
    return hinge;
  });
  const base = plane(W * 2, W * 2, wrapping); base.rotation.x = -Math.PI / 2; base.position.y = Y; g.add(base);
  const lid = new THREE.Group(), top = new THREE.BoxGeometry(W * 2 + .25, .45, W * 2 + .25);
  lid.add(new THREE.Mesh(top, wrapping), outline(top),
    new THREE.Mesh(new THREE.BoxGeometry(.4, .47, W * 2 + .27), ribbon),
    new THREE.Mesh(new THREE.BoxGeometry(W * 2 + .27, .465, .4), ribbon));
  const bow = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const a = [.3, -.3, Math.PI - .3, Math.PI + .3][i];
    const loop = new THREE.Mesh(new THREE.TorusGeometry(.42, .13, 8, 24), ribbon);
    loop.scale.y = .55; loop.position.set(Math.cos(a) * .45, .5 + (i % 2) * .08, Math.sin(a) * .45);
    loop.rotation.y = -a; bow.add(loop);
  }
  bow.add(ball(.22, RIBBONS[state.ribbon][1])); bow.children[4].position.y = .5;
  lid.add(bow); lid.position.y = Y + H; g.add(lid);
  const confetti = Array.from({ length: 40 }, (_, i) => {
    const bit = ball(.07, [0xf8abbb, 0xfbd44c, 0x94bbdf, 0xbecd88][i % 4]);
    bit.visible = false; g.add(bit); return bit;
  });
  g.userData = { sides, lid, bow, confetti };
  return g;
}

function resetGift() {
  run++; clearTimeout(timer);
  if (box) { scene.remove(box); dispose(box); box = null; }
  bouquet.visible = true; bouquet.scale.setScalar(1); bouquet.position.y = 0;
}
function giftScreen() {
  resetGift();
  show('gift');
  envelopeStyle();
  $('giftText').textContent = 'A present for ' + (letter.to || 'you');
  $('envelope').hidden = $('letter').hidden = $('again').hidden = true;
  $('envelope').classList.remove('open');
  $('unwrap').hidden = false;
  bouquet.visible = false;
  scene.add(box = createBox());
  Object.assign(view, { yaw: .65, pitch: .45, dist: 11 });
  render();
}
$('unwrap').onclick = () => {
  $('unwrap').hidden = true;
  const id = ++run, { sides, lid, bow, confetti } = box.userData;
  const length = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 3600;
  const part = (t, a, b) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
  let start;
  requestAnimationFrame(function step(now) {
    if (id !== run) return;
    start ??= now;
    const t = Math.min(1, (now - start) / length);
    box.rotation.z = Math.sin(t * 90) * .05 * (1 - part(t, .05, .2)); // shake
    bow.scale.setScalar(1 - part(t, .2, .35));                        // untie
    const up = part(t, .32, .6);
    lid.position.set(up * up * 3, 2.4 + up * 4, 0); lid.rotation.z = -up * 1.4; lid.visible = up < 1;
    sides.forEach(s => s.rotation.x = part(t, .45, .7) ** 2 * Math.PI / 2);
    const pop = part(t, .48, .85), back = 1 + 2.7 * (pop - 1) ** 3 + 1.7 * (pop - 1) ** 2;
    bouquet.visible = pop > 0;
    bouquet.scale.setScalar(.3 + .7 * back); bouquet.position.y = (1 - pop) * 1.1;
    box.children.slice(0, 5).forEach(o => o.position.y = .4 - part(t, .72, 1) * 5); // box drops away
    const burst = part(t, .45, 1);
    confetti.forEach((c, i) => {
      const a = i * 2.4, r = burst * (1.5 + i % 5 * .4);
      c.visible = burst > 0 && burst < 1;
      c.position.set(Math.cos(a) * r, 2.4 + burst * (3 + i % 3) - burst * burst * 5, Math.sin(a) * r);
    });
    view.yaw = .65 * (1 - t); view.pitch = .45 - .2 * t;
    render();
    if (t < 1) return requestAnimationFrame(step);
    resetGift();
    render();
    $('envelope').hidden = $('again').hidden = false;
  });
};
