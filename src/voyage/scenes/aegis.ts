import * as THREE from 'three';
import { WORLD_VERT, bokeh, damp, glow, material, orb, sign, type Installation } from '../kit';
import { LOG } from '../content';

type State = 'closed' | 'open' | 'half';
const TEAL = new THREE.Color('#5cf2dc');
const RED = new THREE.Color('#ff3b30');
const AMBER = new THREE.Color('#ffb340');
const GREY = new THREE.Color('#5f7f86');

/** The planner fans out to four specialists and a synthesiser. Fail one and watch the breaker. */
export function aegis(say: (k: keyof typeof LOG) => void): Installation {
  const group = new THREE.Group();
  const title = sign('AEGIS', 34);
  title.position.z = -15;
  title.material.uniforms.uTint.value.set('#7fe9dd');
  group.add(title);

  group.add(bokeh(['#5cf2dc', '#2f8cff', '#e6ff8a', '#bff7ff'], 620, [15, 10, 9]));

  const node = (p: THREE.Vector3, r: number) => {
    const g = new THREE.Group();
    g.position.copy(p);
    const u = { uColor: { value: TEAL.clone() }, uHot: { value: 0 } };
    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(r, 1),
      material(
        u,
        WORLD_VERT,
        /* glsl */ `varying vec3 vW,vN; uniform vec3 uColor; uniform float uHot;
        void main(){vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));vec3 v=normalize(cameraPosition-vW);
          float f=pow(1.-abs(dot(n,v)),2.);float s=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.3,.8,.4)))),18.);
          gl_FragColor=vec4((uColor*(f*.9+.05+uHot*.5)+film(dot(n,v),vW.y*.1)*f*.55+vec3(s)*.7)*fogT(vW),1.);}`,
        glow,
      ),
    );
    const core = orb(TEAL, r * 2.1, 0.9);
    const arcs = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const a = new THREE.Mesh(
        new THREE.TorusGeometry(r * 1.55, 0.028, 6, 40, Math.PI * 0.62),
        material(u, WORLD_VERT, `varying vec3 vW;uniform vec3 uColor;void main(){gl_FragColor=vec4(uColor*1.3*fogT(vW),1.);}`, glow),
      );
      a.rotation.z = (i * Math.PI * 2) / 3;
      arcs.add(a);
    }
    g.add(shell, core, arcs);
    group.add(g);
    return { g, u, shell, core, arcs, open: 0 };
  };

  const link = (a: THREE.Vector3, b: THREE.Vector3, sag: number, r = 0.035) => {
    const m = a.clone().lerp(b, 0.5);
    m.y += sag;
    const c = new THREE.QuadraticBezierCurve3(a, m, b);
    const u = { uColor: { value: TEAL.clone() }, uOn: { value: 1 }, uSeed: { value: Math.random() }, uCut: { value: 0 } };
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(c, 60, r, 6),
      material(
        u,
        WORLD_VERT,
        /* glsl */ `varying vec2 vUv; varying vec3 vW; uniform vec3 uColor; uniform float uOn,uSeed,uCut;
        void main(){float x=vUv.x;float s=fract(x*1.5-uTime*.55-uSeed);float p=exp(-pow((s-.5)*13.,2.))*4.;
          float dash=mix(1.,step(.5,fract(x*34.)),uCut);
          gl_FragColor=vec4(uColor*(.22+p*(1.-uCut))*dash*uOn*fogT(vW),1.);}`,
        glow,
      ),
    );
    group.add(mesh);
    return u;
  };

  const A = new THREE.Vector3(-6.4, 4.3, 0);
  const Z = new THREE.Vector3(6.4, 4.3, 0);
  const mids = [new THREE.Vector3(-0.6, 8.1, -2), new THREE.Vector3(0.9, 5.7, 2.2), new THREE.Vector3(-0.9, 3.2, -1.4), new THREE.Vector3(0.6, 1.3, 2.6)];
  const planner = node(A, 0.95);
  const synth = node(Z, 1.1);
  const specs = mids.map((m) => ({ ...node(m, 0.72), state: 'closed' as State, until: 0, inn: link(A, m, 0.5), out: link(m, Z, 0.5) }));
  // The fallback model sits behind the graph, dark until a breaker opens.
  const F = new THREE.Vector3(0, 6.2, -6);
  const spare = node(F, 0.6);
  const spareLinks = [link(A, F, 2.2, 0.05), link(F, Z, 2.2, 0.05)];
  let detour = 0;
  let turn = 1;

  const trip = (i: number, t: number) => {
    if (specs[i].state !== 'closed') return;
    specs[i].state = 'open';
    specs[i].until = t + 3.2;
    say('breakerOpen');
  };
  const under = (ray: THREE.Raycaster) => {
    let best = -1;
    let d = 1.5;
    specs.forEach((s, i) => {
      const k = ray.ray.distanceToPoint(s.g.getWorldPosition(new THREE.Vector3()));
      if (k < d) [best, d] = [i, k];
    });
    return best;
  };

  return {
    group,
    hot: (f) => under(f.ray) >= 0,
    act(f, hit) {
      const i = hit ? under(f.ray) : -1;
      if (hit && i < 0) return;
      trip(hit ? i : turn, f.t);
      if (!hit) turn = (turn + 1) % 4;
    },
    update(f) {
      title.material.uniforms.uShow.value = f.near;
      title.material.uniforms.uTear.value = f.speed;
      const over = f.near > 0.5 ? under(f.ray) : -1;
      let any = 0;
      specs.forEach((s, i) => {
        if (s.state === 'open' && f.t > s.until) {
          s.state = 'half';
          s.until = f.t + 1.8;
          say('breakerHalf');
        } else if (s.state === 'half' && f.t > s.until) {
          s.state = 'closed';
          say('breakerClosed');
        }
        const c = s.state === 'open' ? RED : s.state === 'half' ? AMBER : TEAL;
        s.u.uColor.value.lerp(c, 1 - Math.exp(-8 * f.dt));
        s.core.material.uniforms.uColor.value.copy(s.u.uColor.value);
        s.core.material.uniforms.uPower.value = s.state === 'open' ? 0.6 + Math.random() * 1.3 : 0.9;
        s.u.uHot.value = damp(s.u.uHot.value, over === i ? 1 : 0, 9, f.dt);
        s.open = damp(s.open, s.state === 'open' ? 1 : s.state === 'half' ? 0.35 : 0, 6, f.dt);
        for (const l of [s.inn, s.out]) {
          l.uColor.value.copy(s.u.uColor.value);
          l.uCut.value = damp(l.uCut.value, s.state === 'open' ? 1 : 0, 8, f.dt);
          l.uOn.value = s.state === 'open' ? 0.5 : 1;
        }
        if (s.state === 'open') any = 1;
      });
      detour = damp(detour, any, 5, f.dt);
      spare.u.uColor.value.copy(GREY).lerp(TEAL, detour);
      spare.core.material.uniforms.uPower.value = 0.15 + detour * 1.6;
      spareLinks.forEach((l) => {
        l.uOn.value = 0.12 + detour * 1.6;
        l.uCut.value = 1 - detour;
      });
      [planner, synth, spare, ...specs].forEach((s, i) => {
        s.g.position.y += Math.sin(f.t * 0.7 + i * 1.7) * 0.0012;
        s.shell.rotation.y = f.t * 0.25 + i;
        s.shell.rotation.x = f.t * 0.13;
        s.arcs.rotation.set(Math.sin(f.t * 0.3 + i) * 0.5, Math.cos(f.t * 0.24 + i) * 0.6, f.t * (0.3 + s.open));
        s.arcs.scale.setScalar(1 + s.open * 0.45);
      });
    },
  };
}
