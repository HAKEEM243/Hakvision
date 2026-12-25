// La bibliothèque : un cercle de vrais livres que l'on fait tourner
import {T, LIVRES, image, creerLivre, borne, mel, pas} from './commun.js';
const TAU = Math.PI * 2;
let fondu;
function masqueReflet() {
  if (fondu) return fondu; const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'), d = g.createLinearGradient(0, 0, 0, 128);
  d.addColorStop(0, '#000'); d.addColorStop(.55, '#000'); d.addColorStop(1, '#8a8a8a'); g.fillStyle = d; g.fillRect(0, 0, 4, 128); return fondu = new T.CanvasTexture(c);
}
export class Bibliotheque {
  constructor(onChange) { this.g = new T.Group(); this.anneau = new T.Group(); this.g.add(this.anneau); this.places = []; this.rot = 0; this.cible = 0; this.vit = 0; this.i = -1; this.onChange = onChange; this.R = 3; this.ech = .8; this.k = 1; this.tir = 0; }
  async charger(debut = 0, rendu) {
    const n = LIVRES.length; const ordre = [...Array(n).keys()].sort((a, b) => Math.min(a, n - a) - Math.min(b, n - b));
    await Promise.all(ordre.map(async i => {
      const l = LIVRES[i]; const [c, d] = await Promise.all([image(l.img), l.dos ? image(l.dos) : null]).catch(() => []); if (!c) return;
      rendu?.initTexture(c); const b = creerLivre(l, c, d), p = new T.Group(); p.add(b);
      const u = b.userData, r = new T.Mesh(new T.PlaneGeometry(u.w, u.h), new T.MeshBasicMaterial({map: c, alphaMap: masqueReflet(), transparent: true, depthWrite: false, opacity: .5, toneMapped: false}));
      r.scale.y = -1; r.position.set(0, -u.h - .06, u.ep / 2); r.renderOrder = 2; b.add(r); b.userData.reflet = r;
      this.places[i] = {p, b}; this.anneau.add(p);
    })); this.pret = true;
  }
  regler(R, ech) { this.R = R; this.ech = ech; }
  get n() { return LIVRES.length; }
  aller(i) { const n = this.n; let d = (i - Math.round(-this.cible / TAU * n)) % n; if (d > n / 2) d -= n; if (d < -n / 2) d += n; this.cible -= d * TAU / n; }
  tourner(d) { this.cible = Math.round(this.cible / (TAU / this.n)) * (TAU / this.n) - d * TAU / this.n; }
  tirer(dx) { this.tir = dx * .0052; }
  lacher(dx) { this.cible += this.tir; this.tir = 0; const s = TAU / this.n; let c = Math.round((this.cible + Math.sign(dx) * (Math.abs(dx) > 24 ? s * .3 : 0)) / s) * s; this.cible = c; }
  courant() { const n = this.n; return ((Math.round(-(this.cible + this.tir) / TAU * n) % n) + n) % n; }
  maj(dt, t) {
    this.rot += (this.cible + this.tir - this.rot) * (1 - Math.exp(-dt * (this.tir ? 16 : 5.5)));
    const n = this.n, i = this.courant(); if (i !== this.i) { this.i = i; this.onChange?.(i, LIVRES[i]); }
    for (let j = 0; j < n; j++) {
      const o = this.places[j]; if (!o) continue; let a = this.rot + j * TAU / n; a = Math.atan2(Math.sin(a), Math.cos(a));
      const f = pas(TAU / n * 1.05, 0, Math.abs(a)), prof = (Math.cos(a) + 1) / 2;
      o.p.position.set(Math.sin(a) * this.R * mel(1.12, 1, f), 0, Math.cos(a) * this.R + f * .55 - this.R);
      o.p.rotation.y = .92 * Math.sin(a) * (1 - f * .5) + f * (.16 * Math.sin(t * .55) - .2); // toujours la couverture vers nous
      const e = this.ech * mel(.86, 1.12, f); o.p.scale.setScalar(e); const h = o.b.userData.h; o.b.position.y = h / 2;
      const k = this.k * mel(.1, 1, Math.pow(prof, 1.25)); if (o.k !== k) { o.k = k; o.b.userData.lueur(k); o.b.userData.reflet.material.color.setScalar(k); o.b.userData.reflet.material.opacity = .42 * this.k; }
    }
  }
  touche(ray) { const v = []; this.places.forEach((o, i) => { if (o) o.b.children.forEach(m => { if (m !== o.b.userData.reflet) { m.userData.i = i; v.push(m); } }); }); const h = ray.intersectObjects(v, false)[0]; return h ? h.object.userData.i : -1; }
}
