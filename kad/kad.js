// Cadre live à louer (masbet.me/kad) — partie commune au réglage et à l'affichage.
var KAD=(function(){
  // Un sport = ses périodes, sa durée, ses points. « p » : p1…p9 = périodes de jeu, tb = tirs au but.
  var SP={
    foot:{ht:'Foutbòl',fr:'Football',ic:'⚽',D:45,dir:'up',per:2,pro:2,pd:15,tb:1,pts:[1],foul:0,kat:1,but:1,mi:1},
    futsal:{ht:'Foutsal',fr:'Futsal',ic:'⚽',D:20,dir:'up',per:2,pro:2,pd:5,tb:1,pts:[1],foul:1,kat:1,but:1,mi:1},
    basket:{ht:'Baskètbòl',fr:'Basketball',ic:'🏀',D:10,dir:'dn',per:4,pro:2,pd:5,tb:0,pts:[1,2,3],foul:1,kat:0,but:0},
    volley:{ht:'Volebòl',fr:'Volleyball',ic:'🏐',D:0,dir:'up',per:1,pro:0,pd:0,tb:0,pts:[1],foul:0,kat:0,but:0,set:1},
    hand:{ht:'Andbòl',fr:'Handball',ic:'🤾',D:30,dir:'up',per:2,pro:2,pd:5,tb:1,pts:[1],foul:0,kat:1,but:0,mi:1},
    lot:{ht:'Lòt espò',fr:'Autre sport',ic:'🏆',D:15,dir:'up',per:4,pro:0,pd:0,tb:0,pts:[1,2,3],foul:0,kat:0,but:0}
  };
  var TX={
    ht:{an:'AN DIRÈK',sp:['1ye mitan','2yèm mitan'],pr:'Pwolongasyon',tb:'Penalite',av:'Pwochen match',mt:'REPO',fn:'FEN MATCH',vs:'VS',dk:'Dat pou konfime',ek0:'Ekip yo pou konfime',ek1:'Pou konfime',kl:'KLASMAN',pw:'PWOCHEN MATCH YO',kt:['J','G','N','P','+/−','Pts'],set:'Sèt',ka:'ka',per:'Peryòd',but:'GÒL !',jon:'KAT JÒN',wouj:'KAT WOUJ',ran:'CHANJMAN',ak:'AK SIPÒ',mk:'Kad : masbet.me',lot:'Kad sa a louvri yon lòt kote',fo:'FÒT',
      j:['Dimanch','Lendi','Madi','Mèkredi','Jedi','Vandredi','Samdi'],m:['janvye','fevriye','mas','avril','me','jen','jiyè','out','septanm','oktòb','novanm','desanm']},
    fr:{an:'EN DIRECT',sp:['1re mi-temps','2e mi-temps'],pr:'Prolongation',tb:'Tirs au but',av:'Prochain match',mt:'PAUSE',fn:'FIN DU MATCH',vs:'VS',dk:'Date à confirmer',ek0:'Équipes à confirmer',ek1:'À confirmer',kl:'CLASSEMENT',pw:'PROCHAINS MATCHS',kt:['J','G','N','P','+/−','Pts'],set:'Set',ka:'QT',per:'Période',but:'BUT !',jon:'CARTON JAUNE',wouj:'CARTON ROUGE',ran:'REMPLACEMENT',ak:'AVEC LE SOUTIEN DE',mk:'Cadre : masbet.me',lot:'Ce cadre est ouvert à un autre endroit',fo:'FAUTES',
      j:['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'],m:['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']}};
  function defo(la){ return {la:la||'ht',sp:'foot',spn:'',kon:'',ed:'',dat:'',le:'',kote:'',org:'',a:{n:'',s:'',c:'#1f6feb',lo:''},b:{n:'',s:'',c:'#e5484d',lo:''},sa:0,sb:0,fa:0,fb:0,ta:0,tb:0,sets:[],sv:'',p:'av',D:45,dir:'up',ch:{on:0,t:0,acc:0},
    c1:'#0e7c66',c2:'#ffc53d',fo:'won',po:'g',med:'',lm:'',dk:1,fot:1,ani:1,sps:[],spm:0,spo:1,ev:{ty:'',e:'a',n:'',n2:'',m:'',id:0},mg:{x:'',n:2,id:0},ekr:'',mid:'',kl:0,kg:1,klg:'',tabl:[],prog:[]}; }
  function defoLig(){ return {ek:[],mt:[],pr:[],pt:{g:3,n:1,p:0}}; }
  function gwoup(g,la){ return (la==='fr'?'Groupe ':'Gwoup ')+g; }
  /** Classement par groupe : points, puis différence, puis buts marqués. Compte les matchs entre deux équipes du même groupe. */
  function lod(L){ return L.pr.slice().sort(function(a,b){ var x=(a.dat||'9')+(a.le||'99'),y=(b.dat||'9')+(b.le||'99'); return x<y?-1:x>y?1:0; }); }
  /** Prochains matchs : pas encore joués, à partir d'aujourd'hui. */
  function prochen(L,jodi){ var f={},E={}; L.mt.forEach(function(m){ f[m.i]=1; }); L.ek.forEach(function(q){ E[q.i]=q; }); var k=function(i){ var q=E[i]; return {i:q.i,n:q.n,s:q.s,c:q.c,lo:q.lo}; };
    return lod(L).filter(function(m){ return !f[m.i]&&E[m.a]&&E[m.b]&&(!m.dat||m.dat>=jodi); }).slice(0,8).map(function(m){ return {a:k(m.a),b:k(m.b),dat:m.dat,le:m.le,kote:m.kote}; }); }
  function klasman(L,sel){ var G={}; L.ek.forEach(function(q){ if(q.g&&(!sel||q.g===sel)) (G[q.g]=G[q.g]||[]).push({i:q.i,n:q.n,s:q.s,c:q.c,lo:q.lo,v:[0,0,0,0,0,0],bp:0}); });
    L.mt.forEach(function(m){ if(m.h) return; Object.keys(G).forEach(function(g){ var A,B; G[g].forEach(function(q){ if(q.i===m.a) A=q; if(q.i===m.b) B=q; }); if(!A||!B) return;
      [[A,m.x,m.y],[B,m.y,m.x]].forEach(function(z){ var v=z[0].v,k=z[1]>z[2]?1:z[1]===z[2]?2:3; v[0]++; v[k]++; v[4]+=z[1]-z[2]; v[5]+=k===1?L.pt.g:k===2?L.pt.n:L.pt.p; z[0].bp+=z[1]; }); }); });
    return Object.keys(G).sort().map(function(g){ return {g:g,l:G[g].sort(function(a,b){ return b.v[5]-a.v[5]||b.v[4]-a.v[4]||b.bp-a.bp||a.n.localeCompare(b.n); }).slice(0,20).map(function(q){ return {i:q.i,n:q.n,s:q.s,c:q.c,lo:q.lo,v:q.v}; })}; }); }
  /** Une ligne « 10 Jean Baptiste » ou « Jean Baptiste 10 » → [numéro, nom]. */
  function jwe(x){ var m; x=String(x).replace(/[<>]/g,' ').replace(/\s+/g,' ').trim(); if((m=/^(?:#|n[°o]\s?)?(\d{1,3})(?!\d)[\s.):–-]*(\D.*)$/i.exec(x))) return [m[1],m[2].trim().slice(0,40)]; if((m=/^(.*\D)[\s#(:–-]+(\d{1,3})\)?$/.exec(x))) return [m[2],m[1].replace(/[\s#(:–-]+$/,'').slice(0,40)]; return x&&!/^\d+$/.test(x)?['',x.slice(0,40)]:null; }
  function demo(sp,la){ var e=defo(la),d=new Date(); e.sp=SP[sp]?sp:'foot'; var s=SP[e.sp];
    e.kon=la==='fr'?'Coupe des quartiers':'Koup katye yo'; e.ed=la==='fr'?'3e édition':'3yèm edisyon'; e.kote=la==='fr'?'Parc municipal':'Pak minisipal'; e.org=la==='fr'?'Ligue régionale':'Lig rejyonal'; e.le='19:30';
    e.dat=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
    e.a={n:la==='fr'?'Étoile du Sud':'Zetwal Sid',s:'ZET',c:'#1f6feb',lo:''}; e.b={n:la==='fr'?'Aigles du Nord':'Mafsay Nò',s:'MAF',c:'#e5484d',lo:''}; e.med=la==='fr'?'VOTRE LOGO':'LOGO OU'; e.D=s.D||45; e.dir=s.dir; e.p='p2';
    if(sp==='basket'){ e.sa=54; e.sb=49; e.p='p3'; e.fa=3; e.fb=5; e.ch={on:1,t:Date.now()-252e3,acc:0}; }
    else if(sp==='volley'){ e.sets=[[25,21],[23,25]]; e.sa=14; e.sb=11; e.sv='a'; e.p='p1'; }
    else { e.sa=2; e.sb=1; e.fa=2; e.fb=3; e.ch={on:1,t:Date.now()-(s.D*0.52*6e4),acc:0}; }
    e.sps=[{n:la==='fr'?'Votre sponsor':'Sponsò ou',s:la==='fr'?'Son slogan ici':'Eslogan li isit la',lo:''}];
    var K=[['ZET',0,3,2,1,0,4,7],['MAF',1,3,2,0,1,2,6],['LYO',0,3,1,0,2,-2,3],['TIG',1,3,0,1,2,-4,1]],NO=la==='fr'?['Étoile du Sud','Aigles du Nord','Lions du Centre','Tigres FC']:['Zetwal Sid','Mafsay Nò','Lyon Sant','Tig FC'],N2=la==='fr'?['Olympique','Racing','Espoir FC','Union']:['Olenpik','Rasin','Lespwa FC','Inyon'],CO=['#1f6feb','#e5484d','#f59e0b','#16a34a','#7c3aed','#0891b2','#db2777','#334155'];
    e.tabl=[NO,N2].map(function(L,g){ return {g:'AB'[g],l:L.map(function(n,i){ return {i:'',n:n,s:'',c:CO[g*4+i],lo:'',v:K[i].slice(2)}; })}; }); return e; }
  function T(e){ return TX[e.la]||TX.ht; }
  function nonSpo(e){ return e.sp==='lot'&&e.spn?e.spn:(SP[e.sp]||SP.foot)[e.la==='fr'?'fr':'ht']; }
  function ord(n,la){ return la==='fr'?(n===1?'1er':n+'e'):(n===1?'1ye':n+'yèm'); }
  function peryod(e,p){ var s=SP[e.sp]||SP.foot,t=T(e); p=p||e.p; if(p==='av') return t.av; if(p==='mt') return t.mt; if(p==='fn') return t.fn; if(p==='tb') return t.tb;
    var n=+p.slice(1)||1; if(s.set) return t.set+' '+(e.sets.length+1); if(n>s.per) return t.pr+(s.pro>1?' '+(n-s.per):'');
    return s.mi?t.sp[n-1]:e.sp==='basket'?ord(n,e.la)+' '+t.ka:t.per+' '+n; }
  function lonje(e){ var s=SP[e.sp]||SP.foot,n=+String(e.p).slice(1)||1; return (n>s.per?s.pd:e.D)*6e4; }
  function pase(e,t){ return e.ch.acc+(e.ch.on?Math.max(0,t-e.ch.t):0); }
  function mm(ms){ var x=Math.max(0,Math.floor(ms/1000)); return Math.floor(x/60)+':'+('0'+x%60).slice(-2); }
  /** Chrono : { t: texte, p: temps additionnel } ; vide si le sport n'a pas de chrono. */
  function kwono(e,t){ var s=SP[e.sp]||SP.foot; if(s.set||!/^p\d$/.test(e.p)) return {t:'',p:''}; var n=+e.p.slice(1),L=lonje(e),x=pase(e,t);
    if(e.dir==='dn') return {t:mm(Math.ceil(Math.max(0,L-x)/1000)*1000),p:''};
    var base=s.mi?(n<=s.per?(n-1)*e.D:s.per*e.D+(n-s.per-1)*s.pd)*6e4:0;
    return x>L?{t:mm(base+L),p:'+'+mm(x-L)}:{t:mm(base+x),p:''}; }
  function minit(e,t){ var k=kwono(e,t); if(!k.t||e.dir==='dn') return ''; var m=+k.t.split(':')[0]; return k.p?m+'+'+(+k.p.slice(1).split(':')[0]+1)+"'":(m+1)+"'"; }
  function rgb(c){ return [1,3,5].map(function(i){ return parseInt(c.substr(i,2),16)/255; }); }
  function lum(c){ var l=rgb(c).map(function(v){ return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }); return .2126*l[0]+.7152*l[1]+.0722*l[2]; }
  /** Texte blanc ou noir, celui qui se lit le mieux sur cette couleur. */
  function sou(c){ var l=lum(c); return 1.05/(l+.05)>=3?'#ffffff':'#0c1116'; }
  function fonse(c,k){ return '#'+rgb(c).map(function(v){ return ('0'+Math.round(v*k*255).toString(16)).slice(-2); }).join(''); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function sig(q){ return (q.s||(q.n||'').replace(/[^A-Za-zÀ-ÿ0-9]/g,'').slice(0,3)||'?').toUpperCase(); }
  function dat(e){ if(!e.dat) return ''; var a=e.dat.split('-'),d=new Date(+a[0],+a[1]-1,+a[2]),t=T(e); return t.j[d.getDay()]+' '+(+a[2])+' '+t.m[+a[1]-1]+' '+a[0]; }
  function setGenyen(e){ var a=0,b=0; e.sets.forEach(function(s){ if(s[0]>s[1]) a++; else if(s[1]>s[0]) b++; }); return [a,b]; }
  var H={off:0,rtt:1e9};   // écart avec l'heure du serveur, mesuré sur la réponse la plus rapide
  function appel(o,ms){ var a0=Date.now(),c=window.AbortController?new AbortController():null,h=setTimeout(function(){ if(c) c.abort(); },ms||9000);
    return fetch('/api/kad',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o),credentials:'omit',cache:'no-store',signal:c?c.signal:undefined}).then(function(r){ return r.json(); }).then(function(j){ clearTimeout(h); var z0=Date.now(); if(j&&j.t&&z0-a0<=H.rtt+30){ H.rtt=Math.min(H.rtt,z0-a0); H.off=j.t-(a0+z0)/2; } if(!j||!j.ok){ var er=new Error(j&&j.erreur||'rezo'); er.sev=1; throw er; } return j.data; },function(e){ clearTimeout(h); throw new Error('rezo'); }); }
  function id(n){ var a='abcdefghjkmnpqrstuvwxyz23456789',b=new Uint8Array(n),s=''; crypto.getRandomValues(b); for(var i=0;i<n;i++) s+=a[b[i]%a.length]; return s; }
  return {lod:lod,prochen:prochen,defoLig:defoLig,gwoup:gwoup,klasman:klasman,jwe:jwe,H:H,SP:SP,TX:TX,defo:defo,demo:demo,T:T,nonSpo:nonSpo,peryod:peryod,lonje:lonje,pase:pase,kwono:kwono,minit:minit,sou:sou,fonse:fonse,esc:esc,sig:sig,dat:dat,setGenyen:setGenyen,appel:appel,id:id,mm:mm};
})();
