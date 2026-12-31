import * as THREE from 'three';
import { matte, type Installation } from '../kit';

/** Itoshima, west of Fukuoka: a white gate in the sea and two rocks tied by a rope. */
export function dawn(): Installation {
  const group = new THREE.Group();
  const wood = matte('#f4efe8');
  const gate = new THREE.Group();
  const post = (x: number) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.34, 8.6, 28), wood);
    m.position.set(x, 3.7, 0);
    m.rotation.z = x > 0 ? 0.035 : -0.035;
    m.rotation.z *= 1;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.9, 28), wood);
    foot.position.set(x * 1.03, 0.2, 0);
    gate.add(m, foot);
  };
  post(-3);
  post(3);
  const bar = (len: number, h: number, d: number, y: number, lift: number) => {
    const g = new THREE.BoxGeometry(len, h, d, 40, 1, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = Math.abs(p.getX(i)) / (len / 2);
      p.setY(i, p.getY(i) + lift * k * k * k);
      if (p.getY(i) > 0) p.setX(i, p.getX(i) * (1 + 0.035));
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, wood);
    m.position.y = y;
    gate.add(m);
  };
  bar(9.6, 0.42, 0.72, 8.35, 0.5);
  bar(8.7, 0.34, 0.5, 7.98, 0.45);
  bar(7.7, 0.44, 0.3, 6.35, 0);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.15, 0.26), wood);
  plate.position.y = 7.15;
  gate.add(plate);
  group.add(gate);

  const stone = matte('#4a4550', 1.1);
  const rock = (r: number, sx: number, sy: number, x: number, z: number, s: number) => {
    const g = new THREE.IcosahedronGeometry(r, 24);
    const p = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = v.clone().normalize();
      let d = 0;
      for (const [f, a] of [[1.4, 0.24], [3.1, 0.12], [6.7, 0.055], [13, 0.025]]) {
        d += a * (Math.sin(n.x * f * 2 + s) * Math.cos(n.y * f * 1.7 + s * 2) + Math.abs(Math.sin(n.z * f * 2.3 + n.x * f + s)) - 0.5);
      }
      v.addScaledVector(n, d * r);
      p.setXYZ(i, v.x * sx, v.y * sy, v.z);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, stone);
    m.position.set(x, r * 0.15, z);
    group.add(m);
  };
  rock(3.4, 0.92, 1.75, 9.2, -20, 1);
  rock(2.2, 0.95, 1.65, 17, -19, 4);
  const rope = new THREE.CatmullRomCurve3([
    new THREE.Vector3(10.4, 5.4, -18.6),
    new THREE.Vector3(12, 4.3, -18.2),
    new THREE.Vector3(14, 3.5, -18),
    new THREE.Vector3(16.2, 3.6, -18),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(rope, 60, 0.17, 10), matte('#e6d6b4', 0.6)));
  return { group, update() {} };
}
