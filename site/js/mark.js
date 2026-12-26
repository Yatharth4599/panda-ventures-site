// The orbital P, rebuilt as three real surfaces in space.
//   canopy = Intelligence, blade (+ curl) = Execution, sheet = Coordination
// Seen straight on it matches the approved logo. Its depth only shows when it turns.
import * as THREE from '../vendor/three.module.min.js';
import { MARK } from './mark-data.js';

const S = 1 / 150, CX = 795, CY = 755;
export const CAM_D = 24; // camera distance at which the front view is exact

const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const DEPTH = {
  canopy: (t, u) => Math.sin(Math.PI * t ** 1.35) ** 1.3 * (1.3 - 3.1 * u + 1.2 * Math.sin(Math.PI * u)),
  blade: (t, u) => 1.5 * (1 - t) ** 2 + 0.12 * Math.sin(Math.PI * t) * (1 - 2 * u),
  curl: (t, u) => 0.1 + Math.sin(Math.PI * t) * (0.9 * (1 - u) - 0.1),
  sheet: (t, u) => (1 - smooth(.72, 1, t)) * (-2.4 * smooth(0, 1, u) + 0.6 * Math.sin(Math.PI * u)),
};
// draw order for the intro: the light runs tip -> blade -> curl -> canopy -> stem -> sheet
const DRAW = { blade: [0, .34, 0], curl: [.26, .42, 1], canopy: [.34, .8, 1], sheet: [.74, 1, 0] };

// where a 4:3 flag sits on each surface (centre x, y, width, height), so its emblem lands on the widest part
const FLAG_AT = { canopy: [3.0, 2.2, 6.8, 5.1], sheet: [-1.5, -2.25, 5.9, 4.42] };

const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

export function point(name, t, u, out = new THREE.Vector3()) {
  const m = MARK[name], f = t * (m.nt - 1), i = Math.min(m.nt - 2, f | 0), k = f - i;
  const l = (p, q) => p + (q - p) * k;
  const x = l(m.a[i][0], m.a[i + 1][0]) * (1 - u) + l(m.b[i][0], m.b[i + 1][0]) * u;
  const y = l(m.a[i][1], m.a[i + 1][1]) * (1 - u) + l(m.b[i][1], m.b[i + 1][1]) * u;
  const z = DEPTH[name](t, u), p = (CAM_D - z) / CAM_D; // undo perspective so the front view stays exact
  return out.set((x - CX) * S * p, -(y - CY) * S * p, z);
}

const VERT = `
varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec2 vP;
void main(){ vUv=uv; vP=position.xy; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`;
const FRAG = `
precision highp float;
uniform sampler2D map; uniform float uDraw,uDir,uGain,uTime,uFlow,uRim,uFresh; uniform vec3 uIvory; uniform sampler2D fA,fB; uniform vec4 uRect; uniform float uFlag,uReveal,uSilk,uA,uB; varying vec2 vP; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){
  float t=vUv.x,u=vUv.y;
  vec3 c=texture2D(map,vec2(u,t)).rgb;
  float f=1.-abs(dot(normalize(vN),normalize(vV)));
  // a flag laid over the surface like silk: it takes the mark's own light, and a new one follows the ribbon in
  if(uFlag>.002&&uA+uB>.01){
    vec2 q=clamp((vP-uRect.xy)/uRect.zw+.5,.004,.996); float o=uDir>.5?1.-t:t;
    float r=1.-smoothstep(uReveal-.10,uReveal,o); vec3 fl=mix(texture2D(fA,q).rgb,texture2D(fB,q).rgb,r);
    float L=dot(c,vec3(.34,.33,.33)); float fold=.5+.5*sin(vP.x*2.1-vP.y*3.3+uSilk+1.4*sin(vP.y*1.1+uSilk*.6));
    fl.g-=.15*min(fl.r,fl.g)*(1.-fl.b); // yellow leans to gold in low light
    float g=dot(fl,vec3(.3,.59,.11)); fl=mix(vec3(g),fl,.62)*vec3(1.,.955,.88); // dyed silk, not print
    vec3 k=fl*(.10+.98*pow(L,.66))*(.70+.38*fold);
    c=mix(c,k+c*.14,uFlag*mix(uA,uB,r)); c+=uIvory*uFlag*.55*exp(-pow((o-uReveal)/.018,2.))*step(.01,uReveal)*step(uReveal,1.02);
  }
  // turned away from front-on the film catches light along its edges
  float e=min(u,1.-u); float w=fwidth(u)*1.4+1e-5;
  c+=uIvory*uRim*(pow(f,2.5)*.2+exp(-e/.010)*.34);
  // a slow travelling light, the orbit itself
  float d=uDir>.5?1.-t:t; float b=fract(d-uTime); c*=1.+uFlow*exp(-pow((b-.5)/.09,2.));
  float head=smoothstep(uDraw+.001,uDraw-.06,d); float spark=exp(-pow((d-uDraw)/.035,2.))*step(.001,uDraw)*step(uDraw,.999);
  c=c*head+uIvory*spark*.7*head;
  float aa=smoothstep(0.,w,e);
  gl_FragColor=vec4(c*aa*uGain,1.);
}`;

function ribbon(name) {
  const m = MARK[name], NT = 220, NU = 24, pos = [], uv = [], idx = [], v = new THREE.Vector3();
  for (let i = 0; i <= NT; i++) for (let j = 0; j <= NU; j++) {
    point(name, i / NT, j / NU, v); pos.push(v.x, v.y, v.z); uv.push(i / NT, j / NU);
    if (i < NT && j < NU) { const a = i * (NU + 1) + j, b = a + NU + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const map = new THREE.DataTexture(bytes(m.rgba), m.nu, m.nt);
  map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, depthTest: false,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { map: { value: map }, uDraw: { value: 1.1 }, uDir: { value: DRAW[name][2] }, uGain: { value: 1 }, uTime: { value: 0 }, uFlow: { value: 0 }, uRim: { value: 0 }, fA: { value: null }, fB: { value: null }, uRect: { value: new THREE.Vector4(...(FLAG_AT[name] || [0, 0, 1, 1])) }, uFlag: { value: 0 }, uA: { value: 0 }, uB: { value: 0 }, uReveal: { value: 1.2 }, uSilk: { value: 0 }, uFresh: { value: 0 }, uIvory: { value: new THREE.Color().setRGB(.93, .9, .85) } },
  });
  if (name === 'blade' || name === 'curl') { mat.blending = THREE.CustomBlending; mat.blendEquation = THREE.MaxEquation; mat.blendSrc = mat.blendDst = THREE.OneFactor; }
  return new THREE.Mesh(g, mat);
}

// soft warm halo that hugs the blade in depth, fitted to the falloff in the reference
function halo() {
  const NT = 80, NU = 24, R = 1.5, pos = [], uv = [], idx = [], v = new THREE.Vector3();
  for (let i = 0; i <= NT; i++) for (let j = 0; j <= NU; j++) {
    const t = i / NT, s = j / NU * 2 - 1; point('blade', t, .5, v);
    const cap = i === 0 ? -.55 : 0; // run a little past the tip
    pos.push(v.x + cap, v.y + s * R, v.z); uv.push(i === 0 ? -.06 : t, s * R);
    if (i < NT && j < NU) { const a = i * (NU + 1) + j, b = a + NU + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uGain: { value: 1 } },
    vertexShader: `varying vec2 p; void main(){ p=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `precision highp float; varying vec2 p; uniform float uGain;
    void main(){ float d=abs(p.y), t=p.x; float ends=smoothstep(-.06,.03,t)*(1.-smoothstep(.62,.95,t));
      float a=(exp(-d*7.5)*(.17+.16*exp(-pow((t-.05)/.09,2.)))+exp(-d*2.6)*.06)*ends; a*=smoothstep(1.5,.9,d);
      gl_FragColor=vec4(vec3(.80,.70,.54)*a*uGain,1.); }`,
  });
  return new THREE.Mesh(g, mat);
}

export function createMark() {
  const root = new THREE.Group(), parts = {};
  for (const [k, names] of Object.entries({ coordination: ['sheet'], intelligence: ['canopy'], execution: ['blade', 'curl'] })) {
    const grp = new THREE.Group(); grp.meshes = names.map(n => { const m = ribbon(n); m.name = n; grp.add(m); return m; });
    parts[k] = grp; root.add(grp);
  }
  const h = halo(); h.renderOrder = -1; parts.execution.add(h); parts.execution.halo = h;
  const all = Object.values(parts).flatMap(p => p.meshes);
  return {
    root, parts,
    set(k, v) { for (const m of all) m.material.uniforms[k].value = v; },
    // 0..1 light travels the whole ribbon
    draw(p) { for (const m of all) { const [a, b] = DRAW[m.name]; m.material.uniforms.uDraw.value = p >= 1 ? 1.1 : Math.max(0, (p - a) / (b - a)) * 1.08; } h.material.uniforms.uGain.value = smooth(.1, .5, p); },
    gain(k, v) { for (const m of parts[k].meshes) m.material.uniforms.uGain.value = v; if (k === 'execution') h.material.uniforms.uGain.value = v; },
  };
}
