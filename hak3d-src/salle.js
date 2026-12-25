// Page « Livres » : la bibliothèque en cercle
import {T, LIVRES, creerRendu, regulateur, studio, creerPoussiere, lumieres, glisser, police, webglPossible, halo} from './commun.js';
import {Bibliotheque} from './bibliotheque.js';
const scn = document.querySelector('.ed-stage'), rail = scn?.querySelector('.ed-rail'), H = document.documentElement;
async function monter() {
  await police(); const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
  const rendu = creerRendu(canvas, true); rendu.setClearAlpha(0); const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .1, 60); scene.environment = studio(rendu); lumieres(scene);
  const lien = scn.querySelector('.ed-controls a'), num = scn.querySelector('.ed-controls span'), adr = l => document.getElementById(l.id) ? '#' + l.id : l.url;
  const bib = new Bibliotheque((i, l) => { lien.textContent = l.t; lien.href = adr(l); num.textContent = `${i + 1} sur ${LIVRES.length}`; });
  await bib.charger(0, rendu); scene.add(bib.g);
  const l = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({map: halo(), color: '#7a4016', transparent: true, depthWrite: false, blending: T.AdditiveBlending})); l.scale.set(16, 9, 1); l.position.set(0, .4, -8); scene.add(l);
  const po = creerPoussiere(260, [12, 8, 14]), pu = po.material.uniforms; pu.c1.value.set('#ffb35a'); pu.c2.value.set('#ffe6bd'); pu.force.value = .5; scene.add(po);
  rail.append(canvas); scn.classList.add('en-3d');
  function taille() { const w = rail.clientWidth, h = rail.clientHeight; if (!w) return; const p = w / h < 1.15; rendu.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, .25, p ? 7.4 : 6.6); cam.updateProjectionMatrix(); pu.px.value = h * rendu.getPixelRatio() * 1.6; bib.regler(p ? 2.7 : 4.3, p ? .74 : .92); bib.g.position.set(0, p ? -1.12 : -1.25, .2); bib.g.rotation.x = .07; }
  new ResizeObserver(() => { taille(); rendu.render(scene, cam); }).observe(rail); taille();
  scn.querySelector('.ed-prev').onclick = () => bib.tourner(-1); scn.querySelector('.ed-next').onclick = () => bib.tourner(1);
  scn.onkeydown = e => { if (e.key === 'ArrowLeft') bib.tourner(-1); if (e.key === 'ArrowRight') bib.tourner(1); };
  const ray = new T.Raycaster(); glisser(rail, {bouge: dx => bib.tirer(dx), fin: dx => bib.lacher(dx), tape: e => { const r = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const i = bib.touche(ray); if (i >= 0) i === bib.courant() ? location.assign(adr(LIVRES[i])) : bib.aller(i); }});
  let vu = true, t = 0, avant = 0; const regule = regulateur(rendu, taille); new IntersectionObserver(e => { vu = e[0].isIntersecting; }).observe(rail); bib.rot = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 2.6;
  const image_ = dt => { t += dt; bib.maj(dt, t); pu.t.value = t; pu.monte.value = t * .18; pu.cam.value.copy(cam.position); scene.environmentRotation.y = Math.sin(t * .25); rendu.render(scene, cam); };
  window.__salle = {voir(i) { H.dataset.fige = 1; bib.aller(i); for (let k = 0; k < 40; k++) { t += .05; bib.maj(.05, t); } image_(.0001); }};
  (function boucle(ms) { requestAnimationFrame(boucle); if (H.dataset.fige) return; const dt = Math.min(.1, (ms - avant) / 1000 || .016); avant = ms; if (!vu || document.hidden) return; regule(dt); image_(dt); })(performance.now());
}
if (rail && webglPossible()) monter().catch(e => { console.warn(e); scn.classList.remove('en-3d'); });
