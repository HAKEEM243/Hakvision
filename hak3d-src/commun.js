// Hakvision Éditions · outils communs aux scènes 3D
import * as T from 'three';
export {T};
export const DOSSIER = new URL('.', import.meta.url).pathname.replace(/[^/]*$/, '');
export const TEX = DOSSIER + 'tex/';
export const V = '1';

export const LIVRES = [
  {id:'la-suture', t:'La Suture', g:'Roman', img:'c_la-suture', dos:'dos-la-suture', fond:'#0a0504', encre:'#f3e6cf', ep:.15, url:'/la-suture', achat:'https://www.amazon.fr/Suture-M-Merveil-Hakeem-Dianzenza/dp/B0HH8VR7R7'},
  {id:'katiopa', t:'KATIØPA', g:'Roman afrofuturiste', img:'c_katiopa', fond:'#173c33', encre:'#ffe38a', ep:.44, url:'/katiopa', achat:'https://payhip.com/b/MuQHP'},
  {id:'premiers-heros', t:"Mes Premiers Héros et Légendes d'Afrique · Tome 1", dosT:'MES PREMIERS HÉROS', g:'Album jeunesse, dès 6 ans', img:'c_premiers-heros', fond:'#3a1590', encre:'#ffd21f', ep:.13, carre:true, url:'/livres#premiers-heros', achat:'https://www.amazon.fr/s?k=Hakeem+Merveil+Dianzenza'},
  {id:'ecrivain-kinshasa', t:'Un Écrivain à Kinshasa', g:'Récit autobiographique', img:'c_ecrivain-kinshasa', fond:'#1a0e0a', encre:'#ffb52e', ep:.14, url:'/un-ecrivain-kinshasa', achat:'https://www.amazon.fr/ÉCRIVAIN-KINSHASA-Chroniques-Retour-Sources/dp/B0G395KMWX'},
  {id:'diaku', t:"DIAKU : L'Antidote Vivant", g:'Thriller, bientôt disponible', img:'c_diaku', dos:'dos-diaku', fond:'#e6e2dc', encre:'#8a6414', ep:.28, url:'/diaku'},
  {id:'papa-masambukidi', t:'Papa Masambukidi', g:'Biographie officielle', img:'c_papa-masambukidi', fond:'#2a1206', encre:'#f5cf58', ep:.12, url:'/papa-masambukidi', achat:'https://www.amazon.fr/dp/B0FVSRSFBY'},
  {id:'oeil-kulala', t:"L'Œil", g:'Essai de Kulala Ntumba Pasco', img:'c_oeil-kulala', fond:'#0c0a09', encre:'#d99a35', ep:.16, url:'/oeil-kulala'},
  {id:'oeil-tome2', t:"L'Œil, Tome 2", g:'Essai de Kulala Ntumba Pasco', img:'c_oeil-tome2', fond:'#5f8f1c', encre:'#141a05', ep:.16, url:'/oeil-tome2'},
  {id:'porteur-lumiere', t:'Le Porteur de Lumière', g:'Récit philosophique de Kulala Ntumba Pasco', img:'c_porteur-lumiere', fond:'#060a1c', encre:'#cdb58c', ep:.13, url:'/le-porteur-de-lumiere', achat:'https://amzn.eu/d/013nmqGG'},
  {id:'theorie-musique', t:'Comprendre la Théorie de la Musique', dosT:'THÉORIE DE LA MUSIQUE', g:'Manuel de solfège de Kulala Ntumba Pasco', img:'c_theorie-musique', fond:'#f6ead2', encre:'#9a6a1f', ep:.13, url:'/comprendre-theorie-musique', achat:'https://www.amazon.fr/Comprendre-th%C3%A9orie-musique-simplifi%C3%A9-th%C3%A9orique/dp/B0HJR3WRCR'}
];

// ---------- petites maths
export const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const pas = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mel = (a, b, t) => a + (b - a) * t;
export const rebond = t => { const c = 1.4, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };

// ---------- rendu
export function webglPossible() {
  try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; }
}
export function creerRendu(canvas, alpha = false) {
  const dpr = window.devicePixelRatio || 1;
  const r = new T.WebGLRenderer({canvas, alpha, antialias: dpr < 2.5, powerPreference: 'high-performance', stencil: false});
  r.toneMapping = T.NoToneMapping;
  r.setPixelRatio(Math.min(dpr, 2));
  return r;
}
/** Baisse la définition si l'appareil peine, sans jamais toucher au décor. */
export function regulateur(r, taille) {
  let n = 0, somme = 0, palier = 0; const max = Math.min(window.devicePixelRatio || 1, 2);
  return dt => {
    if (dt > .2) return; somme += dt; if (++n < 45) return;
    const m = somme / n; n = somme = 0;
    if (m > .027 && palier < 3) { palier++; r.setPixelRatio(Math.max(.8, max * [1, .75, .58, .45][palier])); taille(); }
  };
}
/** Studio : bandes lumineuses qui glissent sur l'or et le vernis des couvertures. */
export function studio(r) {
  const s = new T.Scene(); s.background = new T.Color(0x0b0705);
  const b = (x, y, z, w, h, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  b(-5, 3, 5, 1.4, 7, 0xffe2b0, 9); b(4, 4, 5, 2.2, 3, 0xfff1dc, 6); b(0, -5, 4, 7, 1.2, 0xc4602a, 3); b(6, 0, -1, 1, 8, 0xff9a4a, 5); b(-6, 0, -3, 1.4, 8, 0x6f86c8, 3); b(0, 7, 0, 6, 2, 0xffe7c4, 4);
  const p = new T.PMREMGenerator(r), t = p.fromScene(s, .035).texture; p.dispose(); return t;
}

// ---------- textures
const chargeur = new T.TextureLoader();
export function image(nom, {couleur = true, repete = false} = {}) {
  return new Promise((ok, ko) => chargeur.load(/[/.]/.test(nom) ? nom : TEX + nom + '.webp?v=' + V, t => {
    if (couleur) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    if (repete) t.wrapS = t.wrapT = T.RepeatWrapping; ok(t);
  }, undefined, ko));
}
export function toile(w, h, dessin) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
let halo_, tr1, tr2;
export const halo = () => halo_ ||= toile(128, 128, (g, w) => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.25, 'rgba(255,255,255,.42)'); d.addColorStop(.6, 'rgba(255,255,255,.08)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); });
function tranches() {
  if (tr1) return [tr1, tr2];
  const trait = (g, w, h, sens) => { g.fillStyle = '#eadfc8'; g.fillRect(0, 0, w, h); for (let i = 0; i < (sens ? w : h); i += 2) { g.fillStyle = `rgba(92,66,36,${.12 + .34 * Math.random()})`; sens ? g.fillRect(i, 0, 1, h) : g.fillRect(0, i, w, 1); } };
  tr1 = toile(64, 64, (g, w, h) => trait(g, w, h, true)); tr2 = toile(64, 64, (g, w, h) => trait(g, w, h, false)); return [tr1, tr2];
}
function dosDessine(livre, ep) {
  const h = 1024, w = Math.max(48, Math.round(h * ep / 3));
  return toile(w, h, g => {
    g.fillStyle = livre.fond; g.fillRect(0, 0, w, h);
    const s = Math.min(w * .5, 46); g.save(); g.translate(w / 2, h * .42); g.rotate(Math.PI / 2); g.fillStyle = livre.encre; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `${s}px Marcellus, Georgia, serif`; const txt = (livre.dosT || livre.t.split(' · ')[0]).toUpperCase(); const l = g.measureText(txt).width; if (l > 620) g.scale(620 / l, 620 / l); g.fillText(txt, 0, 2); g.restore();
    g.save(); g.translate(w / 2, h * .9); g.rotate(Math.PI / 2); g.fillStyle = livre.encre; g.globalAlpha = .75; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${Math.min(w * .32, 26)}px Marcellus, Georgia, serif`; g.fillText('HAKVISION', 0, 1); g.restore();
  });
}
/** Un vrai volume : couverture, dos, quatrième unie, bloc de pages. Hauteur 3 (2,2 au carré). */
export function creerLivre(livre, couv, dosTex) {
  const ratio = couv.image.width / couv.image.height, h = livre.carre ? 2.3 : 3, w = h * ratio, ep = livre.ep || .16, e = .014;
  const [tv, th] = tranches(), g = new T.Group(), mats = [];
  const M = o => { const m = new T.MeshPhysicalMaterial({specularIntensity: .17, roughness: .46, metalness: 0, envMapIntensity: .5, ...o}); mats.push(m); return m; };
  const uni = M({color: livre.fond}), face = M({map: couv, roughness: .38}), dos = M({map: dosTex || dosDessine(livre, ep), roughness: .42});
  const papier1 = M({map: tv, roughness: .95, envMapIntensity: .2}), papier2 = M({map: th, roughness: .95, envMapIntensity: .2}), interieur = M({color: '#efe6d3', roughness: .95});
  const devant = new T.Mesh(new T.BoxGeometry(w, h, e), [uni, uni, uni, uni, face, interieur]); devant.position.z = ep / 2 + e / 2;
  const derriere = new T.Mesh(new T.BoxGeometry(w, h, e), [uni, uni, uni, uni, interieur, uni]); derriere.position.z = -ep / 2 - e / 2;
  const d = new T.Mesh(new T.BoxGeometry(e, h, ep + 2 * e), [uni, dos, uni, uni, uni, uni]); d.position.x = -w / 2 - e / 2;
  const bloc = new T.Mesh(new T.BoxGeometry(w - .025, h - .03, ep), [papier1, papier1, papier2, papier2, interieur, interieur]); bloc.position.x = -.0125;
  g.add(devant, derriere, d, bloc);
  g.userData = {w, h, ep, mats, livre, couv, lueur(k) { for (const m of mats) { m.userData.c ||= m.color.clone(); m.color.copy(m.userData.c).multiplyScalar(k); m.envMapIntensity = (m === papier1 || m === papier2 ? .2 : .5) * k; } }};
  return g;
}

// ---------- fond plein écran (dégradé de deux tons, lueur, grain contre les bandes)
export function creerFond() {
  const m = new T.ShaderMaterial({depthTest: false, depthWrite: false, toneMapped: false, uniforms: {haut: {value: new T.Color()}, bas: {value: new T.Color()}, lueur: {value: new T.Color()}, p: {value: new T.Vector3(.5, .55, .7)}, a: {value: 1}, t: {value: 0}},
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,1.,1.);}',
    fragmentShader: `varying vec2 v;uniform vec3 haut,bas,lueur,p;uniform float a,t;
    float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233))+t)*43758.5453);}
    void main(){vec2 d=(v-p.xy)*vec2(a,1.);float g=exp(-dot(d,d)/(p.z*p.z)*2.6);
    vec3 c=mix(bas,haut,smoothstep(.05,.95,v.y))+lueur*g;vec2 q=v-.5;c*=1.-.55*dot(q,q)*1.6;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(h(gl_FragCoord.xy)-.5)*.022;}`});
  const q = new T.Mesh(new T.PlaneGeometry(1, 1), m); q.frustumCulled = false; q.renderOrder = -100; return q;
}

// ---------- braises, poussière d'or, pollen : un seul nuage qui suit la caméra
export function creerPoussiere(n = 900, boite = [13, 12, 22]) {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { p[i * 3] = Math.random() * boite[0]; p[i * 3 + 1] = Math.random() * boite[1]; p[i * 3 + 2] = Math.random() * boite[2]; s[i * 4] = Math.pow(Math.random(), 3); s[i * 4 + 1] = Math.random(); s[i * 4 + 2] = Math.random() * 6.28; s[i * 4 + 3] = Math.random(); }
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('s', new T.BufferAttribute(s, 4));
  const m = new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
    uniforms: {t: {value: 0}, monte: {value: .4}, cam: {value: new T.Vector3()}, b: {value: new T.Vector3(...boite)}, px: {value: 800}, c1: {value: new T.Color('#ff9a3c')}, c2: {value: new T.Color('#ffd9a0')}, force: {value: 1}, taille: {value: 1}},
    vertexShader: `attribute vec4 s;uniform float t,monte,px,taille;uniform vec3 cam,b;varying float f,k;varying vec2 r;
    void main(){vec3 q=position;q.y+=monte*(.4+s.y);q.x+=sin(t*(.25+.4*s.y)+s.z)*.5;q.z+=cos(t*(.2+.3*s.w)+s.z)*.4;
    vec3 o=cam-b*vec3(.5,.5,.94);q=mod(q-o,b)+o;vec4 m=viewMatrix*vec4(q,1.);float z=-m.z;gl_Position=projectionMatrix*m;
    float a=(.018+.075*s.x)*taille;gl_PointSize=clamp(a*px/max(z,.2),1.2,px*.05);
    k=s.w;r=vec2(s.z,.55+.45*sin(t*(1.5+3.*s.y)+s.z*3.));f=smoothstep(.4,2.6,z)*smoothstep(b.z*.94,b.z*.55,z)*mix(1.,.35,smoothstep(px*.012,px*.05,gl_PointSize));}`,
    fragmentShader: `uniform vec3 c1,c2;uniform float force;varying float f,k;varying vec2 r;
    void main(){vec2 d=gl_PointCoord-.5;float c=cos(r.x),s=sin(r.x);d=mat2(c,-s,s,c)*d;d.x*=1.35;float l=length(d)*2.;float a=smoothstep(1.,.1,l);a*=a;
    gl_FragColor=vec4(mix(c1,c2,smoothstep(.55,0.,l)*.8+.2*k),a*f*r.y*force);
    #include <colorspace_fragment>
    }`});
  const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 50; return pts;
}
export function lumieres(scene, k = 1) {
  const cle = new T.DirectionalLight(0xfff0dc, 2.5 * k), contre = new T.DirectionalLight(0xff9b52, 1.5 * k), amb = new T.HemisphereLight(0xfff4e6, 0x3a1c10, .95 * k);
  cle.position.set(2.5, 3.5, 7); contre.position.set(-6, 2, -3); scene.add(cle, contre, amb); return {cle, contre, amb};
}
/** Glisser pour tourner sans bloquer le défilement vertical de la page. */
export function glisser(el, {debut, bouge, fin, tape}) {
  let x0, y0, actif = false, pris = false, t0;
  el.addEventListener('pointerdown', e => { if (e.button) return; actif = true; pris = false; x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp; debut?.(e); });
  addEventListener('pointermove', e => { if (!actif) return; const dx = e.clientX - x0, dy = e.clientY - y0; if (!pris && Math.abs(dx) > 6) { pris = true; try { el.setPointerCapture(e.pointerId); } catch {} } if (pris) bouge(dx, dy, e); });
  const stop = e => { if (!actif) return; actif = false; const dx = e.clientX - x0; if (!pris && e.type === 'pointerup' && Math.abs(e.clientY - y0) < 8 && e.timeStamp - t0 < 500) tape?.(e); else fin?.(pris ? dx : 0); };
  addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
}
export const police = () => Promise.race([document.fonts?.load('40px Marcellus').catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
