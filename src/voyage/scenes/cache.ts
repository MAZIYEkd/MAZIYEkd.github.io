import * as THREE from 'three';
import { DISPLAY, bokeh, clamp01, damp, material, orb, sign, type Installation } from '../kit';
import type { LOG } from '../content';

/**
 * KV-cache bytes per token for the shape of DeepSeek-V3 (61 layers, BF16).
 * Same formulas as kv-lab; checked in evidence/kv_lab/results.json.
 */
const LAYERS = 61;
const FULL = 2 * LAYERS * 128 * 128 * 2; // 128 separate heads x 128 dims, hypothetical
const SHARED = 2 * LAYERS * 8 * 128 * 2; // 8 shared heads x 128 dims, hypothetical
const MLA = (512 + 64) * LAYERS * 2; // what the model does
const CUBE = MLA / 30; // bytes in one cube, 2,342.4
const kib = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(2)} MiB` : `${(b / 1024).toFixed(b < 102400 ? 1 : 0)} KiB`);
const MODES: { key: keyof typeof LOG; bytes: number }[] = [
  { key: 'kvFull', bytes: FULL },
  { key: 'kvShared', bytes: SHARED },
  { key: 'kvMla', bytes: MLA },
];
const TOTAL = Math.round(FULL / CUBE);
const STEP = 0.6;

/** Slots of a compact block of n cubes, nearest to the middle first. */
function pack(n: number): THREE.Vector3[] {
  const nx = Math.ceil(Math.cbrt(n * 3.4));
  const ny = Math.ceil(Math.cbrt(n / 1.9));
  const nz = Math.ceil(n / (nx * ny));
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) {
    const x = i % nx;
    const y = Math.floor(i / nx) % ny;
    const z = Math.floor(i / (nx * ny));
    out.push(new THREE.Vector3((x - (nx - 1) / 2) * STEP, (y - (ny - 1) / 2) * STEP, ((nz - 1) / 2 - z) * STEP));
  }
  return out;
}

/** One token's KV cache as a block of cubes. Switch the attention design and most of it falls into the sea. */
export function cache(say: (k: keyof typeof LOG) => void, small: boolean): Installation {
  const group = new THREE.Group();
  const title = sign('KV LAB', 34);
  title.position.z = -16;
  title.material.uniforms.uTint.value.set('#c9b4ff');
  group.add(title);
  group.add(bokeh(['#b79bff', '#ff9ad5', '#8fd0ff', '#ffe2b0'], 560, [15, 9, 9]));

  const holder = new THREE.Group();
  holder.position.y = 4.9;
  group.add(holder);

  const seed = new Float32Array(TOTAL).map(() => Math.random());
  const geo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
  geo.setAttribute('seed', new THREE.InstancedBufferAttribute(seed, 1));
  const u = { uRead: { value: 0 }, uFlash: { value: 0 }, uFew: { value: 0 } };
  const cubes = new THREE.InstancedMesh(
    geo,
    material(
      u,
      /* glsl */ `attribute float seed;varying vec3 vW,vN,vL;varying float vS;
      void main(){vL=position;vS=seed;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
      /* glsl */ `varying vec3 vW,vN,vL;varying float vS;uniform vec3 uTop,uDisc,uDiscDir;uniform float uRead,uFlash,uFew;
      void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);float c=abs(dot(n,v));
        vec3 a=abs(vL)*4.;float hi=max(a.x,max(a.y,a.z)),lo=min(a.x,min(a.y,a.z));float mid=a.x+a.y+a.z-hi-lo;
        float edge=smoothstep(.80,.97,mid);
        vec3 tint=mix(vec3(.36,.24,.95),vec3(1.,.42,.74),smoothstep(.2,1.,vS));
        tint=mix(tint,vec3(1.,.86,.62),uFew*.55);
        float read=exp(-pow((vW.x-uRead)*1.25,2.));
        vec3 r=reflect(-v,n);float sky=pow(max(0.,dot(r,uDiscDir)),10.);
        vec3 k=tint*(.05+.05*vS+uFew*.22)+mix(uFog*.7,uTop,smoothstep(-.2,.6,r.y))*.6+uDisc*sky*.5;
        k+=film(c+vS*.3+vW.y*.06,0.)*pow(1.-c,2.)*.5;
        k+=tint*edge*(.42+uFew*.7)+tint*read*(.55+edge*1.5)+vec3(1.,.95,.9)*read*read*.18;
        k+=tint*uFlash*.6;
        gl_FragColor=vec4(mix(uFog,k,fogT(vW)),1.);}`,
    ),
    TOTAL,
  );
  cubes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  cubes.frustumCulled = false;
  holder.add(cubes);

  // The size of the uncompressed cache stays visible as an empty frame
  const slots = MODES.map((m) => pack(Math.round(m.bytes / CUBE)));
  const box = new THREE.Box3().setFromPoints(slots[0]).expandByScalar(0.42);
  const size = box.getSize(new THREE.Vector3());
  const frameU = { uOn: { value: 0 } };
  const frame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(size.x, size.y, size.z)),
    material(frameU, `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, `varying vec3 vW;uniform float uOn;void main(){gl_FragColor=vec4(vec3(.72,.6,1.)*uOn*fogT(vW),uOn);}`, {
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  box.getCenter(frame.position);
  holder.add(frame);
  const heart = orb('#ffb7e4', 5.4, 0);
  holder.add(heart);

  // Size label
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(7.6, 1.9),
    material(
      { uMap: { value: tex } },
      `varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      `varying vec2 vUv;varying vec3 vW;uniform sampler2D uMap;void main(){float a=texture2D(uMap,vUv).a;gl_FragColor=vec4(mix(uFog,vec3(1.,.95,1.),fogT(vW)),a);}`,
      { transparent: true, depthWrite: false, side: THREE.DoubleSide },
    ),
  );
  label.position.set(0, 4.25, 1);
  holder.add(label);
  let mode = 0;
  const paint = () => {
    const x = canvas.getContext('2d')!;
    x.clearRect(0, 0, 1024, 256);
    x.fillStyle = '#fff';
    x.textAlign = 'center';
    x.font = `800 128px ${DISPLAY}`;
    x.fillText(kib(MODES[mode].bytes), 512, 138);
    x.font = `600 58px "Instrument Sans Variable", sans-serif`;
    x.fillText('/ token', 512, 222);
    tex.needsUpdate = true;
  };
  paint();

  // x, y, z, scale per cube, eased towards its slot
  const now = new Float32Array(TOTAL * 4);
  slots[0].forEach((p, i) => now.set([p.x, p.y, p.z, 0], i * 4));
  const m = cubes.instanceMatrix.array as Float32Array;
  let since = 9;
  let flash = 0;
  let few = 0;
  const tmp = new THREE.Vector3();
  const idle = small ? 0.5 : 1;
  return {
    group,
    hot: (f) => f.ray.ray.distanceToPoint(holder.getWorldPosition(tmp)) < 3.4,
    act(f, hit) {
      if (hit && !this.hot!(f)) return;
      mode = (mode + 1) % MODES.length;
      since = 0;
      flash = 1;
      paint();
      say(MODES[mode].key);
    },
    update(f) {
      title.material.uniforms.uShow.value = f.near;
      title.material.uniforms.uTear.value = f.speed;
      since += f.dt;
      flash = damp(flash, 0, 2.2, f.dt);
      few = damp(few, mode === 0 ? 0 : 1, 2, f.dt);
      u.uFlash.value = flash;
      u.uFew.value = few;
      // Writing one more token reads the whole cache, so the light keeps sweeping
      u.uRead.value = ((f.t * 0.42 * idle) % 1) * 22 - 11;
      frameU.uOn.value = damp(frameU.uOn.value, mode === 0 ? 0 : 0.32, 2.4, f.dt);
      heart.material.uniforms.uPower.value = few * 0.42 + flash * 0.5;
      holder.rotation.set(0.1 + f.mouse.y * -0.12, -0.42 + f.mouse.x * 0.35 + Math.sin(f.t * 0.16) * 0.12, 0);
      holder.position.y = 4.9 + Math.sin(f.t * 0.5) * 0.12;
      label.rotation.y = -holder.rotation.y;
      const goal = slots[mode];
      const n = goal.length;
      const shown = clamp01(f.near * 1.6);
      for (let i = 0; i < TOTAL; i++) {
        const o = i * 4;
        const wait = seed[i] * 0.7;
        if (since > wait) {
          const keep = i < n;
          const p = keep ? goal[i] : slots[0][i];
          const k = 1 - Math.exp(-(keep ? 4.2 : 1.7 + seed[i]) * f.dt);
          now[o] += (p.x - now[o]) * k;
          now[o + 1] += ((keep ? p.y : -7) - now[o + 1]) * k;
          now[o + 2] += (p.z - now[o + 2]) * k;
          const s = keep ? shown : now[o + 1] < -4.9 ? 0 : Math.min(now[o + 3], 1);
          now[o + 3] += (s - now[o + 3]) * (1 - Math.exp(-6 * f.dt));
        }
        const s = now[o + 3];
        const a = i * 16;
        m[a] = m[a + 5] = m[a + 10] = s;
        m[a + 12] = now[o];
        m[a + 13] = now[o + 1];
        m[a + 14] = now[o + 2];
        m[a + 15] = 1;
      }
      cubes.instanceMatrix.needsUpdate = true;
    },
  };
}
