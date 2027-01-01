/* Écrit les mails de la page Santé. Ne les envoie pas : la sortie est un JSON {subject, body, htmlBody}.
   node outils/mail.mjs rappel  [chemin/carnet.json] [AAAA-MM-JJ]   le mail du soir
   node outils/mail.mjs semaine [chemin/carnet.json] [AAAA-MM-JJ]   le récap : la semaine en cours le dimanche, sinon la dernière finie
   Sans fichier lisible, le mail garde son lien et le dit, sans inventer de chiffres. */
process.env.TZ='Europe/Paris';
import {readFileSync} from 'node:fs';
await import('../semaine.js');
const S=globalThis.Semaine,[type,fichier,jour]=process.argv.slice(2),URL_='https://sebmgn.github.io/carnet-sport/';
const UNITS={rep:['rép.',0],min:['min',1],km:['km',2],sea:['séance(s)',0]};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fv=(e,v)=>{const u=UNITS[e.unit]||UNITS.rep;return S.nf(v,u[1])+' '+u[0]};
let db=null;try{const j=JSON.parse(readFileSync(fichier,'utf8'));if(j&&j.cfg&&Array.isArray(j.cfg.ex)&&j.days)db=j}catch(e){}
/* un rappel parti en retard, après minuit, parle encore de la veille */
const auj=jour||(d=>{if(type==='rappel'&&d.getHours()<5)d.setDate(d.getDate()-1);return S.iso(d)})(new Date());
const date=(d,o)=>S.D(d).toLocaleDateString('fr-FR',o),JM={day:'numeric',month:'long'};
const F="font-family:Archivo,Helvetica,Arial,sans-serif;",GRIS='#666666';
const pastille=n=>`<span style="display:inline-block;background:${S.NOTES[n].c};color:${S.NOTES[n].t};border-radius:99px;padding:4px 12px;font-size:14px;font-weight:700">${S.NOTES[n].l}</span>`;
const bouton=(u,t)=>`<a href="${u}" style="display:inline-block;background:#191919;color:#ffffff;text-decoration:none;font-weight:700;font-size:16px;padding:14px 24px;border-radius:14px">${t}</a>`;
const page=(titre,c)=>`<div style="background:#ffffff;padding:24px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;${F}color:#191919"><tr><td><p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#16803f">Santé</p><h1 style="margin:0 0 18px;font-size:26px;line-height:1.15">${titre}</h1>${c}</td></tr></table></div>`;
const P=(t,s='')=>`<p style="margin:0 0 18px;font-size:16px;line-height:1.5;${s}">${t}</p>`;
let out;
if(type==='rappel'){
 const url=URL_+'#jour='+auj,n=db?S.note(db,auj):0,sport=db?db.cfg.ex.filter(e=>S.val(db,auj,e.id)>0).map(e=>e.name+' '+fv(e,S.val(db,auj,e.id))):[];
 const t=n&&sport.length?'Ta journée est déjà remplie. Un dernier coup d\'œil si tu veux corriger quelque chose.':n?'La nutrition est notée. Il reste le sport, si tu en as fait aujourd\'hui.':sport.length?'Le sport est noté. Il reste à dire à quel point tu as bien mangé.':'À quel point as-tu bien mangé aujourd\'hui, et qu\'as-tu fait comme sport ?';
 const deja=[n?'Nutrition : '+S.NOTES[n].l:'',sport.length?'Sport : '+sport.join(', '):''].filter(Boolean);
 const ech=`<table role="presentation" width="100%" cellpadding="0" cellspacing="4" style="margin:0 0 20px"><tr>${[1,2,3,4,5].map(k=>`<td align="center" width="20%" style="background:${S.NOTES[k].c};color:${S.NOTES[k].t};border-radius:10px;padding:12px 2px;font-size:13px;font-weight:700">${S.NOTES[k].l}</td>`).join('')}</tr></table>`;
 out={subject:`Santé : remplis ta journée du ${date(auj,{weekday:'long',...JM})}`,body:[t,...deja,url].join('\n\n'),
  htmlBody:page('C\'est l\'heure de remplir ta page Santé',P(t)+(deja.length?P(deja.map(esc).join('<br>'),'color:'+GRIS):'')+(n?'':ech)+bouton(url,'Remplir ma journée'))};
}else if(type==='semaine'){
 /* le dimanche, la semaine qui s'achève ; les autres jours, la dernière finie */
 const lun=S.D(auj).getDay()===0?S.lundi(auj):S.addD(S.lundi(auj),-7),url=URL_+'#semaine='+lun,titre=`Ta semaine du ${date(lun,JM)} au ${date(S.addD(lun,6),JM)}`;
 if(!db)out={subject:titre,body:`Je n'ai pas pu lire tes données pour ce mail. Ton récap est sur la page :\n\n${url}`,htmlBody:page(titre,P('Je n\'ai pas pu lire tes données pour ce mail. Ton récap est sur la page.')+bouton(url,'Voir mon récap'))};
 else{
  const s=S.semaine(db,lun,auj),niv=S.niveau(s.nut.moy);
  const chiffres=`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px"><tr><td width="50%" valign="top"><div style="font-size:14px;color:${GRIS}">Nutrition, en moyenne</div><div style="font-size:42px;font-weight:800;line-height:1.2">${s.nut.n?S.dec1(s.nut.moy):'–'}<span style="font-size:18px;color:${GRIS}"> / 5</span></div>${niv?pastille(niv):''}</td><td width="50%" valign="top"><div style="font-size:14px;color:${GRIS}">Sport</div><div style="font-size:42px;font-weight:800;line-height:1.2">${s.actifs}<span style="font-size:18px;color:${GRIS}"> jour${s.actifs>1?'s':''} sur 7</span></div></td></tr></table>`;
  const jours=`<table role="presentation" width="100%" cellpadding="0" cellspacing="4" style="margin:0 0 20px"><tr>${s.jours.map((j,i)=>`<td align="center" width="14%" style="font-size:12px;font-weight:700;color:${GRIS}">${'LMMJVSD'[i]}</td>`).join('')}</tr><tr>${s.jours.map(j=>`<td align="center" style="background:${j.note?S.NOTES[j.note].c:'#ececea'};color:${j.note?S.NOTES[j.note].t:GRIS};border-radius:10px;padding:14px 0;font-size:20px;font-weight:800">${j.note||'–'}</td>`).join('')}</tr><tr>${s.jours.map(j=>`<td align="center" style="font-size:11px;color:${GRIS}">${j.sport.length?'sport':'&nbsp;'}</td>`).join('')}</tr></table>`;
  const ex=`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px">${s.ex.map(x=>`<tr><td style="border-top:1px solid #e2e2de;padding:10px 0;font-size:16px;font-weight:700">${esc(x.e.name)}<div style="font-size:13px;font-weight:400;color:${GRIS}">${x.jours} jour${x.jours>1?'s':''} sur 7</div></td><td align="right" style="border-top:1px solid #e2e2de;padding:10px 0;font-size:18px;font-weight:800">${esc(fv(x.e,x.total))}<div style="font-size:13px;font-weight:400;color:${GRIS}">semaine d'avant : ${esc(fv(x.e,x.avant))}</div></td></tr>`).join('')}</table>`;
  out={subject:titre,body:[S.phrase(s),...s.ex.map(x=>`${x.e.name} : ${fv(x.e,x.total)} (semaine d'avant : ${fv(x.e,x.avant)})`),url].join('\n\n'),htmlBody:page(titre,chiffres+jours+P(S.phrase(s))+ex+bouton(url,'Voir mon récap'))};
 }
}else{console.error('Type attendu : rappel ou semaine');process.exit(1)}
console.log(JSON.stringify(out));
