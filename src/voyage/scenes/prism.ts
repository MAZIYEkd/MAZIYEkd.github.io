import * as THREE from 'three';
import { DISPLAY, WORLD_VERT, beam, bokeh, damp, glow, material, orb, sign, type Installation } from '../kit';
import { LOG } from '../content';

// BM25, dense, hybrid. The first two are NDCG@10 from evidence/prism_rag/results.json,
// the last is NDCG@5 from prism-rag/benchmarks/results.json.
const QUERIES: { key: keyof typeof LOG; v: [number, number, number] }[] = [
  { key: 'qScifact', v: [0.8354, 0.2837, 0.5741] },
  { key: 'qJsquad', v: [0.9306, 0.796, 0.8928] },
  { key: 'qOwn', v: [0.7655, 0.9224, 0.9518] },
];
const HUES = ['#ff4d4d', '#ff9a3d', '#ffe45c', '#5cff9d', '#4fd8ff', '#5c7bff', '#b45cff'];
const TALL = 7.4;

/** Sparse and dense beams meet in a glass prism and leave as one spectrum. */
export function prism(say: (k: keyof typeof LOG) => void): Installation {
  const group = new THREE.Group();
  const title = sign('PRISM', 34);
  title.position.z = -16;
  group.add(title);

  group.add(bokeh(['#dfe6ff', '#8fb4ff', '#ffd49a', '#d9a6ff'], 520, [15, 9, 9]));

  const glassU = { uSpin: { value: 0 } };
  const body = new THREE.CylinderGeometry(2.7, 2.7, 3.4, 3, 1).toNonIndexed();
  body.computeVertexNormals();
  body.rotateX(Math.PI / 2);
  const glass = new THREE.Mesh(
    body,
    material(
      glassU,
      WORLD_VERT,
      /* glsl */ `varying vec3 vW,vN; uniform vec3 uTop;
      vec3 env(vec3 d){float h=smoothstep(-.25,.7,d.y);vec3 c=mix(uFog*1.6,uTop,h);
        c+=vec3(1.)*pow(max(0.,sin(d.x*7.+d.y*4.+uTime*.12)),26.)*.8;
        c+=vec3(.9,.95,1.)*pow(max(0.,sin(d.z*5.-d.y*6.)),40.)*.6;return c;}
      void main(){vec3 n=normalize(vN),v=normalize(vW-cameraPosition);if(dot(n,v)>0.)n=-n;
        float f=.04+.96*pow(1.-max(0.,-dot(n,v)),4.);
        vec3 r=env(reflect(v,n));vec3 t;
        t.r=env(refract(v,n,1./1.38)).r;t.g=env(refract(v,n,1./1.48)).g;t.b=env(refract(v,n,1./1.60)).b;
        gl_FragColor=vec4(mix(uFog,t*.85+r*f*1.4+film(abs(dot(n,v))+vW.y*.09,uTime*.02)*(.05+f*.75)+vec3(.02),fogT(vW)),.93);}`,
      { transparent: true, side: THREE.DoubleSide },
    ),
  );
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(body, 20),
    material({}, WORLD_VERT, `varying vec3 vW;void main(){gl_FragColor=vec4(vec3(1.1)*fogT(vW),1.);}`, glow),
  );
  const holder = new THREE.Group();
  holder.position.set(-2.2, 4.3, 0);
  holder.add(glass, edges);
  group.add(holder);

  const P = holder.position;
  const inn = [beam('#bcd9ff', 0.55, 1.1), beam('#ffd9a8', 0.55, 1.1)];
  inn[0].set(new THREE.Vector3(-17, 7.4, 2), new THREE.Vector3(P.x - 0.9, P.y + 0.35, 0));
  inn[1].set(new THREE.Vector3(-17, 1.6, 2), new THREE.Vector3(P.x - 0.9, P.y - 0.35, 0));
  const outs = HUES.map((h) => beam(h, 0.34, 0.8, 1.4));
  inn.concat(outs).forEach((b) => group.add(b.mesh));
  const heart = orb('#ffffff', 2.6, 0.7);
  heart.position.copy(P);
  group.add(heart);

  // Three slabs. Their height is the score.
  const names = ['BM25', 'Dense', 'Hybrid'];
  const slabs = names.map((name, i) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 192;
    const tex = new THREE.CanvasTexture(c);
    const u = { uH: { value: 1 }, uTint: { value: new THREE.Color(['#bcd9ff', '#ffd9a8', '#ffffff'][i]) }, uMap: { value: tex }, uMain: { value: i === 2 ? 1 : 0 } };
    const geo = new THREE.BoxGeometry(1.6, 1, 0.5);
    geo.translate(0, 0.5, 0);
    const mesh = new THREE.Mesh(
      geo,
      material(
        u,
        /* glsl */ `varying vec3 vW,vN,vL; uniform float uH;
        void main(){vL=position;vec3 p=position;p.y*=uH;vL.y=p.y;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
        /* glsl */ `varying vec3 vW,vN,vL; uniform vec3 uTint; uniform float uH,uMain; uniform sampler2D uMap;
        void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);
          float ex=min(.8-abs(vL.x),.25-abs(vL.z));float top=uH-vL.y;
          float edge=smoothstep(.035,.0,min(max(.8-abs(vL.x),step(.5,abs(n.x))*9.),top));
          float f=pow(1.-abs(dot(n,v)),3.);
          float rise=smoothstep(uH,0.,vL.y);
          float lines=smoothstep(.93,1.,sin(vL.y*22.))*.10;
          vec3 c=uTint*(.035+.05*uMain+rise*.02+lines+f*.3+edge*(.9+uMain*.8));
          c+=uTint*exp(-top*1.6)*.22;
          if(n.z>.5){vec2 q=vec2(vL.x/1.6+.5,1.-(top-.25)/1.2);if(q.y>0.&&q.y<1.)c+=uTint*texture2D(uMap,q).r*1.1;}
          gl_FragColor=vec4(mix(uFog,c,fogT(vW)),1.);}`,
      ),
    );
    mesh.position.set(3 + i * 2.5, 0, -0.6 + i * 0.5);
    mesh.rotation.y = -0.18;
    group.add(mesh);
    return { mesh, u, c, tex, name, h: 0.2 };
  });

  let q = 0;
  const label = () =>
    slabs.forEach((s, i) => {
      const x = s.c.getContext('2d')!;
      x.clearRect(0, 0, 256, 192);
      x.fillStyle = '#fff';
      x.textAlign = 'center';
      x.font = `600 54px "Instrument Sans Variable", sans-serif`;
      x.fillText(s.name, 128, 60);
      x.font = `700 84px ${DISPLAY}`;
      x.fillText(QUERIES[q].v[i].toFixed(2), 128, 152);
      s.tex.needsUpdate = true;
    });
  label();
  let flash = 0;
  const tip = new THREE.Vector3();
  const from = new THREE.Vector3();
  return {
    group,
    hot: (f) => f.ray.ray.distanceToPoint(holder.getWorldPosition(tip)) < 2.6 || f.ray.intersectObjects(slabs.map((s) => s.mesh)).length > 0,
    act(f, hit) {
      if (hit && !this.hot!(f)) return;
      q = (q + 1) % QUERIES.length;
      flash = 1;
      label();
      say(QUERIES[q].key);
    },
    update(f) {
      title.material.uniforms.uShow.value = f.near;
      title.material.uniforms.uTear.value = f.speed;
      flash = damp(flash, 0, 1.8, f.dt);
      holder.rotation.set(0.1 + f.mouse.y * -0.25, f.mouse.x * 0.6 + Math.sin(f.t * 0.25) * 0.25, Math.PI * 0 + Math.sin(f.t * 0.2) * 0.06 + flash * 0.8);
      const v = QUERIES[q].v;
      slabs.forEach((s, i) => {
        s.h = damp(s.h, f.near > 0.2 ? v[i] * TALL : 0.3, 2.6 - i * 0.4, f.dt);
        s.u.uH.value = s.h;
        s.mesh.scale.y = 1;
      });
      inn[0].mesh.material.uniforms.uPower.value = v[0] * v[0] * 1.5 * f.near + flash;
      inn[1].mesh.material.uniforms.uPower.value = v[1] * v[1] * 1.5 * f.near + flash;
      heart.material.uniforms.uPower.value = 0.5 + flash * 2;
      const slab = slabs[2];
      outs.forEach((b, i) => {
        const k = i / 6 - 0.5;
        from.set(P.x + 0.9, P.y - k * 0.9, 0);
        tip.set(slab.mesh.position.x - 0.7, Math.max(0.3, slab.h * 0.55 - k * slab.h * 0.75), slab.mesh.position.z + 0.2);
        tip.y += Math.sin(f.t * 0.8 + i) * 0.05;
        b.set(from, tip);
        b.mesh.material.uniforms.uPower.value = (0.75 + flash) * f.near;
      });
    },
  };
}
