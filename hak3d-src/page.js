// Toutes les pages : une scène plein écran en ouverture, puis le même ciel et le fil rouge accompagnent la lecture.
import {T, creerRendu, regulateur, studio, creerFond, creerPoussiere, lumieres, glisser, police, webglPossible, image, borne, pas, mel, rebond} from './commun.js';
import {atelier} from './mondes.js';
const H = document.documentElement, B = document.body, V = innerHeight;
// haut, bas, lueur, [x, y, rayon], braises 1, braises 2, force, taille, montée, clé, contre-jour
const C = {
  suture: ['#0a0504', '#070302', '#6e2a0c', [.62, .5, .7], '#ff6a1c', '#ffc27a', 1.2, 1.2, .8, '#ffe0bd', '#ff6a2a'],
  katiopa: ['#0d4a50', '#0d120c', '#8a7a28', [.55, .62, .75], '#ffd65c', '#a6ecff', .8, .8, .3, '#fff4d2', '#5fd2ff'],
  kinshasa: ['#1c4a78', '#140a0a', '#c4541a', [.6, .55, .8], '#ffb35a', '#fff0d0', .55, .7, .2, '#fff0de', '#ff8a3a'],
  auteur: ['#140a07', '#090403', '#8a3f12', [.6, .6, .7], '#ffab4a', '#ffe0ad', .95, 1, .4, '#fff2e0', '#ff9a4a'],
  roi: ['#1a1006', '#0a0603', '#96641a', [.55, .62, .7], '#ffcf6a', '#fff0c4', 1, .95, .35, '#fff4dc', '#ffc05a'],
  prix: ['#0c0805', '#070403', '#7a4e14', [.5, .6, .7], '#ffcf6a', '#fff2cc', 1.1, .9, .3, '#fff6e0', '#ffb84a'],
  pluie: ['#0c0706', '#070403', '#6a3312', [.5, .55, .6], '#ffb35a', '#ffe6bd', .8, .85, .25, '#fff2e0', '#ff9a55'],
  photos: ['#120a08', '#080403', '#7a3614', [.55, .55, .7], '#ffab4a', '#ffe0ad', .8, .9, .3, '#fff', '#ff9a4a'],
  terre: ['#070a12', '#070404', '#4a2410', [.6, .55, .6], '#ffb35a', '#cfe0ff', .55, .6, .1, '#fff', '#ff9a4a'],
  oeil: ['#0a0705', '#060403', '#4a2408', [.5, .65, .6], '#ff9a2a', '#ffd9a0', .9, .9, .35, '#ffe9c8', '#ff9a3a'],
  oeil2: ['#8a7a14', '#0e1605', '#b8a424', [.5, .7, .7], '#f2ea6a', '#d6f28a', .7, .8, .25, '#fff8dc', '#d8f07a'],
  porteur: ['#0a0e24', '#04050d', '#2a3170', [.5, .55, .6], '#ffd9a0', '#a9bcff', .95, .8, .2, '#fff0d6', '#8fa4ff'],
  musique: ['#0c1c30', '#060a12', '#1f4668', [.5, .6, .7], '#f0c067', '#fff0cc', .7, .8, .2, '#fff4de', '#7ab4e8'],
  antidote: ['#2a1c0a', '#0c0704', '#8a5a1c', [.45, .58, .7], '#ffc45a', '#fff0c8', .9, .9, .35, '#fff6e2', '#ffb84a'],
  kamerun: ['#1c3040', '#120806', '#a4481a', [.5, .6, .7], '#ff7a2a', '#ffd08a', 1.1, 1.1, .6, '#ffeed6', '#ff8a3a'],
  zikila: ['#141c18', '#0a0704', '#8a5414', [.5, .65, .6], '#ffb04a', '#ffe2a8', .9, .9, .3, '#fff0d8', '#ffa84a'],
  congo: ['#200504', '#090202', '#9a1c10', [.5, .6, .7], '#ff4a2a', '#ffc0a0', 1.25, 1, .8, '#ffe2d2', '#ff4a30'],
  magazine: ['#0c1c34', '#0a0608', '#23508a', [.4, .6, .7], '#ffd84a', '#8ac4ff', .6, .7, .2, '#fff', '#6ab0ff'],
  jumeaux: ['#0a1220', '#08060a', '#3a2a4a', [.5, .58, .7], '#ff9a4a', '#8accff', .8, .8, .3, '#fff', '#8accff'],
  okapi: ['#040c18', '#03060c', '#0e3a6a', [.55, .6, .7], '#4ab4ff', '#c0ecff', .85, .7, .15, '#e6f4ff', '#4ab4ff'],
  reliure: ['#070303', '#0a0403', '#4a1a0c', [.5, .55, .62], '#ff8a3a', '#ffd9a0', .75, .8, .25, '#fff0dc', '#ff8a45'],
  vide: ['#080504', '#070403', '#3c1d0e', [.5, .4, .7], '#ffb35a', '#ffe6bd', .5, .75, .2, '#fff2e0', '#ff9a55']
};
const POSES = {P: [.3, -.3, .56], L: [2.6, -.35, .95]}, TAN = Math.tan(19 * Math.PI / 180), D = 7.2;
const [nom, listeP] = (B.dataset.monde || 'vide').split(':');
if (H.classList.contains('decor-on')) { if (webglPossible()) monter().catch(e => { console.warn('Décor 3D indisponible', e); H.classList.remove('decor-on'); }); else H.classList.remove('decor-on'); }

async function monter() {
  const canvas = document.createElement('canvas'); canvas.className = 'decor'; canvas.setAttribute('aria-hidden', 'true'); B.prepend(canvas);
  const rendu = creerRendu(canvas), scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .1, 80); scene.environment = studio(rendu); const lum = lumieres(scene), fond = creerFond();
  const petit = Math.min(innerWidth, V) < 700, po = creerPoussiere(petit ? 420 : 800); scene.add(fond, po);
  const c = C[nom] || C.vide, fu = fond.material.uniforms, pu = po.material.uniforms, haut = new T.Color(c[0]), bas = new T.Color(c[1]), lueur = new T.Color(c[2]), nuit = new T.Color('#070403'), braun = new T.Color('#2c130a');
  pu.c1.value.set(c[4]); pu.c2.value.set(c[5]); pu.taille.value = c[7]; lum.cle.color.set(c[9]); lum.contre.color.set(c[10]);
  const souris = {x: 0, y: 0, cx: 0, cy: 0}, E = {P: true, souris, file: [], tour: 0, k: 1}, A = atelier(rendu, E);
  const m = nom === 'vide' ? null : nom === 'photos' ? A.photos(listeP.split(','))() : A[nom](); if (m) { m.g.visible = false; scene.add(m.g); }
  const hero = document.querySelector('.page-hero,.hero,.ed-library,[data-ouverture]') || document.querySelector('main') || B;
  let w = 0, h = 0, sv = V, L = 1, fil, long = 0; const sonde = document.createElement('i'); sonde.className = 'sonde'; B.append(sonde);

  function filer() { // le fil rouge descend tout le long de la page
    const n = Math.max(3, Math.ceil(B.scrollHeight / sv) + 2); if (Math.abs(n - long) < 2 && fil && fil.P === E.P) return; long = n; if (fil) { scene.remove(fil.o); fil.o.geometry.dispose(); }
    const p = [], e = E.P ? 1.25 : 4.4; for (let i = 0; i < n * 2; i++) p.push(new T.Vector3(Math.sin(i * 1.9 + .6) * e * (.75 + .25 * Math.sin(i * 3.1)), -1.4 - i * 1.55, -1.6 + 1.7 * Math.cos(i * 1.3)));
    const g = new T.TubeGeometry(new T.CatmullRomCurve3(p, false, 'centripetal'), Math.min(1400, n * 34), E.P ? .0085 : .012, 5);
    const o = new T.Mesh(g, new T.ShaderMaterial({toneMapped: false, transparent: true, uniforms: {bout: {value: 0}, k: {value: 1}}, vertexShader: 'varying float y;varying vec3 n;void main(){y=position.y;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;varying vec3 n;uniform float bout,k;void main(){if(y<bout)discard;float l=.5+.6*max(0.,normalize(n).y)+.25*normalize(n).z,g=smoothstep(bout+.9,bout,y);gl_FragColor=vec4(vec3(.62,.045,.025)*l+vec3(1.,.5,.2)*g,k);\n#include <colorspace_fragment>\n}'})); o.frustumCulled = false; scene.add(o); fil = {o, P: E.P};
  }
  function taille() {
    const W = canvas.clientWidth, G = canvas.clientHeight; if (!W) return; rendu.setSize(W, G, false); w = W; h = G; sv = Math.min(G, sonde.offsetHeight || G); const a = W / G; E.P = a < .82; L = E.P ? 1 : borne(a / 1.6, .62, 1);
    if (E.P) { const hd = Math.max(Math.round(sv * .87), Math.round(W / .8)); cam.aspect = W / hd; cam.fov = 38; cam.setViewOffset(W, hd, 0, 0, W, G); } else { cam.aspect = a; cam.fov = a < 1.25 ? 42 : 38; cam.setViewOffset(W, G, 0, -Math.round(G * .055), W, G); } cam.updateProjectionMatrix();
    pu.px.value = G * rendu.getPixelRatio() * 1.5; fu.a.value = Math.max(a, .75); m?.regle?.(); filer();
  }
  const lect = () => H.classList.toggle('decor-lecture', scrollY > sv * .42); addEventListener('scroll', lect, {passive: true}); lect();
  let sL = scrollY / V, t = 0, avant = 0, vu = 0, pret = false, tourB = 0, n = 0;
  if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { souris.cx = e.clientX / innerWidth * 2 - 1; souris.cy = e.clientY / innerHeight * 2 - 1; }, {passive: true});
  if (m) { const ray = new T.Raycaster(); let dep = 0; glisser(hero, {debut: () => { dep = tourB; }, bouge: dx => { tourB = dep + dx * .009; }, tape: e => { if (!m.cibles || e.target.closest('a,button,input')) return; const r = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); let best; for (const x of m.cibles) { const k = ray.intersectObject(x.o)[0]; if (k && (!best || k.distance < best.d)) best = {d: k.distance, u: x.url}; } if (best) location.assign(best.u); }}); }

  function image_(dt, reel = dt) {
    t += dt; const but = Math.max(0, scrollY) / sv; sL += (but - sL) * (1 - Math.exp(-reel * 10)); if (Math.abs(but - sL) > 1.6) sL = but; const s = sL;
    souris.x += (souris.cx - souris.x) * Math.min(1, dt * 4); souris.y += (souris.cy - souris.y) * Math.min(1, dt * 4); E.tour += (tourB - E.tour) * Math.min(1, dt * 9);
    if (pret) vu = Math.min(1, vu + dt / 1.7); const lu = pas(.35, 1.1, s), a = pas(0, .7, vu) * (1 - pas(.5, 1.15, s)), y = -s * 2.35;
    cam.position.set(souris.x * .35 + Math.sin(t * .31) * .08, y - souris.y * .22 + Math.sin(t * .23) * .05, D + .5 - pas(0, 1, vu) * .5 - s * .5 * (1 - lu)); pu.cam.value.copy(cam.position);
    fu.haut.value.copy(haut).lerp(nuit, lu * .82); fu.bas.value.copy(bas).lerp(nuit, lu * .6); fu.lueur.value.copy(lueur).lerp(braun, lu * .85).multiplyScalar(mel(.35, 1, pas(0, 1, vu))); fu.p.value.set(mel(c[3][0], .5 + .32 * Math.sin(s * .9), lu), mel(c[3][1], .5, lu), c[3][2]); fu.t.value = t % 10;
    pu.force.value = c[6] * mel(1, .5, lu); pu.t.value = t; pu.monte.value = (pu.monte.value + dt * c[8]) % 1200; lum.cle.position.set(cam.position.x + 2.5, y + 3.5, 12); lum.cle.target.position.set(0, y, 0); lum.cle.target.updateMatrixWorld(); lum.contre.position.set(-6, y + 2, -4); lum.contre.target = lum.cle.target; scene.environmentRotation.y = Math.sin(t * .28) * .9 + s;
    if (fil) { const f = fil.o.material.uniforms; f.bout.value = y - mel(1.1, 2.1, lu) - .15 * Math.sin(t * .8); f.k.value = pas(0, .4, vu) * mel(1, .5, lu); }
    if (!m) return; m.g.visible = a > .003 && pret; if (!m.g.visible) return; m.g.position.y = y + s * 1.75; E.k = mel(.02, 1, a); const q = mel(-.45, 0, pas(0, 1, vu)) + s * .25;
    m.maj?.(q, t, dt); for (const o of m.fondus) { const v = o.base * a; if (o.u) o.u.value = v; else o.mat.opacity = v; if (o.mesh !== m.b) o.mesh.visible = v > .003; }
    const l = m.livre; if (l) { const p = m.pose?.() || POSES[E.P ? 'P' : 'L'], e = rebond(borne((vu - .18) / .8)); l.visible = vu > .15; l.position.set(p[0] * (E.P ? 1 : L), mel(-5.4, p[1], e) + .035 * Math.sin(t * .9), .15); l.scale.setScalar(p[2] * (E.P ? 1 : L)); l.rotation.set(.05 * Math.sin(t * .6) + souris.y * .12, mel(1.25, -.3, pas(.15, 1, vu)) + .12 * Math.sin(t * .55) + souris.x * .28 + E.tour, 0); l.userData.lueur(E.k); }
  }
  const regule = regulateur(rendu, taille);
  function boucle(ms) { requestAnimationFrame(boucle); if (H.dataset.fige) return; const reel = Math.max(0, (ms - avant) / 1000) || .016; if (document.hidden) { avant = ms; return; } n++; if (sL > 1.4 && n % 2) return; avant = ms; if (E.file.length) rendu.initTexture(E.file.shift()); if (sL < 1.2) regule(reel); image_(Math.min(.05, reel), reel); rendu.render(scene, cam); }
  taille(); new ResizeObserver(() => { taille(); image_(.0001); rendu.render(scene, cam); }).observe(canvas); let att; new ResizeObserver(() => { clearTimeout(att); att = setTimeout(filer, 400); }).observe(B);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); H.classList.remove('decor-on', 'decor-pret'); canvas.remove(); });
  image_(.016); rendu.render(scene, cam); H.classList.add('decor-pret'); requestAnimationFrame(boucle);
  if (m) { await police(); E.fumee = await image('p_fumee'); await m.charger(); m.regle?.(); await A.compiler(m.g, cam, scene); } pret = true;
  window.__page = {voir(s = 0, tt = 3) { H.dataset.fige = 1; scrollTo({top: s * sv, behavior: 'instant'}); sL = s; vu = 1; t = tt; while (E.file.length) rendu.initTexture(E.file.shift()); image_(.0001); rendu.render(scene, cam); }};
}
