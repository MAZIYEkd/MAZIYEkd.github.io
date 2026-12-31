import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { beam, damp, matte, material, orb, type Frame, type Installation, WORLD_VERT } from '../kit';

/** Tower position, the direction the breakwater runs, and the lamps along it. */
const TOWER = new THREE.Vector3(-3.4, 0, -3);
const ALONG = new THREE.Vector3(0.96, 0, 0.28).normalize();
const DECK = 1.15;
const FIRST = 2.9;
const STEP = 2.15;

export interface Harbour extends Installation {
  /** Lamp to brighten from the page, or -1. */
  lit: number;
}

/** A small lighthouse at the end of a breakwater, with one lamp per project along the way in. */
export function dawn(lamps: number, visit: (lamp: number) => void): Harbour {
  const group = new THREE.Group();
  const white = matte('#f6f1ea');
  const stone = matte('#8d8794', 0.5);
  const iron = matte('#2b3040');
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, to: THREE.Object3D = group) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    to.add(m);
    return m;
  };

  // Breakwater: long concrete blocks with a joint between them, and a parapet on the sea side
  const wall = new THREE.Group();
  wall.position.copy(TOWER);
  wall.rotation.y = -Math.atan2(ALONG.z, ALONG.x);
  group.add(wall);
  for (let i = 0; i < 9; i++) {
    add(new THREE.BoxGeometry(4.92, DECK + 1, 2.6), stone, i * 5 + 2.2, (DECK - 1) / 2, 0, wall);
    add(new THREE.BoxGeometry(4.92, 0.62, 0.42), stone, i * 5 + 2.2, DECK + 0.31, -1.09, wall);
  }
  // Fills the joints, so no light leaks through them
  add(new THREE.BoxGeometry(44, DECK + 0.9, 2.45), stone, 22, (DECK - 1.1) / 2, 0, wall);
  add(new THREE.BoxGeometry(44, 0.56, 0.34), stone, 22, DECK + 0.28, -1.09, wall);
  add(new THREE.CylinderGeometry(2.25, 2.5, DECK + 1.2, 40), stone, 0, (DECK - 1) / 2 + 0.05, 0, wall);

  // Wave-breaking blocks: four stubby legs each, piled against the sea side and round the head
  const leg = new THREE.CylinderGeometry(0.2, 0.31, 0.95, 14);
  leg.translate(0, 0.47, 0);
  const COUNT = 74;
  const pieces: THREE.BufferGeometry[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const legs = [new THREE.Vector3(1, 1, 1), new THREE.Vector3(1, -1, -1), new THREE.Vector3(-1, 1, -1), new THREE.Vector3(-1, -1, 1)].map((d) =>
    new THREE.Quaternion().setFromUnitVectors(up, d.normalize()),
  );
  const at = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const one = new THREE.Vector3(1, 1, 1);
  const place = new THREE.Matrix4();
  // Fixed pseudo-random numbers, so the pile looks the same on every visit
  const rnd = (n: number) => {
    const s = Math.sin(n * 91.7 + 4.1) * 43758.5453;
    return s - Math.floor(s);
  };
  for (let i = 0; i < COUNT; i++) {
    const layer = i % 3 === 0 ? 1 : 0;
    if (i < 26) {
      const a = Math.PI * (0.42 + (i / 26) * 1.15);
      at.set(Math.cos(a) * (3.1 - layer * 0.55), 0.1 + layer * 0.62, Math.sin(a) * (3.1 - layer * 0.55));
    } else at.set((i - 26) * 0.86 + rnd(i) * 0.4, 0.1 + layer * 0.62, -2.35 + layer * 0.5 - rnd(i + 9) * 0.5);
    turn.setFromEuler(new THREE.Euler(rnd(i + 1) * 6.3, rnd(i + 2) * 6.3, rnd(i + 3) * 6.3));
    legs.forEach((q) => pieces.push(leg.clone().applyMatrix4(place.compose(at, turn.clone().multiply(q), one))));
  }
  add(mergeGeometries(pieces), matte('#77717f', 0.7), 0, 0, 0, wall);

  // Tower
  const tower = new THREE.Group();
  tower.position.set(0, DECK, 0);
  wall.add(tower);
  const profile = [
    [1.5, 0], [1.5, 0.3], [1.28, 0.42], [1.16, 1.2], [1.02, 2.8], [0.92, 4.6], [0.88, 6.1], [0.94, 6.3], [1.36, 6.55], [1.42, 6.62], [1.42, 6.8], [0, 6.8],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  add(new THREE.LatheGeometry(profile, 56), white, 0, 0, 0, tower);
  // Railing round the gallery
  for (const y of [7.12, 7.42]) add(new THREE.TorusGeometry(1.34, 0.025, 8, 60).rotateX(Math.PI / 2), iron, 0, y, 0, tower);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    add(new THREE.CylinderGeometry(0.022, 0.022, 0.64, 6), iron, Math.cos(a) * 1.34, 7.1, Math.sin(a) * 1.34, tower);
  }
  // Lantern room: base, glazing bars, roof with a finial ball and a lightning rod
  add(new THREE.CylinderGeometry(0.74, 0.74, 0.36, 40), white, 0, 6.98, 0, tower);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    add(new THREE.CylinderGeometry(0.03, 0.03, 1.06, 6), iron, Math.cos(a) * 0.7, 7.68, Math.sin(a) * 0.7, tower);
  }
  const roof = [[0.86, 0], [0.86, 0.09], [0.74, 0.2], [0.5, 0.46], [0.16, 0.66], [0.1, 0.8], [0, 0.82]].map(([x, y]) => new THREE.Vector2(x, y));
  add(new THREE.LatheGeometry(roof, 40), iron, 0, 8.2, 0, tower);
  add(new THREE.SphereGeometry(0.13, 20, 14), iron, 0, 9.08, 0, tower);
  add(new THREE.CylinderGeometry(0.014, 0.014, 0.7, 6), iron, 0, 9.5, 0, tower);
  // Door and two windows, facing the visitor
  const door = add(new THREE.BoxGeometry(0.62, 1.25, 0.12), iron, 0.24, 1.0, 1.2, tower);
  door.rotation.set(-0.07, 0.2, 0);
  for (const [y, z] of [[3.3, 1.0], [5.1, 0.91]]) {
    const w = add(new THREE.BoxGeometry(0.26, 0.5, 0.08), iron, 0.2, y, z, tower);
    w.rotation.set(-0.06, 0.2, 0);
  }

  // The light itself and its two slow beams
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 0.86, 24),
    material({}, WORLD_VERT, `varying vec3 vW;varying vec2 vUv;void main(){float r=.8+.2*sin(vUv.y*60.);gl_FragColor=vec4(vec3(1.9,1.5,.95)*r,1.);}`),
  );
  lens.position.y = 7.68;
  tower.add(lens);
  const halo = orb('#ffd79a', 2.6, 0.9);
  halo.position.y = 7.68;
  tower.add(halo);
  const eye = new THREE.Vector3(0, 7.68, 0);
  const beams = [0, 1].map(() => {
    const b = beam('#ffe2b0', 1.1, 0.42, 0.15, 1);
    tower.add(b.mesh);
    return b;
  });

  // One lamp per project
  const bulbs = Array.from({ length: lamps }, (_, i) => {
    const x = FIRST + i * STEP;
    add(new THREE.CylinderGeometry(0.09, 0.13, 0.24, 12), iron, x, DECK + 0.12, 0.62, wall);
    add(new THREE.CylinderGeometry(0.045, 0.06, 2.1, 12), iron, x, DECK + 1.1, 0.62, wall);
    add(new THREE.ConeGeometry(0.3, 0.18, 20), iron, x, DECK + 2.56, 0.62, wall);
    const u = { uOn: { value: 0 } };
    const bulb = add(
      new THREE.SphereGeometry(0.19, 24, 18),
      material(u, WORLD_VERT, `varying vec3 vW;uniform float uOn;void main(){gl_FragColor=vec4(mix(vec3(2.2,1.15,.4),vec3(4.2,2.7,1.2),uOn),1.);}`),
      x, DECK + 2.3, 0.62, wall,
    );
    const glare = orb('#ff9d45', 1.3, 0.7);
    glare.position.copy(bulb.position);
    wall.add(glare);
    // Invisible and larger than the lamp, so it is easy to hit
    const hit = add(new THREE.BoxGeometry(STEP * 0.9, 3.4, 1.2), new THREE.MeshBasicMaterial({ visible: false }), x, DECK + 1.4, 0.62, wall);
    return { on: u.uOn, glare, hit, k: 0 };
  });

  // Gulls
  const wing = new THREE.BufferGeometry();
  wing.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, -0.13, 0.62, 0.17, -0.03, 0, 0, 0.13, 0.62, 0.17, -0.03, 1.25, 0, 0.16, 0, 0, 0.13]), 3));
  wing.computeVertexNormals();
  const feather = matte('#fbf6ef');
  feather.side = THREE.DoubleSide;
  const gulls = Array.from({ length: 6 }, (_, i) => {
    const g = new THREE.Group();
    const l = new THREE.Mesh(wing, feather);
    const r = new THREE.Mesh(wing, feather);
    l.scale.x = -1;
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), feather);
    body.scale.set(0.8, 0.7, 2.6);
    g.add(l, r, body);
    g.scale.setScalar(0.42 + rnd(i) * 0.16);
    group.add(g);
    return { g, l, r, i };
  });

  const over = (f: Frame) => (f.pointed ? bulbs.findIndex((b) => f.ray.intersectObject(b.hit).length > 0) : -1);
  const self: Harbour = {
    group,
    lit: -1,
    hot: (f) => over(f) >= 0,
    act(f, hit) {
      const i = hit ? over(f) : -1;
      if (i >= 0) visit(i);
    },
    update(f) {
      const t = f.calm ? 8 : f.t;
      beams.forEach((b, k) => {
        const a = t * 0.22 + k * Math.PI;
        // Drawn from the far end, because the ribbon fades out at its start
        b.set(at.set(Math.cos(a) * 16, 7.5, Math.sin(a) * 16), eye);
      });
      const mine = f.near > 0.9 ? over(f) : -1;
      bulbs.forEach((b, i) => {
        b.k = damp(b.k, i === mine || i === self.lit ? 1 : 0, 9, f.dt);
        b.on.value = b.k;
        b.glare.material.uniforms.uPower.value = 0.7 + b.k * 1.5;
        b.glare.material.uniforms.uSize.value = 1.3 + b.k * 0.9;
      });
      gulls.forEach(({ g, l, r, i }) => {
        const a = t * (0.13 + rnd(i + 5) * 0.05) + i * 1.3;
        const R = 5 + rnd(i + 7) * 5;
        g.position.set(TOWER.x + 1 + Math.cos(a) * R, 8.6 + rnd(i + 11) * 4 + Math.sin(t * 0.5 + i) * 0.4, -6 + Math.sin(a) * R * 0.6);
        g.rotation.set(0, -a, 0.25);
        // Flap for a moment, then glide
        const flap = Math.sin(t * 7 + i * 2) * 0.5 * Math.max(0, Math.sin(t * 0.6 + i * 1.9)) + 0.12;
        l.rotation.z = -flap;
        r.rotation.z = flap;
      });
    },
  };
  return self;
}
