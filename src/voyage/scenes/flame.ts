import * as THREE from 'three';
import { bokeh, chrome, damp, glow, material, orb, sign, type Installation } from '../kit';

/** A gas flame burning on the water: one ray-marched body and a ring of jets. */
export function flame(small: boolean): Installation {
  const group = new THREE.Group();
  const title = sign('FLAME', 34);
  title.position.z = -16;
  title.material.uniforms.uTint.value.set('#7fb0ff');
  group.add(title);

  const u = { uLean: { value: new THREE.Vector2() }, uGas: { value: 0 }, uC: { value: new THREE.Vector3() } };
  const body = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 13),
    material(
      u,
      /* glsl */ `varying vec3 vW; uniform vec3 uC;
      void main(){vec3 f=cameraPosition-uC;f.y=0.;f=normalize(f);vec3 r=vec3(f.z,0.,-f.x);
        vW=uC+r*position.x+vec3(0.,position.y+6.,0.)+f*2.;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      /* glsl */ `varying vec3 vW; uniform vec3 uC; uniform vec2 uLean; uniform float uGas;
      void main(){
        vec3 rd=normalize(vW-cameraPosition);vec3 p=vW-uC;float st=4.6/${small ? '18.' : '30.'};
        p+=rd*st*hash(gl_FragCoord.xy);vec3 sum=vec3(0.);
        float H=6.2+uGas*4.;
        for(int i=0;i<${small ? 18 : 30};i++){
          float y=clamp((p.y-.9)/H,0.,1.);
          vec3 q=p;q.x-=uLean.x*y*y*3.4;q.z-=uLean.y*y*y*2.;
          float n=noise3(vec3(q.x*.95,q.y*.55-uTime*(3.4+uGas*2.),q.z*.95))-.5;
          float n2=noise3(vec3(q*2.3)-vec3(0.,uTime*6.,0.))-.5;
          float r=length(q.xz)+(n*1.6+n2*.55)*(.15+y*1.3);
          float prof=(1.55+uGas*.5)*sqrt(y+.02)*pow(1.-y,.75)*2.1;
          float d=smoothstep(.0,.9,prof-r)*step(.85,p.y)*smoothstep(1.,.86,y);
          float skin=d*(1.-d)*4.;float inner=smoothstep(.55,1.,d)*(1.-smoothstep(.0,.38,y));
          vec3 c=mix(vec3(.05,.22,1.),vec3(.25,.75,1.),skin);
          c=mix(c,vec3(1.,.55,.25),smoothstep(.62,1.,y+n*.3)*.55);
          sum+=(c*(skin*.36+d*.09)+vec3(.5,.8,1.)*inner*.10)*st*(1.5-y*.6);
          p+=rd*st;}
        gl_FragColor=vec4(sum*1.15*fogT(uC),1.);}`,
      { ...glow, depthTest: true },
    ),
  );
  body.frustumCulled = false;
  group.add(body);

  group.add(bokeh(['#4f8dff', '#9fd0ff', '#6a5cff', '#ffb48a'], 460, [15, 11, 9]));

  // Burner
  const iron = chrome('#b9c6e6');
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.24, 12, 90), iron);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.55;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.1, 0.8, 48), iron);
  cup.position.y = 0.5;
  group.add(ring, cup);

  const JETS = 26;
  const jet = new THREE.InstancedBufferGeometry();
  const quad = new THREE.PlaneGeometry(1, 1);
  jet.index = quad.index;
  jet.setAttribute('position', quad.attributes.position);
  jet.setAttribute('uv', quad.attributes.uv);
  const at = new Float32Array(JETS * 4);
  for (let i = 0; i < JETS; i++) {
    const a = (i / JETS) * Math.PI * 2;
    at.set([Math.cos(a) * 3.4, 0.7, Math.sin(a) * 3.4, i * 0.37], i * 4);
  }
  jet.setAttribute('at', new THREE.InstancedBufferAttribute(at, 4));
  jet.instanceCount = JETS;
  const jets = new THREE.Mesh(
    jet,
    material(
      u,
      /* glsl */ `attribute vec4 at; uniform vec2 uLean; uniform float uGas; varying vec2 vUv; varying float vS; varying vec3 vW;
      void main(){vUv=uv;vS=at.w;vec4 w=modelMatrix*vec4(at.xyz,1.);vec4 e=viewMatrix*w;float h=1.25+uGas*1.3+.18*sin(uTime*7.+at.w*9.);
        e.x+=position.x*.62+uLean.x*uv.y*uv.y*.9;e.y+=uv.y*h;vW=w.xyz;gl_Position=projectionMatrix*e;}`,
      /* glsl */ `varying vec2 vUv; varying float vS; varying vec3 vW;
      void main(){float y=vUv.y;float x=(vUv.x-.5)*2.+(noise(vec2(y*3.-uTime*5.,vS*7.))-.5)*y*.7;
        float w=.75*sqrt(y+.01)*pow(1.-y,.7)*1.6;float d=smoothstep(w,w-.35,abs(x));float skin=smoothstep(w-.45,w,abs(x))*d;
        gl_FragColor=vec4((vec3(.04,.2,1.)*d*.5+vec3(.2,.7,1.)*skin*1.3+vec3(.6,.85,1.)*d*exp(-y*6.)*.5)*fogT(vW),1.);}`,
      glow,
    ),
  );
  jets.frustumCulled = false;
  group.add(jets);
  const halo = orb('#2b6bff', 15, 0.32);
  halo.position.y = 4;
  group.add(halo);

  // Embers
  const n = small ? 200 : 500;
  const seed = new Float32Array(n * 3).map(() => Math.random());
  const eg = new THREE.BufferGeometry();
  eg.setAttribute('position', new THREE.BufferAttribute(seed, 3));
  const embers = new THREE.Points(
    eg,
    material(
      u,
      `uniform float uPixel,uGas;uniform vec2 uLean;varying float vA;varying vec3 vW;
      void main(){float l=fract(position.x+uTime*(.08+.1*position.y));float a=position.z*6.283+l*3.;
        vec3 p=vec3(cos(a)*(1.+l*4.),1.+l*(12.+uGas*6.),sin(a)*(1.+l*4.));p.x+=uLean.x*l*l*7.;vA=sin(l*3.14)*(.4+uGas);
        vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vec4 e=viewMatrix*w;gl_Position=projectionMatrix*e;gl_PointSize=uPixel*(18.+30.*position.y)/-e.z;}`,
      `varying float vA;varying vec3 vW;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(vec3(.45,.72,1.)*(1.-r)*vA*1.3*fogT(vW),1.);}`,
      glow,
    ),
  );
  embers.frustumCulled = false;
  group.add(embers);

  let gas = 0;
  return {
    group,
    act() {
      gas = 1.25;
    },
    update(f) {
      title.material.uniforms.uShow.value = f.near;
      title.material.uniforms.uTear.value = f.speed;
      group.getWorldPosition(u.uC.value);
      gas = damp(gas, 0, 0.7, f.dt);
      u.uGas.value = damp(u.uGas.value, gas, 6, f.dt);
      u.uLean.value.x = damp(u.uLean.value.x, f.mouse.x * 0.9, 2.5, f.dt);
      u.uLean.value.y = damp(u.uLean.value.y, -f.mouse.y * 0.5, 2.5, f.dt);
      halo.material.uniforms.uPower.value = 0.3 + u.uGas.value * 0.5 + Math.sin(f.t * 11) * 0.015;
    },
  };
}
