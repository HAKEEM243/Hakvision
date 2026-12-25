// Page d'un livre : la couverture devient un vrai volume que l'on prend en main
import {T, LIVRES, image, toile, creerRendu, regulateur, studio, creerLivre, creerPoussiere, lumieres, glisser, police, webglPossible, borne, pas, mel} from './commun.js';
const TONS = {'la-suture': ['#ff6a1c', '#ffc27a', '#7a2c0c'], katiopa: ['#ffd65c', '#9fe6ff', '#1d6a5c'], diaku: ['#ffcf7a', '#fff2d6', '#6e5220'], 'oeil-kulala': ['#ff9a2a', '#ffd9a0', '#7a3a08'], 'oeil-tome2': ['#e8e04a', '#c9f07a', '#4f7414'], 'porteur-lumiere': ['#ffd9a0', '#9fb4ff', '#2a2f66'], 'theorie-musique': ['#e8b45a', '#f0d8b0', '#24456a'], 'ecrivain-kinshasa': ['#ff9a3a', '#ffd9a0', '#8a3f10'], 'papa-masambukidi': ['#f5b64a', '#ffe2a6', '#7a3c10']};
const carte = document.querySelector('.hero-visual-card'), img = carte?.querySelector('img');

function teinte(im) { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0, im.naturalWidth * .04, im.naturalHeight, 0, 0, 8, 8); const d = g.getImageData(0, 0, 8, 8).data; let r = 0, v = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; v += d[i + 1]; b += d[i + 2]; } return [r / 64, v / 64, b / 64]; }
async function poser() {
  if (!img.complete || !img.naturalWidth) await img.decode();
  const id = carte.dataset.livre || '', connu = LIVRES.find(l => l.id === id); let l = connu, couv, dos;
  if (l) [couv, dos] = await Promise.all([image(l.img), l.dos ? image(l.dos) : null]);
  else { couv = await image(img.currentSrc || img.src); const [r, v, b] = teinte(img), clair = r * .3 + v * .6 + b * .1 > 130; l = {t: document.querySelector('h1')?.textContent.split(':')[0].trim() || 'Hakvision', fond: `rgb(${r * .85 | 0},${v * .85 | 0},${b * .85 | 0})`, encre: clair ? '#2a1c10' : '#f0dcb4', ep: .16}; }
  await police();
  const boite = document.createElement('div'); boite.className = 'livre3d'; const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); boite.append(canvas); img.after(boite);
  const rendu = creerRendu(canvas, true); rendu.setClearAlpha(0); const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 40); scene.environment = studio(rendu); lumieres(scene);
  const vol = creerLivre(l, couv, dos), u = vol.userData, ton = TONS[id] || ['#ffb35a', '#ffe0b0', '#5a3312'];
  const q = toile(512, Math.round(512 * u.h / u.w), (g, w, h) => { g.fillStyle = l.fond; g.fillRect(0, 0, w, h); g.fillStyle = l.encre; g.textAlign = 'center'; g.font = '30px Marcellus, Georgia, serif'; g.fillText('Hakvision Éditions', w / 2, h * .9); g.strokeStyle = l.encre; g.lineWidth = 2; for (let k = 0; k < 4; k++) { const s = 34 - k * 9; g.beginPath(); g.moveTo(w / 2, h * .8 - s * 1.25); g.lineTo(w / 2 + s, h * .8); g.lineTo(w / 2, h * .8 + s * 1.25); g.lineTo(w / 2 - s, h * .8); g.closePath(); g.stroke(); } });
  const mq = vol.children[1].material; mq[5] = new T.MeshStandardMaterial({map: q, roughness: .4, envMapIntensity: .5});
  const po = creerPoussiere(150, [6, 7, 7]), pu = po.material.uniforms; pu.c1.value.set(ton[0]); pu.c2.value.set(ton[1]); pu.force.value = .85; scene.add(vol, po);
  function taille() { const w = boite.clientWidth, h = boite.clientHeight; if (!w) return; rendu.setSize(w, h, false); cam.aspect = w / h; const cible = img.clientHeight * .97 / h, vh = u.h / cible, a = img.getBoundingClientRect(), b = boite.getBoundingClientRect(); cam.position.z = vh / (2 * Math.tan(cam.fov * Math.PI / 360)); cam.position.y = ((a.top + a.height / 2) - (b.top + b.height / 2)) / h * vh; cam.updateProjectionMatrix(); pu.px.value = h * rendu.getPixelRatio() * 1.6; }
  new ResizeObserver(taille).observe(boite); taille();
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches; let ry = calme ? -.42 : 2.4, but = -.42, tire = 0, base = 0, repos = 0, vu = true, t = 0, avant = 0, sale = true;
  glisser(boite, {debut: () => { base = but; }, bouge: dx => { but = base + dx * .0105; repos = 0; sale = true; }, fin: () => { repos = 0; }, tape: () => { but += Math.PI; repos = 0; sale = true; }});
  new IntersectionObserver(e => { vu = e[0].isIntersecting; }).observe(boite); const regule = regulateur(rendu, taille);
  function image_(dt) {
    t += dt; repos += dt; if (repos > 5) { const tour = Math.round((but + .42) / 6.2832) * 6.2832 - .42; but += (tour - but) * Math.min(1, dt * .9); }
    ry += (but - ry) * (1 - Math.exp(-dt * (calme ? 20 : 4.2))); vol.rotation.y = ry + (calme ? 0 : .13 * Math.sin(t * .6)); vol.rotation.x = calme ? .03 : .045 * Math.sin(t * .47) + .03; vol.position.y = calme ? 0 : .035 * Math.sin(t * .9);
    pu.t.value = t; pu.monte.value = t * .32; pu.cam.value.copy(cam.position); pu.cam.value.z -= cam.position.z - 6; scene.environmentRotation.y = t * .22; rendu.render(scene, cam);
  }
  function boucle(ms) { requestAnimationFrame(boucle); if (document.documentElement.dataset.fige) return; const dt = Math.min(.1, (ms - avant) / 1000 || .016); avant = ms; if (!vu || document.hidden || (calme && !sale && Math.abs(but - ry) < .001)) return; image_(dt); sale = false; if (!calme) regule(dt); }
  carte.classList.add('en-3d'); const leg = carte.querySelector('.media-caption'); if (leg) leg.insertAdjacentHTML('beforeend', '<span class="livre3d-aide">Faites-le tourner</span>');
  window.__livre = {voir(a, n = 1) { document.documentElement.dataset.fige = 1; ry = but = a; t = 1.4; for (let i = 0; i < n; i++) image_(.0001); }};
  requestAnimationFrame(boucle);
}
if (img && webglPossible()) poser().catch(e => { console.warn(e); carte.classList.remove('en-3d'); });
