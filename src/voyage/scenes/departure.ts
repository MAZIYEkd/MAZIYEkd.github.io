import * as THREE from 'three';
import { DISPLAY, damp, glow, material, textTexture, type Installation } from '../kit';

/** The name, written in spray above the water. The pointer pushes it apart. */
export function departure(small: boolean): Installation {
  const group = new THREE.Group();
  const W = 1024;
  const H = 256;
  const tex = textTexture('MA ZIYE', W, H, `800 ultra-expanded 200px ${DISPLAY}`);
  const px = (tex.image as HTMLCanvasElement).getContext('2d')!.getImageData(0, 0, W, H).data;
  const spots: number[] = [];
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) if (px[(y * W + x) * 4] > 120) spots.push(x, y);

  const n = small ? 26000 : 60000;
  const home = new Float32Array(n * 3);
  const seed = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const s = Math.floor(Math.random() * (spots.length / 2)) * 2;
    home[i * 3] = ((spots[s] + Math.random()) / W - 0.5) * 24;
    home[i * 3 + 1] = (1 - (spots[s + 1] + Math.random()) / H) * 6;
    home[i * 3 + 2] = (Math.random() - 0.5) * 0.7;
    seed[i * 3] = Math.random();
    seed[i * 3 + 1] = Math.random();
    seed[i * 3 + 2] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(home, 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(seed, 3));
  const u = {
    uForm: { value: 0 },
    uPush: { value: new THREE.Vector3(0, -50, 0) },
    uKick: { value: 0 },
  };
  const pts = new THREE.Points(
    geo,
    material(
      u,
      /* glsl */ `
      attribute vec3 seed; uniform float uForm,uPixel,uKick,uReach; uniform vec3 uPush; varying float vA; varying vec3 vW; varying float vS;
      vec3 drift(vec3 p,float t){return vec3(sin(p.y*1.3+t)+cos(p.z*2.+t*.7),sin(p.x*.9+t*.8)+cos(p.y*1.7-t),sin(p.x*1.1-t*.6)+cos(p.y*1.2+t));}
      void main(){
        vec3 p=position; float late=smoothstep(seed.x*.55,seed.x*.55+.45,uForm);
        vec3 far=vec3((seed.x-.5)*60.,seed.y*seed.y*16.,(seed.z-.5)*46.);
        p=mix(far+drift(far*.2,uTime*.5)*1.5,p,late*late*(3.-2.*late));
        p+=drift(p*.8+seed*2.,uTime*.6)*(.025+.35*pow(seed.y,14.));
        // Lower edge drips toward the water
        float drip=pow(seed.z,9.)*fract(uTime*.12+seed.x);p.y-=drip*3.*late;
        vec4 w=modelMatrix*vec4(p,1.);
        vec2 d=w.xy-uPush.xy; float r=length(d);
        float f=exp(-r*r*.42)*(1.+uKick*3.);
        w.xyz+=vec3(normalize(d+.0001)*f*1.5,f*(seed.y*5.-1.))*late;
        vW=w.xyz;vS=seed.y;vA=(1.-drip*.8)*mix(.35,1.,late);
        vec4 e=viewMatrix*w;gl_Position=projectionMatrix*e;
        gl_PointSize=uPixel*sqrt(uReach)*(34.+46.*pow(seed.y,10.))/-e.z;
      }`,
      /* glsl */ `
      varying float vA,vS; varying vec3 vW; uniform vec3 uDisc;
      void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
        float tw=.6+.4*sin(uTime*2.+vS*60.);
        gl_FragColor=vec4(uDisc*(1.-r)*vA*tw*1.5*fogT(vW),1.);}`,
      glow,
    ),
  );
  pts.position.y = 2.7;
  pts.frustumCulled = false;
  group.add(pts);

  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  let form = 0;
  return {
    group,
    update(f) {
      form = damp(form, f.near > 0.35 ? 1 : 0, f.near > 0.35 ? 0.95 : 2.2, f.dt);
      u.uForm.value = f.calm ? f.near : form;
      plane.constant = -group.position.z;
      if (f.pointed && f.ray.ray.intersectPlane(plane, hit)) u.uPush.value.lerp(hit, 1 - Math.exp(-9 * f.dt));
      u.uKick.value = damp(u.uKick.value, 0, 2.5, f.dt);
    },
    act() {
      u.uKick.value = 1;
    },
  };
}
