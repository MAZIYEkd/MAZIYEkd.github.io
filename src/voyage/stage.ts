import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { pane, NOISE, clamp01, damp, glow, material, shared, smooth, type Frame, type Installation } from './kit';
import type { LOG } from './content';
import { departure } from './scenes/departure';
import { buses } from './scenes/buses';
import { storm } from './scenes/storm';
import { cache } from './scenes/cache';
import { trace } from './scenes/trace';
import { aegis } from './scenes/aegis';
import { prism } from './scenes/prism';
import { sentinel } from './scenes/sentinel';
import { flame } from './scenes/flame';
import { dawn } from './scenes/dawn';

const GAP = 80;

interface Mood {
  cam: [number, number, number];
  look: [number, number, number];
  /** Horizontal shift of the picture, as a share of the width, to leave room for text. */
  side: number;
  /** Width in metres that must stay visible on a narrow screen. */
  span: number;
  top: string;
  fog: string;
  disc: string;
  bloom: number;
  dawn: number;
  density: number;
  /** Where the moon stands: across, up. */
  moon: [number, number];
  /** Where it stands across on narrow screens. */
  tallMoon?: number;
  /** Horizontal aim on narrow screens. */
  tallLook?: number;
}
const MOODS: Mood[] = [
  { cam: [0, 2.3, 20], look: [0, 5.0, 0], side: 0, span: 25, top: '#02060c', fog: '#16323d', disc: '#dcece8', bloom: 0.55, dawn: 0, density: 0.0165, moon: [0, 0.19] },
  { cam: [1.5, 4.6, 21], look: [0, 4.5, 0], side: 0.19, span: 15.5, top: '#05040c', fog: '#3b2430', disc: '#ffd0a6', bloom: 0.6, dawn: 0, density: 0.0165, moon: [0.3, 0.3] },
  { cam: [-1.5, 4.2, 21], look: [0, 4.9, 0], side: 0.19, span: 11.5, top: '#04060e', fog: '#26324a', disc: '#dfe6ff', bloom: 0.5, dawn: 0, density: 0.0165, moon: [-0.05, 0.36] },
  { cam: [-2, 3.4, 21], look: [0, 4.6, 0], side: 0.19, span: 15.5, top: '#05020e', fog: '#2a1a52', disc: '#dccfff', bloom: 0.55, dawn: 0, density: 0.0165, moon: [0.34, 0.27] },
  { cam: [2, 3.2, 21], look: [0, 4.5, 0], side: 0.19, span: 17, top: '#030604', fog: '#1f3320', disc: '#ffe9b8', bloom: 0.5, dawn: 0, density: 0.0165, moon: [0.03, 0.35] },
  { cam: [-2.5, 3.6, 21], look: [0, 4.6, 0], side: 0.21, span: 17, top: '#01080b', fog: '#07434a', disc: '#a9efe4', bloom: 0.7, dawn: 0, density: 0.0165, moon: [0.32, 0.24] },
  { cam: [2.5, 3, 21], look: [0.6, 4.4, 0], tallLook: 1, side: 0.17, span: 17, top: '#040406', fog: '#1d1f29', disc: '#e6e9f5', bloom: 0.5, dawn: 0, density: 0.0165, moon: [-0.3, 0.3] },
  { cam: [-1.5, 2.6, 20], look: [0, 4.6, 0], side: 0.19, span: 12.5, top: '#0b0305', fog: '#571a10', disc: '#ffb08a', bloom: 0.65, dawn: 0, density: 0.018, moon: [-0.17, 0.21] },
  { cam: [1, 2.2, 19], look: [0, 5, 0], side: 0.19, span: 10.5, top: '#01030d', fog: '#0b2360', disc: '#9fc0ff', bloom: 0.55, dawn: 0, density: 0.0175, moon: [0.34, 0.13] },
  { cam: [1.5, 2.6, 24], look: [0.8, 5.4, 0], tallLook: 1.6, side: 0.16, span: 14, top: '#3f6ba6', fog: '#e88f66', disc: '#ffdfae', bloom: 0.26, dawn: 1, density: 0.0068, moon: [-0.31, 0.085], tallMoon: 0.02 },
];

const FINAL = {
  uniforms: {
    tDiffuse: { value: null },
    uFlow: { value: null },
    uTime: { value: 0 },
    uWarp: { value: 0 },
    uGlitch: { value: 0 },
    uDawn: { value: 0 },
    uAspect: { value: 1 },
    uIn: { value: 0 },
  },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: /* glsl */ `
  varying vec2 vUv; uniform sampler2D tDiffuse,uFlow; uniform float uTime,uWarp,uGlitch,uDawn,uAspect,uIn;
  ${NOISE}
  vec3 tone(vec3 x){x*=.92;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){
    vec2 uv=vUv,c=uv-.5; vec2 flow=texture2D(uFlow,uv).xy;
    float r=dot(c,c);
    float row=floor(uv.y*42.);float tick=floor(uTime*14.);
    float tear=step(1.-uGlitch*.55,hash(vec2(row,tick)))*(hash(vec2(tick,row))-.5)*.16*uGlitch;
    uv.x+=tear; uv-=flow*.045; uv-=c*uWarp*r*.55;
    vec2 ca=c*(r*.010+uWarp*.022)+flow*.02+vec2(tear*.35,0.);
    vec3 col=vec3(0.);
    // Zoom blur grows with travelling speed
    for(int i=0;i<6;i++){float k=float(i)/5.;vec2 o=c*uWarp*.09*k;
      col+=vec3(texture2D(tDiffuse,uv-ca-o).r,texture2D(tDiffuse,uv-o).g,texture2D(tDiffuse,uv+ca-o).b);}
    col/=6.;
    col*=mix(1.-r*1.05,1.-r*.35,uDawn);
    col=tone(col);
    col=mix(col*12.92,1.055*pow(max(col,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,col));
    col+=(hash(vUv*913.+fract(uTime))-.5)*.045;
    gl_FragColor=vec4(col*uIn,1.);
  }`,
};

const WATER = {
  name: 'Sea',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
  vertexShader: `uniform mat4 textureMatrix;varying vec4 vR;varying vec3 vW;
    void main(){vR=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform float uTime,uDensity,uDawn;uniform vec3 uFog,uTop,uDisc,uDiscDir;uniform vec4 uRing[6];uniform sampler2D tDiffuse;varying vec4 vR;varying vec3 vW;
    ${NOISE}
    float wave(vec2 p){float t=uTime*.32;return noise(p*.42+vec2(t,t*.6))*.55+noise(p*1.25-vec2(t*1.2,-t*.8))*.28+noise(p*3.6+vec2(-t*2.,t*2.3))*.11;}
    void main(){
      vec3 v=cameraPosition-vW;float d=length(v);v/=d;
      float e=.06+d*.004;float h=wave(vW.xz);
      vec2 g=vec2(wave(vW.xz+vec2(e,0.))-h,wave(vW.xz+vec2(0.,e))-h)/e;
      for(int i=0;i<6;i++){vec2 q=vW.xz-uRing[i].xy;float a=uTime-uRing[i].z;if(a<0.||a>4.)continue;float l=length(q);
        g+=normalize(q+.001)*sin((l-a*2.6)*5.)*exp(-pow((l-a*2.6)*1.1,2.))*exp(-a*1.1)*uRing[i].w;}
      float far=1./(1.+d*.05);
      vec3 n=normalize(vec3(-g.x*.42*far,1.,-g.y*.42*far));
      vec2 uv=vR.xy/vR.w+vec2(n.x*.16,abs(n.z)*.5+n.z*.12)*(.35+far*.65);
      vec3 ref=texture2D(tDiffuse,clamp(uv,.002,.998)).rgb;
      float f=.05+.95*pow(1.-max(0.,dot(n,v)),4.);
      vec3 deep=mix(uTop*.35+uFog*.05,uFog*.42+uTop*.18,uDawn);
      vec3 c=mix(deep,ref,clamp(f*1.05+.10,0.,1.));
      float sp=pow(max(0.,dot(reflect(-v,n),uDiscDir)),260.);c+=uDisc*sp*mix(1.3,2.2,uDawn);
      float fg=exp(-pow(d*uDensity*.62,2.));
      gl_FragColor=vec4(mix(uFog*mix(.85,1.,uDawn),c,fg),1.);
    }`,
};

export interface Stage {
  /** Scroll position in stations: 1.0 means parked at station 1. */
  target: number;
  depth: number;
  run(i: number): void;
  /** Brightens one lamp on the last breakwater, or none with -1. */
  light(lamp: number): void;
  resize(): void;
  onTravel?: (speed: number) => void;
}

export async function createStage(canvas: HTMLCanvasElement, say: (k: keyof typeof LOG) => void, visit: (station: number) => void, calm: boolean): Promise<Stage> {
  const small = Math.min(innerWidth, innerHeight) < 600;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1600);

  // Sky: gradient, stars, islands on the horizon, one disc that is first the moon and then the sun
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(900, 48, 32),
    material(
      {},
      `varying vec3 vD;void main(){vD=position;vec4 w=modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*w;}`,
      /* glsl */ `varying vec3 vD; uniform vec3 uTop,uDisc,uDiscDir; uniform float uDawn,uReach;
      float ridge(float a,float s,float f){return pow(noise(vec2(a*f+s,s)),2.)*.075+noise(vec2(a*f*5.+s,1.))*.010;}
      void main(){vec3 d=normalize(vD);float y=d.y;
        vec3 c=mix(uFog*mix(.85,1.,uDawn),uTop,smoothstep(-.01,mix(.42,.62,uDawn),y));
        float cl=fbm(vec2(atan(d.x,-d.z)*2.4+uTime*.006,y*9.-uTime*.004));
        c+=mix(uFog*.55,vec3(1.,.72,.55)*.5,uDawn)*smoothstep(.45,.85,cl)*smoothstep(.0,.12,y)*smoothstep(.6,.1,y);
        float a=acos(clamp(dot(d,uDiscDir),-1.,1.));float R=mix(.062,.075,uDawn);
        float disc=smoothstep(R,R-.0025,a);float crater=.62+.5*smoothstep(.25,.65,fbm(d.xy*34.+4.));
        c+=uDisc*(disc*mix(crater*crater*.95,2.4,uDawn)+exp(-max(0.,a-R)*mix(11.,5.,uDawn)*uReach)*mix(.10,.38,uDawn)+exp(-max(0.,a-R)*42.)*mix(.16,.35,uDawn));
        vec2 sp=vec2(atan(d.x,-d.z)*150.,y*150.);vec2 id=floor(sp);float s=hash(id);
        vec2 o=fract(sp)-.5;c+=vec3(.8,.9,1.)*step(.982,s)*exp(-dot(o,o)*60.)*(.5+.5*sin(uTime*1.5+s*900.))*smoothstep(.06,.4,y)*(1.-uDawn)*(1.-disc)*1.2;
        float an=atan(d.x,-d.z);
        float g=smoothstep(.0,.55,abs(an));
        float r1=ridge(an,3.,3.1)*g;float r2=ridge(an,9.,4.7)*.62*g;
        c=mix(c,mix(uFog*.72,uTop,.18),smoothstep(.0016,-.0016,y-r1));
        c=mix(c,mix(uFog*.45,uTop*.8,.30),smoothstep(.0016,-.0016,y-r2));
        gl_FragColor=vec4(c,1.);}`,
      { side: THREE.BackSide, depthWrite: false },
    ),
  );
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  scene.add(sky);

  const sea = new Reflector(new THREE.PlaneGeometry(1400, 1400), { shader: WATER, textureWidth: 512, textureHeight: 512, multisample: 0, clipBias: 0.01 });
  sea.rotation.x = -Math.PI / 2;
  const rings = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -99, 0));
  Object.assign((sea.material as THREE.ShaderMaterial).uniforms, shared, { uRing: { value: rings } });
  scene.add(sea);

  const harbour = dawn(7, (lamp) => visit(lamp + 1));
  const things: Installation[] = [departure(small), buses(say), storm(say), cache(say, small), trace(say), aegis(say), prism(say), sentinel(say), flame(small), harbour];
  // Real screens of the projects, hung along the crossings
  const screens = [
    new URL('./shots/kumamoto-bus-ontime.jpg', import.meta.url).href,
    new URL('./shots/fukuoka-warning-guide.jpg', import.meta.url).href,
    new URL('./shots/kv-lab.jpg', import.meta.url).href,
    new URL('./shots/trace-diff.jpg', import.meta.url).href,
    new URL('./shots/aegis-flow.jpg', import.meta.url).href,
    new URL('./shots/prism-rag.jpg', import.meta.url).href,
    new URL('./shots/sentinel-eval.jpg', import.meta.url).href,
  ];
  const panes = screens.map((url, k) => {
    const side = k % 2 ? 1 : -1;
    const p = pane(url, 13);
    p.position.x = side * 5.2;
    p.rotation.y = side * 0.35;
    things[k + 1].group.add(p);
    return p;
  });
  things.forEach((s, i) => {
    s.group.position.z = -i * GAP;
    scene.add(s.group);
  });

  // Sea mist
  const mists: THREE.Mesh[] = [];
  const mistMat = (seed: number) =>
    material(
      { uSeed: { value: seed } },
      `varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      `varying vec2 vUv;varying vec3 vW;uniform float uSeed,uDawn,uReach;
      void main(){float n=fbm(vec2(vUv.x*5.+uTime*.03+uSeed,vUv.y*2.2-uTime*.012));
        float a=smoothstep(.32,.8,n)*smoothstep(0.,.3,vUv.x)*smoothstep(1.,.7,vUv.x)*smoothstep(1.,.15,vUv.y)*smoothstep(0.,.12,vUv.y);
        a*=smoothstep(4.,16.,distance(vW,cameraPosition));gl_FragColor=vec4(uFog*1.35+.01,a*mix(.42,.16,uDawn)/(uReach*uReach));}`,
      { transparent: true, depthWrite: false },
    );
  for (let i = 0; i < things.length - 2; i++) {
    for (const [dz, x] of [[-10, 8], [-26, -12], [6, -9]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(64, 9), mistMat(i * 3.7 + dz));
      m.position.set(x, 3.6, -i * GAP + dz);
      mists.push(m);
      scene.add(m);
    }
  }

  // Spray in the air; becomes streaks at speed
  const N = small ? 700 : 1600;
  const cell = new THREE.Vector3(44, 20, 60);
  const base = new Float32Array(N * 6);
  const end = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const p = [Math.random() * cell.x, Math.random() * cell.y, Math.random() * cell.z];
    base.set([...p, ...p], i * 6);
    end.set([0, 1], i * 2);
  }
  const airGeo = new THREE.BufferGeometry();
  airGeo.setAttribute('position', new THREE.BufferAttribute(base, 3));
  airGeo.setAttribute('end', new THREE.BufferAttribute(end, 1));
  const airU = { uCell: { value: cell }, uLen: { value: 0.03 } };
  const air = new THREE.LineSegments(
    airGeo,
    material(
      airU,
      `attribute float end;uniform vec3 uCell;uniform float uLen;varying float vA;varying vec3 vW;
      void main(){vec3 p=position+vec3(uTime*.25,sin(uTime*.4+position.x)*.4,uTime*.15);vec3 o=vec3(cameraPosition.x-uCell.x*.5,0.,cameraPosition.z-uCell.z*.95);
        p=mod(p-o,uCell)+o;p.z+=end*uLen;p.y+=.05;p.y+=end*.02;vW=p;vA=1.-end*.8;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      `varying float vA;varying vec3 vW;uniform vec3 uDisc;uniform float uDawn;void main(){float d=distance(vW,cameraPosition);gl_FragColor=vec4((uDisc*.6+uFog)*vA*.42*smoothstep(1.,5.,d)*fogT(vW)*(1.-uDawn*.6),1.);}`,
      glow,
    ),
  );
  air.frustumCulled = false;
  scene.add(air);

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: small ? 0 : 4 }));
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.75, 0.72);
  composer.addPass(bloom);
  const final = new ShaderPass(FINAL);
  composer.addPass(final);

  // Pointer wake: a small feedback buffer that the final pass uses to bend the picture
  const flowRT = [0, 1].map(() => new THREE.WebGLRenderTarget(96, 96, { type: THREE.HalfFloatType, depthBuffer: false }));
  const flowMat = new THREE.ShaderMaterial({
    uniforms: { tPrev: { value: null }, uAt: { value: new THREE.Vector2() }, uVel: { value: new THREE.Vector2() }, uAspect: { value: 1 }, uFade: { value: 0.95 } },
    vertexShader: FINAL.vertexShader,
    fragmentShader: `varying vec2 vUv;uniform sampler2D tPrev;uniform vec2 uAt,uVel;uniform float uAspect,uFade;
      void main(){vec2 p=texture2D(tPrev,vUv).xy;p=texture2D(tPrev,vUv-p*.012).xy*uFade;vec2 d=vUv-uAt;d.x*=uAspect;p+=uVel*exp(-dot(d,d)*70.);gl_FragColor=vec4(clamp(p,-1.,1.),0.,1.);}`,
    depthTest: false,
  });
  const flowScene = new THREE.Scene();
  const flowQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), flowMat);
  flowQuad.frustumCulled = false;
  flowScene.add(flowQuad);
  const flowCam = new THREE.Camera();

  const mouse = new THREE.Vector2(0, 0);
  let pointed = false;
  const soft = new THREE.Vector2(0, 0);
  const lastFlow = new THREE.Vector2(0, 0);
  const ray = new THREE.Raycaster();
  const colors = MOODS.map((m) => ({ top: new THREE.Color(m.top), fog: new THREE.Color(m.fog), disc: new THREE.Color(m.disc) }));
  const pos = new THREE.Vector3();
  const look = new THREE.Vector3();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const water = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  let W = 1;
  let H = 1;
  let scale = 1;
  // ?quality=full keeps the resolution fixed, for screenshots and recordings
  const locked = new URLSearchParams(location.search).get('quality') === 'full';
  let cur = 0;
  let speed = 0;
  let intro = 0;
  let zoom = 0;
  let t = 0;
  let last = performance.now();
  let slow = 0;
  let ring = 0;
  let wake = 0;

  const last5 = things.length - 1;
  const stage: Stage = {
    target: 0,
    depth: 0,
    run: (i) => {
      acted = t;
      things[i].act?.(frame, false);
    },
    light: (lamp) => {
      harbour.lit = lamp;
    },
    resize,
  };
  let acted = 0;
  const frame: Frame = { t: 0, dt: 0.016, near: 0, speed: 0, ray, mouse: soft, pointed: false, calm };

  function resize() {
    W = innerWidth;
    H = innerHeight;
    const dpr = Math.min(devicePixelRatio, small ? 1.5 : 1.75) * scale;
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    composer.setPixelRatio(dpr);
    composer.setSize(W, H);
    bloom.setSize((W * dpr) / 2, (H * dpr) / 2);
    const k = small ? 0.5 : 0.6;
    sea.getRenderTarget().setSize(Math.round(W * k), Math.round(H * k));
    shared.uPixel.value = (H * dpr) / 900;
    // Keep the giant lettering inside a narrow frame
    const fit = Math.min(1, 0.42 + (W / H) * 0.35);
    scene.traverse((o) => {
      if (o.name !== 'sign') return;
      o.scale.setScalar(fit);
      o.position.y = o.userData.y * fit;
      o.position.x = W / H < 1 ? 0 : -3;
    });
    camera.aspect = W / H;
    // On narrow screens the camera stops further back; the screens must stay behind it
    panes.forEach((p, k) => {
      place(k + 1, pos, look);
      p.position.z = Math.max(GAP / 2 + 3, pos.z + (k + 1) * GAP + 12);
    });
    final.uniforms.uAspect.value = flowMat.uniforms.uAspect.value = W / H;
  }

  const reach = MOODS.map(() => 1);
  function place(i: number, outP: THREE.Vector3, outL: THREE.Vector3) {
    const m = MOODS[i];
    const portrait = W / H < 1;
    // Step back until the installation fits a narrow screen
    const visible = 2 * Math.tan((camera.fov * Math.PI) / 360) * m.cam[2] * (W / H) * (portrait ? 0.98 : 0.78);
    const back = Math.max(1, m.span / visible);
    reach[i] = back;
    outP.set(portrait ? 0 : m.cam[0], m.cam[1] * Math.min(back, 1.5), m.cam[2] * back - i * GAP);
    outL.set(portrait ? (m.tallLook ?? 0) : m.look[0], m.look[1], m.look[2] - i * GAP);
  }

  function tick(now: number) {
    requestAnimationFrame(tick);
    if (document.hidden) {
      last = now;
      return;
    }
    const raw = (now - last) / 1000;
    const dt = Math.min(raw, locked ? 0.3 : 0.05);
    last = now;
    t += dt;
    intro = Math.min(1, intro + dt / 1.8);

    // Drop resolution if the device cannot keep up
    slow = raw > 0.024 ? slow + 1 : Math.max(0, slow - 0.5);
    if (!locked && slow > 50 && scale > 0.5 && t > 3) {
      scale *= 0.82;
      slow = 0;
      resize();
    }

    const before = cur;
    cur = calm ? stage.target : damp(cur, stage.target, 4.2, dt);
    speed = damp(speed, calm ? 0 : clamp01(Math.abs(cur - before) / Math.max(dt, 0.001) / 1.1), 7, dt);
    stage.onTravel?.(speed);

    const i = Math.min(last5 - 1, Math.max(0, Math.floor(cur)));
    const f = smooth(cur - i);
    place(i, pos, look);
    place(i + 1, a, b);
    pos.lerp(a, f);
    look.lerp(b, f);
    const mid = Math.sin(f * Math.PI);
    const swing = (i % 2 ? 1 : -1) * 13 * mid;
    pos.x += swing;
    pos.y += mid * 1.4;
    look.x += swing * 0.75;
    look.z = Math.min(look.z, pos.z - 14);
    look.y = THREE.MathUtils.lerp(look.y, pos.y, mid * 0.5);
    zoom = damp(zoom, stage.depth, 3, dt);
    pos.lerp(look, zoom * 0.18);

    soft.x = damp(soft.x, mouse.x, 4, dt);
    soft.y = damp(soft.y, mouse.y, 4, dt);
    const sway = calm ? 0 : 1;
    camera.position.set(pos.x + soft.x * 1.3 * sway + Math.sin(t * 0.31) * 0.16 * sway, Math.max(0.7, pos.y + soft.y * 0.7 * sway + Math.sin(t * 0.47) * 0.1 * sway), pos.z);
    camera.up.set(Math.sin((swing / 13) * 0.14), 1, 0).normalize();
    camera.lookAt(look);

    const m = MOODS[i];
    const n = MOODS[i + 1];
    const mix = (k: 'side' | 'bloom' | 'dawn' | 'density') => m[k] + (n[k] - m[k]) * f;
    const portrait = W / H < 1;
    const side = portrait ? 0 : mix('side');
    camera.setViewOffset(W, H, -side * W, portrait ? H * (0.15 * clamp01(cur) + 0.1 * clamp01(cur - last5 + 1)) : 0, W, H);
    camera.updateMatrixWorld();

    shared.uTime.value = t;
    shared.uTop.value.lerpColors(colors[i].top, colors[i + 1].top, f);
    shared.uFog.value.lerpColors(colors[i].fog, colors[i + 1].fog, f);
    shared.uDisc.value.lerpColors(colors[i].disc, colors[i + 1].disc, f);
    // Stepping back on narrow screens must not drown the picture in fog
    shared.uReach.value = reach[i] + (reach[i + 1] - reach[i]) * f;
    shared.uDensity.value = mix('density') / shared.uReach.value;
    const dawnK = mix('dawn');
    shared.uDawn.value = dawnK;
    // The moon goes down over the voyage, then the sun comes up in the same place
    const across = (x: Mood) => (portrait ? (x.tallMoon ?? x.moon[0]) : x.moon[0]);
    shared.uDiscDir.value.set(across(m) + (across(n) - across(m)) * f, m.moon[1] + (n.moon[1] - m.moon[1]) * f, -1).normalize();
    sky.position.copy(camera.position);
    sea.position.set(camera.position.x, 0, camera.position.z - 300);

    ray.setFromCamera(soft, camera);
    frame.t = t;
    frame.dt = dt;
    frame.speed = speed;
    frame.pointed = pointed;
    things.forEach((s, j) => {
      const away = Math.abs(cur - j);
      s.group.visible = away < 0.95;
      if (!s.group.visible) return;
      frame.near = clamp01(1 - Math.max(0, away - 0.12) / 0.55);
      s.update(frame);
      // Keep the installation alive when nobody touches it
      if (away < 0.1 && j > 0 && j < 7 && t - acted > 8) {
        acted = t;
        s.act?.(frame, false);
      }
    });
    panes.forEach((p, k) => {
      const g = k === i ? THREE.MathUtils.smoothstep(f, 0.02, 0.25) * (1 - THREE.MathUtils.smoothstep(f, 0.88, 0.98)) : 0;
      p.material.uniforms.uShow.value = g;
      p.visible = g > 0;
    });
    mists.forEach((x) => (x.visible = Math.abs(x.position.z - camera.position.z) < 95));
    airU.uLen.value = 0.03 + speed * 4.5;

    const near = Math.round(cur);
    frame.near = Math.abs(cur - near) < 0.2 ? 1 : 0;
    document.documentElement.classList.toggle('hot', frame.near === 1 && !!things[near].hot?.(frame));

    // Ripples where the pointer crosses the water
    wake -= dt;
    const vx = mouse.x - lastFlow.x;
    const vy = mouse.y - lastFlow.y;
    if (!calm && wake < 0 && vx * vx + vy * vy > 0.00004 && ray.ray.intersectPlane(water, a) && a.distanceTo(camera.position) < 60) {
      rings[ring].set(a.x, a.z, t, 0.5);
      ring = (ring + 1) % 6;
      wake = 0.16;
    }
    flowMat.uniforms.tPrev.value = flowRT[0].texture;
    flowMat.uniforms.uAt.value.set(mouse.x * 0.5 + 0.5, mouse.y * 0.5 + 0.5);
    flowMat.uniforms.uVel.value.set(vx, vy).multiplyScalar(calm ? 0 : 2.4).clampLength(0, 0.5);
    flowMat.uniforms.uFade.value = Math.exp(-3.2 * dt);
    lastFlow.copy(mouse);
    renderer.setRenderTarget(flowRT[1]);
    renderer.render(flowScene, flowCam);
    renderer.setRenderTarget(null);
    flowRT.reverse();

    const u = final.uniforms;
    u.uFlow.value = flowRT[0].texture;
    u.uTime.value = t;
    u.uWarp.value = speed;
    u.uGlitch.value = Math.pow(speed, 1.6);
    u.uDawn.value = dawnK;
    u.uIn.value = smooth(intro);
    bloom.strength = mix('bloom') + speed * 0.25;
    bloom.strength /= shared.uReach.value * shared.uReach.value;
    composer.render(dt);
  }

  addEventListener(
    'pointermove',
    (e) => {
      mouse.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2);
      if (!pointed) lastFlow.copy(mouse);
      pointed = true;
    },
    { passive: true },
  );
  addEventListener('click', (e) => {
    if ((e.target as Element).closest('a,button,dialog')) return;
    if (document.querySelector('dialog[open]') || getSelection()?.toString()) return;
    mouse.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2);
    soft.copy(mouse);
    ray.setFromCamera(mouse, camera);
    const near = Math.round(cur);
    if (Math.abs(cur - near) > 0.25) return;
    acted = t;
    frame.near = 1;
    things[near].act?.(frame, true);
    if (ray.ray.intersectPlane(water, a)) {
      rings[ring].set(a.x, a.z, t, 1.4);
      ring = (ring + 1) % 6;
    }
  });

  resize();
  // Compile everything up front so no installation stutters when it first appears
  things.forEach((s) => (s.group.visible = true));
  await renderer.compileAsync(scene, camera);
  last = performance.now();
  requestAnimationFrame(tick);
  return stage;
}
