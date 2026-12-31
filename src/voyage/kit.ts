import * as THREE from 'three';

/** Uniforms shared by every material, so one write per frame reaches them all. */
export const shared = {
  uTime: { value: 0 },
  uFog: { value: new THREE.Color('#1d3a44') },
  uTop: { value: new THREE.Color('#04070d') },
  uDensity: { value: 0.017 },
  uDisc: { value: new THREE.Color('#dfe9e6') },
  uDiscDir: { value: new THREE.Vector3(0, 0.16, -1).normalize() },
  uDawn: { value: 0 },
  uPixel: { value: 1 },
  /** How far the camera had to step back for a narrow screen. */
  uReach: { value: 1 },
};

export const NOISE = /* glsl */ `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float hash3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float noise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+17.;a*=.5;}return s;}
`;

export const FOG = /* glsl */ `
uniform vec3 uFog; uniform float uDensity;
float fogT(vec3 w){float d=distance(w,cameraPosition)*uDensity;return exp(-d*d);}
`;

type Uniforms = Record<string, THREE.IUniform>;

export function material(
  uniforms: Uniforms,
  vertexShader: string,
  fragmentShader: string,
  extra: THREE.ShaderMaterialParameters = {},
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, ...uniforms },
    vertexShader: `uniform float uTime;\n${vertexShader}`,
    fragmentShader: `uniform float uTime;\n${FOG}\n${NOISE}\n${fragmentShader}`,
    ...extra,
  });
}

export const glow: THREE.ShaderMaterialParameters = {
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
};

const WORLD_VERT = /* glsl */ `
varying vec3 vW; varying vec3 vN; varying vec2 vUv;
void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
export { WORLD_VERT };

/** Stone / painted wood: lit by the disc from behind, with rim light and fog. */
export function matte(color: string, rough = 0): THREE.ShaderMaterial {
  return material(
    { uColor: { value: new THREE.Color(color) }, uRough: { value: rough } },
    WORLD_VERT,
    /* glsl */ `
    varying vec3 vW; varying vec3 vN; uniform vec3 uColor,uDisc,uDiscDir,uTop; uniform float uRough;
    void main(){
      vec3 n=normalize(vN); vec3 v=normalize(cameraPosition-vW);
      float k=noise3(vW*3.)*.6+noise3(vW*9.)*.4;
      n=normalize(n+(k-.5)*uRough);
      float d=max(0.,dot(n,normalize(uDiscDir+vec3(0,.15,0))));
      float rim=pow(1.-max(0.,dot(n,v)),3.);
      vec3 amb=mix(uFog*.35,uTop+.02,n.y*.5+.5);
      vec3 c=uColor*mix(1.,k,.6*step(.001,uRough))*(amb*1.4+uDisc*d*.9)+uDisc*rim*.35;
      c*=smoothstep(-.6,1.2,vW.y)*.6+.4;
      gl_FragColor=vec4(mix(uFog,c,fogT(vW)),1.);
    }`,
  );
}

export interface Beam {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  set(from: THREE.Vector3, to: THREE.Vector3): void;
}

const beamGeo = (() => {
  const g = new THREE.PlaneGeometry(1, 2, 24, 1);
  g.translate(0.5, 0, 0);
  return g;
})();

/** A ribbon of light between two points that always faces the camera. */
export function beam(color: THREE.ColorRepresentation, width: number, power = 1, flow = 1, tail = 0): Beam {
  const u = {
    uA: { value: new THREE.Vector3() },
    uB: { value: new THREE.Vector3() },
    uColor: { value: new THREE.Color(color) },
    uWidth: { value: width },
    uPower: { value: power },
    uFlow: { value: flow },
    uTail: { value: tail },
  };
  const mesh = new THREE.Mesh(
    beamGeo,
    material(
      u,
      /* glsl */ `
      uniform vec3 uA,uB; uniform float uWidth; varying vec2 vP; varying vec3 vW;
      void main(){vP=position.xy;vec3 a=(modelMatrix*vec4(uA,1.)).xyz,b=(modelMatrix*vec4(uB,1.)).xyz;
        vec3 p=mix(a,b,position.x);vec3 s=normalize(cross(b-a,cameraPosition-p));
        vW=p+s*position.y*uWidth;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      /* glsl */ `
      varying vec2 vP; varying vec3 vW; uniform vec3 uColor; uniform float uPower,uFlow,uTail;
      void main(){float y=abs(vP.y);
        float core=exp(-y*y*60.),halo=exp(-y*y*7.)*.28*(1.-y);
        float m=.72+.28*noise(vec2(vP.x*14.-uTime*3.*uFlow,vP.y*1.5+uTime*.2));
        float ends=mix(smoothstep(0.,.06,vP.x)*smoothstep(1.,.97,vP.x),pow(vP.x,2.5),uTail);
        gl_FragColor=vec4(uColor*(core*1.6+halo)*m*ends*uPower*fogT(vW),1.);}`,
      { ...glow, side: THREE.DoubleSide },
    ),
  );
  mesh.frustumCulled = false;
  return {
    mesh,
    set(from, to) {
      u.uA.value.copy(from);
      u.uB.value.copy(to);
    },
  };
}

/** Soft round light. */
export function orb(color: THREE.ColorRepresentation, size: number, power = 1): THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    material(
      { uColor: { value: new THREE.Color(color) }, uPower: { value: power }, uSize: { value: size } },
      /* glsl */ `uniform float uSize; varying vec2 vP; varying vec3 vW;
      void main(){vP=position.xy;vec4 w=modelMatrix*vec4(0,0,0,1);vW=w.xyz;vec4 e=viewMatrix*w;e.xy+=position.xy*uSize;gl_Position=projectionMatrix*e;}`,
      /* glsl */ `varying vec2 vP; varying vec3 vW; uniform vec3 uColor; uniform float uPower;
      void main(){float r=length(vP);float a=exp(-r*r*40.)*2.+exp(-r*r*5.)*.35*smoothstep(1.,.5,r);gl_FragColor=vec4(uColor*a*uPower*fogT(vW),1.);}`,
      glow,
    ),
  );
  m.frustumCulled = false;
  return m;
}

export const DISPLAY = '"Anybody Variable", "Arial Black", sans-serif';

export function textTexture(text: string, w: number, h: number, font: string, stroke = 0): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d')!;
  x.font = font;
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  const m = x.measureText(text);
  const asc = m.actualBoundingBoxAscent;
  const k = Math.min((w * 0.96) / m.width, (h * 0.94) / asc);
  x.translate(w / 2, h * 0.98);
  x.scale(k, k);
  // R: filled letter. G: outline. Both survive mip-mapping better than alpha tricks.
  x.fillStyle = '#f00';
  x.fillText(text, 0, 0);
  if (stroke) {
    x.globalCompositeOperation = 'lighter';
    x.strokeStyle = '#0f0';
    x.lineWidth = stroke / k;
    x.lineJoin = 'round';
    x.strokeText(text, 0, 0);
  }
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

/** Giant lettering that stands in the water; it tears apart while the camera is travelling. */
export function sign(text: string, width: number): THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
  const h = width / 4;
  const tex = textTexture(text, 2048, 512, `800 ultra-expanded 300px ${DISPLAY}`, 9);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, h),
    material(
      { uMap: { value: tex }, uShow: { value: 0 }, uTear: { value: 0 }, uTint: { value: new THREE.Color('#ffffff') } },
      WORLD_VERT,
      /* glsl */ `
      varying vec2 vUv; varying vec3 vW; uniform sampler2D uMap; uniform float uShow,uTear; uniform vec3 uTint;
      void main(){
        float row=floor(vUv.y*26.); float j=hash(vec2(row,floor(uTime*9.)));
        vec2 uv=vUv; float t=uTear+(1.-uShow)*.5;
        uv.x+=(j-.5)*t*.35*step(.45,hash(vec2(row,3.+floor(uTime*5.))));
        vec4 a=texture2D(uMap,uv),b=texture2D(uMap,uv+vec2(.004+t*.02,0.));
        float scan=.75+.25*sin(vUv.y*420.);
        float sweep=smoothstep(.16,0.,abs(vUv.x-fract(uTime*.07)*1.6+.3));
        float fill=a.r*(.05+.16*sweep)*scan;
        vec3 c=uTint*(a.g*.75+fill)+vec3(b.g*.1,0.,b.g*.22);
        float cut=smoothstep(0.,.25,uShow*1.25-hash(vec2(row,7.)));
        gl_FragColor=vec4(c*cut*fogT(vW)*(.35+.65*smoothstep(0.,.5,vUv.y)),1.);
      }`,
      { ...glow, side: THREE.DoubleSide },
    ),
  );
  mesh.name = 'sign';
  mesh.position.y = mesh.userData.y = h / 2 - 0.05;
  return mesh;
}

export interface Frame {
  t: number;
  dt: number;
  /** 1 while the camera is parked at this installation. */
  near: number;
  speed: number;
  ray: THREE.Raycaster;
  mouse: THREE.Vector2;
  /** False until the pointer has moved once. */
  pointed: boolean;
  calm: boolean;
}

export interface Installation {
  group: THREE.Group;
  update(f: Frame): void;
  /** Runs the installation. `hit` is false for the button and the idle demo. */
  act?(f: Frame, hit: boolean): string | void;
  /** True if the pointer is over something that can be clicked. */
  hot?(f: Frame): boolean;
}

export const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
