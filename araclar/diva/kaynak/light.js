import { T, V, C, PI, clamp, lerp, smooth } from './util.js';
import { SU, SKYUV } from './sky.js';
/* ---------- ortak ışık: uzak durağan gölge, gökyüzü görünürlüğü hacmi, zemin sekmesi, sokak ışığı hacmi, yönlü sis ---------- */
export const GR = { x0: -238, z0: -186, sx: 476, sz: 440, h: 96, nx: 160, nz: 148, ny: 24, vx0: -44, vz0: -352, vsx: 88, vsz: 82, vy: 15.2, vh: 34 };
export const LU = {
  uFS: { value: null }, uFM: { value: new T.Matrix4() }, uFSk: { value: 0 }, uFSp: { value: 1 / 2048 }, uGI: { value: null }, uGL: { value: null }, uGIK: { value: 0 }, uLit: { value: null }, uBnc: { value: V(0, 0, 0) }, uFog: { value: new T.Vector4(.0009, 420, 0, 1) }, uLampK: { value: 0 }, uRain: { value: 0 },
};
const vec = (...a) => `vec3(${a.map(v => v.toFixed(3)).join(',')})`;
export const LPARS = `precision highp sampler3D; precision highp sampler2DShadow;
uniform sampler2D uSky,uSkyB; uniform float uSkyK; uniform sampler2DShadow uFS; uniform mat4 uFM; uniform float uFSk,uFSp,uGIK,uLampK; uniform sampler3D uGI,uGL; uniform sampler2D uLit; uniform vec3 uBnc; uniform vec4 uFog,uCS; uniform sampler2D uNoiseC;
${SKYUV}
vec3 skyL(vec3 d,float l){ vec2 u=skyUV(d); return mix(textureLod(uSky,u,l).rgb,textureLod(uSkyB,u,l).rgb,uSkyK); }
float farSh(vec3 p){ if(uFSk<.5) return 1.; vec3 q=(uFM*vec4(p,1.)).xyz; if(q.x<.002||q.x>.998||q.y<.002||q.y>.998||q.z>1.) return 1.; float t=uFSp*1.1; float s=texture(uFS,q)*2.; s+=texture(uFS,q+vec3(t,t*.4,0.))+texture(uFS,q+vec3(-t*.4,t,0.))+texture(uFS,q+vec3(-t,-t*.4,0.))+texture(uFS,q+vec3(t*.4,-t,0.)); return s/6.; }
float cldSh(vec3 p){ if(uCS.z<.01) return 1.; vec2 q=p.xz+uCS.xy; float w=texture2D(uNoiseC,q*2.6e-5).r*.62+texture2D(uNoiseC,q*9.1e-5+.37).g*.38; return 1.-uCS.z*smoothstep(1.02-uCS.w,1.02-uCS.w+.30,w*1.22-.02); }
vec4 giV(vec3 p,vec3 n,out float inn){ vec3 q=p+n*1.3; vec3 u=vec3((q.x-(${GR.x0.toFixed(1)}))/${GR.sx.toFixed(1)},(q.z-(${GR.z0.toFixed(1)}))/${GR.sz.toFixed(1)},sqrt(clamp((q.y+.1)/${GR.h.toFixed(1)},0.,1.))); vec3 w=vec3((q.x-(${GR.vx0.toFixed(1)}))/${GR.vsx.toFixed(1)},(q.z-(${GR.vz0.toFixed(1)}))/${GR.vsz.toFixed(1)},sqrt(clamp((q.y-${GR.vy.toFixed(2)})/${GR.vh.toFixed(1)},0.,1.))); vec2 e=min(u.xy,1.-u.xy), f=min(w.xy,1.-w.xy); float iu=smoothstep(0.,.02,min(e.x,e.y))*smoothstep(1.,.93,u.z), iw=smoothstep(0.,.05,min(f.x,f.y))*smoothstep(1.,.9,w.z)*step(${(GR.vy - 1).toFixed(1)},p.y); inn=max(iu,iw); if(iw>0.) u=w+vec3(0.,0.,1.); else if(iu<=0.) return vec4(.5,1.,.5,1.); u.z=(u.z<1.? clamp(u.z*${GR.ny}.,.5,${GR.ny - .5}) : ${GR.ny}.+clamp((u.z-1.)*${GR.ny}.,.5,${GR.ny - .5}))/${GR.ny * 2}.; vec4 gt=texture(uGI,u); return mix(vec4(.5,1.,.5,1.),gt,inn); }
vec3 lampV(vec3 p){ if(uLampK<.01) return vec3(0.); vec3 u=vec3((p.x-(${GR.x0.toFixed(1)}))/${GR.sx.toFixed(1)},(p.z-(${GR.z0.toFixed(1)}))/${GR.sz.toFixed(1)},sqrt(clamp((p.y+.1)/${GR.h.toFixed(1)},0.,1.))); if(u.x<0.||u.x>1.||u.y<0.||u.y>1.||u.z>.98) return vec3(0.); vec3 c=texture(uGL,vec3(u.xy,clamp(u.z,.5/${GR.ny}.,1.-.5/${GR.ny}.))).rgb; return c*c*4.*uLampK; }
vec3 hazeC(vec3 d){ return skyL(normalize(vec3(d.x,max(d.y*.6,0.)+.035,d.z)),uFog.w); }
float hazeA(vec3 c, vec3 d, float L){ float H=uFog.y, k=d.y*L/H; float f=abs(k)<1e-3? 1.-k*.5 : (1.-exp(-k))/k; return 1.-exp(-uFog.x*L*exp(-max(c.y,-2.)/H)*f); }
vec3 gW0(vec3 v){ return cameraPosition+(vec4(v,0.)*viewMatrix).xyz; }`;
/* three.js ışık parçalarına eklemeler */
export function litChunks(T) {
  const S = T.ShaderChunk; let b = S.lights_fragment_begin;
  const i = b.indexOf('NUM_DIR_LIGHTS > 0'), h = b.slice(0, i); let t = b.slice(i);
  t = t.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\(([\s\S]*?)\) : 1\.0;/, (m, a) => `{ vec3 fq=abs(vDirectionalShadowCoord[ i ].xyz*2.-1.); float fe=smoothstep(.86,.98,max(fq.x,fq.y)); float s0=fe<1.? getShadow(${a}) : 1.; float s1=fe>0.? farSh(gWP+gWN*.34) : 1.; directLight.color *= receiveShadow ? mix(s0,s1,fe) : 1.; directLight.color *= cldSh(gWP);\n#ifdef HAS_PSH\n directLight.color *= gPS;\n#endif\n }`);
  t = t.replace('RE_Direct( directLight, geometryPosition', `#if !defined( USE_SHADOWMAP ) || NUM_DIR_LIGHT_SHADOWS == 0\n directLight.color *= farSh(gWP+gWN*.34)*cldSh(gWP);\n#ifdef HAS_PSH\n directLight.color *= gPS;\n#endif\n#endif\n RE_Direct( directLight, geometryPosition`);
  b = 'vec3 gWN = normalize((vec4(normal,0.)*viewMatrix).xyz);\n' + h + t;
  const maps = S.lights_fragment_maps + `
{ float gi_in; vec4 gv=mix(vec4(.5,1.,.5,1.),giV(gWP,gWN,gi_in),uGIK); float gE=gv.a*.5+dot(gv.rgb-.5,gWN); float gvi=clamp(gE/max(.5+.5*gWN.y,.14),0.,1.12); gVis=gvi; vec2 lu=(uFM*vec4(gWP.x,0.,gWP.z,1.)).xy; vec4 lt=vec4(.75); { vec2 g=vec2((gWP.x-(${GR.x0.toFixed(1)}))/${GR.sx.toFixed(1)},(gWP.z-(${GR.z0.toFixed(1)}))/${GR.sz.toFixed(1)}); g+=gWN.xz*vec2(${(5 / GR.sx).toFixed(5)},${(5 / GR.sz).toFixed(5)}); if(g.x>0.&&g.x<1.&&g.y>0.&&g.y<1.) lt=textureLod(uLit,g,clamp(1.6+gWP.y*.09,1.6,5.)); }
 #if defined( RE_IndirectDiffuse )
  irradiance*=mix(.10,1.,gvi); irradiance+=uBnc*((.5-.5*gWN.y)*lt.r+(1.-min(gvi,1.))*(.16+.30*lt.r)); irradiance+=lampV(gWP+gWN*1.2);
 #endif
 #if defined( RE_IndirectSpecular )
  radiance*=clamp(gvi*1.15,.08,1.); radiance+=uBnc*.10*(1.-min(gvi,1.))+lampV(gWP+gWN*1.2)*.16;
 #endif
}`;
  return { begin: b, maps };
}
export const FOGC = `#ifdef USE_FOG
 { vec3 fv=gWP-cameraPosition; float fl=length(fv); fv/=max(fl,1e-3); float fa=hazeA(cameraPosition,fv,fl); gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeC(fv),fa); }
#endif`;
/* ---------- uzak durağan gölge haritası: gruplar hâlinde birkaç karede yenilenir ---------- */
export class FarShadow {
  constructor(r, S = 2048) { this.r = r; this.S = S; LU.uFSp.value = 1 / S; const mk = () => { const t = new T.WebGLRenderTarget(S, S, { depthBuffer: true, generateMipmaps: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter, format: T.RedFormat }); t.depthTexture = new T.DepthTexture(S, S, T.UnsignedIntType); t.depthTexture.format = T.DepthFormat; t.depthTexture.compareFunction = T.LessEqualCompare; t.depthTexture.minFilter = t.depthTexture.magFilter = T.LinearFilter; return t; }; this.rt = [mk(), mk()]; this.w = 0; this.cam = new T.OrthographicCamera(-250, 250, 250, -250, 1, 1200); this.M = [new T.Matrix4(), new T.Matrix4()]; this.dm = new T.MeshBasicMaterial({ color: '#fff', side: T.DoubleSide, colorWrite: false }); this.lm = null; this.groups = []; this.k = 0; this.dir = V(0, 1, 0);
    this.lit = new T.WebGLRenderTarget(256, 256, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, type: T.HalfFloatType }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); this.lq = new T.Mesh(g, new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uFS: LU.uFS, uFM: LU.uFM }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `precision highp sampler2DShadow; varying vec2 vUv; uniform sampler2DShadow uFS; uniform mat4 uFM; void main(){ vec3 p=vec3(${GR.x0.toFixed(1)}+vUv.x*${GR.sx.toFixed(1)},.6,${GR.z0.toFixed(1)}+vUv.y*${GR.sz.toFixed(1)}); vec3 q=(uFM*vec4(p,1.)).xyz; float s=0.; for(int i=0;i<4;i++) for(int j=0;j<4;j++) s+=texture(uFS,q+vec3((float(i)-1.5)*.00075,(float(j)-1.5)*.00075,-.0008)); gl_FragColor=vec4(vec3(s/16.),1.); }` })); this.lq.frustumCulled = false; this.ls = new T.Scene(); this.ls.add(this.lq); this.lc = new T.Camera(); LU.uLit.value = this.lit.texture; }
  // durağan ağları parçalara böler (yaprak kartları ayrı malzemeyle çizilir)
  add(root, extra = []) { const all = [...extra]; root.updateMatrixWorld(true); root.traverse(o => { if (o.isMesh && o.castShadow && o.visible && !o.userData.dyn) all.push(o); }); const n = 10; for (let i = 0; i < n; i++) this.groups.push([]); all.forEach((o, i) => this.groups[i % n].push(o)); }
  aim(dir) { const c = this.cam, d = dir; const ce = V(0, 0, 14); c.position.copy(ce).addScaledVector(d, 640); c.up.set(0, 0, 1); if (Math.abs(d.z) > .9) c.up.set(1, 0, 0); c.lookAt(ce); c.updateMatrixWorld(); const inv = c.matrixWorldInverse.copy(c.matrixWorld).invert(), v = V(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const x of [-240, 240]) for (const z of [-352, 236]) for (const y of [0, 40]) { v.set(x, y, z).applyMatrix4(inv); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } c.left = x0 - 4; c.right = x1 + 4; c.bottom = y0 - 4; c.top = y1 + 4; c.near = 1; c.far = 1400; c.updateProjectionMatrix(); this.dir.copy(d); }
  draw(gs, rt, clear) { const r = this.r, sc = this.sc || (this.sc = new T.Scene()), old = r.getRenderTarget(), ac = r.autoClear; r.autoClear = false; r.setRenderTarget(rt); if (clear) r.clear(true, true, false); const lst = []; for (const o of gs) { lst.push([o, o.material, o.layers.mask]); o.material = this.sub(o.material); }
    sc.children = gs; const pw = sc.matrixWorldAutoUpdate; sc.matrixWorldAutoUpdate = false; r.render(sc, this.cam); sc.matrixWorldAutoUpdate = pw; sc.children = []; for (const [o, m] of lst) o.material = m; r.setRenderTarget(old); r.autoClear = ac; }
  sub(m) { if (!m.map || !m.alphaTest) return this.dm; this.lms = this.lms || new Map(); let q = this.lms.get(m); if (!q) this.lms.set(m, q = new T.MeshBasicMaterial({ map: m.map, alphaTest: .4, side: T.DoubleSide, colorWrite: false })); return q; }
  step(dir, force) { if (!this.groups.length) return; const r = this.r, su = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; const bias = m => m.elements;
    if (force) { this.aim(dir); this.draw([].concat(...this.groups), this.rt[this.w], true); this.k = 0; this.swap(); r.shadowMap.autoUpdate = su; return; }
    if (this.k === 0) { if (dir.angleTo(this.dir) < .0012) { r.shadowMap.autoUpdate = su; return; } this.aim(dir); }
    this.draw(this.groups[this.k], this.rt[this.w], this.k === 0); if (++this.k >= this.groups.length) { this.k = 0; this.swap(); } r.shadowMap.autoUpdate = su; }
  swap() { const c = this.cam, r = this.r; LU.uFS.value = this.rt[this.w].depthTexture; LU.uFM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5 - .0006, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); LU.uFSk.value = 1; this.w ^= 1; const old = r.getRenderTarget(); r.setRenderTarget(this.lit); r.render(this.ls, this.lc); r.setRenderTarget(old); }
}
/* ---------- gökyüzü görünürlüğü: önceden pişirilmiş dilimler ---------- */
export async function loadGI(url) {
  const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(url)); i.src = url; }); if (im.decode) await im.decode().catch(() => {});
  const { nx, nz, ny } = GR, n = ny * 2, c = document.createElement('canvas'), W = im.width, H = im.height; c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, W, H).data, out = new Uint8Array(nx * nz * n * 4), cols = 8;
  for (let s = 0; s < n; s++) { const ox = (s % cols) * nx, oy = Math.floor(s / cols) * nz; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = (s * nz * nx + j * nx + i) * 4, p = ((oy + j) * W + ox + i) * 4, p2 = ((oy + j + H / 2) * W + ox + i) * 4; out[q] = d[p]; out[q + 1] = d[p + 1]; out[q + 2] = d[p + 2]; out[q + 3] = d[p2 + 1]; } }
  setGI(out);
}
export function setGI(data) { const { nx, nz, ny } = GR, t = new T.Data3DTexture(data, nx, nz, ny * 2); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true; LU.uGI.value = t; LU.uGIK.value = 1; }
/* sokak lambası, vitrin ve neon ışığını hacme serper: [x,y,z,r,g,b,menzil] */
export function lampVolume(list) {
  const { nx, nz, ny, x0, z0, sx, sz, h } = GR, F = new Float32Array(nx * nz * ny * 3);
  for (const [lx, ly, lz, r, g, b, R] of list) { const i0 = Math.max(0, Math.floor((lx - R - x0) / sx * nx)), i1 = Math.min(nx - 1, Math.ceil((lx + R - x0) / sx * nx)), j0 = Math.max(0, Math.floor((lz - R - z0) / sz * nz)), j1 = Math.min(nz - 1, Math.ceil((lz + R - z0) / sz * nz)); for (let k = 0; k < ny; k++) { const y = ((k + .5) / ny) ** 2 * h; if (Math.abs(y - ly) > R) continue; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = x0 + (i + .5) / nx * sx - lx, dz = z0 + (j + .5) / nz * sz - lz, d2 = dx * dx + dz * dz + (y - ly) ** 2, w = Math.max(0, 1 - d2 / (R * R)); if (!w) continue; const a = w * w / (1 + d2 * .22), q = (k * nz * nx + j * nx + i) * 3; F[q] += r * a; F[q + 1] += g * a; F[q + 2] += b * a; } } }
  const D = new Uint8Array(nx * nz * ny * 4); for (let i = 0, n = nx * nz * ny; i < n; i++) { for (let c = 0; c < 3; c++) D[i * 4 + c] = Math.min(255, Math.sqrt(F[i * 3 + c] / 4) * 255); D[i * 4 + 3] = 255; }
  const t = new T.Data3DTexture(D, nx, nz, ny); t.format = T.RGBAFormat; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; LU.uGL.value = t;
}
export function blankVolumes() { const w = (v, n) => { const t = new T.Data3DTexture(new Uint8Array(n * 4).fill(v), 1, 1, n); t.format = T.RGBAFormat; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; }; const g = w(255, 2); for (let i = 0; i < 2; i++) for (let c = 0; c < 3; c++) g.image.data[i * 4 + c] = c === 1 ? 255 : 128; LU.uGI.value = g; LU.uGL.value = w(0, 1); const d = new T.DataTexture(new Uint8Array([190, 190, 190, 255]), 1, 1); d.needsUpdate = true; LU.uLit.value = d; }
