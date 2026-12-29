// Estúdio fotográfico virtual (só na geração): fotografa modelos 3D com luz de área, sombra suave e oclusão,
// somando dezenas de exposições com a luz em posições diferentes.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export { THREE, RoundedBoxGeometry };

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
export const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.setPixelRatio(1); R.setClearColor(0, 0);

// Ambiente de estúdio para os reflexos: caixas de luz grandes sobre fundo cinza.
function ambiente() {
  const s = new THREE.Scene(), sala = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }", fragmentShader: "varying vec3 p; void main(){ float h = p.y*.5+.5; gl_FragColor = vec4(mix(vec3(.16,.15,.15), vec3(.62,.66,.72), smoothstep(.2,.95,h)),1.); }" }));
  s.add(sala);
  const caixa = (x, y, z, w, h, f) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(f, f, f), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  caixa(-9, 9, 8, 9, 6, 9); caixa(11, 5, 5, 3, 10, 6); caixa(0, 13, -4, 12, 4, 5); caixa(-12, 1, -5, 2, 12, 3);
  const p = new THREE.PMREMGenerator(R), t = p.fromScene(s, 0.01).texture; p.dispose(); return t;
}
const AMB = ambiente();

const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), orto = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), palco = new THREE.Scene(); palco.add(quad); quad.frustumCulled = false;
const soma = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, k: { value: 1 } }, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy,0.,1.); }", fragmentShader: "uniform sampler2D t; uniform float k; varying vec2 u; void main(){ gl_FragColor = texture2D(t,u)*k; }", blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true, toneMapped: false });
quad.material = soma;

const joelho = (x) => (x < 0.76 ? x : 0.76 + 0.24 * Math.tanh((x - 0.76) / 0.3));
const srgb = (x) => (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);

// Fotografa e devolve um canvas com transparência.
export function foto(obj, { w, h, camera, passes = 72, chave = [-4, 7, 6], area = 2.2, forca = 2.5, corChave = "#fff4e6", domo = 1.5, corDomo = "#e8f0ff", amb = 0.42, raio = 3, alvo = [0, 0, 0], exposicao = 1, fundo = null } = {}) {
  const cena = new THREE.Scene(); cena.add(obj); cena.environment = AMB; cena.environmentIntensity = amb; if (fundo) cena.background = new THREE.Color(fundo);
  const lampada = (cor) => { const l = new THREE.DirectionalLight(cor, 1); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -raio, right: raio, top: raio, bottom: -raio, near: 0.1, far: raio * 8 }); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.012 * raio / 3; l.target.position.set(...alvo); cena.add(l, l.target); return l; };
  const kl = lampada(corChave), dl = lampada(corDomo); kl.intensity = forca; dl.intensity = domo;
  const vivo = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }), acum = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, depthBuffer: false });
  R.autoClear = true; R.setRenderTarget(acum); R.clear();
  const base = new THREE.Vector3(...chave), al = new THREE.Vector3(...alvo), dist = raio * 4;
  for (let i = 1; i <= passes; i++) {
    const a = halton(i, 2), b = halton(i, 3), c = halton(i, 5), d = halton(i, 7), e = halton(i, 11);
    kl.position.copy(base).add(new THREE.Vector3((a - 0.5) * 2 * area, (b - 0.5) * 2 * area, (c - 0.5) * 2 * area)).normalize().multiplyScalar(dist).add(al);
    const ph = d * Math.PI * 2, s = Math.sqrt(e) * 0.985; dl.position.set(Math.cos(ph) * s, Math.sqrt(1 - s * s), Math.sin(ph) * s).multiplyScalar(dist).add(al);
    camera.setViewOffset(w, h, a - 0.5, b - 0.5, w, h);
    R.setRenderTarget(vivo); R.clear(); R.render(cena, camera);
    soma.uniforms.t.value = vivo.texture; soma.uniforms.k.value = 1 / passes; R.autoClear = false; R.setRenderTarget(acum); R.render(palco, orto); R.autoClear = true;
  }
  camera.clearViewOffset();
  const px = new Float32Array(w * h * 4); R.readRenderTargetPixels(acum, 0, 0, w, h, px); R.setRenderTarget(null);
  const tela = document.createElement("canvas"); tela.width = w; tela.height = h; const g = tela.getContext("2d"), id = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((h - 1 - y) * w + x) * 4, q = (y * w + x) * 4, al = Math.min(1, px[s + 3]); if (al < 0.003) continue; for (let c = 0; c < 3; c++) id.data[q + c] = srgb(joelho((px[s + c] / al) * exposicao)) * 255; id.data[q + 3] = al * 255; }
  g.putImageData(id, 0, 0);
  vivo.dispose(); acum.dispose(); kl.shadow.map?.dispose(); dl.shadow.map?.dispose(); cena.remove(obj);
  return tela;
}

// Câmera de produto: enquadra `campo` unidades de altura em volta da origem.
export function camProduto(campo, prop = 1, { alto = 14, lado = 0, fov = 22, olha = [0, 0, 0] } = {}) {
  const c = new THREE.PerspectiveCamera(fov, prop, 0.1, 200), d = campo / 2 / Math.tan((fov * Math.PI) / 360), a = (alto * Math.PI) / 180, b = (lado * Math.PI) / 180;
  c.position.set(olha[0] + Math.sin(b) * Math.cos(a) * d, olha[1] + Math.sin(a) * d, olha[2] + Math.cos(b) * Math.cos(a) * d); c.lookAt(...olha); return c;
}
