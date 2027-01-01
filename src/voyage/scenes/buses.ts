import * as THREE from 'three';
import { DISPLAY, WORLD_VERT, bokeh, clamp01, damp, glow, material, sign, type Installation } from '../kit';
import type { LOG } from '../content';
import data from '../data/buses.json';

/**
 * Real runs of Kumamoto's four bus operators, as recorded by kumamoto-bus-ontime.
 * data/buses.json: `stops` holds x, y in units of 10 m from the city centre. Each trip is a list of
 * [stop, seconds since the previous stop was due, seconds late].
 * Bus data: 九州産交バス, 熊本都市バス, 熊本電鉄バス, 熊本バス, CC BY 4.0.
 */
const KM = 0.86;
/** How far the map leans back, in radians. */
const LEAN = 0.66;
/** World height for one minute of delay. */
const MINUTE = 0.3;
/** Seconds of the afternoon that pass in one second here. */
const PACE = 70;
const TAIL = 7;
/** Names on the map, in km from the centre. */
const PLACES: [string, number, number][] = [
  ['桜町', -0.02, -0.09],
  ['熊本駅', -1.3, -1.17],
  ['上熊本', -0.37, 1.84],
  ['健軍', 5.04, -2.43],
];

interface Run {
  at: Float32Array;
  x: Float32Array;
  y: Float32Array;
  late: Float32Array;
}

function decode() {
  const runs: Run[] = [];
  const links = new Map<string, number>();
  for (const t of data.trips) {
    const n = t.length / 3;
    const run: Run = { at: new Float32Array(n), x: new Float32Array(n), y: new Float32Array(n), late: new Float32Array(n) };
    let due = 0;
    let last = -1;
    for (let i = 0; i < n; i++) {
      const s = t[i * 3];
      due += t[i * 3 + 1];
      run.late[i] = t[i * 3 + 2] / 60;
      // Two stops can carry the same minute in the timetable; time must still run forward
      run.at[i] = Math.max(due + t[i * 3 + 2], i ? run.at[i - 1] + 1 : -1e9);
      run.x[i] = (data.stops[s * 2] / 100) * KM;
      run.y[i] = (data.stops[s * 2 + 1] / 100) * KM;
      if (last >= 0 && last !== s) {
        const k = last < s ? `${last},${s}` : `${s},${last}`;
        links.set(k, (links.get(k) ?? 0) + 1);
      }
      last = s;
    }
    runs.push(run);
  }
  return { runs, links };
}

function label(text: string, size: number) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const x = c.getContext('2d')!;
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  const u = { uMap: { value: tex }, uOn: { value: 0 } };
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(size * 4, size),
    material(u, WORLD_VERT, `varying vec2 vUv;varying vec3 vW;uniform sampler2D uMap;uniform float uOn;void main(){float a=texture2D(uMap,vUv).a*uOn;gl_FragColor=vec4(mix(uFog,vec3(1.,.95,.88),fogT(vW)),a);}`, {
      transparent: true,
      depthWrite: false,
    }),
  );
  const write = (s: string, font: string) => {
    x.clearRect(0, 0, 512, 128);
    x.fillStyle = '#fff';
    x.font = font;
    x.textBaseline = 'middle';
    x.fillText(s, 6, 66);
    tex.needsUpdate = true;
  };
  write(text, `600 74px "Hiragino Sans", "Yu Gothic", "Noto Sans JP", sans-serif`);
  return { mesh, u, write };
}

/** An afternoon of buses over a map of Kumamoto. The later a bus, the higher it floats. */
export function buses(say: (k: keyof typeof LOG) => void): Installation {
  const { runs, links } = decode();
  const group = new THREE.Group();
  const title = sign('ON TIME?', 34);
  title.position.z = -16;
  title.material.uniforms.uTint.value.set('#8f6a58');
  group.add(title);
  group.add(bokeh(['#ffb36b', '#ff7a5c', '#ffe3bd', '#8fd0ff'], 420, [15, 9, 9]));

  // The map lies tilted towards the visitor; z points away from it, which is where delay goes
  const map = new THREE.Group();
  map.position.set(-0.2, 4.5, 0);
  group.add(map);

  const ribbon = new Float32Array(links.size * 18);
  const weight = new Float32Array(links.size * 6);
  const across = new Float32Array(links.size * 6);
  let q = 0;
  for (const [k, n] of links) {
    const [a, b] = k.split(',').map(Number);
    const ax = (data.stops[a * 2] / 100) * KM;
    const ay = (data.stops[a * 2 + 1] / 100) * KM;
    const bx = (data.stops[b * 2] / 100) * KM;
    const by = (data.stops[b * 2 + 1] / 100) * KM;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const w = 0.045 + Math.min(n, 30) * 0.0022;
    const nx = (-(by - ay) / l) * w;
    const ny = ((bx - ax) / l) * w;
    ribbon.set([ax + nx, ay + ny, 0, ax - nx, ay - ny, 0, bx + nx, by + ny, 0, bx + nx, by + ny, 0, ax - nx, ay - ny, 0, bx - nx, by - ny, 0], q * 18);
    weight.fill(0.32 + Math.min(n, 24) / 30, q * 6, q * 6 + 6);
    across.set([1, -1, 1, 1, -1, -1], q * 6);
    q++;
  }
  const roads = new THREE.BufferGeometry();
  roads.setAttribute('position', new THREE.BufferAttribute(ribbon, 3));
  roads.setAttribute('weight', new THREE.BufferAttribute(weight, 1));
  roads.setAttribute('across', new THREE.BufferAttribute(across, 1));
  const roadU = { uShow: { value: 0 }, uDim: { value: 1 } };
  const roadMesh = new THREE.Mesh(
    roads,
    material(
      roadU,
      `attribute float weight,across;varying float vK,vA,vR;varying vec3 vW;void main(){vK=weight;vA=across;vR=length(position.xy);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      /* glsl */ `varying float vK,vA,vR;varying vec3 vW;uniform float uShow,uDim;
      void main(){float on=smoothstep(vR-1.2,vR+.4,uShow*11.);float front=exp(-pow((uShow*11.-vR)*1.3,2.))*step(uShow,.985);
        vec3 c=mix(vec3(.24,.36,.62),vec3(.86,.62,.46),vK);
        gl_FragColor=vec4(c*(exp(-vA*vA*3.)*(.25+vK)*1.15*uDim+front*1.2)*on*fogT(vW),1.);}`,
      { ...glow, side: THREE.DoubleSide },
    ),
  );
  roadMesh.frustumCulled = false;
  map.add(roadMesh);

  // Lights with a short tail, and under each light a stalk down to the street
  const N = runs.length * TAIL;
  const pos = new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const info = new THREE.BufferAttribute(new Float32Array(N * 2), 2).setUsage(THREE.DynamicDrawUsage);
  const dots = new THREE.BufferGeometry();
  dots.setAttribute('position', pos);
  dots.setAttribute('info', info);
  const TINT = /* glsl */ `vec3 tint(float m){return m<1.?mix(vec3(.45,.86,1.),vec3(1.,.93,.78),m):mix(mix(vec3(1.,.93,.78),vec3(1.,.66,.22),clamp((m-1.)/3.,0.,1.)),vec3(1.,.16,.08),smoothstep(3.6,5.2,m));}`;
  const busU = { uOnly: { value: 0 }, uShow: { value: 0 } };
  const lights = new THREE.Points(
    dots,
    material(
      busU,
      /* glsl */ `attribute vec2 info;uniform float uPixel,uOnly;varying vec3 vC,vW;${TINT}
      void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 e=viewMatrix*w;gl_Position=projectionMatrix*e;
        float late=smoothstep(4.6,5.,info.y);float keep=mix(1.,mix(.05,1.8,late),uOnly);
        vC=tint(info.y)*info.x*keep*mix(1.,1.5,late);
        gl_PointSize=uPixel*1080.*mix(.13,.34,info.x)*mix(1.,1.35,late)*mix(1.,mix(.8,1.3,late),uOnly)/-e.z*step(.001,info.x);}`,
      `varying vec3 vC,vW;uniform float uShow;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*9.)*1.6+exp(-r*r*3.)*.28*smoothstep(1.,.6,r);gl_FragColor=vec4(vC*a*uShow*fogT(vW),1.);}`,
      glow,
    ),
  );
  lights.frustumCulled = false;
  map.add(lights);

  const sp = new THREE.BufferAttribute(new Float32Array(runs.length * 6), 3).setUsage(THREE.DynamicDrawUsage);
  const sl = new THREE.BufferAttribute(new Float32Array(runs.length * 4), 2).setUsage(THREE.DynamicDrawUsage);
  const stalks = new THREE.BufferGeometry();
  stalks.setAttribute('position', sp);
  stalks.setAttribute('info', sl);
  const stalkMesh = new THREE.LineSegments(
    stalks,
    material(
      busU,
      `attribute vec2 info;uniform float uOnly;varying vec3 vC,vW;${TINT}void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;float late=smoothstep(4.6,5.,info.y);vC=tint(info.y)*info.x*mix(1.,mix(.04,1.8,late),uOnly);gl_Position=projectionMatrix*viewMatrix*w;}`,
      `varying vec3 vC,vW;uniform float uShow;void main(){gl_FragColor=vec4(vC*uShow*fogT(vW),1.);}`,
      glow,
    ),
  );
  stalkMesh.frustumCulled = false;
  map.add(stalkMesh);

  const names = PLACES.map(([name, x, y]) => {
    const l = label(name, 0.52);
    l.mesh.position.set(x * KM + 1.2, y * KM - 0.2, 0.3);
    // Upright, although the map lies back
    l.mesh.rotation.x = LEAN;
    map.add(l.mesh);
    return l;
  });
  const clock = label('', 1.7);
  clock.mesh.position.set(0.4, 9.0, -1);
  group.add(clock.mesh);

  const end = data.seconds - 60;
  let now = 300;
  let shown = -1;
  let only = false;
  const cursor = new Int32Array(runs.length);
  const at = { x: 0, y: 0, late: 0 };
  /** Where the bus was at a moment, or false if it was not in the city. */
  function where(r: number, t: number): boolean {
    const run = runs[r];
    const n = run.at.length;
    if (t < run.at[0] || t > run.at[n - 1]) return false;
    let i = Math.min(cursor[r], n - 2);
    while (i > 0 && run.at[i] > t) i--;
    while (i < n - 2 && run.at[i + 1] < t) i++;
    const f = (t - run.at[i]) / (run.at[i + 1] - run.at[i]);
    at.x = run.x[i] + (run.x[i + 1] - run.x[i]) * f;
    at.y = run.y[i] + (run.y[i + 1] - run.y[i]) * f;
    at.late = run.late[i] + (run.late[i + 1] - run.late[i]) * f;
    cursor[r] = i;
    return true;
  }

  const area = new THREE.Box3(new THREE.Vector3(-7.6, 0.8, -4.5), new THREE.Vector3(7.6, 7.6, 4.5));
  const world = new THREE.Box3();
  const hit3 = new THREE.Vector3();
  return {
    group,
    hot: (f) => f.ray.ray.intersectBox(world.copy(area).translate(group.position), hit3) !== null,
    act(f, hit) {
      if (hit && !this.hot!(f)) return;
      only = !only;
      say(only ? 'busLate' : 'busAll');
    },
    update(f) {
      title.material.uniforms.uShow.value = f.near;
      title.material.uniforms.uTear.value = f.speed;
      now += f.dt * PACE;
      if (now > end) now = 300;
      for (let r = 0; r < runs.length; r++) {
        for (let k = 0; k < TAIL; k++) {
          const j = r * TAIL + k;
          const on = where(r, now - k * 16);
          const z = on ? Math.max(at.late, 0) * MINUTE : 0;
          pos.setXYZ(j, at.x, at.y, z);
          info.setXY(j, on ? Math.pow(1 - k / TAIL, 1.7) : 0, at.late);
          if (k === 0) {
            sp.setXYZ(r * 2, at.x, at.y, 0);
            sp.setXYZ(r * 2 + 1, at.x, at.y, z);
            sl.setXY(r * 2, on ? 0.12 : 0, at.late);
            sl.setXY(r * 2 + 1, on ? 0.75 : 0, at.late);
          }
        }
      }
      for (const a of [pos, info, sp, sl]) a.needsUpdate = true;
      const minute = Math.floor((data.from + now) / 60);
      if (minute !== shown) {
        shown = minute;
        // Japan time, whatever the visitor's clock says
        const m = (minute + 540) % 1440;
        clock.write(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, `800 104px ${DISPLAY}`);
      }
      busU.uOnly.value = damp(busU.uOnly.value, only ? 1 : 0, 3, f.dt);
      roadU.uDim.value = 1 - busU.uOnly.value * 0.45;
      roadU.uShow.value = damp(roadU.uShow.value, clamp01(f.near * 1.4), 1.6, f.dt);
      busU.uShow.value = clamp01(roadU.uShow.value * 1.6 - 0.6);
      for (const l of names) l.u.uOn.value = busU.uShow.value * 0.72;
      clock.u.uOn.value = busU.uShow.value * 0.95;
      map.rotation.set(-LEAN - f.mouse.y * 0.05, 0, 0.04 + f.mouse.x * 0.06);
    },
  };
}
