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
// Thin-film colour, like oil on water
vec3 film(float c,float k){return .5+.5*cos(6.2832*(c*1.7+k+vec3(0.,.33,.67)));}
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

/** Out-of-focus drops hanging in the air around an installation. */
export function bokeh(tints: string[], n: number, box: [number, number, number], seedY = 0): THREE.Points {
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const rnd = new Float32Array(n * 2);
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    // Clump along a loose diagonal so the drops read as a cloud, not as snow
    const k = Math.random() * 2 - 1;
    const g = () => (Math.random() + Math.random() + Math.random()) / 1.5 - 1;
    pos.set([(k * 0.8 + g() * 0.45) * box[0], Math.abs(seedY + (k * 0.35 + g() * 0.6 + 0.5) * box[1]), g() * box[2]], i * 3);
    c.set(tints[Math.floor(Math.random() * tints.length)]);
    col.set([c.r, c.g, c.b], i * 3);
    rnd.set([Math.random(), Math.random()], i * 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('tint', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('rnd', new THREE.BufferAttribute(rnd, 2));
  const p = new THREE.Points(
    geo,
    material(
      {},
      /* glsl */ `attribute vec3 tint; attribute vec2 rnd; uniform float uPixel; varying vec3 vC,vW; varying float vB;
      void main(){vec3 p=position;float t=uTime*(.12+rnd.x*.2);p+=vec3(sin(t+rnd.y*40.),sin(t*1.3+rnd.x*40.)*.7,cos(t*.9+rnd.y*20.))*.8;p.y=max(p.y,.15);
        vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vec4 e=viewMatrix*w;gl_Position=projectionMatrix*e;
        float s=mix(.05,.34,pow(rnd.x,7.));vB=smoothstep(.07,.24,s);vC=tint*mix(1.5,.34,vB)*(.6+.4*sin(uTime*1.4+rnd.y*60.));
        gl_PointSize=min(90.,uPixel*s*1080./-e.z);}`,
      /* glsl */ `varying vec3 vC,vW; varying float vB;
      void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
        float disc=smoothstep(1.,.86,r)*(.55+.6*smoothstep(.55,.95,r));float dot=1.-r;
        gl_FragColor=vec4(vC*mix(dot*dot*1.4,disc*.8,vB)*fogT(vW),1.);}`,
      glow,
    ),
  );
  p.frustumCulled = false;
  return p;
}

/** Polished metal that picks up the sky and a thin rainbow at the edges. */
export function chrome(tint: string): THREE.ShaderMaterial {
  return material(
    { uTint: { value: new THREE.Color(tint) } },
    WORLD_VERT,
    /* glsl */ `varying vec3 vW,vN; uniform vec3 uTint,uTop,uDisc,uDiscDir;
    void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);float c=max(0.,dot(n,v));vec3 r=reflect(-v,n);
      vec3 e=mix(uFog*.9,uTop,smoothstep(-.1,.6,r.y));e+=uDisc*pow(max(0.,dot(r,uDiscDir)),24.)*1.6;
      e+=uDisc*smoothstep(.75,1.,sin(r.y*7.+r.x*4.+noise3(vW*1.5)*2.))*.5;
      vec3 k=film(c+noise3(vW*.8)*.35,r.x*.2);float f=.35+.65*pow(1.-c,2.);
      gl_FragColor=vec4(mix(uFog,uTint*e*1.2+k*f*.42*(uDisc*.5+uFog),fogT(vW)),1.);}`,
  );
}

/** A sheet of wet glass showing the real interface of a project. The camera sails past it. */
export function pane(url: string, w = 11): THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
  const h = (w * 800) / 1280;
  const tex = new THREE.TextureLoader().load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    material(
      { uMap: { value: tex }, uHalf: { value: new THREE.Vector2(w / 2, h / 2) }, uShow: { value: 0 } },
      `varying vec3 vW,vN;varying vec2 vP;void main(){vP=position.xy;vec4 q=modelMatrix*vec4(position,1.);vW=q.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}`,
      /* glsl */ `varying vec3 vW,vN;varying vec2 vP;uniform sampler2D uMap;uniform vec2 uHalf;uniform vec3 uDisc;uniform float uShow;
      void main(){vec2 q=abs(vP)-uHalf+.45;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.45;if(d>0.)discard;
        float rim=smoothstep(-.55,0.,d);vec2 g=vec2(fbm(vP*1.1+uTime*.05),fbm(vP*1.1+9.-uTime*.04))-.47;
        vec2 uv=(vP/uHalf)*.5+.5+g*.022-(vP/uHalf)*rim*rim*.07;vec2 s=vec2(.0025+rim*.02,0.)+g*.01;
        vec3 c=vec3(texture2D(uMap,uv+s).r,texture2D(uMap,uv).g,texture2D(uMap,uv-s).b);
        float f=abs(dot(normalize(vN),normalize(cameraPosition-vW)));
        c=c*1.35+uFog*.18+film(f+g.x*1.5+vP.y*.05,0.)*(rim*rim*.42+.012+smoothstep(.1,.34,g.y)*.05)*(uDisc*.7+.2);
        float a=.93*smoothstep(0.,-.04,d)*uShow*smoothstep(1.,6.,distance(vW,cameraPosition));gl_FragColor=vec4(mix(uFog,c,fogT(vW)),a);}`,
      { transparent: true, side: THREE.DoubleSide },
    ),
  );
  m.position.y = h / 2 + 0.9;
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
        gl_FragColor=vec4(c*cut*fogT(vW)*(.35+.65*smoothstep(0.,.5,vUv.y))*smoothstep(4.,14.,distance(vW,cameraPosition)),1.);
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
