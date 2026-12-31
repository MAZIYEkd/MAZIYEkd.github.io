import * as THREE from 'three';
import { DISPLAY, bokeh, clamp01, damp, glow, material, sign, type Installation } from '../kit';
import type { LOG } from '../content';

/**
 * trace-diff's own sample pair, samples/checkout_n1_{baseline,candidate}.json (written by hand).
 * [start, end] before, [start, end] after, all in ms, depth, kind: 0 critical path, 1 beside it, 2 one of the 12 repeated queries.
 * The 12 queries become one batch query, so each of them ends up as a twelfth of it.
 */
// prettier-ignore
const SPANS: [number, number, number, number, number, number][] = [
  [0, 624, 0, 212, 0, 0],
  [3, 12, 3, 12, 1, 0],
  [4, 8, 4, 8, 2, 0],
  [12, 18, 12, 17, 1, 0],
  [18, 452, 17, 55, 1, 0],
  [20, 34, 18, 30, 2, 0],
  [21, 32, 19, 29, 2, 1],
  [35, 67, 31, 32.83, 2, 2],
  [68, 102, 32.83, 34.67, 2, 2],
  [103, 134, 34.67, 36.5, 2, 2],
  [135, 171, 36.5, 38.33, 2, 2],
  [172, 205, 38.33, 40.17, 2, 2],
  [206, 241, 40.17, 42, 2, 2],
  [242, 276, 42, 43.83, 2, 2],
  [277, 314, 43.83, 45.67, 2, 2],
  [315, 347, 45.67, 47.5, 2, 2],
  [348, 382, 47.5, 49.33, 2, 2],
  [383, 419, 49.33, 51.17, 2, 2],
  [420, 453, 51.17, 53, 2, 2],
  [454, 566, 57, 167, 1, 0],
  [568, 612, 169, 203, 1, 0],
  [570, 608, 171, 200, 2, 0],
  [574, 592, 175, 191, 2, 1],
  [612, 624, 203, 212, 1, 0],
];
const WALL = [624, 212];
const UNIT = 15 / WALL[0];
const LEFT = -7.5;

const LABEL_FRAG = `varying vec2 vUv;varying vec3 vW;uniform sampler2D uMap;uniform float uOn;void main(){float a=texture2D(uMap,vUv).a*uOn;gl_FragColor=vec4(mix(uFog,vec3(1.,.96,.86),fogT(vW)),a);}`;
const PLAIN_VERT = `varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;

function board(w: number, h: number, px: number, draw: (x: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w * px;
  c.height = h * px;
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  const u = { uMap: { value: tex }, uOn: { value: 0 } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(u, PLAIN_VERT, LABEL_FRAG, { transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  const paint = () => {
    const x = c.getContext('2d')!;
    x.clearRect(0, 0, c.width, c.height);
    x.fillStyle = '#fff';
    draw(x);
    tex.needsUpdate = true;
  };
  paint();
  return { mesh, u, paint };
}

/** A checkout request as a wall of time. Switch between the trace before and after the fix. */
export function trace(say: (k: keyof typeof LOG) => void): Installation {
  const group = new THREE.Group();
  const title = sign('TRACE', 34);
  title.position.z = -16;
  title.material.uniforms.uTint.value.set('#ffe0a0');
  group.add(title);
  group.add(bokeh(['#ffd27a', '#ff9a4d', '#9affc8', '#fff3c9'], 520, [15, 9, 9]));

  const wall = new THREE.Group();
  group.add(wall);

  const geo = new THREE.InstancedBufferGeometry();
  const cube = new THREE.BoxGeometry(1, 1, 1);
  geo.index = cube.index;
  geo.setAttribute('position', cube.getAttribute('position'));
  geo.setAttribute('normal', cube.getAttribute('normal'));
  geo.instanceCount = SPANS.length;
  geo.setAttribute('span', new THREE.InstancedBufferAttribute(new Float32Array(SPANS.flatMap((s) => s.slice(0, 4))), 4));
  // Work beside the critical path gets a row of its own, so nothing overlaps
  geo.setAttribute('kind', new THREE.InstancedBufferAttribute(new Float32Array(SPANS.flatMap((s) => [s[5] === 1 ? 3 : s[4], s[5]])), 2));
  const u = { uMix: { value: 0 }, uNow: { value: 0 }, uShow: { value: 0 }, uFlash: { value: 0 } };
  const bars = new THREE.Mesh(
    geo,
    material(
      u,
      /* glsl */ `attribute vec4 span;attribute vec2 kind;uniform float uMix,uShow;varying vec3 vW,vN,vL,vHalf;varying vec3 vT;varying float vK;
      void main(){float k=smoothstep(0.,1.,clamp(uMix*1.7-(1.-span.x/624.)*.7,0.,1.));
        float a=mix(span.x,span.z,k),b=mix(span.y,span.w,k);
        float s=smoothstep(0.,1.,clamp(uShow*2.2-span.x/624.*1.1,0.,1.));
        float gap=kind.y>1.5?mix(.07,.012,k):.07;
        vec3 size=vec3(max((b-a)*${UNIT.toFixed(6)}-gap,.05),1.16*s,mix(1.7,1.,step(.5,kind.y)*step(kind.y,1.5)));
        vL=position*size;vHalf=size*.5;
        vec3 p=vL+vec3((a+b)*.5*${UNIT.toFixed(6)}+${LEFT.toFixed(1)},2.+kind.x*1.42,-kind.x*.25);
        vT=vec3(a+(position.x+.5)*(b-a),a,b);vK=kind.y;
        vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
      /* glsl */ `varying vec3 vW,vN,vL,vHalf,vT;varying float vK;uniform vec3 uTop,uDisc,uDiscDir;uniform float uNow,uFlash;
      void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);float c=abs(dot(n,v));
        vec3 d=vHalf-abs(vL);float mid=d.x+d.y+d.z-max(d.x,max(d.y,d.z))-min(d.x,min(d.y,d.z));float edge=smoothstep(.06,.01,mid);
        vec3 tint=vK<.5?vec3(1.,.70,.26):vK<1.5?vec3(.36,.62,.66):vec3(1.,.34,.16);
        float on=vK>.5&&vK<1.5?.25:1.;
        float head=exp(-pow((vT.x-uNow)*.05,2.))*step(vT.y-6.,uNow)*step(uNow,vT.z+6.);
        float done=smoothstep(uNow+2.,uNow-2.,vT.x)*exp(-max(0.,uNow-vT.x)*.004);
        vec3 r=reflect(-v,n);vec3 k=mix(uFog*.8,uTop,smoothstep(-.2,.6,r.y))*.55+uDisc*pow(max(0.,dot(r,uDiscDir)),14.)*.6;
        k+=tint*(.05+.10*on)+film(c+vT.x*.004,.1)*pow(1.-c,2.)*.35;
        k+=tint*edge*(.45+.5*on)+tint*done*(.32+edge*.5)*on+mix(tint,vec3(1.,.96,.85),.6)*head*(.4+on);
        k+=tint*uFlash*.35;
        gl_FragColor=vec4(mix(uFog,k,fogT(vW)),1.);}`,
    ),
  );
  bars.frustumCulled = false;
  wall.add(bars);

  // The old length stays as an empty outline
  const ghostU = { uOn: { value: 0 } };
  const ghost = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(15, 1.16, 1.7)),
    material(ghostU, PLAIN_VERT, `varying vec3 vW;uniform float uOn;void main(){gl_FragColor=vec4(vec3(1.,.72,.35)*uOn*fogT(vW),uOn);}`, glow),
  );
  ghost.position.y = 2;
  wall.add(ghost);

  const ruler = board(16.6, 0.8, 90, (x) => {
    x.textAlign = 'center';
    x.font = `600 42px "Instrument Sans Variable", sans-serif`;
    for (const ms of [0, 200, 400, 600]) {
      const at = (0.8 + ms * UNIT) * 90;
      x.fillRect(at - 1.5, 0, 3, 18);
      x.fillText(ms === 600 ? '600 ms' : String(ms), at, 60);
    }
  });
  ruler.mesh.position.set(0, 0.92, 0.9);
  wall.add(ruler.mesh);

  let after = false;
  const total = board(6, 1.5, 128, (x) => {
    x.textAlign = 'left';
    x.font = `800 128px ${DISPLAY}`;
    x.fillText(`${WALL[after ? 1 : 0]} ms`, 10, 140);
  });
  total.mesh.position.set(0, 7.9, 0);
  wall.add(total.mesh);

  const area = new THREE.Box3(new THREE.Vector3(-7.6, 1.2, -1.5), new THREE.Vector3(7.6, 7, 1.5));
  const world = new THREE.Box3();
  const hit3 = new THREE.Vector3();
  let clock = 0;
  let flash = 0;
  return {
    group,
    hot: (f) => f.ray.ray.intersectBox(world.copy(area).translate(group.position), hit3) !== null,
    act(f, hit) {
      if (hit && !this.hot!(f)) return;
      after = !after;
      clock = -0.9;
      flash = 1;
      total.paint();
      say(after ? 'traceAfter' : 'traceBefore');
    },
    update(f) {
      title.material.uniforms.uShow.value = f.near;
      title.material.uniforms.uTear.value = f.speed;
      flash = damp(flash, 0, 2.4, f.dt);
      u.uFlash.value = flash;
      u.uMix.value = damp(u.uMix.value, after ? 1 : 0, 2.6, f.dt);
      u.uShow.value = damp(u.uShow.value, clamp01(f.near * 1.5), 2.4, f.dt);
      // Both traces replay at the same pace, so the shorter one ends sooner
      clock = clock > 4.4 ? 0 : clock + f.dt;
      u.uNow.value = clock < 0 ? -200 : clock * 190;
      ghostU.uOn.value = damp(ghostU.uOn.value, after ? 0.55 : 0, 3, f.dt);
      ruler.u.uOn.value = u.uShow.value * 0.85;
      total.u.uOn.value = u.uShow.value;
      total.mesh.position.x = LEFT + 3;
      wall.rotation.set(f.mouse.y * -0.05, -0.16 + f.mouse.x * 0.14, 0);
    },
  };
}
