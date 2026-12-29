/* ELUCCO — comportements communs. Vues, « j'aime » et commentaires viennent de /api/* (base partagée). */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
/* ── Le livre : à compléter le jour de la sortie avec le lien exact de la fiche Amazon ── */
const LIVRE={sortie:'2027-01-01T00:00:00+01:00',amazon:'https://www.amazon.fr/s?k='+encodeURIComponent('Le sacré est l’apanage du sang africain Masambukidi')};
const LETTRE='https://elucco-email.arenalse22.workers.dev/api/subscribe';
const lire=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch{return d}},ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const api=(u,b)=>fetch(u,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:undefined);
const brut=s=>{const t=document.createElement('textarea');t.innerHTML=s;return t.value};
function avis(m){$('.avis')?.remove();const d=document.createElement('div');d.className='avis';d.setAttribute('role','status');d.textContent=m;document.body.append(d);setTimeout(()=>d.remove(),4500)}

/* Menu */
const ouvre=$('.ouvre'),menu=$('#menu');
ouvre?.addEventListener('click',()=>{const o=menu.classList.toggle('ouvert');ouvre.setAttribute('aria-expanded',o)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.classList.contains('ouvert')){menu.classList.remove('ouvert');ouvre.setAttribute('aria-expanded',false);ouvre.focus()}});

/* Compte à rebours de la sortie, puis bouton d'achat */
(function(){
  const j=Math.ceil((new Date(LIVRE.sortie)-Date.now())/864e5),sorti=j<=0;
  $$('[data-rebours]').forEach(e=>{e.textContent=sorti?'Disponible maintenant':j===1?'Demain':'Dans '+j+' jours'});
  $$('[data-avant]').forEach(e=>e.hidden=sorti);
  $$('[data-apres]').forEach(e=>{e.hidden=!sorti;if(e.matches('a'))e.href=LIVRE.amazon});
})();

/* Volume que l'on tourne */
$$('.livre3d').forEach(b=>{
  const t=$('.tome',b);let a=27,x0=null,a0=0;
  const pose=v=>{a=Math.max(-52,Math.min(72,v));t.classList.add('libre');b.style.setProperty('--ry',a+'deg')};
  b.addEventListener('pointerdown',e=>{x0=e.clientX;a0=a;b.setPointerCapture(e.pointerId)});
  b.addEventListener('pointermove',e=>{if(x0!==null)pose(a0+(e.clientX-x0)*.45)});
  ['pointerup','pointercancel'].forEach(n=>b.addEventListener(n,()=>x0=null));
  b.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();pose(a+(e.key==='ArrowRight'?9:-9))}});
});

/* Lecture du film : le bouton descend à la vidéo et la lance */
$$('[data-film]').forEach(l=>l.addEventListener('click',e=>{const v=$('#film video');if(!v)return;e.preventDefault();$('#film').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});v.play().catch(()=>{})}));

/* Prochain culte, à l'heure du lieu */
const JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
$$('[data-cultes]').forEach(e=>{
  const l=new Date(new Date().toLocaleString('en-US',{timeZone:e.dataset.fuseau})),n=e.dataset.cultes.split(',').map(c=>{const[j,h,m]=c.split(/[-:]/).map(Number);let d=(j-l.getDay()+7)%7;if(d===0&&l.getHours()*60+l.getMinutes()>h*60+m)d=7;return{d,j,h,m}}).sort((a,b)=>a.d-b.d||a.h-b.h)[0];
  e.textContent='Prochain culte : '+(n.d===0?'aujourd’hui':n.d===1?'demain':JOURS[n.j])+' à '+n.h+' h '+String(n.m).padStart(2,'0');
});

/* Dates de l'année */
(function(){
  const li=$$('.annee li[data-jour]');if(!li.length)return;const a=new Date();a.setHours(0,0,0,0);
  li.forEach(l=>{const[m,j]=l.dataset.jour.split('-').map(Number);let d=new Date(a.getFullYear(),m-1,j);if(d<a)d=new Date(a.getFullYear()+1,m-1,j);l._n=Math.round((d-a)/864e5);$('.dans',l).textContent=l._n===0?'Aujourd’hui':l._n===1?'Demain':'Dans '+l._n+' jours'});
  li.sort((p,q)=>p._n-q._n).forEach(l=>l.parentNode.append(l));li[0].classList.add('suivante');
})();
/* Bandeau les jours de fête */
(function(){
  const d=new Date(),m=d.getMonth()+1,j=d.getDate(),F=[[3,5,8,'Vive le 6 mars. Bonne fête à toute la communauté masambukidiste dans le monde entier.'],[7,23,30,'30 juillet, anniversaire de Sa Majesté Masambukidi I. Longue vie au roi divin du bassin du Kongo.'],[10,19,21,'Vive le 20 octobre, date sacrée d’ELUCCO.'],[10,28,31,'Vive le 30 octobre, anniversaire de l’intronisation de Sa Majesté.'],[1,10,12,'Vive le 11 janvier, date sacrée d’ELUCCO.']].find(f=>f[0]===m&&j>=f[1]&&j<=f[2]);
  if(F){const b=document.createElement('p');b.className='fete';b.textContent=F[3];document.body.prepend(b)}
})();

/* Publications ajoutées depuis l'administration sur cet appareil */
(function(){
  const l=$('[data-admin]');if(!l)return;
  lire('elucco_posts',[]).slice().reverse().forEach(p=>{const m=$('#modele-actu');if(!m)return;const n=m.content.firstElementChild.cloneNode(true);n.dataset.id=String(p.id).replace(/[^a-zA-Z0-9_-]/g,'');$('img',n).src=p.img||p.image||'sa_majeste_trone_1.jpg';$('.date',n).textContent=p.date||'';$('h3',n).textContent=p.title||'';$('.resume',n).textContent=p.desc||'';l.prepend(n)});
})();

/* Vues, j'aime, commentaires */
const cartes=$$('[data-id]');
function maj(id,s){$$('[data-id="'+id+'"]').forEach(c=>{const v=$('.vues b',c),a=$('.aime',c),n=$('.nbcom',c);if(v&&s.views!=null)v.textContent=s.views;if(a){if(s.likes!=null)$('b',a).textContent=s.likes;if(s.liked!=null)a.setAttribute('aria-pressed',!!s.liked)}if(n&&s.comments!=null){n.textContent=s.comments;const m=$('.mot',c);if(m)m.textContent=s.comments>1?'commentaires':'commentaire'}})}
if(cartes.length){
  const ids=[...new Set(cartes.map(c=>c.dataset.id))];
  api('/api/stats?ids='+encodeURIComponent(ids.join(','))).then(r=>r.ok?r.json():{}).then(d=>ids.forEach(i=>d[i]&&maj(i,d[i]))).catch(()=>{});
  const vus=lire('seen_cards_session',[]),voir=id=>{if(vus.includes(id))return;vus.push(id);ecrire('seen_cards_session',vus);api('/api/view',{id}).then(r=>r.ok&&r.json()).then(d=>d&&maj(id,{views:d.views})).catch(()=>{})};
  const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){o.unobserve(e.target);voir(e.target.dataset.id)}}),{threshold:.5});
  cartes.forEach(c=>o.observe($('.gestes',c)||c));
}
document.addEventListener('click',async e=>{
  const a=e.target.closest('.aime');
  if(a){const id=a.closest('[data-id]').dataset.id;a.disabled=true;try{const r=await api('/api/like',{id});if(!r.ok)throw 0;const d=await r.json();maj(id,d)}catch{avis('Connexion impossible. Réessayez dans un instant.')}a.disabled=false;return}
  const c=e.target.closest('.ouvrecom');
  if(c){const z=$('.comms',c.closest('[data-id]'));z.hidden=!z.hidden;c.setAttribute('aria-expanded',!z.hidden);if(!z.hidden)charge(z);return}
  const p=e.target.closest('.plus');if(p)charge(p.closest('.comms'),true);
});
async function charge(z,suite){
  const l=$('ol',z),id=z.closest('[data-id]').dataset.id;if(!suite&&z.dataset.ok)return;const debut=suite?l.children.length:0,et=$('.liste-etat',z);
  try{
    const r=await api('/api/comments?id='+encodeURIComponent(id)+'&offset='+debut+'&limit=30');if(!r.ok)throw 0;const d=await r.json();z.dataset.ok=1;if(!suite)l.textContent='';
    d.comments.forEach(c=>{const li=document.createElement('li'),b=document.createElement('b'),t=document.createElement('p'),h=document.createElement('time');b.textContent=brut(c.author);t.textContent=brut(c.text);const w=new Date(c.created_at);h.dateTime=c.created_at;h.textContent=isNaN(w)?'':w.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});li.append(b,t,h);l.append(li)});
    et.textContent=d.total?'':'Aucun commentaire pour le moment. Écrivez le premier.';maj(id,{comments:d.total});$('.plus',z).hidden=!d.hasMore;
  }catch{et.textContent='Les commentaires ne se chargent pas. Vérifiez votre connexion puis rouvrez cette partie.'}
}
$$('.comms[data-ouvert]').forEach(z=>charge(z));
document.addEventListener('submit',async e=>{
  const f=e.target;
  if(f.matches('.comms form')){
    e.preventDefault();const z=f.closest('.comms'),id=z.closest('[data-id]').dataset.id,t=f.texte.value.trim(),et=$('.etat',f),b=$('button',f);if(!t)return;b.disabled=true;et.className='etat';et.textContent='';
    try{const r=await api('/api/comments',{id,author:f.nom.value.trim(),text:t});if(r.status===429){et.textContent='Attendez quelques secondes avant de publier à nouveau.'}else{if(!r.ok)throw 0;f.texte.value='';delete z.dataset.ok;await charge(z);et.className='etat bon';et.textContent='Commentaire publié.'}}catch{et.className='etat mal';et.textContent='Le commentaire n’est pas parti. Vérifiez votre connexion et réessayez.'}
    b.disabled=false;
  }
  if(f.matches('.lettre form')){
    e.preventDefault();const et=$('.etat',f),b=$('button',f),m=f.email.value.trim(),n=f.prenom.value.trim();b.disabled=true;et.className='etat';et.textContent='Inscription en cours…';
    try{const r=await fetch(LETTRE,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:m,firstName:n||'Masambukidiste'})}),d=await r.json();if(!d.success)throw new Error(d.message||'');et.className='etat bon';et.textContent='Inscription enregistrée. Un e-mail de bienvenue part vers '+m+'. Regardez aussi dans les courriers indésirables.';f.reset()}
    catch(x){et.className='etat mal';et.textContent=x.message&&!/fetch|network/i.test(x.message)?'Inscription refusée : '+x.message:'L’inscription n’est pas partie. Vérifiez votre connexion et réessayez.'}
    b.disabled=false;
  }
});

/* Partage */
$$('.partage').forEach(p=>{
  const c=$('link[rel=canonical]')?.href||location.href,t=p.dataset.texte||document.title;
  const w=$('[data-wa]',p),f=$('[data-fb]',p),k=$('[data-copie]',p);
  if(w)w.href='https://wa.me/?text='+encodeURIComponent(t+'\n'+c);if(f)f.href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(c);
  k?.addEventListener('click',()=>navigator.clipboard.writeText(c).then(()=>avis('Lien copié.'),()=>avis(c)));
});

/* Partager : envoie la photo de la page avec le texte et le lien. La photo est chargée d'avance,
   car l'iPhone n'ouvre le partage que juste après le toucher. */
(function(){
  const p=$('.partage');if(!p||!navigator.share)return p&&$$('[data-partager]').forEach(b=>b.addEventListener('click',()=>p.scrollIntoView({block:'center'})));
  const u=$('link[rel=canonical]')?.href||location.href,t=(p.dataset.texte||document.title)+'\n'+u;let photo;
  const src=p.dataset.photo||new URL($('meta[property="og:image"]')?.content||'/partage-masambukidi.jpg').pathname;
  fetch(src).then(r=>r.ok?r.blob():null).then(b=>{if(!b)return;const f=new File([b],'sa-majeste-masambukidi.jpg',{type:b.type||'image/jpeg'});if(navigator.canShare?.({files:[f]}))photo=f}).catch(()=>{});
  const envoyer=()=>navigator.share(photo?{files:[photo],text:t}:{title:p.dataset.titre||document.title,text:p.dataset.texte||'',url:u}).catch(()=>{});
  if(!$('[data-partager]',p)){const b=document.createElement('button');b.type='button';b.className='bt';b.dataset.partager='';b.textContent=document.documentElement.lang==='en'||$('main[lang=en]')?'Share the photo':'Envoyer la photo';p.insertBefore(b,p.children[1]||null)}
  $$('[data-partager]').forEach(b=>b.addEventListener('click',envoyer));
})();

/* Photos et vidéos en grand */
let D,images=[],ici=0;
function fenetre(){
  if(D)return D;D=document.createElement('dialog');D.innerHTML='<div class="barre"><button type="button" class="ferme">Fermer</button></div><div class="scene"></div><div class="sous"><button type="button" class="av">Précédente</button><p></p><button type="button" class="ap">Suivante</button></div>';document.body.append(D);
  $('.ferme',D).onclick=()=>D.close();$('.av',D).onclick=()=>montre(ici-1);$('.ap',D).onclick=()=>montre(ici+1);
  D.addEventListener('click',e=>{if(e.target.matches('.scene'))D.close()});D.addEventListener('close',()=>{$('.scene',D).textContent='';document.body.style.overflow=''});
  D.addEventListener('keydown',e=>{if(images.length>1){if(e.key==='ArrowLeft')montre(ici-1);if(e.key==='ArrowRight')montre(ici+1)}});return D;
}
function montre(i){ici=(i+images.length)%images.length;const g=images[ici],n=new Image();n.src=g.dataset.grand||g.currentSrc||g.src;n.alt=g.alt;$('.scene',D).replaceChildren(n);$('.sous p',D).textContent=g.dataset.legende||''}
function ouvrir(){D.showModal();document.body.style.overflow='hidden'}
$$('[data-photos]').forEach(z=>z.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fenetre();images=$$('button img',z);$$('.sous button',D).forEach(x=>x.hidden=images.length<2);montre(images.indexOf($('img',b)));ouvrir()}));
document.addEventListener('click',e=>{const b=e.target.closest('[data-yt]');if(!b)return;fenetre();images=[];$$('.sous button',D).forEach(x=>x.hidden=true);const f=document.createElement('iframe');f.src='https://www.youtube.com/embed/'+b.dataset.yt+'?autoplay=1&rel=0';f.allow='autoplay; encrypted-media; fullscreen';f.allowFullscreen=true;f.title=b.getAttribute('aria-label')||'Vidéo';$('.scene',D).replaceChildren(f);$('.sous p',D).textContent='';ouvrir()});

/* Application et notifications */
let invite;const inst=$('[data-installer]'),notif=$('[data-notif]');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();invite=e;if(inst)inst.hidden=false});
inst?.addEventListener('click',async()=>{if(!invite)return;invite.prompt();await invite.userChoice;invite=null;inst.hidden=true});
const cle=s=>{const r=atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
async function abonne(){
  try{const g=await navigator.serviceWorker.ready,k=await fetch('/api/push-subscribe');if(!k.ok)return false;const{publicKey}=await k.json();if(!publicKey)return false;const s=await g.pushManager.getSubscription()||await g.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:cle(publicKey)});return(await api('/api/push-subscribe',s.toJSON())).ok}catch{return false}
}
const peut='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').then(()=>{if(peut&&Notification.permission==='granted')abonne()}).catch(()=>{});
if(notif&&peut&&Notification.permission==='default'){notif.hidden=false;notif.addEventListener('click',async()=>{const p=await Notification.requestPermission();if(p==='granted'){notif.hidden=true;avis(await abonne()?'Notifications activées pour les cultes et la communauté.':'Autorisation donnée. Revenez plus tard pour terminer l’activation.')}else avis('Notifications refusées. Vous pouvez les autoriser dans les réglages du navigateur.')})}
})();
