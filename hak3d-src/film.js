// Accueil : le grand livre Hakvision s'ouvre, la caméra entre dedans, chaque livre est une scène.
import {T, TEX, LIVRES, image, toile, halo, creerRendu, regulateur, studio, creerLivre, creerFond, creerPoussiere, lumieres, glisser, police, webglPossible, borne, pas, mel, rebond} from './commun.js';
import {Bibliotheque} from './bibliotheque.js';

const film = document.getElementById('film'), H = document.documentElement;
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const demande = new URLSearchParams(location.search).has('film');
// [position dans le défilement, en hauteurs d'écran]
const S = [0, 2.3, 3.45, 4.6, 5.75, 6.9], FIN = 7.45, ECART = 40, D = 7.6, Z = S.map((_, i) => i ? 26 - ECART * i : 0);
const CIEL = [ // haut, bas, lueur, centre et rayon de la lueur, braises 1, braises 2, force, taille, vitesse, clé, contre-jour
  ['#070303', '#0a0403', '#4a1a0c', .5, .55, .62, '#ff8a3a', '#ffd9a0', .75, .8, .25, '#fff0dc', '#ff8a45'],
  ['#0a0504', '#070302', '#6e2a0c', .62, .5, .7, '#ff6a1c', '#ffc27a', 1.25, 1.25, .95, '#ffe0bd', '#ff6a2a'],
  ['#0d4a50', '#0d120c', '#8a7a28', .55, .62, .75, '#ffd65c', '#a6ecff', .8, .8, .3, '#fff4d2', '#5fd2ff'],
  ['#34147a', '#1a0a33', '#c24a14', .5, .52, .55, '#ffc61a', '#ff7a4a', .9, 1, .35, '#fff3df', '#ffb03a'],
  ['#1c4a78', '#140a0a', '#c4541a', .6, .55, .8, '#ffb35a', '#fff0d0', .55, .7, .2, '#fff0de', '#ff8a3a'],
  ['#060404', '#050303', '#3c1d0e', .5, .5, .8, '#ffb35a', '#ffe6bd', .5, .7, .18, '#fff2e0', '#ff9a55']
].map(c => ({haut: new T.Color(c[0]), bas: new T.Color(c[1]), lueur: new T.Color(c[2]), p: new T.Vector3(c[3], c[4], c[5]), c1: new T.Color(c[6]), c2: new T.Color(c[7]), force: c[8], taille: c[9], monte: c[10], cle: new T.Color(c[11]), contre: new T.Color(c[12])}));

function courbe(cles) { // interpolation monotone : la caméra ne recule jamais
  const n = cles.length, x = cles.map(c => c[0]), y = cles.map(c => c[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (y[i + 1] - y[i]) / (x[i + 1] - x[i]);
  for (let i = 0; i < n; i++) m[i] = i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
  return s => { if (s <= x[0]) return y[0]; if (s >= x[n - 1]) return y[n - 1]; let i = 0; while (s > x[i + 1]) i++; const h = x[i + 1] - x[i], t = (s - x[i]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h * m[i + 1]; };
}

async function lancer() {
  if (H.classList.contains('film-pret')) return;
  H.classList.add('film-on');
  const canvas = film.querySelector('canvas'), ecran = film.querySelector('.film-ecran'), textes = [...film.querySelectorAll('.sc')];
  const rendu = creerRendu(canvas), scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .1, 90);
  scene.environment = studio(rendu); const lum = lumieres(scene), fond = creerFond(), mobile = Math.min(innerWidth, innerHeight) < 700;
  const poussiere = creerPoussiere(mobile ? 620 : 1100); scene.add(fond, poussiere);
  let P = true, asp = 1, camZ, L = 1, sL = 0;                       // P : écran en hauteur
  const mondes = S.map((_, i) => { const g = new T.Group(); g.position.z = Z[i]; g.visible = false; scene.add(g); return {g, fondus: [], maj: null, regle: null}; });

  // ---- petites fabriques
  const plan = (w, h, o) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({transparent: true, depthWrite: false, toneMapped: false, ...o}));
  const ajoute = (m, mesh, base = 1, ordre = 0) => { mesh.renderOrder = ordre; m.g.add(mesh); m.fondus.push({mesh, mat: mesh.material, base, u: mesh.material.uniforms?.alpha}); return mesh; };
  const lueurSprite = (m, couleur, taille, x, y, z, base, ordre = 1) => { const s = plan(1, 1, {map: halo(), color: couleur, blending: T.AdditiveBlending}); s.scale.setScalar(taille); s.position.set(x, y, z); return ajoute(m, s, base, ordre); };
  const decor = (tex, w, h, bord = .18, bas = .35) => new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({transparent: true, depthWrite: false, toneMapped: false, uniforms: {map: {value: tex}, alpha: {value: 1}, bord: {value: bord}, bas: {value: bas}},
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 v;uniform sampler2D map;uniform float alpha,bord,bas;void main(){vec4 c=texture2D(map,v);float a=smoothstep(0.,bord,v.x)*smoothstep(1.,1.-bord,v.x)*smoothstep(1.,.86,v.y)*smoothstep(0.,bas,v.y);gl_FragColor=vec4(c.rgb,a*alpha);\n#include <colorspace_fragment>\n}'}));
  const figure = (tex, h) => { const r = tex.image.width / tex.image.height, g = new T.PlaneGeometry(h * r, h, 24, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (h * r) * 2; p.setZ(i, .9 * (1 - u * u)); } return new T.Mesh(g, new T.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false, toneMapped: false})); };
  const lisse = t => rendu.initTexture(t);
  const livreDe = async id => { const l = LIVRES.find(x => x.id === id), [c, d] = await Promise.all([image(l.img), l.dos ? image(l.dos) : null]); lisse(c); return creerLivre(l, c, d); };

  // ================= 0. Le grand livre
  const m0 = mondes[0], ouv = {};
  async function monter0() {
    const [c, cm, d, dm, ga, ci, te, br] = await Promise.all([image('p_reliure'), image('p_reliure_m', {couleur: false}), image('p_reliure_dos'), image('p_reliure_dos_m', {couleur: false}), image('p_garde'), image('p_citation'), image('p_texte'), image('p_bruit', {couleur: false, repete: true})]);
    const w = 2, h = 3, ep = .4, e = .05, cuir = {metalness: 1, roughness: 1, envMapIntensity: 1.25, bumpScale: 2.2};
    const g = ouv.g = new T.Group(); m0.g.add(g);
    const toileM = new T.MeshStandardMaterial({color: '#4a150d', roughness: .85, envMapIntensity: .4}), or = new T.MeshStandardMaterial({color: '#d9a74e', metalness: 1, roughness: .32});
    const face = new T.MeshStandardMaterial({map: c, metalnessMap: cm, roughnessMap: cm, bumpMap: cm, ...cuir}), garde = new T.MeshStandardMaterial({map: ga, roughness: .8, envMapIntensity: .3});
    const plat = ouv.plat = new T.Group(); plat.position.set(-w / 2, 0, ep / 2); const pl = new T.Mesh(new T.BoxGeometry(w, h, e), [toileM, toileM, toileM, toileM, face, garde]); pl.position.set(w / 2, 0, e / 2); plat.add(pl);
    const dos = new T.Mesh(new T.CylinderGeometry(ep / 2 + e, ep / 2 + e, h, 20, 1, false, Math.PI, Math.PI), [new T.MeshStandardMaterial({map: d, metalnessMap: dm, roughnessMap: dm, bumpMap: dm, ...cuir}), toileM, toileM]); dos.position.x = -w / 2; dos.scale.x = .62;
    const der = new T.Mesh(new T.BoxGeometry(w, h, e), toileM); der.position.z = -ep / 2 - e / 2;
    const pw = w - .07, ph = h - .12, ligne = (sens) => toile(64, 64, (x) => { x.fillStyle = '#d8b368'; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 64; i += 2) { x.fillStyle = `rgba(96,60,16,${.15 + .4 * Math.random()})`; sens ? x.fillRect(i, 0, 1, 64) : x.fillRect(0, i, 64, 1); } });
    const doree = t => new T.MeshStandardMaterial({map: t, metalness: .75, roughness: .42}), papier = new T.MeshStandardMaterial({color: '#efe6d3', roughness: .95});
    const bloc = new T.Mesh(new T.BoxGeometry(pw, ph, ep), [doree(ligne(true)), papier, doree(ligne(false)), doree(ligne(false)), papier, papier]); bloc.position.x = -.035;
    // la page de la citation, qui brûle depuis le centre
    const page = ouv.page = new T.Mesh(new T.PlaneGeometry(pw, ph), new T.ShaderMaterial({transparent: true, toneMapped: false, uniforms: {map: {value: ci}, bruit: {value: br}, b: {value: 0}, k: {value: 0}},
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D map,bruit;uniform float b,k;void main(){vec3 c=texture2D(map,v).rgb*k;float n=texture2D(bruit,v*vec2(1.1,1.65)).r*.62+texture2D(bruit,v*vec2(3.3,4.9)+.3).r*.2;
      float f=n*.8+length((v-vec2(.5,.5))*vec2(.7,1.))*1.25;float s=b*1.75;if(b>.001){if(f<s)discard;float r=smoothstep(s+.34,s+.05,f);c=mix(c,vec3(.055,.018,.006),r);float g=smoothstep(s+.085,s,f);c+=vec3(1.9,.62,.12)*g*g*1.5;}
      gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`})); page.position.set(-.035, 0, ep / 2 + .004);
    ouv.feuilles = [garde.clone(), new T.MeshStandardMaterial({map: te, roughness: .95}), new T.MeshStandardMaterial({map: te, roughness: .95}), new T.MeshStandardMaterial({color: '#f3ead8', roughness: .95})].map((mat, i) => { mat.side = T.DoubleSide; const f = new T.Mesh(new T.PlaneGeometry(1, ph, 22, 1), mat); f.userData = {pw, z: ep / 2 + .012 + (3 - i) * .004, x: -w / 2}; f.frustumCulled = false; g.add(f); return f; });
    const signet = plan(.05, 1, {color: '#b3261a', side: T.DoubleSide}); signet.position.set(.32, -h / 2 - .16, ep / 2 - .05); signet.scale.y = .42; g.add(signet); ouv.signet = signet;
    g.add(plat, dos, der, bloc, page); ouv.dedans = [der, bloc, signet]; ouv.gauche = [plat, dos];
    ouv.pt = new T.PointLight(0xffc878, 0, 9, 1.6); ouv.pt.position.set(.1, 0, 1.4); g.add(ouv.pt);
    const rayons = plan(1, 1, {map: toile(512, 512, (x) => { x.translate(256, 256); for (let i = 0; i < 46; i++) { const a = Math.random() * 6.28, l = .015 + Math.random() * .07, d = x.createRadialGradient(0, 0, 20, 0, 0, 256), k = .1 + Math.random() * .28; d.addColorStop(0, `rgba(255,220,160,${k})`); d.addColorStop(1, 'rgba(255,180,90,0)'); x.fillStyle = d; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 256, a - l, a + l); x.fill(); } }), blending: T.AdditiveBlending}); rayons.scale.setScalar(13); rayons.position.z = -1.2; m0.g.add(rayons); ouv.rayons = rayons; rayons.renderOrder = -5;
    const eclat = ouv.eclat = plan(1, 1, {map: halo(), color: '#ffcf86', blending: T.AdditiveBlending}); eclat.scale.set(5, 6, 1); eclat.position.set(.1, 0, 1.2); eclat.renderOrder = 20; m0.g.add(eclat);
  }
  function feuille(f, p) { // une page souple qui se tourne
    const {pw, z, x} = f.userData, a = f.geometry.attributes, n = 23, th = p * (Math.PI - .16), co = Math.sin(Math.PI * p) * 1.15; let X = 0, Zz = 0;
    for (let i = 0; i < n; i++) { const u = i / (n - 1), an = th - co * u * u + co * .25 * (1 - u); if (i) { X += Math.cos(an) * pw / (n - 1); Zz += Math.sin(an) * pw / (n - 1); } for (const r of [i, i + n]) { a.position.setX(r, x + X); a.position.setZ(r, z + Math.max(Zz, -.02) - p * .01); a.normal.setXYZ(r, -Math.sin(an), 0, Math.cos(an)); } } a.position.needsUpdate = a.normal.needsUpdate = true;
  }
  m0.maj = (s, t) => {
    if (!ouv.g) return; const o = pas(.22, .92, s), b = borne((s - 1.42) / .5), y = pas(.05, 1, s), g = ouv.g;
    g.rotation.set(mel(-.1, 0, y) + souris.y * .12 * (1 - y), mel(-.42 + .1 * Math.sin(t * .5), 0, y) + souris.x * .3 * (1 - y), mel(.015, 0, y));
    g.position.set(mel(P ? 0 : 1.55, P ? 0 : .0, y), mel(P ? yOuv : -.05, 0, y) + .035 * Math.sin(t * .8) * (1 - y), 0);
    ouv.plat.rotation.y = -o * 2.72; ouv.feuilles.forEach((f, i) => { feuille(f, pas(.34 + i * .11, .86 + i * .09, s)); f.visible = s < 1.6; });
    ouv.page.material.uniforms.k.value = mel(.55, 1, pas(.4, 1.0, s)); ouv.page.material.uniforms.b.value = b; ouv.dedans.forEach(m => m.visible = b <= 0); ouv.gauche.forEach(m => { m.position.x = -1 - b * b * 5; m.visible = b < .8; });
    const ec = Math.sin(Math.PI * borne((s - .24) / .8)); ouv.eclat.material.opacity = .3 * ec; ouv.eclat.visible = ec > .01; ouv.pt.intensity = 2.6 * ec + .3 * o; ouv.rayons.material.opacity = (.16 + .7 * ec) * (1 - pas(1, 1.35, s)); ouv.rayons.rotation.z = t * .03; ouv.rayons.position.x = g.position.x;
  };

  // ================= 1. La Suture
  const m1 = mondes[1];
  async function monter1() {
    const [f, fu] = await Promise.all([image('f_suture'), image('p_fumee')]); lisse(f); fumee = fu;
    m1.lx = lueurSprite(m1, '#ff7a26', 11, 1.4, .2, -7, .34);
    m1.fig = ajoute(m1, figure(f, 8.6), 1, 3); m1.fum = volutes(m1, [['#7a3413', -2.6, -1.8, -6, 7, .55], ['#5a2410', 2.8, -2.4, -4.2, 6.5, .6], ['#a14a18', 1.8, 2.2, -6.6, 7, .28], ['#2a1008', -.6, -3.5, -3, 8, .95], ['#6a2c12', -3.4, -2.6, -1.4, 5, .4]]);
    m1.livre = await livreDe('la-suture'); m1.g.add(m1.livre);
  }
  let fumee; const volutes = (m, l) => l.map(([c, x, y, z, s, a], i) => { const p = plan(1, 1, {map: fumee, color: c}); p.scale.set(s * 1.3, s, 1); p.position.set(x, y, z); p.userData = {x, y, r: (i % 2 ? 1 : -1) * .035, f: i * 1.7}; p.rotation.z = i * 1.3; return ajoute(m, p, a, z > -5 ? 4 : 2); });
  const derive = (l, t) => l?.forEach(p => { p.rotation.z += p.userData.r * .016; p.position.x = p.userData.x + Math.sin(t * .13 + p.userData.f) * .5; });
  m1.regle = () => { if (!m1.fig) return; m1.fig.position.set(P ? .1 : 1.0, P ? .12 : -.55, -5); m1.fig.scale.setScalar(P ? .8 : 1.12); };
  m1.maj = (q, t) => { if (!m1.fig) return; const v = .9 + .07 * Math.sin(t * 6.1) * Math.sin(t * 2.3) + .05 * Math.sin(t * 1.1); m1.fig.material.color.setScalar(v); m1.lx.scale.setScalar(11 * (.96 + .06 * v)); m1.fig.position.y = (P ? .12 : -.55) + q * .5; derive(m1.fum, t); };

  // ================= 2. KATIØPA
  const m2 = mondes[2];
  async function monter2() {
    const [c, f] = await Promise.all([image('s_katiopa'), image('f_katiopa')]); lisse(c); lisse(f);
    m2.ciel = ajoute(m2, decor(c, 12.5, 12, .2, .42), .95, -8); m2.fig = ajoute(m2, figure(f, 7), 1, 3);
    m2.cr = lueurSprite(m2, '#4fd0ff', 3.6, 0, 0, -4, .85, 5); m2.cr2 = lueurSprite(m2, '#bff2ff', 1.1, 0, 0, -3.9, .9, 6); m2.gem = lueurSprite(m2, '#39c6ff', 1.3, 0, 0, -3.6, .7, 6);
    m2.fum = volutes(m2, [['#1c2414', -1.5, -3.6, -3.2, 8, .95], ['#2c3a1c', 2.4, -3.3, -2.6, 7, .85], ['#c8b45a', -3.6, .6, -8, 7, .3]]);
    m2.livre = await livreDe('katiopa'); m2.g.add(m2.livre);
  }
  m2.regle = () => { if (!m2.fig) return; m2.k = P ? .8 : 1.1; m2.fig.position.set(P ? -.12 : .9, P ? .5 : .1, -4.5); m2.fig.scale.setScalar(m2.k); m2.ciel.position.set(P ? 0 : 1, P ? 1.3 : .6, -11); m2.ciel.scale.set(P ? .95 : 2.1, P ? 1 : 1.25, 1); };
  m2.maj = (q, t) => { if (!m2.fig) return; m2.fig.position.y = (P ? .5 : .1) + q * .35; const w = 7 * 1201 / 1224 * m2.k, h = 7 * m2.k, f = m2.fig.position, pl = .82 + .18 * Math.sin(t * 2.1) + .07 * Math.sin(t * 7.3); for (const c of [m2.cr, m2.cr2]) c.position.set(f.x + (.832 - .5) * w, f.y + (.565 - .5) * h, f.z + .75); m2.gem.position.set(f.x + (.54 - .5) * w, f.y + (.357 - .5) * h, f.z + 1.05); m2.cr.scale.setScalar(3.6 * m2.k * pl); m2.cr2.scale.setScalar(1.1 * m2.k * pl); m2.gem.scale.setScalar(1.15 * m2.k * (1.6 - pl * .6)); derive(m2.fum, t); };

  // ================= 3. Mes Premiers Héros : un décor en relief qui se dresse
  const m3 = mondes[3];
  const TROUPE = { // x, pied, profondeur, hauteur
    P: [['hatchepsout', -1.3, -.5, -3.4, 2.4], ['moussa', 1.45, -.95, -3.0, 2.7], ['sankara', -1.5, -2.0, -1.9, 2.05], ['nzinga', .3, .1, -4.4, 2.45], ['mandela', 1.45, -2.15, -1.7, 2.0], ['kimpavita', -.5, 1.25, -5.8, 2.15], ['lumumba', 1.45, 1.0, -5.4, 2.0]],
    L: [['hatchepsout', -.9, -1.5, -4.6, 3.1], ['moussa', 4.3, -2.2, -1.6, 3.3], ['sankara', .75, -2.5, -2, 3.0], ['nzinga', 1.9, -.7, -4.4, 3.2], ['mandela', 5.6, -1.9, -3.6, 3.9], ['kimpavita', .2, .15, -6.4, 3.2], ['lumumba', 4.1, .15, -5.6, 3.0]]
  };
  async function monter3() {
    const noms = TROUPE.P.map(x => x[0]), tx = await Promise.all([...noms, 'anansi'].map(n => image('h_' + n))); tx.forEach(lisse);
    m3.sol = ajoute(m3, plan(1, 1, {map: toile(512, 512, (g) => { const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, '#ffe03a'); d.addColorStop(.55, '#ff9a1f'); d.addColorStop(1, '#e8441c'); g.fillStyle = d; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); })}), 1, -7); m3.hal = lueurSprite(m3, '#ff7a1f', 16, 0, 0, -9.6, .55, -8);
    m3.sav = ajoute(m3, plan(20, 5, {map: toile(2048, 512, savane)}), 1, -6);
    m3.heros = noms.map((n, i) => { const t = tx[i], r = t.image.width / t.image.height, g = new T.PlaneGeometry(r, 1); g.translate(0, .5, 0); return ajoute(m3, new T.Mesh(g, new T.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, toneMapped: false})), 1, 0); });
    const a = tx[noms.length]; m3.an = new T.Group(); const c = plan(1.1, 1.1 * a.image.height / a.image.width, {map: a}); c.position.y = -3.1; const f = plan(.014, 3, {color: '#e23a22'}); f.position.y = -1.35; m3.an.add(f, c); m3.g.add(m3.an); m3.fondus.push({mesh: c, mat: c.material, base: 1}, {mesh: f, mat: f.material, base: 1}); c.renderOrder = 9; f.renderOrder = 8;
    m3.livre = await livreDe('premiers-heros'); m3.g.add(m3.livre);
  }
  function savane(g, w, h) {
    g.fillStyle = '#1a0a33'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 330); for (let x = 0; x <= w; x += 32) g.lineTo(x, 330 + 22 * Math.sin(x / 210) + 9 * Math.sin(x / 61)); g.lineTo(w, h); g.fill();
    for (const [x, s] of [[180, 1.1], [520, .7], [1530, .8], [1850, 1.25]]) { g.save(); g.translate(x, 345); g.scale(s, s); g.fillRect(-7, -130, 14, 140); g.beginPath(); g.moveTo(-6, -80); g.lineTo(-74, -150); g.lineTo(-60, -154); g.lineTo(2, -98); g.lineTo(64, -156); g.lineTo(78, -150); g.lineTo(6, -72); g.fill(); for (const [a, b, r1, r2] of [[-70, -158, 80, 20], [62, -166, 92, 22], [0, -184, 100, 24]]) { g.beginPath(); g.ellipse(a, b, r1, r2, 0, 0, 7); g.fill(); } g.restore(); }
    const d = g.createLinearGradient(0, 380, 0, h); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = d; g.fillRect(0, 380, w, h); g.globalCompositeOperation = 'source-over';
  }
  m3.regle = () => { if (!m3.heros) return; const l = P ? TROUPE.P : TROUPE.L; m3.sol.position.set(P ? 0 : 1.6, P ? 1.5 : .9, -9); m3.sol.scale.setScalar(P ? 6.4 : 9.5); m3.hal.position.set(m3.sol.position.x, m3.sol.position.y, -9.6); m3.sav.position.set(P ? 0 : 1, P ? -1.1 : -1.9, -7.6); m3.sav.scale.setScalar(P ? .62 : 1.15);
    m3.heros.forEach((o, i) => { const [, x, y, z, h] = l[i]; o.position.set(x, y, z); o.scale.setScalar(h); o.renderOrder = 6 + Math.round(z); }); m3.an.position.set(P ? -.98 : -.75, P ? 3.95 : 4.45, P ? -.6 : -1); m3.an.scale.setScalar(P ? .66 : .82); };
  m3.maj = (q, t) => { if (!m3.heros) return; m3.heros.forEach((o, i) => { const p = borne((q + .42 - i * .035) / .3), e = p <= 0 ? 0 : rebond(p); o.rotation.x = -(1 - e) * 1.5; o.rotation.z = .012 * Math.sin(t * 1.1 + i * 2); o.position.y = (P ? TROUPE.P : TROUPE.L)[i][2] + .03 * Math.sin(t * 1.4 + i); }); m3.an.rotation.z = .16 * Math.sin(t * 1.25); };

  // ================= 4. Un Écrivain à Kinshasa : un travelling de Paris à Kinshasa
  const m4 = mondes[4], N = 18, o4 = new T.Object3D(); const vols = [...Array(N)].map(() => ({x: Math.random() * 12 - 6, y: Math.random() * 7 - 3, z: Math.random() * -8 + 2.2, a: Math.random() * 6, v: .3 + Math.random() * .6, r: Math.random() * 6}));
  async function monter4() {
    const [c, te] = await Promise.all([image('s_kinshasa'), image('p_texte')]); lisse(c);
    m4.vue = ajoute(m4, decor(c, 15, 15 * 771 / 1269, .1, .3), 1, -8); m4.sol = lueurSprite(m4, '#ffb347', 6, 0, 0, -10, .5, -7);
    const g = new T.PlaneGeometry(.5, .72, 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .16 * Math.pow(p.getX(i) * 2, 2)); g.computeVertexNormals();
    m4.papiers = new T.InstancedMesh(g, new T.MeshStandardMaterial({map: te, side: T.DoubleSide, roughness: .9, envMapIntensity: .4}), N); m4.papiers.frustumCulled = false; m4.g.add(m4.papiers);
    m4.fum = volutes(m4, [['#3a1a10', -2, -3.6, -4, 8, .9], ['#5a2a14', 3, -3.4, -3, 7, .8], ['#ffb27a', -3, -.4, -8.4, 7, .25]]);
    m4.livre = await livreDe('ecrivain-kinshasa'); m4.g.add(m4.livre);
  }
  m4.regle = () => { if (!m4.vue) return; m4.vue.scale.setScalar(P ? 1 : 1.7); m4.vue.position.set(0, P ? 1.35 : .7, -11); };
  m4.maj = (q, t) => { if (!m4.vue) return; const e = P ? 1 : 1.7, x = mel(P ? 3.9 : 3.6, P ? -3.75 : -1.6, pas(-.3, .4, q)); m4.vue.position.x = x; m4.sol.position.set(x + (.782 - .5) * 15 * e, m4.vue.position.y + (.485 - .5) * 9.1 * e, -10.6); derive(m4.fum, t);
    const a = vie(q); for (let i = 0; i < N; i++) { const v = vols[i]; o4.position.set(((v.x + t * v.v + q * 5 + 600) % 12) - 6, v.y + .5 * Math.sin(t * .7 + v.a), v.z); o4.rotation.set(v.r + t * .5 * v.v, v.a + t * .7 * v.v, v.r * 2 + t * .3); o4.scale.setScalar(a * (P ? .62 : 1)); o4.updateMatrix(); m4.papiers.setMatrixAt(i, o4.matrix); } m4.papiers.instanceMatrix.needsUpdate = true; };

  // ================= 5. La bibliothèque
  const m5 = mondes[5], bib = new Bibliotheque((i, l) => afficher(i, l)); m5.g.add(bib.g);
  async function monter5() { m5.lx = lueurSprite(m5, '#ffb060', 9, 0, .4, -7, .22); m5.lx.scale.set(12, 9, 1); await bib.charger(0, rendu); }
  m5.regle = () => { bib.regler(P ? 2.5 : 4.4, P ? .56 : .63); bib.g.position.set(0, P ? -.7 : -.8, P ? .1 : .4); bib.g.rotation.x = P ? .1 : .07; };
  m5.maj = (q, t, dt) => { const a = pas(-.42, -.02, q); bib.k = a; bib.anneau.rotation.y = 0; bib.anneau.position.y = (1 - a) * -2.2; if (q < -.05 && dt > .001) bib.rot = bib.cible - (1 - pas(-.45, 0, q)) * 2.4; bib.maj(dt, t); };
  const zone = film.querySelector('.sc-biblio'), titre = zone.querySelector('.bib-titre'), genre = zone.querySelector('.bib-genre'), voir = zone.querySelector('.bib-voir'), achat = zone.querySelector('.bib-achat'), num = zone.querySelector('.bib-num');
  function afficher(i, l) { titre.textContent = l.t; genre.textContent = l.g; voir.href = l.url; achat.hidden = !l.achat; if (l.achat) achat.href = l.achat; num.textContent = `${i + 1} sur ${LIVRES.length}`; }
  zone.querySelector('.bib-av').onclick = () => bib.tourner(-1); zone.querySelector('.bib-ap').onclick = () => bib.tourner(1);
  const rayon = new T.Raycaster();
  glisser(ecran, {bouge: dx => { if (actif === 5) bib.tirer(dx); else tour = dx * .008; }, fin: dx => { if (actif === 5) bib.lacher(dx); }, tape: e => {
    if (e.target.closest('a,button')) return; const r = canvas.getBoundingClientRect(); rayon.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    if (actif === 5) { const i = bib.touche(rayon); if (i >= 0) i === bib.courant() ? location.assign(LIVRES[i].url) : bib.aller(i); }
    else { const l = mondes[actif]?.livre; if (l && rayon.intersectObject(l).length) location.assign(l.userData.livre.url); } }});
  zone.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') bib.tourner(-1); if (e.key === 'ArrowRight') bib.tourner(1); });

  // ================= le fil rouge qui relie tous les livres
  let fil; function filer() {
    if (fil) { scene.remove(fil); fil.geometry.dispose(); } const p = [], a = (x, y, z) => p.push(new T.Vector3(x, y, z)), k = P ? .55 : 1;
    a(.32, -1.9, -2); a(1.6 * k, -2.4, -4);
    for (let i = 1; i < 5; i++) { const z = Z[i], b = poses(i), s = i % 2 ? 1 : -1; a(3.4 * k * s, 2.1, z + 6.5); a(b.x + 1.5 * k * s, b.y + .9, z + 1.1); a(b.x - .2 * s, b.y - .15, z - .45); a(b.x - 1.9 * k * s, b.y - .7, z - 1.4); a(-2.8 * k * s, 1.2, z - 9); a(1.8 * k * s, -.6, z - 21); }
    a(2.6 * k, 2.4, Z[5] + 7); a(1.9 * k, -.5, Z[5] + 2.2); a(0, P ? -.86 : -.9, Z[5] + 1.3); a(-2.4 * k, P ? -.86 : -.9, Z[5] + .3); a(-4.4 * k, .6, Z[5] - 5); a(0, 3, Z[5] - 14);
    const c = new T.CatmullRomCurve3(p, false, 'centripetal'); fil = new T.Mesh(new T.TubeGeometry(c, 900, P ? .0085 : .012, 5), new T.ShaderMaterial({toneMapped: false, uniforms: {bout: {value: 0}, z: {value: 0}}, vertexShader: 'varying float w;varying vec3 n;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.z;n=normalMatrix*normal;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'varying float w;varying vec3 n;uniform float bout,z;void main(){if(w<bout)discard;float l=.55+.6*max(0.,normalize(n).y)+.2*normalize(n).z;float d=smoothstep(26.,9.,z-w);float g=smoothstep(bout+1.4,bout,w);gl_FragColor=vec4((vec3(.62,.045,.025)*l+vec3(1.,.5,.2)*g)*max(d,g*.6),1.);if(d<.02&&g<.02)discard;\n#include <colorspace_fragment>\n}'}));
    fil.frustumCulled = false; scene.add(fil);
  }
  const poses = i => P ? {x: [0, .34, -.36, 0, .3][i], y: [0, -.18, -.2, -.12, -.15][i], e: [0, .56, .56, .6, .56][i]} : {x: [0, 2.5, 2.6, 2.0, 2.2][i], y: [0, -.35, -.35, -.55, -.35][i], e: [0, .92, .92, .92, .92][i]};
  const vie = q => pas(-.52, -.12, q) * (1 - pas(.52, .78, q));

  // ================= mise en page
  // En hauteur, l'image se cadre dans l'espace libre au-dessus du texte, quelle que soit la barre du navigateur.
  let lw = 0, lh = 0, hA = 0, hB = 0, hh = 0, yOuv = .22; const TAN = Math.tan(19 * Math.PI / 180), sonde = document.createElement('i'); sonde.className = 'sonde'; ecran.append(sonde);
  function cadre(s) { if (!P) return; const h = Math.round(mel(hA, hB, pas(1.45, 2.1, s))); if (h === hh) return; hh = h; cam.aspect = lw / h; cam.fov = 38; cam.setViewOffset(lw, h, 0, 0, lw, lh); }
  function taille() {
    const w = ecran.clientWidth, h = ecran.clientHeight; rendu.setSize(w, h, false); asp = w / h; const p = asp < .82, sv = Math.min(h, sonde.offsetHeight || h);
    poussiere.material.uniforms.px.value = h * rendu.getPixelRatio() * 1.5; fond.material.uniforms.a.value = Math.max(asp, .75);
    if (w !== lw || h !== lh) { lw = w; lh = h; P = p; L = p ? 1 : borne(asp / 1.6, .62, 1); hh = 0; let d0 = 6.4, dP = 4.75;
      if (P) { const txt = Math.max(...textes.map(e => e.querySelector('.sc-txt')?.offsetHeight || 0)) + 30, bas = 176, tete = 74; hA = sv; hB = borne((sv - txt) / .645, w / .8, h); const u = Math.min(w * .37, (sv - tete - bas) / 3.15); d0 = sv / u / 2 / TAN; dP = Math.max(sv / (w / 1.95) / 2 / TAN, 4.4); yOuv = (sv / 2 - (tete + sv - bas) / 2) / u; cadre(sL); }
      else { cam.clearViewOffset(); cam.aspect = asp; cam.fov = asp < 1.25 ? 42 : 38; } cam.updateProjectionMatrix();
      const cles = [[0, d0], [.22, d0 - .25], [.98, dP + .12], [1.4, dP - .12], [1.86, P ? 1.6 : 1.35], [2.14, Z[1] + D + 1.6]];
      for (let i = 1; i < 6; i++) { if (i > 1) cles.push([S[i] - .16, Z[i] + D + 2.4]); cles.push([S[i], Z[i] + D + .4], [S[i] + (i < 5 ? .47 : .55), Z[i] + D - .45]); }
      camZ = courbe(cles); filer(); mondes.forEach(m => m.regle?.());
    }
  }
  // ================= défilement, souris, lecture
  const souris = {x: 0, y: 0, cx: 0, cy: 0}; let tour = 0, tourL = 0, actif = 0, vu = true, tps = 0, avant = 0, lecture = false, lecT = 0;
  if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { souris.cx = e.clientX / innerWidth * 2 - 1; souris.cy = e.clientY / innerHeight * 2 - 1; }, {passive: true});
  const position = () => { const h = innerHeight || 1; return borne((scrollY - film.offsetTop) / ((film.offsetHeight - ecran.offsetHeight) / FIN), -.2, FIN + .2); };
  const boutons = film.querySelectorAll('[data-lecture]'); const lire = v => { lecture = v; lecT = scrollY; H.classList.toggle('film-lecture', v); boutons.forEach(b => b.setAttribute('aria-pressed', v)); };
  boutons.forEach(b => b.onclick = () => lire(!lecture)); for (const ev of ['wheel', 'touchstart', 'keydown']) addEventListener(ev, e => { if (lecture && !e.target.closest?.('[data-lecture]')) lire(false); }, {passive: true});

  const coul = (k, u, i, f) => u.copy(CIEL[i][k]).lerp(CIEL[Math.min(5, i + 1)][k], f);
  function image_(dt) {
    const but = Math.max(0, position()); sL += (but - sL) * (1 - Math.exp(-dt * 7)); if (Math.abs(but - sL) > 2.5) sL = but; const s = sL, t = tps;
    souris.x += (souris.cx - souris.x) * Math.min(1, dt * 4); souris.y += (souris.cy - souris.y) * Math.min(1, dt * 4); tourL += (tour - tourL) * Math.min(1, dt * 8); tour *= Math.exp(-dt * .5);
    let i = 0; while (i < 5 && s > S[i + 1] - .5) i++; actif = i;
    // couleurs du ciel
    let j = 0; while (j < 5 && s > S[j + 1] - (j ? .22 : .28)) j++; const f = j < 5 ? pas(S[j + 1] - (j ? .62 : .95), S[j + 1] - (j ? .22 : .28), s) : 0, fu = fond.material.uniforms, pu = poussiere.material.uniforms, A = CIEL[j], B = CIEL[Math.min(5, j + 1)];
    coul('haut', fu.haut.value, j, f); coul('bas', fu.bas.value, j, f); coul('lueur', fu.lueur.value, j, f); fu.p.value.copy(A.p).lerp(B.p, f); fu.t.value = t % 10; coul('c1', pu.c1.value, j, f); coul('c2', pu.c2.value, j, f); coul('cle', lum.cle.color, j, f); coul('contre', lum.contre.color, j, f);
    const br = Math.sin(Math.PI * borne((s - 1.4) / .7)); pu.force.value = mel(A.force, B.force, f) + br * .9; pu.taille.value = mel(A.taille, B.taille, f) + br * .5; pu.monte.value = (pu.monte.value + dt * (mel(A.monte, B.monte, f) + br * 1.4)) % 1200; pu.t.value = t;
    // caméra
    cadre(s); const z = camZ(s), libre = s < 1 ? 1 - pas(.3, .95, s) : pas(2, 2.3, s); cam.position.set((souris.x * .4 + Math.sin(t * .31) * .1) * libre, (-souris.y * .25 + Math.sin(t * .23) * .06) * libre, z); cam.rotation.set(0, 0, 0); cam.rotation.z = s > 2 ? Math.sin((s - 2) * 2.73) * .012 : 0; pu.cam.value.copy(cam.position);
    lum.cle.position.set(cam.position.x + 2.5, 3.5, z + 5); lum.cle.target.position.set(0, 0, z - D); lum.cle.target.updateMatrixWorld(); lum.contre.position.set(-6, 2, z - 11); lum.contre.target = lum.cle.target; scene.environmentRotation.y = Math.sin(t * .28) * .9 + s * 1.3;
    m0.g.visible = s < 2; if (m0.g.visible) m0.maj(s, t);
    for (let n = 1; n < 6; n++) {
      const m = mondes[n], q = s - S[n], a = n === 5 ? pas(-.52, -.1, q) : n === 1 ? pas(1.42, 1.75, s) * (1 - pas(.52, .78, q)) : vie(q); m.g.visible = a > .002; if (!m.g.visible) continue;
      m.maj?.(q, t, dt); for (const o of m.fondus) { const zz = z - Z[n] - o.mesh.position.z, v = o.base * a * pas(.4, 3.4, zz); if (o.u) o.u.value = v; else o.mat.opacity = v; o.mesh.visible = v > .003; }
      const l = m.livre; if (l) l.visible = q > -.34; if (l?.visible) { const p = poses(n), e = q < .1 ? rebond(borne((q + .34) / .44)) : 1, sort = pas(.5, .72, q), sens = P ? (n % 2 ? 1 : -1) : 1; l.position.set(p.x * (P ? 1 : L) + sort * 3.2 * sens, mel(-5.6, p.y, e) + .035 * Math.sin(t * .9 + n), mel(-.5, .15, e) + sort * 4.5); l.scale.setScalar(p.e * (P ? 1 : L)); l.rotation.set(.05 * Math.sin(t * .6) + souris.y * .12, mel(3.6, 0, pas(-.4, .12, q)) + mel(-.38, .34, borne((q + .1) / .6)) + .06 * Math.sin(t * .7) + souris.x * .28 + (actif === n ? tourL : 0) + sort * 1.1 * sens, 0); l.userData.lueur(mel(.25, 1, pas(-.3, .05, q))); }
    }
    if (fil) { const u = fil.material.uniforms; u.bout.value = z - mel(4, 19, pas(2, 2.6, s)) - 1.2 * Math.sin(t * .4) - (s > 6.8 ? pas(6.8, 7.2, s) * 12 : 0); u.z.value = z; fil.visible = s > 1.7; }
    // textes
    textes.forEach((el, n) => { const q = s - S[n], a = n === 0 ? 1 - pas(.06, .26, s) : pas(-.17, .03, q) * (n === 5 ? 1 : 1 - pas(.42, .55, q)); if (el._a === a) return; el._a = a; el.style.opacity = a; el.style.visibility = a < .02 ? 'hidden' : 'visible'; el.style.setProperty('--m', n === 0 ? -s * 60 + 'px' : (1 - pas(-.17, .03, q)) * 34 - (n === 5 ? 0 : pas(.42, .55, q) * 34) + 'px'); });
    H.style.setProperty('--avance', borne(s / FIN)); film.dataset.scene = i;
  }
  const regule = regulateur(rendu, taille);
  function boucle(ms) {
    requestAnimationFrame(boucle); if (H.dataset.fige) return; const dt = Math.min(.1, (ms - avant) / 1000 || .016); avant = ms;
    if (lecture) { const h = film.offsetHeight / (FIN + 1), p = position(), hold = p > 1 && p < 1.35 ? .6 : 1; lecT += dt * h * .19 * hold; scrollTo({top: lecT, behavior: 'instant'}); if (p >= S[5] + .15) lire(false); }
    if (!vu || document.hidden) return; tps += dt; image_(dt); rendu.render(scene, cam); regule(dt);
  }
  new IntersectionObserver(e => { vu = e[0].isIntersecting; }, {rootMargin: '80px'}).observe(film);
  new ResizeObserver(taille).observe(ecran);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); H.classList.remove('film-on', 'film-pret'); });

  await police(); await monter0(); taille(); sL = Math.max(0, position()); image_(.016); rendu.compile(scene, cam); rendu.render(scene, cam);
  requestAnimationFrame(boucle); H.classList.add('film-pret');
  const suite = [monter1, monter2, monter3, monter4, monter5], depart = Math.max(0, Math.min(4, actif - 1)), ordre = [...suite.slice(depart), ...suite.slice(0, depart).reverse()];
  image('p_fumee').then(f => fumee ||= f); fumee ||= await image('p_fumee');
  for (const f of ordre) { try { await f(); } catch (e) { console.warn(e); } mondes.forEach(m => m.regle?.()); const v = mondes.map(m => m.g.visible); mondes.forEach(m => m.g.visible = true); rendu.compile(scene, cam); mondes.forEach((m, i) => m.g.visible = v[i]); await new Promise(r => setTimeout(r, 30)); }
  // outil de contrôle : fige la scène à un instant donné
  window.__film = {voir(s, t = 2) { H.dataset.fige = 1; const h = (film.offsetHeight - ecran.offsetHeight) / FIN; scrollTo({top: film.offsetTop + s * h, behavior: 'instant'}); sL = s; tps = t; for (let k = 0; k < 3; k++) image_(.3); for (let k = 0; k < 40 && s > 6.9; k++) bib.maj(.05, t); sL = s; image_(0.0001); rendu.render(scene, cam); }, bib, rendu, S};
  H.classList.add('film-complet');
}

// ---- départ (tout est défini)
if (film && webglPossible() && (!calme || demande)) lancer().catch(e => { console.warn('Film 3D indisponible', e); H.classList.remove('film-on', 'film-pret'); });
else H.classList.remove('film-on');
document.getElementById('film-forcer')?.addEventListener('click', () => { lancer(); scrollTo({top: 0}); });

