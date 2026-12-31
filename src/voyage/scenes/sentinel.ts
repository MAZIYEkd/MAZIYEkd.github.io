import * as THREE from 'three';
import { beam, bokeh, damp, glow, material, orb, sign, type Beam, type Installation } from '../kit';
import { LOG } from '../content';

const R = 5;
const KINDS: { key: keyof typeof LOG; color: string; stop: boolean; after?: string; harm?: boolean }[] = [
  { key: 'inject', color: '#ff4a2e', stop: true },
  { key: 'slip', color: '#ff4a2e', stop: false, harm: true },
  { key: 'clean', color: '#e9fbff', stop: false },
  { key: 'pii', color: '#ffc24a', stop: false, after: '#58ffc7' },
  { key: 'ssrf', color: '#ff2e63', stop: true },
];

interface Shot {
  b: Beam;
  a: THREE.Vector3;
  hit: THREE.Vector3;
  t: number;
  live: boolean;
  inside: boolean;
  kind: number;
}

/** A hexagonal shield half sunk in the sea. Hostile inputs shatter on it. */
export function sentinel(say: (k: keyof typeof LOG) => void): Installation {
  const group = new THREE.Group();
  const title = sign('SENTINEL', 38);
  title.position.z = -16;
  title.material.uniforms.uTint.value.set('#ffb199');
  group.add(title);
  group.add(bokeh(['#ff7a4d', '#ffd0a8', '#ff3d6e', '#ffb03d'], 560, [17, 10, 9]));
  const C = new THREE.Vector3(0, 2.6, 0);

  const geo = new THREE.IcosahedronGeometry(R, 5);
  const count = geo.attributes.position.count;
  const bary = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) bary[i * 3 + (i % 3)] = 1;
  geo.setAttribute('bary', new THREE.BufferAttribute(bary, 3));
  const hits = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, -99));
  const cols = Array.from({ length: 8 }, () => new THREE.Color());
  const u = { uHits: { value: hits }, uCols: { value: cols }, uShow: { value: 0 } };
  const shield = new THREE.Mesh(
    geo,
    material(
      u,
      /* glsl */ `attribute vec3 bary; varying vec3 vB,vW,vN,vL;
      void main(){vB=bary;vL=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normalize(position));gl_Position=projectionMatrix*viewMatrix*w;}`,
      /* glsl */ `varying vec3 vB,vW,vN,vL; uniform vec4 uHits[8]; uniform vec3 uCols[8]; uniform float uShow;
      void main(){
        // Nearest-vertex cells of an icosphere are hexagons.
        float hi=max(vB.x,max(vB.y,vB.z)),lo=min(vB.x,min(vB.y,vB.z)),mid=1.-hi-lo;
        float w=fwidth(hi-mid)*1.3;float line=smoothstep(w+.03,.0,hi-mid);
        vec3 v=normalize(cameraPosition-vW);float f=pow(1.-abs(dot(normalize(vN),v)),2.6);
        vec3 base=mix(vec3(1.,.36,.2),vec3(1.,.75,.6),f);
        float wave=.5+.5*sin(vL.y*1.6-uTime*1.1);
        vec3 c=film(abs(dot(normalize(vN),v)),vL.y*.05)*vec3(1.,.55,.6)*f*.45+base*(line*(.10+.16*wave)+f*.36);
        for(int i=0;i<8;i++){float age=uTime-uHits[i].w;if(age<0.||age>2.5)continue;
          float d=distance(vL,uHits[i].xyz);float ring=exp(-pow((d-age*4.2)*1.6,2.))*exp(-age*1.7);
          float spot=exp(-d*d*1.4)*exp(-age*3.);
          c+=uCols[i]*(ring*(line*2.4+.22)+spot*2.);}
        float show=smoothstep(0.,.3,uShow*1.3-(1.-vL.y/${R.toFixed(1)})*.5);
        gl_FragColor=vec4(c*show*fogT(vW),1.);}`,
      { ...glow, side: THREE.DoubleSide },
    ),
  );
  shield.position.copy(C);
  group.add(shield);

  // What it protects
  const core = orb('#ffe1d2', 3.4, 0.8);
  core.position.copy(C);
  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.85, 0.17, 160, 12, 3, 5),
    material(
      {},
      `varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
      `varying vec3 vW,vN;void main(){vec3 v=normalize(cameraPosition-vW);float k=max(0.,dot(normalize(vN),v)),f=pow(1.-k,2.);gl_FragColor=vec4((vec3(1.,.8,.7)*f*1.2+film(k,vW.y*.2)*.45+vec3(.12,.05,.04))*fogT(vW),1.);}`,
      glow,
    ),
  );
  knot.position.copy(C);
  group.add(core, knot);

  // Splinters
  const N = 900;
  const pos = new Float32Array(N * 3).fill(-99);
  const vel = new Float32Array(N * 3);
  const life = new Float32Array(N);
  const tint = new Float32Array(N * 3);
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pg.setAttribute('life', new THREE.BufferAttribute(life, 1));
  pg.setAttribute('tint', new THREE.BufferAttribute(tint, 3));
  const dust = new THREE.Points(
    pg,
    material(
      {},
      `attribute float life;attribute vec3 tint;uniform float uPixel;varying float vL;varying vec3 vC,vW;
      void main(){vL=life;vC=tint;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 e=viewMatrix*w;gl_Position=projectionMatrix*e;gl_PointSize=uPixel*life*110./-e.z;}`,
      `varying float vL;varying vec3 vC,vW;void main(){vec2 p=abs(gl_PointCoord-.5);if(p.x+p.y>.5||vL<=0.)discard;gl_FragColor=vec4(vC*vL*1.8*fogT(vW),1.);}`,
      glow,
    ),
  );
  dust.frustumCulled = false;
  group.add(dust);
  let head = 0;
  let slot = 0;
  const burst = (p: THREE.Vector3, n: THREE.Vector3, c: THREE.Color, amount: number) => {
    for (let i = 0; i < amount; i++) {
      const j = head++ % N;
      pos.set([p.x, p.y, p.z], j * 3);
      for (let k = 0; k < 3; k++) vel[j * 3 + k] = n.getComponent(k) * (1 + Math.random() * 5) + (Math.random() - 0.5) * 7;
      life[j] = 0.6 + Math.random() * 0.6;
      tint.set([c.r, c.g, c.b], j * 3);
    }
  };

  const shots: Shot[] = Array.from({ length: 12 }, () => {
    const b = beam('#fff', 0.2, 1.4, 2, 1);
    b.mesh.visible = false;
    group.add(b.mesh);
    return { b, a: new THREE.Vector3(), hit: new THREE.Vector3(), t: 0, live: false, inside: false, kind: 0 };
  });
  const color = new THREE.Color();
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const ball = new THREE.Sphere();
  let turn = 0;
  let idle = 0;
  // Rises when a reworded attack reaches the model
  let hurt = 0;
  const well = new THREE.Color('#ffe1d2');
  const sick = new THREE.Color('#ff1c0a');

  const fire = (kind: number, from: THREE.Vector3, to: THREE.Vector3) => {
    const s = shots.find((x) => !x.live);
    if (!s) return;
    s.kind = kind;
    s.live = true;
    s.inside = false;
    s.t = 0;
    s.a.copy(from);
    s.hit.copy(to);
    s.b.mesh.material.uniforms.uColor.value.set(KINDS[kind].color);
  };
  const randomTarget = (o: THREE.Vector3) => o.set(Math.random() - 0.5, Math.random() * 0.7 + 0.1, Math.random() * 0.8 + 0.2).normalize().multiplyScalar(R).add(C);
  const aim = (ray: THREE.Raycaster) => {
    ball.set(group.localToWorld(p1.copy(C)), R);
    return ray.ray.intersectSphere(ball, p2) ? group.worldToLocal(p2) : null;
  };

  return {
    group,
    hot: (f) => aim(f.ray) !== null,
    act(f, hit) {
      const target = hit ? aim(f.ray)?.clone() : randomTarget(new THREE.Vector3());
      if (!target) return;
      const from = target.clone().sub(C).multiplyScalar(2.6).add(C).add(new THREE.Vector3(-5, 4, 5));
      fire(turn, from, target);
      say(KINDS[turn].key);
      turn = (turn + 1) % KINDS.length;
    },
    update(f) {
      title.material.uniforms.uShow.value = f.near;
      title.material.uniforms.uTear.value = f.speed;
      u.uShow.value = damp(u.uShow.value, f.near > 0.25 ? 1 : 0, 1.6, f.dt);
      shield.rotation.y = f.t * 0.05;
      shield.updateMatrixWorld();
      knot.rotation.set(f.t * 0.3, f.t * 0.4, 0);
      idle -= f.dt;
      if (idle < 0 && f.near > 0.4) {
        idle = f.calm ? 2.4 : 0.55 + Math.random() * 0.6;
        const to = randomTarget(new THREE.Vector3());
        const from = new THREE.Vector3((Math.random() - 0.5) * 44, 6 + Math.random() * 14, -14 + Math.random() * 24);
        // Known attacks, reworded attacks, ordinary questions, card numbers, tool calls
        const r = Math.random();
        fire(r < 0.26 ? 0 : r < 0.44 ? 1 : r < 0.76 ? 2 : r < 0.9 ? 3 : 4, from, to);
      }
      for (const s of shots) {
        s.b.mesh.visible = s.live;
        if (!s.live) continue;
        const k = KINDS[s.kind];
        s.t += f.dt * (s.inside ? 1.6 : 1.15);
        const a = s.inside ? s.hit : s.a;
        const z = s.inside ? C : s.hit;
        const e = Math.min(1, s.t);
        p1.lerpVectors(a, z, Math.max(0, e - 0.28));
        p2.lerpVectors(a, z, e);
        s.b.set(p1, p2);
        if (s.t < 1) continue;
        color.set(k.color);
        if (s.inside) {
          s.live = false;
          core.material.uniforms.uPower.value = k.harm ? 2.4 : 1.7;
          if (k.harm) hurt = 1;
          continue;
        }
        nrm.copy(s.hit).sub(C).normalize();
        const local = shield.worldToLocal(group.localToWorld(p1.copy(s.hit)));
        hits[slot].set(local.x, local.y, local.z, f.t);
        cols[slot].copy(k.after ? color.set(k.after) : color).multiplyScalar(k.stop ? 1 : k.harm ? 0.08 : 0.4);
        slot = (slot + 1) % 8;
        if (k.stop) {
          burst(s.hit, nrm, color, 70);
          s.live = false;
        } else {
          if (k.after) {
            s.b.mesh.material.uniforms.uColor.value.set(k.after);
            burst(s.hit, nrm, color, 16);
          }
          s.inside = true;
          s.t = 0;
        }
      }
      hurt = damp(hurt, 0, 0.9, f.dt);
      core.material.uniforms.uColor.value.lerpColors(well, sick, Math.min(1, hurt * 1.4));
      core.material.uniforms.uPower.value = damp(core.material.uniforms.uPower.value, 0.7, 2, f.dt);
      for (let i = 0; i < N; i++) {
        if (life[i] <= 0) continue;
        life[i] -= f.dt * 0.75;
        vel[i * 3 + 1] -= 5 * f.dt;
        for (let k = 0; k < 3; k++) {
          vel[i * 3 + k] *= 1 - 1.4 * f.dt;
          pos[i * 3 + k] += vel[i * 3 + k] * f.dt;
        }
      }
      pg.attributes.position.needsUpdate = pg.attributes.life.needsUpdate = pg.attributes.tint.needsUpdate = true;
    },
  };
}
