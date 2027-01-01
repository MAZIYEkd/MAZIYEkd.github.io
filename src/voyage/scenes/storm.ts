import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DISPLAY, WORLD_VERT, bokeh, clamp01, damp, glow, material, sign, type Installation } from '../kit';
import type { LOG } from '../content';
import data from '../data/warnings.json';

/**
 * The warnings in force in Fukuoka Prefecture from 26 December 2026 to 1 January 2027, replayed
 * from JMA's telegrams by fukuoka-warning-guide. Each step is [Japan time, one digit for each
 * municipality]: 0 nothing, 1 advisory, 2 warning. Outlines are simplified from the map data of
 * JMA's warning page, in units of 100 m.
 * Source: Japan Meteorological Agency, processed.
 */
const SCALE = 0.0088;
/** How far the map leans back, in radians. */
const LEAN = 0.68;
const STEPS = data.steps as [string, string][];
const COUNT = data.codes.length;
const PEAK = STEPS.findIndex(([, l]) => l.includes('2'));
const NAMES: [string, number, number][] = [
  ['福岡市', -28, 7],
  ['北九州市', 16, 38],
  ['久留米市', -18, -22],
];

function text(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = Math.round((1024 * h) / w);
  const x = c.getContext('2d')!;
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  const u = { uMap: { value: tex }, uOn: { value: 0 }, uInk: { value: new THREE.Color('#f7faff') } };
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    material(u, WORLD_VERT, `varying vec2 vUv;varying vec3 vW;uniform sampler2D uMap;uniform vec3 uInk;uniform float uOn;void main(){float a=texture2D(uMap,vUv).a*uOn;gl_FragColor=vec4(mix(uFog,uInk,fogT(vW)),a);}`, {
      transparent: true,
      depthWrite: false,
      depthTest: false,
    }),
  );
  mesh.renderOrder = 5;
  return {
    mesh,
    u,
    write(s: string, font: string) {
      x.clearRect(0, 0, c.width, c.height);
      x.fillStyle = '#fff';
      x.font = font;
      x.textBaseline = 'middle';
      x.fillText(s, 12, c.height / 2 + 4);
      tex.needsUpdate = true;
    },
  };
}

/** Fukuoka's 60 municipalities as slabs of glass. They rise and change colour with the warnings. */
export function storm(say: (k: keyof typeof LOG) => void): Installation {
  const group = new THREE.Group();
  const title = sign('WARNING', 34);
  title.position.z = -16;
  title.material.uniforms.uTint.value.set('#6f7da8');
  group.add(title);
  group.add(bokeh(['#dfe8ff', '#9fb4ff', '#ffffff', '#ffe066'], 620, [15, 9, 9]));

  const map = new THREE.Group();
  map.position.set(0.4, 4.7, 0);
  group.add(map);

  const solids: THREE.BufferGeometry[] = [];
  const line: number[] = [];
  const lineId: number[] = [];
  data.shapes.forEach((polys, id) => {
    for (const p of polys) {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i < p.length; i += 2) pts.push(new THREE.Vector2(p[i] * SCALE, p[i + 1] * SCALE));
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 1, bevelEnabled: false });
      g.setAttribute('id', new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count).fill(id), 1));
      solids.push(g);
      pts.forEach((a, i) => {
        const b = pts[(i + 1) % pts.length];
        line.push(a.x, a.y, 1, b.x, b.y, 1);
        lineId.push(id, id);
      });
    }
  });
  const levels = new Float32Array(COUNT);
  const u = { uLevel: { value: levels }, uShow: { value: 0 }, uFlash: { value: 0 }, uUp: { value: new THREE.Vector3(0, 0, 1) } };
  // What decides height and colour is the level, so both shaders read it the same way
  const HEAD = /* glsl */ `attribute float id;uniform float uLevel[${COUNT}];uniform float uShow;varying float vL;varying vec3 vW,vN;
    vec3 lift(vec3 p,float l){float s=smoothstep(0.,1.,clamp(uShow*1.9-length(p.xy)*.14,0.,1.));return vec3(p.xy,p.z*(.16+l*.34+max(0.,l-1.)*.5)*s-(1.-s)*1.5);}`;
  const TINT = `vec3 tint(float l){return l<1.?mix(vec3(.16,.26,.42),vec3(1.,.86,.12),l):mix(vec3(1.,.86,.12),vec3(1.,.13,.05),clamp(l-1.,0.,1.));}`;
  const slabs = new THREE.Mesh(
    mergeGeometries(solids),
    material(
      u,
      `${HEAD}void main(){vL=uLevel[int(id+.5)];vec4 w=modelMatrix*vec4(lift(position,vL),1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
      /* glsl */ `varying float vL;varying vec3 vW,vN;uniform vec3 uTop,uDisc,uDiscDir;uniform vec3 uUp;uniform float uFlash,uShow;${TINT}
      void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);float c=abs(dot(n,v));vec3 r=reflect(-v,n);
        vec3 k=mix(uFog*.7,uTop,smoothstep(-.2,.6,r.y))*.6+uDisc*pow(max(0.,dot(r,uDiscDir)),12.)*.5;
        vec3 t=tint(vL);float on=clamp(vL,0.,1.);
        float warn=clamp(vL-1.,0.,1.);float side=1.-abs(dot(n,uUp));
        k=k*mix(1.,.55,warn)+t*(.07+on*mix(.10,.34,side)+warn*(.30+uFlash*.7))+film(c+noise(vW.xy*.9)*.3,.1)*pow(1.-c,2.)*.35;
        gl_FragColor=vec4(mix(uFog,k,fogT(vW)),1.);}`,
      { side: THREE.DoubleSide },
    ),
  );
  slabs.frustumCulled = false;
  map.add(slabs);

  const rims = new THREE.BufferGeometry();
  rims.setAttribute('position', new THREE.Float32BufferAttribute(line, 3));
  rims.setAttribute('id', new THREE.Float32BufferAttribute(lineId, 1));
  const rimMesh = new THREE.LineSegments(
    rims,
    material(
      u,
      `${HEAD}void main(){vL=uLevel[int(id+.5)];vec3 p=lift(position,vL);p.z+=.012;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=vec3(0.);gl_Position=projectionMatrix*viewMatrix*w;}`,
      `varying float vL;varying vec3 vW,vN;uniform float uShow,uFlash;${TINT}void main(){gl_FragColor=vec4((tint(vL)+.12)*(.55+vL*.35+uFlash*max(0.,vL-1.))*uShow*fogT(vW),1.);}`,
      glow,
    ),
  );
  rimMesh.frustumCulled = false;
  map.add(rimMesh);

  const names = NAMES.map(([name, x, y]) => {
    const l = text(2.9, 0.58);
    l.write(name, `700 132px "Hiragino Sans", "Yu Gothic", "Noto Sans JP", sans-serif`);
    l.mesh.position.set(x * 10 * SCALE + 0.9, y * 10 * SCALE, 1.5);
    l.mesh.rotation.x = LEAN;
    map.add(l.mesh);
    return l;
  });
  const clock = text(6.4, 0.95);
  clock.mesh.position.set(-1.5, 9.35, 0);
  group.add(clock.mesh);

  let step = STEPS.length - 1;
  let wait = Infinity;
  let flash = 0;
  let near = 0;
  const show = (i: number) => {
    step = i;
    const [when] = STEPS[i];
    clock.write(`${+when.slice(5, 7)}/${+when.slice(8, 10)}  ${when.slice(11)}`, `800 118px ${DISPLAY}`);
    wait = i === PEAK ? 3.4 : i === STEPS.length - 1 ? Infinity : 1;
    if (i === PEAK) {
      flash = 1;
      if (near > 0.4) say('stormPeak');
    } else if (i === PEAK + 1 && near > 0.4) say('stormEnd');
  };
  show(step);

  const area = new THREE.Box3(new THREE.Vector3(-5.2, 0.8, -4), new THREE.Vector3(5.6, 8.6, 4));
  const world = new THREE.Box3();
  const hit3 = new THREE.Vector3();
  return {
    group,
    hot: (f) => f.ray.ray.intersectBox(world.copy(area).translate(group.position), hit3) !== null,
    act(f, hit) {
      if (hit && !this.hot!(f)) return;
      // A replay that is running is left to finish
      if (wait !== Infinity) return;
      show(0);
      say('stormStart');
    },
    update(f) {
      title.material.uniforms.uShow.value = f.near;
      title.material.uniforms.uTear.value = f.speed;
      u.uShow.value = damp(u.uShow.value, clamp01(f.near * 1.4), 1.8, f.dt);
      near = f.near;
      if ((wait -= f.dt) < 0) show(step + 1);
      flash = damp(flash, 0, 0.9, f.dt);
      u.uFlash.value = flash * (0.6 + 0.4 * Math.sin(f.t * 9));
      const now = STEPS[step][1];
      for (let i = 0; i < COUNT; i++) levels[i] = damp(levels[i], +now[i], 2.2 + (i % 7) * 0.45, f.dt);
      const on = clamp01(u.uShow.value * 1.6 - 0.6);
      for (const l of names) l.u.uOn.value = on * 0.9;
      clock.u.uOn.value = on;
      map.rotation.set(-LEAN - f.mouse.y * 0.05, f.mouse.x * 0.1, 0.02);
      // The direction the slabs grow in, for telling their tops from their sides
      u.uUp.value.set(0, 0, 1).applyEuler(map.rotation);
    },
  };
}
