// Les mondes : une scène par livre et par page. La même chose sert au film d'accueil et à toutes les pages.
import {T, TEX, LIVRES, image, toile, halo, creerLivre, borne, pas, mel, rebond} from './commun.js';
const vie = q => pas(-.52, -.12, q) * (1 - pas(.5, .75, q)), OR = '#d9a74e';

export function atelier(rendu, E) { // E.P : écran en hauteur
  const W = {}, monde = () => ({g: new T.Group(), fondus: [], maj: null, regle: null});
  // ---- petites fabriques
  const plan = (w, h, o) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({transparent: true, depthWrite: false, toneMapped: false, ...o}));
  const ajoute = (m, mesh, base = 1, ordre = 0) => { mesh.renderOrder = ordre; m.g.add(mesh); m.fondus.push({mesh, mat: mesh.material, base, u: mesh.material.uniforms?.alpha}); return mesh; };
  const lueurSprite = (m, couleur, taille, x, y, z, base, ordre = 1) => { const s = plan(1, 1, {map: halo(), color: couleur, blending: T.AdditiveBlending}); s.scale.setScalar(taille); s.position.set(x, y, z); return ajoute(m, s, base, ordre); };
  const decor = (tex, w, h, bord = .18, bas = .35) => new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({transparent: true, depthWrite: false, toneMapped: false, uniforms: {map: {value: tex}, alpha: {value: 1}, bord: {value: bord}, bas: {value: bas}},
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 v;uniform sampler2D map;uniform float alpha,bord,bas;void main(){vec4 c=texture2D(map,v);float a=smoothstep(0.,bord,v.x)*smoothstep(1.,1.-bord,v.x)*smoothstep(1.,.86,v.y)*smoothstep(0.,bas,v.y);gl_FragColor=vec4(c.rgb,a*alpha);\n#include <colorspace_fragment>\n}'}));
  const figure = (tex, h) => { const r = tex.image.width / tex.image.height, g = new T.PlaneGeometry(h * r, h, 24, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (h * r) * 2; p.setZ(i, .9 * (1 - u * u)); } return new T.Mesh(g, new T.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false, toneMapped: false})); };
  const lisse = t => { if (E.file) E.file.push(t); else rendu.initTexture(t); };
  const livreDe = async id => { const l = LIVRES.find(x => x.id === id), [c, d] = await Promise.all([image(l.img), l.dos ? image(l.dos) : null]); lisse(c); return creerLivre(l, c, d); };

  const fum = async () => E.fumee ||= await image('p_fumee');
  const volutes = (m, l) => l.map(([c, x, y, z, s, a], i) => { const p = plan(1, 1, {map: E.fumee, color: c}); p.scale.set(s * 1.3, s, 1); p.position.set(x, y, z); p.userData = {x, y, r: (i % 2 ? 1 : -1) * .035, f: i * 1.7}; p.rotation.z = i * 1.3; return ajoute(m, p, a, z > -5 ? 4 : 2); });
  const derive = (l, t) => l?.forEach(p => { p.rotation.z += p.userData.r * .016; p.position.x = p.userData.x + Math.sin(t * .13 + p.userData.f) * .5; });
  // ================= suture
  W.suture = () => {
  const m1 = monde();
  m1.charger = async () => {
    const [f, fu] = await Promise.all([image('f_suture'), image('p_fumee')]); lisse(f); E.fumee ||= fu;
    m1.lx = lueurSprite(m1, '#ff7a26', 11, 1.4, .2, -7, .34);
    m1.fig = ajoute(m1, figure(f, 8.6), 1, 3); m1.fum = volutes(m1, [['#7a3413', -2.6, -1.8, -6, 7, .55], ['#5a2410', 2.8, -2.4, -4.2, 6.5, .6], ['#a14a18', 1.8, 2.2, -6.6, 7, .28], ['#2a1008', -.6, -3.5, -3, 8, .95], ['#6a2c12', -3.4, -2.6, -1.4, 5, .4]]);
    m1.livre = await livreDe('la-suture'); m1.g.add(m1.livre);
  };
  m1.regle = () => { if (!m1.fig) return; m1.fig.position.set(E.P ? .1 : 1.0, E.P ? .12 : -.55, -5); m1.fig.scale.setScalar(E.P ? .8 : 1.12); };
  m1.maj = (q, t) => { if (!m1.fig) return; const v = .9 + .07 * Math.sin(t * 6.1) * Math.sin(t * 2.3) + .05 * Math.sin(t * 1.1); m1.fig.material.color.setScalar(v); m1.lx.scale.setScalar(11 * (.96 + .06 * v)); m1.fig.position.y = (E.P ? .12 : -.55) + q * .5; derive(m1.fum, t); };
    return m1;
  };
  // ================= katiopa
  W.katiopa = () => {
  const m2 = monde();
  m2.charger = async () => {
    const [c, f] = await Promise.all([image('s_katiopa'), image('f_katiopa')]); lisse(c); lisse(f);
    m2.ciel = ajoute(m2, decor(c, 12.5, 12, .2, .42), .95, -8); m2.fig = ajoute(m2, figure(f, 7), 1, 3);
    m2.cr = lueurSprite(m2, '#4fd0ff', 3.6, 0, 0, -4, .85, 5); m2.cr2 = lueurSprite(m2, '#bff2ff', 1.1, 0, 0, -3.9, .9, 6); m2.gem = lueurSprite(m2, '#39c6ff', 1.3, 0, 0, -3.6, .7, 6);
    m2.fum = volutes(m2, [['#1c2414', -1.5, -3.6, -3.2, 8, .95], ['#2c3a1c', 2.4, -3.3, -2.6, 7, .85], ['#c8b45a', -3.6, .6, -8, 7, .3]]);
    m2.livre = await livreDe('katiopa'); m2.g.add(m2.livre);
  };
  m2.regle = () => { if (!m2.fig) return; m2.k = E.P ? .8 : 1.1; m2.fig.position.set(E.P ? -.12 : .9, E.P ? .5 : .1, -4.5); m2.fig.scale.setScalar(m2.k); m2.ciel.position.set(E.P ? 0 : 1, E.P ? 1.3 : .6, -11); m2.ciel.scale.set(E.P ? .95 : 2.1, E.P ? 1 : 1.25, 1); };
  m2.maj = (q, t) => { if (!m2.fig) return; m2.fig.position.y = (E.P ? .5 : .1) + q * .35; const w = 7 * 1201 / 1224 * m2.k, h = 7 * m2.k, f = m2.fig.position, pl = .82 + .18 * Math.sin(t * 2.1) + .07 * Math.sin(t * 7.3); for (const c of [m2.cr, m2.cr2]) c.position.set(f.x + (.832 - .5) * w, f.y + (.565 - .5) * h, f.z + .75); m2.gem.position.set(f.x + (.54 - .5) * w, f.y + (.357 - .5) * h, f.z + 1.05); m2.cr.scale.setScalar(3.6 * m2.k * pl); m2.cr2.scale.setScalar(1.1 * m2.k * pl); m2.gem.scale.setScalar(1.15 * m2.k * (1.6 - pl * .6)); derive(m2.fum, t); };
    return m2;
  };
  // ================= heros
  W.heros = () => {
  const m3 = monde();
  const TROUPE = { // x, pied, profondeur, hauteur
    P: [['hatchepsout', -1.3, -.5, -3.4, 2.4], ['moussa', 1.45, -.95, -3.0, 2.7], ['sankara', -1.5, -2.0, -1.9, 2.05], ['nzinga', .3, .1, -4.4, 2.45], ['mandela', 1.45, -2.15, -1.7, 2.0], ['kimpavita', -.5, 1.25, -5.8, 2.15], ['lumumba', 1.45, 1.0, -5.4, 2.0]],
    L: [['hatchepsout', -.9, -1.5, -4.6, 3.1], ['moussa', 4.3, -2.2, -1.6, 3.3], ['sankara', .75, -2.5, -2, 3.0], ['nzinga', 1.9, -.7, -4.4, 3.2], ['mandela', 5.6, -1.9, -3.6, 3.9], ['kimpavita', .2, .15, -6.4, 3.2], ['lumumba', 4.1, .15, -5.6, 3.0]]
  };
  m3.charger = async () => {
    const noms = TROUPE.P.map(x => x[0]), tx = await Promise.all([...noms, 'anansi'].map(n => image('h_' + n))); tx.forEach(lisse);
    m3.sol = ajoute(m3, plan(1, 1, {map: toile(512, 512, (g) => { const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, '#ffe03a'); d.addColorStop(.55, '#ff9a1f'); d.addColorStop(1, '#e8441c'); g.fillStyle = d; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); })}), 1, -7); m3.hal = lueurSprite(m3, '#ff7a1f', 16, 0, 0, -9.6, .55, -8);
    m3.sav = ajoute(m3, plan(20, 5, {map: toile(2048, 512, savane)}), 1, -6);
    m3.heros = noms.map((n, i) => { const t = tx[i], r = t.image.width / t.image.height, g = new T.PlaneGeometry(r, 1); g.translate(0, .5, 0); return ajoute(m3, new T.Mesh(g, new T.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, toneMapped: false})), 1, 0); });
    const a = tx[noms.length]; m3.an = new T.Group(); const c = plan(1.1, 1.1 * a.image.height / a.image.width, {map: a}); c.position.y = -3.1; const f = plan(.014, 3, {color: '#e23a22'}); f.position.y = -1.35; m3.an.add(f, c); m3.g.add(m3.an); m3.fondus.push({mesh: c, mat: c.material, base: 1}, {mesh: f, mat: f.material, base: 1}); c.renderOrder = 9; f.renderOrder = 8;
    m3.livre = await livreDe('premiers-heros'); m3.g.add(m3.livre);
  };
  function savane(g, w, h) {
    g.fillStyle = '#1a0a33'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 330); for (let x = 0; x <= w; x += 32) g.lineTo(x, 330 + 22 * Math.sin(x / 210) + 9 * Math.sin(x / 61)); g.lineTo(w, h); g.fill();
    for (const [x, s] of [[180, 1.1], [520, .7], [1530, .8], [1850, 1.25]]) { g.save(); g.translate(x, 345); g.scale(s, s); g.fillRect(-7, -130, 14, 140); g.beginPath(); g.moveTo(-6, -80); g.lineTo(-74, -150); g.lineTo(-60, -154); g.lineTo(2, -98); g.lineTo(64, -156); g.lineTo(78, -150); g.lineTo(6, -72); g.fill(); for (const [a, b, r1, r2] of [[-70, -158, 80, 20], [62, -166, 92, 22], [0, -184, 100, 24]]) { g.beginPath(); g.ellipse(a, b, r1, r2, 0, 0, 7); g.fill(); } g.restore(); }
    const d = g.createLinearGradient(0, 380, 0, h); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = d; g.fillRect(0, 380, w, h); g.globalCompositeOperation = 'source-over';
  };
  m3.regle = () => { if (!m3.heros) return; const l = E.P ? TROUPE.P : TROUPE.L; m3.sol.position.set(E.P ? 0 : 1.6, E.P ? 1.5 : .9, -9); m3.sol.scale.setScalar(E.P ? 6.4 : 9.5); m3.hal.position.set(m3.sol.position.x, m3.sol.position.y, -9.6); m3.sav.position.set(E.P ? 0 : 1, E.P ? -1.1 : -1.9, -7.6); m3.sav.scale.setScalar(E.P ? .62 : 1.15);
    m3.heros.forEach((o, i) => { const [, x, y, z, h] = l[i]; o.position.set(x, y, z); o.scale.setScalar(h); o.renderOrder = 6 + Math.round(z); }); m3.an.position.set(E.P ? -.98 : -.75, E.P ? 3.95 : 4.45, E.P ? -.6 : -1); m3.an.scale.setScalar(E.P ? .66 : .82); };
  m3.maj = (q, t) => { if (!m3.heros) return; m3.heros.forEach((o, i) => { const p = borne((q + .42 - i * .035) / .3), e = p <= 0 ? 0 : rebond(p); o.rotation.x = -(1 - e) * 1.5; o.rotation.z = .012 * Math.sin(t * 1.1 + i * 2); o.position.y = (E.P ? TROUPE.P : TROUPE.L)[i][2] + .03 * Math.sin(t * 1.4 + i); }); m3.an.rotation.z = .16 * Math.sin(t * 1.25); };
    return m3;
  };
  // ================= kinshasa
  W.kinshasa = () => {
  const m4 = monde(), N = 18, o4 = new T.Object3D(); const vols = [...Array(N)].map(() => ({x: Math.random() * 12 - 6, y: Math.random() * 7 - 3, z: Math.random() * -8 + 2.2, a: Math.random() * 6, v: .3 + Math.random() * .6, r: Math.random() * 6}));
  m4.charger = async () => {
    const [c, te] = await Promise.all([image('s_kinshasa'), image('p_texte')]); lisse(c);
    m4.vue = ajoute(m4, decor(c, 15, 15 * 771 / 1269, .1, .3), 1, -8); m4.sol = lueurSprite(m4, '#ffb347', 6, 0, 0, -10, .5, -7);
    const g = new T.PlaneGeometry(.5, .72, 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .16 * Math.pow(p.getX(i) * 2, 2)); g.computeVertexNormals();
    m4.papiers = new T.InstancedMesh(g, new T.MeshStandardMaterial({map: te, side: T.DoubleSide, roughness: .9, envMapIntensity: .4}), N); m4.papiers.frustumCulled = false; m4.g.add(m4.papiers);
    m4.fum = volutes(m4, [['#3a1a10', -2, -3.6, -4, 8, .9], ['#5a2a14', 3, -3.4, -3, 7, .8], ['#ffb27a', -3, -.4, -8.4, 7, .25]]);
    m4.livre = await livreDe('ecrivain-kinshasa'); m4.g.add(m4.livre);
  };
  m4.regle = () => { if (!m4.vue) return; m4.vue.scale.setScalar(E.P ? 1 : 1.7); m4.vue.position.set(0, E.P ? 1.35 : .7, -11); };
  m4.maj = (q, t) => { if (!m4.vue) return; const e = E.P ? 1 : 1.7, x = mel(E.P ? 3.9 : 3.6, E.P ? -3.75 : -1.6, pas(-.3, .4, q)); m4.vue.position.x = x; m4.sol.position.set(x + (.782 - .5) * 15 * e, m4.vue.position.y + (.485 - .5) * 9.1 * e, -10.6); derive(m4.fum, t);
    const a = vie(q); for (let i = 0; i < N; i++) { const v = vols[i]; o4.position.set(((v.x + t * v.v + q * 5 + 600) % 12) - 6, v.y + .5 * Math.sin(t * .7 + v.a), v.z); o4.rotation.set(v.r + t * .5 * v.v, v.a + t * .7 * v.v, v.r * 2 + t * .3); o4.scale.setScalar(a * (E.P ? .62 : 1)); o4.updateMatrix(); m4.papiers.setMatrixAt(i, o4.matrix); } m4.papiers.instanceMatrix.needsUpdate = true; };
    return m4;
  };

  // ================= petites pièces communes aux pages
  const additif = (m, tex, w, x, y, z, base = 1, ordre = 2) => { const p = plan(w, w * tex.image.height / tex.image.width, {map: tex, blending: T.AdditiveBlending}); p.position.set(x, y, z); return ajoute(m, p, base, ordre); };
  const neuf = async (img, o) => { const c = await image(img); lisse(c); return creerLivre({ep: .16, ...o}, c); };
  const photo = async (nom, h) => { const t = await image(nom); lisse(t); const r = t.image.width / t.image.height, w = h * r, g = new T.Group(), f = new T.PlaneGeometry(w, h, 10, 1), c = new T.PlaneGeometry(w + .09, h + .09, 10, 1); for (const a of [f, c]) { const p = a.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -.07 * p.getX(i) * p.getX(i)); } const v = new T.Mesh(f, new T.MeshBasicMaterial({map: t, toneMapped: false, side: T.DoubleSide})), b = new T.Mesh(c, new T.MeshBasicMaterial({color: '#f3ead8', side: T.DoubleSide})); b.position.z = -.012; g.add(b, v); g.userData = {w, mats: [v.material, b.material]}; return g; };
  const rayons = (m, couleur, taille, x, y, z, base) => { const p = plan(1, 1, {map: toile(512, 512, g => { g.translate(256, 256); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, l = .02 + .035 * Math.abs(Math.sin(i * 7.3)), d = g.createRadialGradient(0, 0, 30, 0, 0, 256); d.addColorStop(0, `rgba(255,255,255,${.16 + .24 * Math.abs(Math.sin(i * 3.1))})`); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 256, a - l, a + l); g.fill(); } }), color: couleur, blending: T.AdditiveBlending}); p.scale.setScalar(taille); p.position.set(x, y, z); return ajoute(m, p, base, 0); };
  const orbite = async (m, ids, ech) => { m.ronde = new T.Group(); m.g.add(m.ronde); m.sat = await Promise.all(ids.map(async id => { const l = await livreDe(id); l.scale.setScalar(ech); m.ronde.add(l); return l; })); m.cibles = m.sat.map(o => ({o, url: o.userData.livre.url})); };

  // ================= la biographie : l'auteur et ses livres qui tournent autour de lui
  W.auteur = () => {
    const m = monde();
    m.charger = async () => { const [f] = await Promise.all([image('f_auteur'), fum()]); lisse(f); m.lx = lueurSprite(m, '#ff9a3c', 13, 0, .6, -8, .42); m.ray = rayons(m, '#ffb765', 15, 0, .8, -8.4, .5); m.fig = ajoute(m, figure(f, 7.6), 1, 3); m.fum = volutes(m, [['#5a2410', -2.6, -3, -3.4, 7, .8], ['#7a3413', 2.8, -2.6, -5.4, 7, .55], ['#2a1008', .4, -4, -2.6, 8, .95]]); await orbite(m, ['la-suture', 'katiopa', 'premiers-heros', 'ecrivain-kinshasa', 'diaku', 'papa-masambukidi'], .4); };
    m.regle = () => { if (!m.ronde) return; const x = E.P ? 0 : 2; m.x = x; m.fig.position.set(x, E.P ? -.3 : -.95, -4.4); m.fig.scale.setScalar(E.P ? .82 : .96); m.lx.position.x = m.ray.position.x = x; m.ronde.position.set(x, E.P ? -.95 : -1.15, -3.5); m.ronde.scale.setScalar(E.P ? .8 : 1.15); };
    m.maj = (q, t) => { if (!m.ronde) return; m.ray.rotation.z = t * .025; derive(m.fum, t); const n = m.sat.length, R = E.P ? 2.35 : 2.9; m.sat.forEach((l, i) => { const a = i / n * 6.283 + t * .22 + (E.tour || 0), z = Math.cos(a), k = (z + 1) / 2; l.position.set(Math.sin(a) * R, .16 * Math.sin(t * .8 + i) - z * .25, z * R); l.rotation.y = .75 * Math.sin(a); l.userData.lueur(mel(.22, 1, k) * (E.k ?? 1)); }); };
    return m;
  };
  // ================= Sa Majesté Masambukidi I
  W.roi = () => {
    const m = monde();
    m.charger = async () => { const [f] = await Promise.all([image('f_roi'), fum()]); lisse(f); m.ray = rayons(m, '#ffce6a', 17, 0, 1.2, -8.4, .8); m.lx = lueurSprite(m, '#ffb03a', 12, 0, .8, -8, .5); m.fig = ajoute(m, figure(f, 8.2), 1, 3); m.fum = volutes(m, [['#6a3c10', -2.4, -3.2, -3.4, 7, .85], ['#8a5418', 2.8, -3, -5.4, 7, .5], ['#2c1606', .4, -4.1, -2.6, 8, .95]]); m.livre = await livreDe('papa-masambukidi'); m.g.add(m.livre); };
    m.regle = () => { if (!m.livre) return; const x = E.P ? -.25 : 1.1; m.fig.position.set(x, E.P ? -.35 : -.9, -4.6); m.fig.scale.setScalar(E.P ? .8 : .96); m.lx.position.x = m.ray.position.x = x; };
    m.maj = (q, t) => { if (!m.fig) return; m.ray.rotation.z = -t * .03; derive(m.fum, t); };
    m.pose = () => E.P ? [.72, -.72, .4] : [3.05, -.8, .64];
    return m;
  };
  // ================= les prix : trophées et médaille tissée
  W.prix = () => {
    const m = monde();
    m.charger = async () => {
      const [t, c, cm] = await Promise.all([image('a_trophees'), image('p_reliure'), image('p_reliure_m', {couleur: false}), fum()]); lisse(t); m.fond = additif(m, t, 13, 0, 1, -7, 1); m.ray = rayons(m, '#ffd27a', 13, 0, 0, -3.4, .75); m.lx = lueurSprite(m, '#ffb03a', 7, 0, 0, -3, .4);
      const w = 1.06, h = 1.36, s = new T.Shape(); s.moveTo(0, h); s.lineTo(w, 0); s.lineTo(0, -h); s.lineTo(-w, 0); s.closePath(); const g = new T.ExtrudeGeometry(s, {depth: .2, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 3}); g.translate(0, 0, -.1);
      const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, .5 + p.getX(i) / 1.13 * .2934, 1 - (1085 - p.getY(i) / 1.43 * 451) / 1800);
      const or = new T.MeshStandardMaterial({color: '#e2b258', metalness: 1, roughness: .24, envMapIntensity: 1.5}), f = new T.MeshStandardMaterial({map: c, metalnessMap: cm, roughnessMap: cm, bumpMap: cm, metalness: 1, roughness: 1, bumpScale: 2.4, envMapIntensity: 1.5}); m.med = new T.Mesh(g, [f, or]); m.g.add(m.med);
    };
    m.regle = () => { if (!m.med) return; const x = E.P ? 0 : 2.5, y = E.P ? .55 : .1; m.med.position.set(x, y, 0); m.med.scale.setScalar(E.P ? .86 : 1.12); m.ray.position.set(x, y, -3.4); m.lx.position.set(x, y, -3); m.fond.position.set(x * .8, E.P ? 1.1 : .5, -7); m.fond.scale.setScalar(E.P ? .62 : 1.05); };
    m.maj = (q, t) => { if (!m.med) return; m.med.rotation.y = t * .5 - 1.4 + (E.tour || 0); m.med.position.y = (E.P ? .55 : .1) + .06 * Math.sin(t); m.ray.rotation.z = t * .05; };
    return m;
  };
  // ================= le catalogue : une pluie lente de livres
  W.pluie = () => {
    const m = monde();
    m.charger = async () => { m.sat = await Promise.all(LIVRES.map(async (l, i) => { const o = await livreDe(l.id); o.scale.setScalar(.6); o.userData.i = i; m.g.add(o); return o; })); m.cibles = m.sat.map(o => ({o, url: o.userData.livre.url})); m.lx = lueurSprite(m, '#ff9a4a', 12, 0, 0, -14, .3); };
    m.maj = (q, t) => { if (!m.lx) return; const n = m.sat.length, L = 26; m.sat.forEach((o, i) => { const z = ((i * L / n + t * .75 + q * 6) % L) - 21, a = i * 2.4, r = ((E.P ? 1.2 : 3.3) + .4 * Math.sin(i * 5)) * (1 + Math.max(0, z + 2) * .2); o.position.set((E.P ? 0 : 2.1) + Math.sin(a) * r * (E.P ? 1 : .72), (E.P ? .8 : 0) + Math.cos(a) * r * (E.P ? .85 : .62), z); o.rotation.set(.1 * Math.sin(t * .5 + i), -.42 * Math.sin(a) + .25 * Math.sin(t * .4 + i * 2) + (E.tour || 0), .08 * Math.sin(t * .3 + i)); o.userData.lueur(pas(-21, -9, z) * (1 - pas(1.2, 3.4, z)) * (E.k ?? 1)); o.visible = z < 3.4; }); };
    return m;
  };
  // ================= une ronde de photos
  W.photos = (noms, teinte = '#ff9a4a') => () => {
    const m = monde();
    m.charger = async () => { m.ronde = new T.Group(); m.g.add(m.ronde); m.sat = await Promise.all(noms.map(async n => { const p = await photo('i_' + n, 1.9); m.ronde.add(p); return p; })); m.lx = lueurSprite(m, teinte, 11, 0, .4, -8, .34); };
    m.regle = () => { if (!m.lx) return; m.ronde.position.set(E.P ? 0 : 2.7, E.P ? .5 : -.05, E.P ? -2.2 : -2.6); m.ronde.scale.setScalar(E.P ? .98 : 1.1); m.ronde.rotation.x = .07; m.lx.position.x = E.P ? 0 : 2; };
    m.maj = (q, t) => { if (!m.lx) return; const n = m.sat.length, R = 2.9; m.sat.forEach((o, i) => { const a = i / n * 6.283 + t * .16 + (E.tour || 0), z = Math.cos(a); o.position.set(Math.sin(a) * R, .12 * Math.sin(t * .7 + i * 1.7), z * R - .4); o.rotation.y = .8 * Math.sin(a); const k = mel(.1, 1, Math.pow((z + 1) / 2, 1.3)) * (E.k ?? 1); for (const x of o.userData.mats) { x.userData.c ||= x.color.clone(); x.color.copy(x.userData.c).multiplyScalar(k); } }); };
    return m;
  };
  // ================= contact : la Terre, et le fil rouge de Paris à Kinshasa
  W.terre = () => {
    const m = monde(), R = 2, pos = (lat, lon, r = R) => { const a = lat * Math.PI / 180, b = lon * Math.PI / 180; return new T.Vector3(Math.cos(a) * Math.sin(b) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(b) * r); };
    m.charger = async () => {
      const d = new Int16Array(await (await fetch(TEX + 'terre.bin')).arrayBuffer()), f = new Float32Array(d.length); for (let i = 0; i < d.length; i++) f[i] = d[i] / 32767 * R;
      m.b = new T.Group(); m.g.add(m.b); m.b.add(new T.Mesh(new T.SphereGeometry(R * .985, 48, 32), new T.MeshBasicMaterial({color: '#1c0d07'})));
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(f, 3)); m.pts = new T.Points(g, new T.PointsMaterial({color: '#ffd37a', size: .15, map: halo(), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false})); m.b.add(m.pts); m.fondus.push({mesh: m.b, mat: m.pts.material, base: 1});
      const A = pos(48.86, 2.35), B = pos(-4.32, 15.31), M = A.clone().add(B).normalize().multiplyScalar(R * 1.42), c = new T.QuadraticBezierCurve3(A, M, B); m.arc = new T.Mesh(new T.TubeGeometry(c, 80, .016, 6), new T.MeshBasicMaterial({color: '#e8341f', toneMapped: false})); m.b.add(m.arc);
      for (const [nom, p, bas] of [['Paris', A, 0], ['Kinshasa', B, 1]]) { const h = new T.Sprite(new T.SpriteMaterial({map: halo(), color: '#ffd08a', blending: T.AdditiveBlending, depthWrite: false, toneMapped: false})); h.scale.setScalar(.42); h.position.copy(p).multiplyScalar(1.01); const e = new T.Sprite(new T.SpriteMaterial({map: toile(512, 128, g => { g.font = '76px Marcellus, Georgia, serif'; g.fillStyle = '#fff1d6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#000'; g.shadowBlur = 14; g.fillText(nom, 256, 64); }), depthTest: false, depthWrite: false, toneMapped: false})); e.scale.set(1.35, .34, 1); e.position.copy(p).multiplyScalar(1.12).add(new T.Vector3(0, bas ? -.26 : .26, 0)); e.renderOrder = 9; m.b.add(h, e); }
      m.perle = new T.Sprite(new T.SpriteMaterial({map: halo(), color: '#ffb48a', blending: T.AdditiveBlending, depthWrite: false, toneMapped: false})); m.perle.scale.setScalar(.36); m.b.add(m.perle); m.c = c; m.lx = lueurSprite(m, '#ff7a2c', 8.4, 0, 0, -2.4, .4);
    };
    m.regle = () => { if (!m.c) return; const x = E.P ? 0 : 2.5, y = E.P ? .5 : .05; m.b.position.set(x, y, 0); m.b.scale.setScalar(E.P ? .6 : .84); m.lx.position.set(x, y, -2.4); };
    m.maj = (q, t) => { if (!m.c) return; m.b.rotation.set(.32, (E.P ? -.15 : -.5) + .42 * Math.sin(t * .22) + (E.tour || 0), 0); m.perle.position.copy(m.c.getPoint((t * .22) % 1)); };
    return m;
  };
  // ================= les autres livres
  W.oeil = () => {
    const m = monde();
    m.charger = async () => { const c = await image('a_oeil'); lisse(c); m.fig = additif(m, c, 9.4, 0, 0, -4.6, 1, 3); m.lx = lueurSprite(m, '#ff9a2a', 10, 0, 0, -7, .3); m.livre = await livreDe('oeil-kulala'); m.g.add(m.livre); };
    m.regle = () => { if (!m.livre) return; const x = E.P ? 0 : 1.2, y = E.P ? 1.5 : .7; m.fig.position.set(x, y, -4.6); m.fig.scale.setScalar(E.P ? .62 : .98); m.lx.position.set(x, y, -7); };
    m.maj = (q, t) => { if (m.fig) m.fig.material.color.setScalar(.92 + .16 * Math.sin(t * 1.7) + .05 * Math.sin(t * 6.3)); };
    return m;
  };
  const toileDeFond = (img, livre, o = {}) => () => {
    const m = monde();
    m.charger = async () => { const [c] = await Promise.all([image(img), fum()]); lisse(c); const h = o.h || 11; m.vue = ajoute(m, decor(c, h * c.image.width / c.image.height, h, .16, .34), 1, -8); m.fum = volutes(m, [[o.f1 || '#2a1008', -2, -3.6, -4, 8, .95], [o.f2 || '#4a2010', 3, -3.4, -3, 7, .8]]); m.livre = await livre(); m.g.add(m.livre); };
    m.regle = () => { if (!m.livre) return; m.vue.position.set(E.P ? o.x || 0 : 1.6, E.P ? .95 : .4, -8.5); m.vue.scale.setScalar(E.P ? .78 : 1.12); };
    m.maj = (q, t) => { if (!m.livre) return; m.vue.position.x = (E.P ? o.x || 0 : 1.6) + .22 * Math.sin(t * .17); derive(m.fum, t); };
    return m;
  };
  W.oeil2 = toileDeFond('s_oeil2', () => livreDe('oeil-tome2'), {f1: '#2c4a10', f2: '#16240a'});
  W.kamerun = toileDeFond('s_kamerun', () => neuf('c_kamerun', {t: 'Kamerun 1945', fond: '#2a1a12', encre: '#f3c052'}), {f1: '#2a120a', f2: '#5a2410'});
  W.zikila = toileDeFond('s_zikila', () => neuf('c_zikila', {t: 'Zikila', fond: '#120c08', encre: '#f0b45a'}), {f1: '#1a0e06', f2: '#4a2a0e'});
  W.congo = toileDeFond('s_congo', () => neuf('c_congo', {t: 'Congo des Martyrs', fond: '#0c0504', encre: '#f0d8a8'}), {f1: '#160403', f2: '#4a0a08'});
  W.porteur = () => {
    const m = monde();
    m.charger = async () => { const c = await image('a_porteur'); lisse(c); m.fig = additif(m, c, 8, 0, 0, -4.8, 1.05, 3); m.lx = lueurSprite(m, '#ffd9a0', 6, 0, 0, -4.4, .35); const or = new T.MeshStandardMaterial({color: '#e8c078', metalness: 1, roughness: .28, envMapIntensity: 1.6}); m.an = [2.5, 2.9, 3.3].map(r => { const a = new T.Mesh(new T.TorusGeometry(r, .014, 6, 120), or); m.g.add(a); return a; }); m.livre = await livreDe('porteur-lumiere'); m.g.add(m.livre); };
    m.regle = () => { if (!m.livre) return; const x = E.P ? 0 : 1.2, y = E.P ? .85 : .2; m.fig.position.set(x, y, -4.8); m.fig.scale.setScalar(E.P ? .78 : 1.05); m.lx.position.set(x, y + .2, -4.4); m.an.forEach(a => { a.position.set(x, y + .1, -4.8); a.scale.setScalar(E.P ? .72 : 1); }); };
    m.maj = (q, t) => { if (!m.livre) return; m.an.forEach((a, i) => a.rotation.set(t * (.16 + i * .05) + i, t * (.11 + i * .04) + i * 2, 0)); m.lx.scale.setScalar(6 + .7 * Math.sin(t * 1.3)); };
    return m;
  };
  // le solfège : une portée d'or qui ondule
  W.musique = () => {
    const m = monde(), N = 90, yy = (x, t, k) => .55 * Math.sin(x * .55 + t * .5) + .25 * Math.sin(x * 1.1 - t * .3) + (k - 2) * .26, zz = (x, t) => .9 * Math.cos(x * .4 + t * .35);
    m.charger = async () => {
      m.p = new T.Group(); m.g.add(m.p); const mt = new T.LineBasicMaterial({color: '#e8c27a', transparent: true, opacity: .8}); m.lignes = [0, 1, 2, 3, 4].map(() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); const l = new T.Line(g, mt); l.frustumCulled = false; m.p.add(l); return l; });
      const or = new T.MeshStandardMaterial({color: '#f0c067', metalness: 1, roughness: .26, envMapIntensity: 1.7}), tete = new T.SphereGeometry(.15, 20, 14); tete.scale(1.25, .9, .7); const tige = new T.CylinderGeometry(.018, .018, .86, 8); m.notes = [...Array(11)].map((_, i) => { const g = new T.Group(), a = new T.Mesh(tete, or); a.rotation.z = .35; const b = new T.Mesh(tige, or); b.position.set(.17, .43, 0); g.add(a, b); if (i % 3 === 1) { const c = new T.Mesh(new T.TorusGeometry(.2, .022, 6, 14, 1.7), or); c.position.set(.17, .66, 0); c.rotation.z = -.2; g.add(c); } m.p.add(g); return g; });
      m.lx = lueurSprite(m, '#e8a84a', 10, 0, 0, -8, .32); m.livre = await livreDe('theorie-musique'); m.g.add(m.livre);
    };
    m.regle = () => { if (!m.livre) return; m.p.position.set(E.P ? 0 : 1, E.P ? 1.05 : .5, -3.4); m.p.scale.setScalar(E.P ? .95 : 1.35); };
    m.maj = (q, t) => { if (!m.livre) return; m.lignes.forEach((l, k) => { const p = l.geometry.attributes.position; for (let i = 0; i < N; i++) { const x = (i / (N - 1) - .5) * 15; p.setXYZ(i, x, yy(x, t, k), zz(x, t)); } p.needsUpdate = true; }); m.notes.forEach((g, i) => { const x = ((i * 1.36 + t * .45) % 15) - 7.5, k = [0, 2, 1, 3, 2, 4, 1, 3, 0, 2, 3][i]; g.position.set(x, yy(x, t, k), zz(x, t) + .02); g.rotation.set(0, .5 * Math.sin(t * .6 + i), .1 * Math.sin(t + i)); }); };
    return m;
  };
  // DIAKU : l'antidote
  W.antidote = () => {
    const m = monde();
    m.charger = async () => {
      await fum(); m.lx = lueurSprite(m, '#ffab3a', 8, 0, 0, -3.4, .6); m.ray = rayons(m, '#ffc66a', 12, 0, 0, -4.4, .5); m.f = new T.Group(); m.g.add(m.f);
      const prof = [[0, -1.5], [.62, -1.5], [.72, -1.4], [.72, .55], [.62, .82], [.34, 1.0], [.32, 1.28], [.42, 1.32], [.42, 1.42]].map(p => new T.Vector2(...p)), verre = new T.MeshPhysicalMaterial({color: '#c8641a', roughness: .08, metalness: 0, transparent: true, opacity: .42, envMapIntensity: 2.4, side: T.DoubleSide, depthWrite: false}); const v = new T.Mesh(new T.LatheGeometry(prof, 48), verre); v.renderOrder = 5;
      m.liq = new T.Mesh(new T.LatheGeometry([[0, -1.42], [.58, -1.42], [.66, -1.34], [.66, .3], [0, .3]].map(p => new T.Vector2(...p)), 40), new T.MeshBasicMaterial({color: '#ff9a24', toneMapped: false})); const bou = new T.Mesh(new T.CylinderGeometry(.31, .27, .5, 24), new T.MeshStandardMaterial({color: '#b98a55', roughness: .95})); bou.position.y = 1.5; const et = new T.Mesh(new T.CylinderGeometry(.735, .735, .95, 48, 1, true), new T.MeshStandardMaterial({map: toile(1024, 256, g => { g.fillStyle = '#f3ead6'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#7a4a10'; g.textAlign = 'center'; for (const x of [256, 768]) { g.font = '112px Marcellus, Georgia, serif'; g.fillText('DIAKU', x, 128); g.font = '34px Marcellus, Georgia, serif'; g.fillText("L'ANTIDOTE VIVANT", x, 190); } }), roughness: .8})); et.position.y = -.42; et.renderOrder = 6;
      m.f.add(m.liq, v, bou, et); m.fum = volutes(m, [['#6a4414', -2.4, -3, -4, 7, .7], ['#8a5a1c', 2.6, -2.8, -5, 7, .5], ['#241406', 0, -4, -2.6, 8, .9]]); m.livre = await livreDe('diaku'); m.g.add(m.livre);
    };
    m.regle = () => { if (!m.livre) return; const x = E.P ? -.72 : 1.45, y = E.P ? .72 : .1; m.f.position.set(x, y, -2.2); m.f.scale.setScalar(E.P ? .76 : 1.05); m.lx.position.set(x, y - .2, -3.4); m.ray.position.set(x, y, -4.4); };
    m.maj = (q, t) => { if (!m.livre) return; m.f.rotation.set(.1 * Math.sin(t * .5), t * .35, .12 * Math.sin(t * .4)); m.liq.material.color.setRGB(1, .33 + .05 * Math.sin(t * 2), .03); m.lx.scale.setScalar(8 + .6 * Math.sin(t * 2)); m.ray.rotation.z = t * .04; derive(m.fum, t); };
    m.pose = () => E.P ? [.5, -.3, .5] : [3.1, -.4, .78];
    return m;
  };
  // politique magazine : des pages dans le vent
  W.magazine = () => {
    const m = monde(), n = 16, o = new T.Object3D(), v = [...Array(n)].map((_, i) => ({x: (i * 3.7) % 12 - 6, y: (i * 2.3) % 7 - 2.6, z: -((i * 1.9) % 8) + .6, a: i * 1.3, v: .3 + (i % 5) * .12}));
    m.charger = async () => { const te = await image('p_texte'), g = new T.PlaneGeometry(.62, .88, 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .14 * Math.pow(p.getX(i) * 2, 2)); g.computeVertexNormals(); m.pap = new T.InstancedMesh(g, new T.MeshStandardMaterial({map: te, side: T.DoubleSide, roughness: .9, envMapIntensity: .4}), n); m.pap.frustumCulled = false; m.g.add(m.pap); lueurSprite(m, '#2a7ad8', 9, -2.4, 1.6, -8, .45); lueurSprite(m, '#e8382a', 9, 2.6, -.4, -8, .4); lueurSprite(m, '#ffd23a', 6, .3, .8, -7.6, .3); m.livre = await neuf('c_politique', {t: 'Politique Magazine RDC', fond: '#efeeec', encre: '#c4161c', ep: .08}); m.g.add(m.livre); };
    m.maj = (q, t) => { if (!m.livre) return; for (let i = 0; i < n; i++) { const w = v[i]; o.position.set(((w.x + t * w.v + 600) % 12) - 6, w.y + .4 * Math.sin(t * .7 + w.a), w.z); o.rotation.set(w.a + t * .4 * w.v, w.a * 2 + t * .5 * w.v, w.a + t * .2); o.scale.setScalar((E.P ? .62 : 1) * (E.k ?? 1)); o.updateMatrix(); m.pap.setMatrixAt(i, o.matrix); } m.pap.instanceMatrix.needsUpdate = true; };
    return m;
  };
  // les jumeaux : deux courses qui dessinent l'infini autour d'un ballon
  W.jumeaux = () => {
    const m = monde(), c = u => { const a = u * 6.28318, d = 1 + Math.sin(a) ** 2; return new T.Vector3(3.1 * Math.cos(a) / d, 3.1 * Math.sin(a) * Math.cos(a) / d * 1.15, .75 * Math.sin(a)); };
    m.charger = async () => {
      m.b = new T.Group(); m.g.add(m.b); const cb = new T.CatmullRomCurve3([...Array(90)].map((_, i) => c(i / 90)), true), g = new T.TubeGeometry(cb, 360, .03, 8, true);
      m.tr = new T.Mesh(g, new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, uniforms: {t: {value: 0}}, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float t;float q(float d){d=fract(d);return pow(1.-d,3.5);}void main(){float a=q(t-v.x),b=q(t+.5-v.x);gl_FragColor=vec4(vec3(1.,.45,.1)*(a*1.6+.1)+vec3(.15,.6,1.)*(b*1.6+.1),1.);}'})); m.b.add(m.tr);
      m.tetes = ['#ffb066', '#7ac8ff'].map(k => { const s = new T.Sprite(new T.SpriteMaterial({map: halo(), color: k, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false})); s.scale.setScalar(.95); m.b.add(s); return s; });
      const ico = new T.IcosahedronGeometry(1, 0).attributes.position, S = []; const vu = new Set(); for (let i = 0; i < ico.count; i++) { const k = [ico.getX(i), ico.getY(i), ico.getZ(i)].map(x => x.toFixed(3)).join(); if (!vu.has(k)) { vu.add(k); S.push(new T.Vector3().fromBufferAttribute(ico, i).normalize()); } } const F = []; for (let i = 0; i < ico.count; i += 3) F.push(new T.Vector3().fromBufferAttribute(ico, i).add(new T.Vector3().fromBufferAttribute(ico, i + 1)).add(new T.Vector3().fromBufferAttribute(ico, i + 2)).normalize());
      m.bal = new T.Mesh(new T.SphereGeometry(.92, 56, 40), new T.ShaderMaterial({toneMapped: false, uniforms: {s: {value: S}, f: {value: F}, k: {value: 1}}, vertexShader: 'varying vec3 o,n;void main(){o=normalize(position);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 o,n;uniform vec3 s[12];uniform vec3 f[20];uniform float k;void main(){vec3 p=normalize(o);float a=-1.,b=-1.;bool noir=false;for(int i=0;i<12;i++){float d=dot(p,s[i])-.012;if(d>a){b=a;a=d;noir=true;}else if(d>b)b=d;}for(int i=0;i<20;i++){float d=dot(p,f[i]);if(d>a){b=a;a=d;noir=false;}else if(d>b)b=d;}vec3 c=noir?vec3(.035,.03,.03):vec3(.93,.9,.84);c*=mix(.32,1.,smoothstep(.0,.022,a-b));vec3 N=normalize(n);float l=.22+.85*max(0.,dot(N,normalize(vec3(.4,.7,.8))));vec3 r=c*l+vec3(1.,.45,.12)*pow(max(0.,1.-N.z),3.)*max(0.,-N.x+.3)*.9+vec3(.15,.55,1.)*pow(max(0.,1.-N.z),3.)*max(0.,N.x+.3)*.9;gl_FragColor=vec4(r*k,1.);\n#include <colorspace_fragment>\n}'})); m.b.add(m.bal); lueurSprite(m, '#ff7a2a', 8, -2.2, 0, -6, .4); lueurSprite(m, '#2a86e8', 8, 2.4, .8, -6, .42);
    };
    m.regle = () => { if (!m.bal) return; m.b.position.set(E.P ? 0 : 2.5, E.P ? .7 : 0, -.6); m.b.scale.setScalar(E.P ? .5 : .74); };
    m.maj = (q, t) => { if (!m.bal) return; const u = (t * .16) % 1; m.tr.material.uniforms.t.value = u; m.tetes[0].position.copy(c(u)); m.tetes[1].position.copy(c((u + .5) % 1)); m.bal.rotation.set(t * .5, t * .7 + (E.tour || 0), 0); m.bal.material.uniforms.k.value = E.k ?? 1; m.b.rotation.set(.18 * Math.sin(t * .4), .22 * Math.sin(t * .3) + (E.tour || 0) * .4, .06 * Math.sin(t * .5)); };
    return m;
  };
  // OkapiPlay : le cerveau et la puce
  W.okapi = () => {
    const m = monde();
    m.charger = async () => { const [a, b] = await Promise.all([image('a_okapi'), image('a_cerveau')]); lisse(a); lisse(b); m.fig = additif(m, a, 8.6, 0, 0, -4.8, 1.5, 2); m.cer = additif(m, b, 4.6, 0, 0, -2, .9, 4); m.lx = lueurSprite(m, '#1e8ae8', 11, 0, 0, -8, .4); };
    m.regle = () => { if (!m.lx) return; m.fig.position.set(E.P ? -.1 : 1.9, E.P ? .9 : .1, -4.8); m.fig.scale.setScalar(E.P ? .72 : 1.02); m.cer.position.set(E.P ? .55 : 3.7, E.P ? -.05 : -.7, -2); m.cer.scale.setScalar(E.P ? .46 : .74); m.lx.position.set(E.P ? 0 : 2, .8, -8); };
    m.maj = (q, t) => { if (!m.lx) return; m.cer.material.color.setScalar(.8 + .3 * Math.sin(t * 2.2) ** 2); m.cer.rotation.y = .3 * Math.sin(t * .5) + (E.tour || 0); m.cer.position.y = (E.P ? -.05 : -.7) + .08 * Math.sin(t * .9); };
    return m;
  };
  // le grand livre fermé, pour les pages simples
  W.reliure = () => {
    const m = monde();
    m.charger = async () => { const [c, cm, d, dm] = await Promise.all([image('p_reliure'), image('p_reliure_m', {couleur: false}), image('p_reliure_dos'), image('p_reliure_dos_m', {couleur: false})]); const u = {metalness: 1, roughness: 1, envMapIntensity: 1.25, bumpScale: 2.2}, tm = new T.MeshStandardMaterial({color: '#4a150d', roughness: .85, envMapIntensity: .4}), pa = new T.MeshStandardMaterial({color: '#cfa45c', metalness: .6, roughness: .5}), g = m.v = new T.Group(); const p = z => { const x = new T.Mesh(new T.BoxGeometry(2, 3, .05), [tm, tm, tm, tm, new T.MeshStandardMaterial({map: c, metalnessMap: cm, roughnessMap: cm, bumpMap: cm, ...u}), tm]); x.position.z = z; if (z < 0) x.rotation.y = Math.PI; return x; }; const s = new T.Mesh(new T.CylinderGeometry(.25, .25, 3, 20, 1, false, Math.PI, Math.PI), [new T.MeshStandardMaterial({map: d, metalnessMap: dm, roughnessMap: dm, bumpMap: dm, ...u}), tm, tm]); s.position.x = -1; s.scale.x = .62; const bl = new T.Mesh(new T.BoxGeometry(1.93, 2.88, .4), pa); bl.position.x = -.035; g.add(p(.225), p(-.225), s, bl); m.g.add(g); m.ray = rayons(m, '#ff9a4a', 12, 0, 0, -3, .4); };
    m.regle = () => { if (!m.ray) return; const x = E.P ? 0 : 2.5, y = E.P ? .62 : .05; m.v.position.set(x, y, 0); m.v.scale.setScalar(E.P ? .72 : 1); m.ray.position.set(x, y, -3); };
    m.maj = (q, t) => { if (!m.ray) return; m.v.rotation.set(.06 * Math.sin(t * .5), -.35 + .3 * Math.sin(t * .35) + (E.tour || 0), 0); m.ray.rotation.z = t * .03; };
    return m;
  };
  const compiler = async (g, cam, scene) => { try { rendu.extensions.has('KHR_parallel_shader_compile') ? await rendu.compileAsync(g, cam, scene) : rendu.compile(g, cam, scene); } catch (e) { console.warn(e); } };
  return Object.assign(W, {compiler, plan, ajoute, lueurSprite, monde, vie});
}
