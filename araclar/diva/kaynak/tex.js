import { T } from './util.js';
/* Fotoğraf yüzeyleri: iki doku dizisi (renk; normal xy + pürüz). Dosyalar gelene dek düz renkle çalışır. */
export const TL = 21;
const FB = [['#5c5a56', .8], ['#a8a49e', .8], ['#807d7d', .8], ['#646462', .62], ['#5f8036', .86], ['#827d4a', .7], ['#bd9966', .9], ['#8c8c8a', .6], ['#9e9e9e', .86], ['#73706e', .86], ['#805742', .82], ['#87877d', .8], ['#ababa6', .84], ['#9ea09e', .74], ['#a69985', .64], ['#595959', .7], ['#918c87', .42], ['#5e5c59', .66], ['#994c30', .78], ['#8c7d78', .52], ['#6e5a48', .92]];
export const POM = { value: 0 }; // yakın yüzeylerde derinlik adımı (0 kapalı)
export const TX = { A: { value: null }, N: { value: null }, done: 0, total: TL * 2, S: 1024 };
let q, A, N; const HL = [0, 1, 2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]; // yükseklik haritası olan katmanlar (N dizisinin alfa kanalına yazılır)
const quad = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, c: { value: new T.Color() }, k: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D t; uniform vec3 c; uniform float k; varying vec2 vUv; void main(){ gl_FragColor=vec4(mix(c,texture2D(t,vUv).rgb,k),1.); }' }); const mh = new T.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.ZeroFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.ZeroFactor, uniforms: { t: { value: null } }, vertexShader: m.vertexShader, fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor=vec4(0.,0.,0.,texture2D(t,vUv).r); }' });
  const me = new T.Mesh(g, m); me.frustumCulled = false; const s = new T.Scene(); s.add(me); return { m, mh, me, s, c: new T.Camera() }; };
function putH(r, rt, i, img) { const old = r.getRenderTarget(), ac = r.autoClear, t = new T.Texture(img); t.colorSpace = T.NoColorSpace; t.generateMipmaps = TX.S < img.width; t.minFilter = t.generateMipmaps ? T.LinearMipmapLinearFilter : T.LinearFilter; t.needsUpdate = true; q.mh.uniforms.t.value = t; q.me.material = q.mh; rt.texture.generateMipmaps = false; r.autoClear = false; r.setRenderTarget(rt, i); r.render(q.s, q.c); r.setRenderTarget(old); r.autoClear = ac; q.me.material = q.m; t.dispose(); }
function put(r, rt, i, img, c, srgb, mip) {
  const u = q.m.uniforms, old = r.getRenderTarget(), ac = r.autoClear; let t = null;
  if (img) { t = new T.Texture(img); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.generateMipmaps = TX.S < img.width; t.minFilter = t.generateMipmaps ? T.LinearMipmapLinearFilter : T.LinearFilter; t.flipY = true; t.needsUpdate = true; u.t.value = t; u.k.value = 1; } else { u.k.value = 0; u.c.value.copy(c); }
  rt.texture.generateMipmaps = mip; r.autoClear = false; r.setRenderTarget(rt, i); r.render(q.s, q.c); r.setRenderTarget(old); r.autoClear = ac; if (t) { t.dispose(); u.t.value = null; }
}
export function initTex(r, S = 1024) {
  TX.S = S; q = quad(); const mk = cs => { const rt = new T.WebGLArrayRenderTarget(S, S, TL, { depthBuffer: false, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, colorSpace: cs, generateMipmaps: true, anisotropy: Math.min(8, r.capabilities.getMaxAnisotropy()) }); return rt; };
  A = mk(T.SRGBColorSpace); N = mk(T.NoColorSpace); const c = new T.Color();
  for (let i = 0; i < TL; i++) { put(r, A, i, null, c.set(FB[i][0]), 1, i === TL - 1); put(r, N, i, null, new T.Color(.5, .5, FB[i][1]), 0, i === TL - 1); } TX.A.value = A.texture; TX.N.value = N.texture;
}
const get = url => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => rej(new Error(url)); i.src = url; });
export async function loadTex(r, base = 'tex/', on = () => {}) {
  const jobs = []; for (let i = 0; i < TL; i++) jobs.push([A, i, `${base}a${String(i).padStart(2, '0')}.webp`, 1], [N, i, `${base}n${String(i).padStart(2, '0')}.webp`, 0]); let bad = 0, k = 0; const hj = HL.map(i => [N, i, `${base}h${String(i).padStart(2, '0')}.webp`, 2]); TX.total = jobs.length + hj.length;
  await Promise.all(Array.from({ length: 6 }, async () => { while (k < jobs.length) { const [rt, i, u, s] = jobs[k++]; try { const im = await get(u); if (im.decode) await im.decode().catch(() => {}); put(r, rt, i, im, null, s, false); } catch (e) { bad++; } TX.done++; on(TX.done / TX.total); await new Promise(z => setTimeout(z, 0)); } }));
  k = 0; await Promise.all(Array.from({ length: 5 }, async () => { while (k < hj.length) { const [rt, i, u] = hj[k++]; try { const im = await get(u); if (im.decode) await im.decode().catch(() => {}); putH(r, rt, i, im); } catch (e) { bad++; } TX.done++; on(TX.done / TX.total); await new Promise(z => setTimeout(z, 0)); } }));
  mips(r); return bad;
}
function mips(r) { const gl = r.getContext(); for (const rt of [A, N]) { const t = r.properties.get(rt.texture).__webglTexture; if (!t) continue; r.state.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); r.state.unbindTexture(); } }
/* gölgelendiricilere eklenen örnekleme işlevleri */
export const TGLSL = `uniform sampler2DArray uTA, uTN;
vec3 tCol(float l, vec2 u, vec2 dx, vec2 dy){ return textureGrad(uTA, vec3(u,l), dx, dy).rgb; }
float hT(float l, vec2 u, vec2 dx, vec2 dy){ return textureGrad(uTN, vec3(u,l), dx, dy).a; }
vec3 tNrm(float l, vec2 u, vec2 dx, vec2 dy){ vec3 n=textureGrad(uTN, vec3(u,l), dx, dy).rgb; return vec3(n.xy*2.-1., n.z); }
`;
