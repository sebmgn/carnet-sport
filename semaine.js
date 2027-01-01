/* Calculs communs à la page et aux mails (outils/mail.mjs) : une seule source pour la note nutrition et le récap de la semaine.
   La note du jour est rangée avec les exercices, dans days[date].v.nutrition (1 à 5) : les anciennes versions de la page la conservent ainsi sans la connaître. */
(()=>{
const NUT='nutrition';
const NOTES=[null,
 {l:'Pas bien',c:'#dc2f26',t:'#ffffff'},
 {l:'Bof',c:'#f5832a',t:'#1d1208'},
 {l:'Moyen',c:'#f7cb1b',t:'#1d1a08'},
 {l:'Bien',c:'#96d35f',t:'#10200a'},
 {l:'Très bien',c:'#16803f',t:'#ffffff'}];
const pad=n=>String(n).padStart(2,'0'),D=s=>{const p=s.split('-');return new Date(+p[0],p[1]-1,+p[2])};
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addD=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const lundi=s=>addD(s,-((D(s).getDay()+6)%7));
const val=(db,d,id)=>((db.days[d]||{}).v||{})[id]||0;
const note=(db,d)=>{const n=Math.round(val(db,d,NUT));return n>=1&&n<=5?n:0};
function moyenne(notes){const r=notes.filter(Boolean);return {n:r.length,moy:r.length?r.reduce((a,b)=>a+b,0)/r.length:null}}
/* la couleur et le mot d'une moyenne sont ceux de la note la plus proche */
const niveau=m=>m==null?0:Math.min(5,Math.max(1,Math.round(m)));
function semaine(db,jour,auj){
 const deb=lundi(jour),jours=[...Array(7)].map((_,i)=>{const d=addD(deb,i);
  return {d,note:note(db,d),futur:d>auj,sport:db.cfg.ex.filter(e=>val(db,d,e.id)>0).map(e=>({e,v:val(db,d,e.id)}))}});
 const somme=(d0,id)=>{let t=0;for(let i=0;i<7;i++)t+=val(db,addD(d0,i),id);return Math.round(t*100)/100};
 const avant=addD(deb,-7),ex=db.cfg.ex.map(e=>({e,total:somme(deb,e.id),avant:somme(avant,e.id),jours:jours.filter(j=>val(db,j.d,e.id)>0).length})).filter(x=>!x.e.arch||x.total>0);
 const notesAvant=[...Array(7)].map((_,i)=>note(db,addD(avant,i)));
 return {deb,fin:addD(deb,6),jours,ex,actifs:jours.filter(j=>j.sport.length).length,nut:moyenne(jours.map(j=>j.note)),nutAvant:moyenne(notesAvant),enCours:auj>=deb&&auj<=addD(deb,6)};
}
const nf=(v,dec)=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:dec}).format(v);
const dec1=v=>new Intl.NumberFormat('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:1}).format(v);
/* écart calculé sur les valeurs affichées, pour que la soustraction tombe juste à l'écran */
function phrase(s){
 const p=[];
 if(s.nut.n){let t=`Tu as noté ${s.nut.n} jour${s.nut.n>1?'s':''}\u00a0sur\u00a07, avec une moyenne de ${dec1(s.nut.moy)}\u00a0sur\u00a05`;
  if(s.nutAvant.n){const e=Math.round(s.nut.moy*10)/10-Math.round(s.nutAvant.moy*10)/10;t+=Math.abs(e)<.05?', comme la semaine d\'avant':`, soit ${dec1(Math.abs(e))} point${Math.abs(e)>=1.95?'s':''} de ${e>0?'plus':'moins'} que la semaine d'avant`}
  p.push(t+'.')}
 else p.push('Aucune note de nutrition cette semaine.');
 p.push(s.actifs?`Tu as fait du sport ${s.actifs} jour${s.actifs>1?'s':''}\u00a0sur\u00a07.`:'Pas de sport enregistré.');
 return p.join(' ');
}
globalThis.Semaine={NUT,NOTES,D,iso,addD,lundi,val,note,moyenne,niveau,semaine,phrase,nf,dec1};
})();
