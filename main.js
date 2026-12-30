{const $=i=>document.getElementById(i),cv=$('cv'),c=cv.getContext('2d'),R=Math.random,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[R()*a.length|0],TAU=Math.PI*2;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
/* ---------- keadaan permainan ---------- */
const LINE=-104,TRACK=[34,-34],FAR=1080,SHIFT=['Pagi','Siang','Sore','Malam'];
let G,sayT=0,mode='demo',tp=TEMPAT[store.get('palang.tempat')]?store.get('palang.tempat'):'desa',PL=TEMPAT[tp];/* satu hari = pagi, siang, sore, malam; tiap giliran 2 kereta; level naik saat malam tiba */
const GILIR=2,fase=()=>mode=='demo'?PL.off:G.fase%4,sulit=()=>1+(G.level-1)*2+(G.fase%4==2?1:0);
const fresh=()=>({t:0,score:0,lives:3,mood:100,level:1,fase:0,passed:0,trains:0,safe:0,perfect:0,streak:0,busted:0,gate:1,shut:false,shutAt:-99,cars:[],tr:[],fx:[],next:4,spawn:[.2,.9],whistleAt:-9,shake:0});
G=fresh();
const KIND={
 krl:{n:'KRL Komuter',v:470,cars:4,len:267},eks:{n:'KA Eksekutif',v:560,cars:5,len:267},lok:{n:'KA Lokal',v:420,cars:4,len:267},brg:{n:'KA Barang',v:330,cars:5,len:220}};
const CAR={motor:{w:12,l:33,v:140,h:22},mobil:{w:29,l:70,v:135,h:28},angkot:{w:27,l:66,v:122,h:33},bus:{w:40,l:150,v:112,h:52},truk:{w:33,l:104,v:96,h:36}};
const COL={motor:['#d8232a','#222','#1e6fd0','#f4f4f4'],mobil:['#f5f5f2','#c81e28','#29313b','#8d99a6','#1b5fae','#f0b323'],angkot:['#1f9ad6','#23a455','#f07f1b'],bus:['#f3f3f3','#1c7a55','#c4273a'],truk:['#f2b21d','#2574b8','#d6452b']};
const eta=t=>t.dist/t.v,tail=t=>(t.dist+t.L)/t.v;
const x0=t=>t.dir>0?-t.dist-t.L:t.dist; // tepi kiri kereta
const over=t=>{const a=x0(t);return a<66&&a+t.L>-66};
const gone=t=>t.dist<-(t.L+4200);
function addTrain(){
 const busy=[0,1].map(k=>G.tr.some(t=>t.k==k&&t.dist+t.L>-160));
 let k=R()<.5?0:1;if(busy[k])k=1-k;if(busy[k])return false;
 const ty=pick(PL.kereta),q=KIND[ty];
 const n=q.cars+(R()*2|0),v=q.v*(1+Math.min(sulit(),10)*.018),L=n*(q.len+5);
 G.tr.push({ty,k,dir:k?-1:1,v,L,n,q,dist:v*cl(11.5-sulit()*.45,7,12),seed:R()*99|0});return true}
function addCar(s){
 const r=R(),x=PL.mix,ty=r<x[0]?'motor':r<x[1]?'mobil':r<x[2]?'angkot':r<x[3]?'truk':'bus',q=CAR[ty];
 const last=G.cars.filter(a=>a.s==s&&!a.fly).reduce((m,a)=>Math.min(m,a.p-a.l/2),999);
 if(last<-FAR+q.l/2+14)return;
 G.cars.push({ty,s,p:-FAR,seed:R()*1e4|0,v:q.v,vm:q.v*(.92+R()*.2),w:q.w,l:q.l,h:q.h,c:pick(COL[ty]),wait:0})}
const cx=a=>{let x=-31;if(a.sn){x+=52*cl(1-Math.max(0,Math.abs(a.p+88)-16)/34,0,1)}else if(a.ty=='motor')x+=a.vm%9-4;return a.s?-x:x},cy=a=>a.s?a.p:-a.p;
function float(x,y,s,col){G.fx.push({k:'t',x,y,s,col,t:0,d:1.5})}
let kunci=0;function say(s,k){if(mode!='play'||(kunci&&sayT>0&&!k))return;kunci=k;$('say').textContent=s;sayT=k?2.2:1.7}
function lose(why){G.lives--;G.streak=0;G.shake=calm?0:.6;say(why,1);if(G.lives<=0)end(why)}
function hitBy(a,t){a.fly={x:cx(a),y:cy(a),z:0,vx:t.dir*(150+R()*90),vy:a.s?-60:60,vz:250,r:0,t:0};for(let i=0;i<9;i++)G.fx.push({k:'s',x:a.fly.x+R()*30-15,y:a.fly.y+R()*20-10,r:6+R()*12,t:-R()*.15,d:.9});boom()}
function step(dt){
 G.t+=dt;
 const was=G.gate;G.gate=cl(G.gate+(G.shut?-1:1)*dt/1.15,0,1);
 if(was>0&&!G.gate)G.shutAt=G.t;
 G.next-=dt;if(G.next<=0){G.next=addTrain()?cl(13.5-sulit()*.75,5.5,13)*(.75+R()*.6):.6}
 for(const s of[0,1]){G.spawn[s]-=dt;if(G.spawn[s]<=0){addCar(s);G.spawn[s]=cl(3.1-sulit()*.13,1.6,3.2)*(.5+R())/PL.ramai}}
 let block=false;
 for(const t of G.tr){t.dist-=t.v*dt;
  if(!t.horn&&eta(t)<2.6){t.horn=1;horn()}
  if(!t.arr&&t.dist<=66){t.arr=1;
   if(G.gate>.15){t.bad=1;lose('Palang belum tertutup!')}
   else{t.lead=G.t-G.shutAt}}
  if(over(t)){block=true;
   for(const a of G.cars)if(!a.fly&&Math.abs(cy(a)-TRACK[t.k])<a.l/2+23){hitBy(a,t);if(!t.bad){t.bad=1;lose(a.sn?'Motor penerobos tertabrak! Tiup peluit lebih cepat':'Tertabrak kereta!')}}}
  if(!t.done&&t.arr&&!over(t)){t.done=1;G.trains++;
   if(!t.bad){G.safe++;let n=50;if(t.lead<=4.5){G.perfect++;G.streak++;n+=40+10*Math.min(G.streak,6);say(G.streak>1?'Pas! '+G.streak+' kali beruntun':'Pas!')}else G.streak=0;
    G.score+=n;G.mood=cl(G.mood+5,0,100);G.score+=Math.round(n*(PL.m-1));float(0,-120,'+'+Math.round(n*PL.m),'#ffd23f')}
   if(G.trains%GILIR==0){G.fase++;if(G.fase%4==3){G.level++;say('Malam tiba! Naik ke level '+G.level,1);[523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.16,i*.13))}else if(!sayT)say('Giliran '+SHIFT[fase()].toLowerCase())}}}
 G.tr=G.tr.filter(t=>!gone(t));
 let drain=0,waiting=0;const tutup=G.gate<.8&&(G.shut||G.gate<.72);
 const tiba=Math.min(99,...G.tr.filter(t=>t.dist>-66).map(t=>Math.max(0,(t.dist-66)/t.v)));
 for(const s of[0,1]){const q=G.cars.filter(a=>a.s==s&&!a.fly).sort((a,b)=>b.p-a.p);let lead=null;
  q.forEach((a,i)=>{
   if(a.sn){ // motor menerobos
    if(a.back){a.p-=95*dt;if(a.p<=LINE-a.l/2){a.p=LINE-a.l/2;a.sn=0;a.back=0;a.v=0}}
    else{const f=a.p+a.l/2;if(!(block&&f>-74&&f<-58))a.p+=(a.p>-26?110:34)*dt;if(a.p>90){a.sn=0;a.v=80}}
    lead={p:Math.max(a.p,LINE-a.l/2),l:a.l};if(a.p>0)lead=a;return}
   const dpn=!lead||lead.p-lead.l/2>-60;let lim=1e9;const f=a.p+a.l/2;
   if(lead)lim=lead.p-lead.l/2-9-a.l/2;
   if(!tutup)a.pilih=0;else if(!a.pilih)a.pilih=f<=LINE+.5&&a.v*a.v/1100<=LINE-f+1?1:2; // 1 berhenti, 2 sudah telanjur lewat
   if(a.pilih==1)lim=Math.min(lim,LINE-a.l/2);
   let vm=a.vm;if(a.pilih==2&&f>LINE&&a.p-a.l/2<62){const sisa=62-(a.p-a.l/2);if(f<=-74&&(block||tiba<sisa/Math.max(60,a.v)+1))lim=Math.min(lim,-74-a.l/2);else vm=a.vm*1.7} // tunggu di depan rel, atau bergegas
   if(block&&f<=-60)lim=Math.min(lim,-66-a.l/2);
   const gap=lim-a.p;a.v=Math.max(0,Math.min(a.v+(vm>a.vm?260:130)*dt,vm,gap>0?Math.sqrt(2*380*gap):0));
   a.p+=Math.min(a.v*dt,Math.max(0,gap));lead=a;
   if(a.v<4&&a.p<0){a.wait+=dt;waiting++;if(a.wait>7)drain+=(.3+Math.min(.4,(a.wait-7)*.03))*Math.min(1.5,.4+sulit()*.1);
    if(a.wait>7&&R()<dt*.09){a.honk=.6;klakson()}
    if(dpn&&a.ty=='motor'&&!a.shy&&G.level>1&&G.shut&&G.gate<.1&&a.wait>1.3){a.shy=1;if(R()<Math.min(.6,.22+sulit()*.045)){a.sn=1;say('Motor menerobos! Tiup peluit')}}}
   if(a.honk>0)a.honk-=dt;
   if(!a.ok&&a.p>110){a.ok=1;G.passed++;G.score+=10;G.mood=cl(G.mood+1.3,0,100)}})}
 G.mood-=drain*dt;if(mode=='play'&&G.mood<=0){G.mood=0;end('Warga habis kesabaran!')}
 for(const a of G.cars)if(a.fly){const f=a.fly;f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vz-=520*dt;f.z=Math.max(0,f.z+f.vz*dt);if(f.z>0)f.r+=dt*7;else{f.vx*=.9;f.vy*=.9}}
 G.cars=G.cars.filter(a=>a.p<FAR&&!(a.fly&&a.fly.t>2.4));
 for(const f of G.fx)f.t+=dt;G.fx=G.fx.filter(f=>f.t<f.d);
 G.shake=Math.max(0,G.shake-dt);
 if(sayT>0&&(sayT-=dt)<=0)$('say').textContent='';
 bell(dt,G.shut||G.gate<1);rumble(G.tr.some(t=>Math.abs(x0(t)+t.L/2)<t.L/2+500))}
function toggle(){if(mode!='play')return;G.shut=!G.shut;tone(G.shut?190:260,.09,'square',.12)}
function whistle(){if(mode!='play'||G.t-G.whistleAt<.9)return;G.whistleAt=G.t;peluit();
 for(const a of G.cars)if(a.sn&&!a.back&&!a.fly&&a.p<-28){a.back=1;G.busted++;G.score+=25;float(cx(a),cy(a)-30,'+25','#fff')}}
const need=()=>G.tr.some(t=>!t.done&&eta(t)<3.6);
/* ---------- suara ---------- */
let ac,out,rg,muted=store.get('palang.mute')=='1',bt=0,bn=0;
function audio(){if(ac){ac.resume();return}try{ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=muted?0:.8;out.connect(ac.destination);
 const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.96+(R()*2-1)*.04;d[i]=l*3*(i%(ac.sampleRate/4|0)<ac.sampleRate*.05?1.8:.8)}
 const n=ac.createBufferSource();n.buffer=b;n.loop=true;rg=ac.createGain();rg.gain.value=0;n.connect(rg).connect(out);n.start()}catch(e){ac=null}}
function tone(f,d,ty='sine',g=.2,at=0,f2){if(!ac||mode!='play')return;const o=ac.createOscillator(),k=ac.createGain(),t=ac.currentTime+at;o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.linearRampToValueAtTime(f2,t+d);k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(g,t+.012);k.gain.setValueAtTime(g,t+d*.4);k.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(k).connect(out);o.start(t);o.stop(t+d+.02)}
function bell(dt,on){if(!on){bt=0;return}bt-=dt;if(bt<=0){bt=.48;bn^=1;tone(bn?988:784,.42,'sine',.13);tone(bn?1976:1568,.2,'sine',.04)}}
function horn(){for(const f of[277,349,415])tone(f,1.1,'sawtooth',.07)}
function klakson(){tone(420,.13,'square',.04);tone(420,.16,'square',.04,.19)}
function peluit(){for(let i=0;i<7;i++)tone(i%2?2350:2120,.07,'triangle',.22,i*.055)}
function boom(){tone(150,.5,'square',.25,0,40)}
function rumble(on){if(rg)rg.gain.setTargetAtTime(on&&mode=='play'?.5:0,ac.currentTime,.25)}
/* ---------- gambar: dunia 3D di dunia.js, tulisan di kanvas atas ---------- */
let W=800,H=500,D=1,Q=Math.min(2,devicePixelRatio||1),view=0,dn=null,jam=0,slow=0,cnt=0,tua=0;
const VIEW=['Kamera udara','Kamera pos jaga','Kamera pinggir jalan','Kamera atas'];
function size(){const b=document.body.getBoundingClientRect(),s=$('stage').getBoundingClientRect();W=s.width||800;H=s.height||500;D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;if(dn)dn.ukuran(W,H,Q)}
function txt(s,x,y,z,f){c.font=`800 ${z}px "Barlow Condensed","Arial Narrow",sans-serif`;c.textAlign='center';c.strokeStyle='#0c2a56';c.lineWidth=5;c.lineJoin='round';c.strokeText(s,x,y);c.fillStyle=f;c.fillText(s,x,y)}
function draw(dt=0){if(!dn)return;jam+=dt;const m=mode=='demo'||mode=='pause'||mode=='over';dn.gambar(G,dt,{view:m?0:view,menu:m?(innerWidth>820?215:1):0,t:jam,ph:fase(),cx});
 c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);if(mode!='play')return;
 for(const a of G.cars){if(a.fly)continue;const sn=a.sn&&!a.back,wt=a.wait>7&&a.v<4&&a.p<0;if(!sn&&!wt)continue;const[x,y,ok]=dn.titik(cx(a),cy(a),a.h*.06+.7);if(!ok||x<-20||x>W+20)continue;
  if(sn){c.fillStyle='#ffd23f';c.beginPath();c.roundRect(x-14,y-38,28,31,7);c.fill();c.beginPath();c.moveTo(x-7,y-8);c.lineTo(x+7,y-8);c.lineTo(x,y+2);c.fill();c.fillStyle='#e0261c';c.font='800 29px "Barlow Condensed",sans-serif';c.textAlign='center';c.fillText('!',x,y-12)}
  else{c.fillStyle='#fff';c.beginPath();c.roundRect(x-12,y-22,24,18,6);c.fill();c.beginPath();c.moveTo(x-5,y-5);c.lineTo(x+5,y-5);c.lineTo(x,y+2);c.fill();c.strokeStyle='#e0261c';c.lineWidth=2.4;c.beginPath();for(let i=0;i<5;i++)c.lineTo(x-7+i*3.5,y-13+(i%2?-4:3)*(a.honk>0?1.3:.7));c.stroke()}}
 for(const f of G.fx)if(f.k=='t'){const k=f.t/f.d,[x,y]=dn.titik(f.x,f.y,2);c.globalAlpha=1-k*k;txt(f.s,x,y-k*46,34,f.col);c.globalAlpha=1}}
/* ---------- meja kendali ---------- */
const last={};const set=(i,v)=>{if(last[i]!==v){last[i]=v;$(i).textContent=v}};
const relI=[...document.querySelectorAll('.rel')].map(r=>[...r.children]),lamps=[...$('lamps').children],bar=$('bar').firstChild;
function hud(){
 set('sc',(mode=='demo'?0:G.score).toLocaleString('id-ID'));set('lvl','Level '+G.level);set('shift',SHIFT[fase()]);
 bar.style.width=cl(G.mood,0,100)+'%';bar.style.background=G.mood>55?'#4fd06b':G.mood>28?'#ffd23f':'#ff4a3d';lamps.forEach((l,i)=>l.className=i<G.lives?'':'off');
 const T=11.5;for(const k of[0,1]){const r=relI[1-k],ts=G.tr.filter(t=>t.k==k&&tail(t)>-T);r.forEach((e,i)=>{const t=ts[i];if(!t){e.style.display='none';return}const f=t.dir>0?50-eta(t)/T*50:50+eta(t)/T*50,w=t.L/t.v/T*50;e.style.display='block';e.style.width=w+'%';e.style.left=(t.dir>0?f-w:f)+'%'})}
 const n=G.tr.filter(t=>!t.done).sort((a,b)=>eta(a)-eta(b))[0];
 set('inf1',n?`${n.q.n} dari ${n.dir>0?'barat':'timur'}`:'Jalur kosong');set('inf2',n?(eta(n)>.2?eta(n).toFixed(1).replace('.',',')+' detik':'Sedang lewat'):'Aman dibuka');
 const g=$('gate');if(last.g!==G.shut){last.g=G.shut;g.className=G.shut?'shut':'';g.firstChild.data=G.shut?'Buka palang':'Tutup palang'}
 const hot=G.cars.some(a=>a.sn&&!a.back&&a.p<-28);if(last.w!==hot){last.w=hot;$('whis').className=hot?'hot':''}}
let pt=0,sisaT=0;function frame(t){let dt=Math.min(.12,(t-pt)/1000||0);pt=t;
 if(mode=='demo')G.shut=need()||G.tr.some(over);
 if(mode!='pause'&&mode!='over'){sisaT+=dt;while(sisaT>=1/60&&mode!='over'){sisaT-=1/60;step(1/60)}}
 draw(dt);hud();requestAnimationFrame(frame);
 const q=t-tua;tua=t;if(q<200){slow+=q;if(++cnt>=70){if(slow/cnt>27&&Q>.75){Q=Math.max(.75,Q-.3);if(Q<1.2)dn.hemat();size()}slow=cnt=0}}}
/* ---------- layar ---------- */
const how=$('how'),stats=$('stats');let lastFocus;
function show(t,btn,over){$('ttl').textContent=t;$('go').textContent=btn;how.hidden=!!over;stats.hidden=!over;$('save').hidden=!over||!G.score;$('ov').hidden=false;document.body.className='menu';$('tempat').hidden=mode=='pause';$('go').blur()}
function start(){audio();if(mode=='pause'){mode='play'}else{G=isi(fresh());mode='play';say('Selamat bertugas!')}$('ov').hidden=true;document.body.className='';if(document.activeElement)document.activeElement.blur()}
function pause(){if(mode!='play')return;mode='pause';rumble(0);show('Istirahat sebentar','Lanjut jaga')}
let best=+store.get('palang.best')||0;
function end(why){if(mode!='play')return;rumble(0);mode='over';$('say').textContent='';sayT=0;if(G.score>best){best=G.score;store.set('palang.best',best)}
 stats.innerHTML=[[G.score.toLocaleString('id-ID'),'skor'],[G.safe,'kereta aman'],[G.passed,'kendaraan lewat'],[G.perfect,'tutup “Pas!”'],[G.busted,'motor diusir'],[best.toLocaleString('id-ID'),'rekor Anda']].map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('');
 saved=false;$('save').lastElementChild.disabled=false;$('save').lastElementChild.textContent='Simpan';show(why,'Jaga lagi',1);ranks()}
$('go').onclick=start;
$('gate').onpointerdown=e=>{e.preventDefault();toggle()};$('whis').onpointerdown=e=>{e.preventDefault();whistle()};
$('gate').onclick=e=>{if(!e.detail)toggle()};$('whis').onclick=e=>{if(!e.detail)whistle()};
$('pause').onclick=()=>pause();const kam=()=>{if(mode!='play')return;view=(view+1)%4;say(VIEW[view]);$('kam').blur()};$('kam').onclick=kam;
const mu=()=>{$('wave').setAttribute('d',muted?'M17 9l5 6M22 9l-5 6':'M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12');$('mute').setAttribute('aria-pressed',muted);if(out)out.gain.value=muted?0:.8};mu();
$('mute').onclick=()=>{muted=!muted;store.set('palang.mute',muted?1:0);mu();$('mute').blur()};
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT'||e.repeat)return;if(mode=='play'){if(e.code=='Space'||e.code=='Enter'){if(e.target.closest&&e.target.closest('#side'))return;e.preventDefault();toggle()}else if(e.code=='KeyP')whistle();else if(e.code=='KeyC')kam();else if(e.code=='Escape')pause()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
/* ---------- papan skor ---------- */
let db=null,uid=null,rows=[],saved=false;$('nick').value=store.get('palang.nick')||'';
function ranks(){const ol=$('top');ol.textContent='';const l=rows.length?rows:best?[{id:'me',name:$('nick').value||'Anda',score:best}]:[];
 l.slice(0,8).forEach((r,i)=>{const li=document.createElement('li');if(r.id===uid||r.id=='me')li.className='me';for(const s of[i+1,String(r.name||'Tanpa nama').slice(0,16),(+r.score||0).toLocaleString('id-ID')]){const e=document.createElement('span');e.textContent=s;li.append(e)}ol.append(li)});
 $('note').textContent=l.length?(db?'':'Rekor tersimpan di perangkat ini.'):'Belum ada skor. Jadilah penjaga pertama di papan ini.'}
$('save').onsubmit=async e=>{e.preventDefault();if(saved)return;const n=$('nick').value.trim().slice(0,16);if(!n){$('nick').focus();return}store.set('palang.nick',n);const b=$('save').lastElementChild,sc=G.score,lv=G.level;saved=true;b.disabled=true;
 if(db&&uid){b.textContent='Menyimpan';try{const ref=db.doc('scores/'+uid),old=await ref.get(),d=old.exists?old.data():null;await ref.set({name:n,score:Math.max(sc,d&&+d.score||0),level:d&&+d.score>=sc?d.level||1:lv,tempat:d&&+d.score>=sc?d.tempat||'':PL.n,at:Date.now()});b.textContent='Tersimpan'}catch(x){saved=false;b.disabled=false;b.textContent='Simpan';ranks();$('note').textContent='Skor tidak bisa dikirim ke papan bersama. Anda mungkin hanya punya akses lihat. Rekor tetap tersimpan di perangkat ini.'}}
 else{b.textContent='Tersimpan';ranks()}};
ranks();
(async()=>{try{if(!window.claude||!claude.use)return;const[d,u]=await Promise.all([claude.use('db'),claude.use('user')]);if(!d)return;uid=u?await u.id():null;db=d;ranks();
 db.collection('scores').orderBy('score','desc').limit(8).onSnapshot(s=>{rows=s.docs.map(x=>({...x.data(),id:x.id}));ranks()},()=>{db=null;ranks()})}catch(e){db=null}})();
/* ---------- lanjut setelah pembaruan halaman ---------- */
const KEEP=['score','lives','mood','level','fase','passed','trains','safe','perfect','busted'],hot=window.claude&&claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>mode=='play'||mode=='pause'?{run:Object.fromEntries(KEEP.map(k=>[k,G[k]])),tp}:{});
const boot=d=>{if(d&&d.run&&mode=='demo'){if(TEMPAT[d.tp]){tp=d.tp;PL=TEMPAT[tp]}G=Object.assign(fresh(),d.run);mode='pause';show('Istirahat sebentar','Lanjut jaga')}};
if(hot&&hot.ready)hot.ready(boot);else boot(hot&&hot.data);
/* ---------- pilih lokasi ---------- */
const isi=g=>{const o=G;G=g;for(const s of[0,1])for(const p of[-250,-520,-800]){addCar(s);const a=G.cars[G.cars.length-1];a.p=p-R()*90}G=o;return g};
$('tempat').innerHTML=Object.entries(TEMPAT).map(([k,t])=>`<button data-k="${k}" aria-pressed="${k==tp}"><img src="foto/${k}.jpg" alt=""><span>${t.n}</span><small>${t.d}${t.m>1?'. Skor ×'+String(t.m).replace('.',','):''}</small></button>`).join('');
const muat=k=>{tp=k;PL=TEMPAT[k];store.set('palang.tempat',k);for(const b of $('tempat').children)b.setAttribute('aria-pressed',b.dataset.k==k);G=isi(fresh());if(mode=='over'){mode='demo'}dn.tempat(k);jam=0;draw(10)};
$('tempat').onclick=e=>{const b=e.target.closest('button');if(b&&dn&&b.dataset.k!=tp)muat(b.dataset.k)};
const buka=()=>{try{if(!window.THREE)throw 0;dn=Dunia($('gl'));size();if(mode=='pause'){dn.tempat(tp);draw(10)}else muat(tp);const ro=new ResizeObserver(()=>{size();draw()});ro.observe($('stage'));$('tunggu').hidden=true;$('go').disabled=false;requestAnimationFrame(frame)}
 catch(e){console.error(e);$('tunggu').textContent='Dunia 3D tidak bisa dimuat. Periksa koneksi, atau buka di peramban yang mendukung WebGL.'}};
setTimeout(()=>(document.fonts?Promise.race([document.fonts.load('800 60px "Barlow Condensed"'),new Promise(r=>setTimeout(r,1500))]):Promise.resolve()).then(buka,buka),30);
/*TEST*/
}
