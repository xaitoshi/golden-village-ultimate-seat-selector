// Seatwise · Study 07 — APEX @ EXPO, Singapore EXPO, 2026 LE SSERAFIM TOUR "PUREFLOW" IN SINGAPORE (28 Nov 2026).
// Unofficial fan concept: not affiliated with LE SSERAFIM, SOURCE MUSIC, HYBE, iMe, Ticketmaster or Singapore EXPO.
import * as THREE from 'three';
import model from './expo-model.cjs';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const {CATS,HALL,sections,seats,byId,STAGE,ZONES,FOH,LOOK_AT,eyeOf,info,zoneSpot,smooth}=model;
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let selected=byId.get('210-6-10')||seats[0],pov=false,progress=0,transition=null,renderer,camera,scene,lookX=0,lookY=0,paintMode='tickets',povFov=null,filterCat=null;
const orbit={theta:.42,phi:.8,zoom:1};
const secById=new Map(sections.map(s=>[s.id,s]));
const seatIndex=new Map(seats.map((s,i)=>[s,i]));
const secName=id=>{const x=secById.get(id);return x&&x.block&&x.block.name||id;};
const fmt=s=>s.zone?`${s.name}`:s.floor?`${secName(s.sec)}, Row ${s.row}, Seat ${s.n}`:`Section ${s.sec}, Row ${s.row}, Seat ${s.n}`;
function update(){const m=info(selected),c=CATS[selected.cat];
 $('seat-name').innerHTML=selected.zone?`${selected.name} <span style="font-size:12px;color:#96a29f">/ standing</span>`:`Sec ${selected.sec} <span style="font-size:12px;color:#96a29f">/ Row ${selected.row}, Seat ${selected.n}</span>`;
 $('mcat').innerHTML=`<i class="chip" style="background:${c.color}"></i>${c.name.replace(' (Restricted View)','')}`;$('mprice').textContent=`S$${c.price}`;$('mdist').textContent=`≈${m.distance} m`;
 $('mview').innerHTML=m.restricted?'<span class="warn">Restricted (side)</span>':m.standing?'Standing · free':`${m.level} · raked`;
 $('est').textContent=selected.zone?'Pen size approximate':'Approximate geometry';
 syncPicker();paint();}
function choose(s){if(!s||transition||pov)return;selected=s;update();}
function enterSeat(s){if(!s||transition||pov||!renderer)return;choose(s);$('continue').onclick();}
// ---- Picker (section → row → seat)
const pickList=[...ZONES.map(z=>({id:z.id,zone:z})),...sections];
for(const p of pickList){const o=document.createElement('option');o.value=p.id;o.textContent=p.zone?`${p.zone.name} · ${CATS[p.zone.cat].name}`:`${p.id} · ${[...new Set(p.cats)].map(k=>CATS[k].name.replace(' (Restricted View)',' (restricted)')).join(', ')}`;$('psec').append(o);}
function rowsFor(id){const s=secById.get(id);return s?s.rows.filter(r=>seats.some(x=>x.sec===id&&x.row===r)):[];}
function syncPicker(){const id=selected.zone||selected.sec;$('psec').value=id;const rows=rowsFor(id);$('prow').innerHTML='';$('prow').disabled=!rows.length;$('pseat').disabled=!rows.length;
 for(const r of rows){const o=document.createElement('option');o.value=o.textContent=r;$('prow').append(o);}
 if(rows.length){$('prow').value=selected.row;const n=seats.filter(x=>x.sec===id&&x.row===selected.row).length;$('pseat').max=n;$('pseat').value=selected.n;$('pseatv').textContent=`${selected.n} / ${n}`;}else $('pseatv').textContent='';}
function seatAt(id,row,n){const list=seats.filter(x=>x.sec===id&&x.row===row);return list[Math.max(0,Math.min(list.length-1,n-1))];}
$('psec').onchange=()=>{const id=$('psec').value,z=ZONES.find(z=>z.id===id);if(z){choose(zoneSpot(z));return;}const rows=rowsFor(id);const mid=rows[Math.floor(rows.length/2)];const n=seats.filter(x=>x.sec===id&&x.row===mid).length;choose(seatAt(id,mid,Math.ceil(n/2)));};
$('prow').onchange=()=>choose(seatAt(selected.sec,$('prow').value,selected.n));
$('pseat').oninput=()=>choose(seatAt(selected.sec,selected.row,+$('pseat').value));
// ---- Legend
for(const [k,c] of Object.entries(CATS)){const b=document.createElement('button');b.className='row';b.dataset.cat=k;b.innerHTML=`<i style="background:${c.color}"></i>${c.name.replace(' (Restricted View)','')}${c.restricted?' <span class="r">restricted view</span>':''}<b>$${c.price}</b>`;b.title='Highlight '+c.name;b.onclick=()=>{filterCat=filterCat===k?null:k;document.querySelectorAll('.legend .row').forEach(r=>r.classList.toggle('dim',!!filterCat&&r.dataset.cat!==filterCat));paint();};$('legend').append(b);}
$('legend').querySelector('.head').onclick=()=>$('legend').classList.toggle('closed');
if(matchMedia('(max-width:768px)').matches)$('legend').classList.add('closed');
{const b=document.createElement('button');b.className='ghost paint';b.id='paint';b.textContent='Show venue colours';b.onclick=()=>{paintMode=paintMode==='tickets'?'venue':'tickets';b.textContent=paintMode==='tickets'?'Show venue colours':'Show ticket colours';paint();};$('legend').append(b);}
$('continue').onclick=()=>{if(transition)return;lookX=lookY=0;pov=!pov;document.body.classList.toggle('pov',pov);$('mode-label').textContent=pov?'02 / YOUR VIEW':'01 / PICK YOUR SEAT';$('continue').textContent=pov?'← Back to map':'View from here ↗';$('tip').style.display='none';if(pov)hideCrowdNear(selected);else restoreCrowd();paint();transition={from:progress,to:pov?1:0,start:performance.now(),duration:reduced.matches?1:2400};};
let paint=()=>{},hideCrowdNear=()=>{},restoreCrowd=()=>{};
try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(e){$('fallback').style.display='block';$('continue').disabled=true;$('continue').textContent='WebGL unavailable';}
update();
if(renderer){
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0x07080b);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.outputColorSpace=THREE.SRGBColorSpace;$('world').append(renderer.domElement);
scene=new THREE.Scene();scene.fog=new THREE.Fog(0x07080b,140,320);camera=new THREE.PerspectiveCamera(42,1,.1,700);
const hemi=new THREE.HemisphereLight(0xdfe4ff,0x2a2530,1.25);scene.add(hemi);const key=new THREE.DirectionalLight(0xffffff,1.25);key.position.set(-30,80,40);scene.add(key);const fill=new THREE.DirectionalLight(0xffd6f5,.5);fill.position.set(20,30,-60);scene.add(fill);
function mat(color,roughness=.8,metalness=0,extra={}){return new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});}
function basic(color,extra={}){return new THREE.MeshBasicMaterial({color,...extra});}
function canvasTex(w,h,draw,repeat){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...repeat);}return t;}
const batches=new Map();function addGeo(g,m){if(!batches.has(m))batches.set(m,[]);batches.get(m).push(g);}
const up=new THREE.Vector3(0,1,0),M=new THREE.Matrix4();
function orientedBox(w,h,d,cx,cy,cz,tan,rad,m){const g=new THREE.BoxGeometry(w,h,d);M.makeBasis(new THREE.Vector3(tan[0],0,tan[1]),up,new THREE.Vector3(rad[0],0,rad[1]));M.setPosition(cx,cy,cz);g.applyMatrix4(M);addGeo(g,m);return g;}
function boxAt(w,h,d,x,y,z,m){const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);addGeo(g,m);}
function rectXZ(x0,x1,z0,z1,y,m,parent){const o=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),m);o.rotation.x=-Math.PI/2;o.position.set((x0+x1)/2,y,(z0+z1)/2);(parent||scene).add(o);return o;}
// ---- Materials
const parapet=mat(0x1c1d22,.9),capMat=mat(0xb9bcc2,.6),riser=mat(0x2b2d33,.95),riserTop=mat(0x383a41,.9),railMat=mat(0xa9b0b8,.35,.7),wallMat=mat(0x1a1c22,.95,0,{side:THREE.DoubleSide}),floorMat=mat(0x3b3d43,.95),stageBlack=mat(0x0c0c0f,.6),drape=mat(0x08080a,1,0,{side:THREE.DoubleSide}),truss=mat(0x9aa0a8,.4,.8),speakerMat=mat(0x111216,.7),scaffold=mat(0x55595f,.6,.6);
// ---- Tiers: temporary stepped risers per section, front skirt and rail, back rail
for(const s of sections){const {tan,rad}=s.ax;
 s.rowLines.forEach((l,k)=>{const rc=s.r0+(k+.5)*s.depth,tc=(l.t0+l.t1)/2,w=l.t1-l.t0+.1;const cx=rc*rad[0]+tc*tan[0],cz=rc*rad[1]+tc*tan[1];orientedBox(w,l.y,s.depth+.02,cx,l.y/2,cz,tan,rad,k%2?riser:riserTop);});
 const l0=s.rowLines[0],last=s.rowLines.at(-1);const tc=(l0.t0+l0.t1)/2,w=l0.t1-l0.t0+.1,rf=s.r0-.1,fx=rf*rad[0]+tc*tan[0],fz=rf*rad[1]+tc*tan[1];
 orientedBox(w,l0.y+.9,.12,fx,(l0.y+.9)/2,fz,tan,rad,parapet);orientedBox(w,.05,.06,fx,l0.y+.95,fz,tan,rad,railMat);
 const rb=s.r0+s.depth*s.rowLines.length+.1,bx=rb*rad[0]+tc*tan[0],bz=rb*rad[1]+tc*tan[1];orientedBox(w,.05,.06,bx,last.y+1.1,bz,tan,rad,railMat);orientedBox(w,last.y,.1,bx,last.y/2,bz,tan,rad,scaffold);}
// ---- Seats (one InstancedMesh; colour per instance)
const seatGeo=(()=>{const a=new THREE.BoxGeometry(.46,.08,.4);a.translate(0,.44,-.02);const b=new THREE.BoxGeometry(.46,.5,.07);b.rotateX(-.12);b.translate(0,.72,.2);const c=new THREE.BoxGeometry(.06,.42,.36);c.translate(.24,.21,0);const d=c.clone();d.translate(-.48,0,0);return mergeGeometries([a,b,c,d]);})();
const seatMat=new THREE.MeshLambertMaterial({color:0xffffff});
const seatMesh=new THREE.InstancedMesh(seatGeo,seatMat,seats.length);seatMesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
const q=new THREE.Quaternion(),pos=new THREE.Vector3(),scl=new THREE.Vector3(1,1,1);
seats.forEach((s,i)=>{q.setFromAxisAngle(up,s.yaw);const back=.1;pos.set(s.x+Math.sin(s.yaw)*back,s.y,s.z+Math.cos(s.yaw)*back);M.compose(pos,q,scl);seatMesh.setMatrixAt(i,M);});
seatMesh.computeBoundingSphere();scene.add(seatMesh);
const VENUE=new THREE.Color(0xb3232c),SEL=new THREE.Color(0xc3ffd0),WHITE=new THREE.Color(0xffffff),DIM=new THREE.Color(0x30333a),tmpC=new THREE.Color();
const catColor=Object.fromEntries(Object.entries(CATS).map(([k,c])=>[k,new THREE.Color(c.color)]));
// ---- Floor: sealed concrete hall floor, standing pens, barricades, FOH riser
rectXZ(-90,90,-60,130,-.03,mat(0x0e0f13,1));rectXZ(HALL.x0,HALL.x1,HALL.z0,HALL.z1,0,floorMat);
const zoneMeshes=[];for(const z of ZONES){const c=CATS[z.cat];const m=rectXZ(z.x0,z.x1,z.z0,z.z1,.015,new THREE.MeshStandardMaterial({color:c.color,roughness:.9,transparent:true,opacity:.55}));m.userData.zone=z;zoneMeshes.push(m);z.mesh=m;}
const barrier=mat(0x777d85,.5,.5);
for(const z of ZONES){const w=z.x1-z.x0,d=z.z1-z.z0,cx=(z.x0+z.x1)/2,cz=(z.z0+z.z1)/2;
 if(z.id!=='PEN-C-CAT1')boxAt(w,1.2,.12,cx,.6,z.z0,railMat);else boxAt(w,.9,.06,cx,.45,z.z0,barrier);
 boxAt(w,1.15,.1,cx,.58,z.z1,barrier);boxAt(.1,1.15,d,z.x0,.58,cz,barrier);boxAt(.1,1.15,d,z.x1,.58,cz,barrier);}
boxAt(FOH.x1-FOH.x0,.6,FOH.z1-FOH.z0,(FOH.x0+FOH.x1)/2,.3,(FOH.z0+FOH.z1)/2,stageBlack);boxAt(FOH.x1-FOH.x0-2,.9,1.1,(FOH.x0+FOH.x1)/2,1.05,FOH.z0+2.5,mat(0x1b1c20,.5));
for(let i=0;i<3;i++)boxAt(1.2,.35,.05,FOH.x0+2.2+i*2.1,1.6,FOH.z0+2,basic(0x2c6f9a));
// ---- Stage, runway, thrust, LED screens, flown screens, PA hangs, lighting rig
const ST=STAGE;boxAt(ST.x1-ST.x0,ST.h,ST.z1-ST.z0,0,ST.h/2,(ST.z0+ST.z1)/2,stageBlack);
for(const sx of [-1,1])boxAt(5,ST.h,4.5,sx*(ST.x1+2.5),ST.h/2,-6.5,stageBlack);
boxAt(ST.runway.w,ST.h,ST.runway.z1-ST.z1+.6,0,ST.h/2,(ST.z1+ST.runway.z1)/2,stageBlack);
{const th=new THREE.Mesh(new THREE.CylinderGeometry(ST.thrust.r,ST.thrust.r,ST.h,6),stageBlack);th.position.set(0,ST.h/2,ST.thrust.cz);scene.add(th);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(ST.thrust.r,.05,4,6),basic(0xbfe8ff,{toneMapped:false}));ring.rotation.x=Math.PI/2;ring.rotation.z=Math.PI/6*0;ring.position.set(0,ST.h+.01,ST.thrust.cz);scene.add(ring);}
const edgeGlow=basic(0xbfe8ff,{toneMapped:false});boxAt(ST.x1-ST.x0,.08,.06,0,ST.h,ST.z1+.03,edgeGlow);for(const sx of [-1,1])boxAt(.06,.08,ST.runway.z1-ST.z1,sx*ST.runway.w/2,ST.h,(ST.z1+ST.runway.z1)/2,edgeGlow);
// stage deck pattern (light lines)
for(let i=-3;i<=3;i++)boxAt(.04,.01,9.4,i*2.6,ST.h+.005,-4.9,basic(0x2a4a66));
const waves=(c,w,h,n)=>{c.lineWidth=Math.max(2,h/90);for(let i=0;i<n;i++){c.strokeStyle=`rgba(255,255,255,${.08+.1*Math.random()})`;c.beginPath();const y0=h*(i/n);for(let x=0;x<=w;x+=8)c.lineTo(x,y0+Math.sin(x/w*6+i)*h*.05+Math.sin(x/w*17+i*2)*h*.012);c.stroke();}};
const ledTex=canvasTex(1280,560,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c9e6ff');g.addColorStop(.45,'#6fa7dd');g.addColorStop(1,'#1d3f78');c.fillStyle=g;c.fillRect(0,0,w,h);waves(c,w,h,30);
 const r=c.createRadialGradient(w/2,h*.45,10,w/2,h*.45,w*.45);r.addColorStop(0,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=r;c.fillRect(0,0,w,h);
 c.textAlign='center';c.shadowColor='rgba(255,255,255,.95)';c.shadowBlur=36;c.fillStyle='#ffffff';c.font='bold 150px Arial Black,Arial';c.fillText('LE SSERAFIM',w/2,h*.5);
 c.shadowBlur=18;c.font='bold 64px Arial Black,Arial';c.fillText('PUREFLOW',w/2,h*.5+92);c.shadowBlur=0;c.font='bold 30px Arial';c.fillStyle='#eaf5ff';c.fillText('2026 TOUR  ·  IN SINGAPORE  ·  APEX @ EXPO',w/2,h*.5+150);
 c.fillStyle='rgba(0,0,0,.22)';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1);});
const sideTex=canvasTex(256,448,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#dff1ff');g.addColorStop(1,'#2b5a9a');c.fillStyle=g;c.fillRect(0,0,w,h);waves(c,w,h,14);c.save();c.translate(w/2,h/2);c.rotate(-Math.PI/2);c.fillStyle='#fff';c.shadowColor='#fff';c.shadowBlur=14;c.font='bold 54px Arial Black,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('LE SSERAFIM',0,0);c.restore();c.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1);});
const camTex=canvasTex(512,288,(c,w,h)=>{const g=c.createRadialGradient(w/2,h*.45,10,w/2,h/2,w*.6);g.addColorStop(0,'#f2f9ff');g.addColorStop(.4,'#7fb2e6');g.addColorStop(1,'#0c1a33');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(12,22,44,.85)';for(const [x,s] of [[.26,.92],[.38,1],[.5,1.08],[.62,1],[.74,.92]]){c.beginPath();c.ellipse(x*w,h*.4,13*s,16*s,0,0,7);c.fill();c.fillRect(x*w-17*s,h*.48,34*s,h*.52);}c.fillStyle='#fff';c.font='bold 22px Arial';c.textAlign='left';c.fillText('LE SSERAFIM',16,30);c.textAlign='right';c.fillText('LIVE',w-16,30);});
function screen(w,h,x,y,z,ry,tex,frame=true){const g=new THREE.Group();const s=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));g.add(s);if(frame){const f=new THREE.Mesh(new THREE.BoxGeometry(w+.4,h+.4,.3),stageBlack);f.position.z=-.17;g.add(f);}g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);return g;}
screen(ST.led.w,ST.led.h,0,ST.led.y+ST.led.h/2,ST.led.z,0,ledTex);
for(const sx of [-1,1]){screen(3.4,6,sx*10.6,ST.h+.6+3,-8.6,-sx*.3,sideTex);
 screen(7.2,4.05,sx*17.5,6.6,-5.5,-sx*.5,camTex);boxAt(.06,1.4,.06,sx*17.5,9.3,-5.5,truss);
 for(let i=0;i<9;i++){const a=new THREE.Mesh(new THREE.BoxGeometry(1.3,.5,1),speakerMat);a.position.set(sx*12.6,9.2-i*.52,-1.6);a.rotation.x=.02*i;a.rotation.y=-sx*.15;scene.add(a);}
 boxAt(2.2,1.1,1.3,sx*10.9,.55,.75,speakerMat);}
// truss grid over the stage and runway with moving head beams (ceiling 10 to 16 m)
const TY=10.4;for(const z of [-8.6,-4.6,-.8])boxAt(26,.45,.45,0,TY,z,truss);for(const x of [-12.5,12.5,0])boxAt(.45,.45,8.4,x,TY,-4.7,truss);boxAt(.45,.45,15,0,TY-.6,7,truss);boxAt(11,.45,.45,0,TY-.6,15.2,truss);
const beamGroup=new THREE.Group();scene.add(beamGroup);const beamColors=[0xbfe8ff,0xffffff,0x8fc8ff,0xd8c8ff];
const beamGeo=new THREE.CylinderGeometry(.08,1.4,1,20,1,true);beamGeo.translate(0,-.5,0);
const beams=[];const beamFrom=[];for(const z of [-8.6,-4.6,-.8])for(let i=-3;i<=3;i++)beamFrom.push([i*3.9,TY-.4,z]);for(let i=0;i<5;i++)beamFrom.push([0,TY-1,1+i*3.2]);
beamFrom.forEach((p,i)=>{const m=new THREE.Mesh(beamGeo,new THREE.MeshBasicMaterial({color:beamColors[i%4],transparent:true,opacity:.05,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false}));m.position.set(...p);beamGroup.add(m);const head=new THREE.Mesh(new THREE.CylinderGeometry(.22,.26,.45,10),mat(0x222,.5,.4));head.position.set(p[0],p[1]-.1,p[2]);scene.add(head);beams.push({m,p,i,len:9+Math.random()*3});});
// backstage drape and wings
const dr=new THREE.Mesh(new THREE.PlaneGeometry(60,15),drape);dr.position.set(0,7.5,-9.9);scene.add(dr);for(const sx of [-1,1])boxAt(4,9,6,sx*(ST.x1+4.5),4.5,-9,drape);
// ---- LE SSERAFIM: five stylised performer figures on the main stage, with follow spots
const performers=new THREE.Group();scene.add(performers);
const skin=mat(0xe9c9b4,.7),outfit=[0xf4f8ff,0xcfe3f7,0xe8eef6,0xb9d4ef,0xf7f2ff],hair=[0xd9502c,0xf0d79a,0x141418,0x1b1416,0xf2c27a];
const spotGeo=new THREE.CylinderGeometry(.15,1.15,1,24,1,true);spotGeo.translate(0,-.5,0);
const SPOTS=[[-4.2,-3.4],[-2.1,-2.2],[0,-1.4],[2.1,-2.2],[4.2,-3.4]];
SPOTS.forEach(([x,z],i)=>{const g=new THREE.Group();const o=mat(outfit[i],.45,.1,{emissive:outfit[i],emissiveIntensity:.35}),hm=mat(hair[i],.6);
 const add=(geo,m,px,py,pz,rx=0,rz=0)=>{const me=new THREE.Mesh(geo,m);me.position.set(px,py,pz);me.rotation.set(rx,0,rz);g.add(me);return me;};
 add(new THREE.CylinderGeometry(.055,.045,.82,8),skin,-.09,.41,0);add(new THREE.CylinderGeometry(.055,.045,.82,8),skin,.09,.41,0);
 add(new THREE.CylinderGeometry(.06,.07,.3,8),o,-.09,.15,0);add(new THREE.CylinderGeometry(.06,.07,.3,8),o,.09,.15,0); // boots
 add(new THREE.ConeGeometry(.27,.36,12),o,0,.92,0);add(new THREE.CylinderGeometry(.13,.16,.46,10),o,0,1.2,0);
 const la=add(new THREE.CylinderGeometry(.035,.03,.6,6),skin,-.2,1.2,0,0,-.35),ra=add(new THREE.CylinderGeometry(.035,.03,.6,6),skin,.2,1.22,0,0,.5+.2*i%2);
 add(new THREE.CylinderGeometry(.045,.05,.08,8),skin,0,1.47,0);add(new THREE.SphereGeometry(.12,14,10),skin,0,1.58,0);
 const h=add(new THREE.SphereGeometry(.135,14,10,0,Math.PI*2,0,Math.PI*.62),hm,0,1.6,.012);const tail=add(new THREE.CylinderGeometry(.11,.06,i%2?.42:.3,10),hm,0,1.42,.07);
 g.position.set(x,ST.h,z);g.rotation.y=Math.PI*0+(x*-.05);g.userData={la,ra,i};performers.add(g);
 const spot=new THREE.Mesh(spotGeo,new THREE.MeshBasicMaterial({color:0xeaf6ff,transparent:true,opacity:.09,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false}));spot.position.set(x,TY-.5,z);spot.scale.set(1,TY-.5-ST.h,1);scene.add(spot);
 const pool=new THREE.Mesh(new THREE.CircleGeometry(1.05,28),new THREE.MeshBasicMaterial({color:0xdff2ff,transparent:true,opacity:.35,toneMapped:false}));pool.rotation.x=-Math.PI/2;pool.position.set(x,ST.h+.012,z);scene.add(pool);});
// ---- Crowd in the standing pens (instanced figures) with lightsticks
const crowd=[];for(const z of ZONES){const nx=Math.floor((z.x1-z.x0)/.62),nz=Math.floor((z.z1-z.z0)/.6);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){if(Math.random()<.25)continue;crowd.push({x:z.x0+.3+i*.62+(Math.random()-.5)*.3,z:z.z0+.3+j*.6+(Math.random()-.5)*.3,h:1.52+Math.random()*.3,c:Math.random()});}}
const bodyGeo=(()=>{const b=new THREE.CylinderGeometry(.17,.2,1,7);b.translate(0,.5,0);const h=new THREE.SphereGeometry(.13,8,6);h.translate(0,1.12,0);b.deleteAttribute('uv');h.deleteAttribute('uv');return mergeGeometries([b,h]);})();
const crowdMesh=new THREE.InstancedMesh(bodyGeo,new THREE.MeshLambertMaterial({color:0xffffff}),crowd.length);const stickMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(.045,6,4),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),crowd.length);
const palette=[0x1c1d24,0x2a2b33,0x3b3346,0x16171b,0x4a4250,0x222833];
function placeCrowd(hideNear){crowd.forEach((p,i)=>{const hide=hideNear&&Math.hypot(p.x-hideNear.x,p.z-hideNear.z)<.55;const s=hide?0:1;q.identity();pos.set(p.x,0,p.z);scl.set(s,p.h*s/1.25,s);M.compose(pos,q,scl);crowdMesh.setMatrixAt(i,M);const st=p.c<.55&&!(hideNear&&Math.hypot(p.x-hideNear.x,p.z-hideNear.z)<3.5);pos.set(p.x+.15,p.h+.2,p.z-.1);scl.setScalar(st?1:0);M.compose(pos,q,scl);stickMesh.setMatrixAt(i,M);});crowdMesh.instanceMatrix.needsUpdate=stickMesh.instanceMatrix.needsUpdate=true;}
crowd.forEach((p,i)=>{crowdMesh.setColorAt(i,tmpC.set(palette[i%palette.length]));stickMesh.setColorAt(i,tmpC.set(p.c<.45?0xd8ecff:0xffffff));});placeCrowd(null);crowdMesh.frustumCulled=stickMesh.frustumCulled=false;scene.add(crowdMesh,stickMesh);
hideCrowdNear=s=>{if(s.zone)placeCrowd(s);};restoreCrowd=()=>placeCrowd(null);
// ---- Hall shell: walls and arched roof trusses (shown in seat view). 99.6 m x 96.4 m, ceiling 10 to 16 m
const shellGroup=new THREE.Group();scene.add(shellGroup);
const W=HALL.x1-HALL.x0,D=HALL.z1-HALL.z0,cz0=(HALL.z0+HALL.z1)/2;
const ceil=x=>HALL.ceilLow+(HALL.ceilHigh-HALL.ceilLow)*(1-Math.pow(x/HALL.x1,2));
for(const [w,x,z,ry] of [[W,0,HALL.z0,0],[W,0,HALL.z1,Math.PI],[D,HALL.x0,cz0,Math.PI/2],[D,HALL.x1,cz0,-Math.PI/2]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,17),wallMat);m.position.set(x,8.5,z);m.rotation.y=ry;shellGroup.add(m);
 const band=new THREE.Mesh(new THREE.PlaneGeometry(w,.35),basic(0x2b3a52));band.position.set(x*.998,3.2,z===HALL.z0?z+.05:z===HALL.z1?z-.05:z);band.rotation.y=ry;shellGroup.add(band);}
const gridTex=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#15171b';c.fillRect(0,0,w,h);c.strokeStyle='#3a3f46';c.lineWidth=3;c.strokeRect(0,0,w,h);c.strokeStyle='#24282d';c.lineWidth=2;c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.stroke();},null);gridTex.wrapS=gridTex.wrapT=THREE.RepeatWrapping;
const roofGeo=new THREE.PlaneGeometry(W,D,64,8);roofGeo.rotateX(Math.PI/2);{const p=roofGeo.attributes.position,uv=roofGeo.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)+cz0;p.setZ(i,z);p.setY(i,ceil(x)+.6);uv.setXY(i,x/4.5,z/9);}roofGeo.computeVertexNormals();}
shellGroup.add(new THREE.Mesh(roofGeo,new THREE.MeshStandardMaterial({map:gridTex,roughness:.9,metalness:.1,side:THREE.DoubleSide,color:0x9aa0aa})));
const archGeos=[],lampGeos=[];for(let z=HALL.z0+4;z<HALL.z1;z+=9){let prev=null;for(let k=0;k<=32;k++){const x=HALL.x0+W*k/32;const cur=new THREE.Vector3(x,ceil(x)-.2,z);if(prev){for(const dy of [0,-1.4]){const g=new THREE.BoxGeometry(.16,.16,prev.distanceTo(cur)+.05);const o=new THREE.Object3D();o.position.copy(prev).add(cur).multiplyScalar(.5);o.position.y+=dy;o.lookAt(cur.x,cur.y+dy,cur.z);o.updateMatrix();g.applyMatrix4(o.matrix);archGeos.push(g);}
  if(k%2===0){const v=new THREE.BoxGeometry(.12,1.4,.12);v.translate(x,ceil(x)-.9,z);archGeos.push(v);}}prev=cur;}
 for(const x of [-30,-15,0,15,30]){const l=new THREE.BoxGeometry(1.6,.15,.6);l.translate(x,ceil(x)-1.8,z+4.5);lampGeos.push(l);}}
shellGroup.add(new THREE.Mesh(mergeGeometries(archGeos),mat(0x50565e,.6,.5)));shellGroup.add(new THREE.Mesh(mergeGeometries(lampGeos),basic(0xf4f6ff,{toneMapped:false})));
// ---- Merge static geometry per material
for(const [m,geos] of batches){const merged=new THREE.Mesh(mergeGeometries(geos),m);scene.add(merged);geos.forEach(x=>x.dispose());}
// ---- Section labels (map view)
const labelGroup=new THREE.Group();scene.add(labelGroup);
function labelSprite(text,color='#ffffff',bg='rgba(10,12,15,.72)',cw=128){const c=document.createElement('canvas');c.width=cw;c.height=64;const g=c.getContext('2d');g.fillStyle=bg;g.beginPath();g.roundRect(4,8,cw-8,48,14);g.fill();g.fillStyle=color;g.font='bold 30px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,cw/2,33);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,toneMapped:false}));s.renderOrder=5;return s;}
for(const s of sections){const sp=labelSprite(s.id);const l=s.rowLines.at(-1);sp.position.set(s.cx,l.y+3,s.cz);sp.scale.set(4,2,1);labelGroup.add(sp);}
for(const z of ZONES){const sp=z.cat==='CAT1'?labelSprite('CAT 1','#1a1a06','rgba(241,238,42,.9)',160):labelSprite('PEN '+z.pen,'#06221e','rgba(53,232,207,.9)',160);sp.position.set((z.x0+z.x1)/2+(z.pen==='A'?-3:z.pen==='B'?3:0),2.4,(z.z0+z.z1)/2);sp.scale.set(z.cat==='CAT1'?5:6,z.cat==='CAT1'?2:2.4,1);labelGroup.add(sp);}
{const sp=labelSprite('STAGE','#e8f6ff');sp.position.set(0,4.2,-5);sp.scale.set(7,3.5,1);labelGroup.add(sp);const f=labelSprite('FOH');f.position.set(0,3.5,(FOH.z0+FOH.z1)/2);f.scale.set(4,2,1);labelGroup.add(f);}
// selected seat pin
const pin=new THREE.Mesh(new THREE.ConeGeometry(.9,2.2,14),basic(0xc3ffd0,{toneMapped:false}));pin.rotation.x=Math.PI;scene.add(pin);
// ---- Colouring
paint=()=>{const sel=selected,selSec=sel.zone?null:sel.sec;for(let i=0;i<seats.length;i++){const s=seats[i];let c;
  if(paintMode==='venue'||progress>.5&&pov){c=tmpC.copy(VENUE);}else{c=tmpC.copy(catColor[s.cat]);if(filterCat&&s.cat!==filterCat)c.lerp(DIM,.82);else if(s.sec===selSec)c.lerp(WHITE,.35);}
  if(s===sel)c.copy(SEL);seatMesh.setColorAt(i,c);}seatMesh.instanceColor.needsUpdate=true;
 for(const z of ZONES){z.mesh.material.opacity=filterCat&&z.cat!==filterCat?.12:(sel.zone===z.id?.9:.55);z.mesh.material.color.set(sel.zone===z.id?0xc3ffd0:CATS[z.cat].color);}};
paint();
// ---- Camera, interaction
const startPos=new THREE.Vector3(),endPos=new THREE.Vector3(),target=new THREE.Vector3(),center=new THREE.Vector3(0,0,30),homeCenter=center.clone(),povTarget=new THREE.Vector3(),look=new THREE.Vector3(...LOOK_AT);let width=0,height=0;
function resize(){const wasPortrait=width/height<1;width=innerWidth;height=innerHeight;if(width/height<1&&!wasPortrait)orbit.theta=0;else if(width/height>=1&&wasPortrait)orbit.theta=.42;renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();}addEventListener('resize',resize);resize();
let drag=null;const el=renderer.domElement;el.style.touchAction='none';const pointers=new Map();let pinch=null;
el.addEventListener('pointerdown',e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const [a,b]=[...pointers.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:orbit.zoom};}if(transition)return;drag={x:e.clientX,y:e.clientY,moved:0};el.setPointerCapture(e.pointerId);});
el.addEventListener('pointermove',e=>{if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pinch&&pointers.size===2&&!pov){const [a,b]=[...pointers.values()];orbit.zoom=THREE.MathUtils.clamp(pinch.z*pinch.d/Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),.35,1.6);if(drag)drag.moved=99;return;}
 if(!drag){hover(e);return;}const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;if(pov){lookX=THREE.MathUtils.clamp(lookX-dx*.004,-2.2,2.2);lookY=THREE.MathUtils.clamp(lookY-dy*.003,-.6,.8);}else{orbit.theta-=dx*.005;orbit.phi=THREE.MathUtils.clamp(orbit.phi-dy*.004,.12,1.38);}});
let lastDragMoved=0;el.addEventListener('pointerup',e=>{pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;lastDragMoved=drag?drag.moved:0;drag=null;});el.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);pinch=null;drag=null;});
el.addEventListener('wheel',e=>{if(pov){e.preventDefault();povFov=THREE.MathUtils.clamp((povFov||camera.fov)*Math.exp(e.deltaY*.001),25,95);return;}e.preventDefault();orbit.zoom=THREE.MathUtils.clamp(orbit.zoom*Math.exp(e.deltaY*.001),.35,1.6);},{passive:false});
const raycaster=new THREE.Raycaster(),ndc=new THREE.Vector2();
function pick(e){const rect=el.getBoundingClientRect();ndc.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(ndc,camera);
 const hits=raycaster.intersectObjects([seatMesh,...zoneMeshes],false);const h=hits[0];if(!h)return null;
 if(h.object===seatMesh)return seats[h.instanceId];const z=h.object.userData.zone;return zoneSpot(z,THREE.MathUtils.clamp((h.point.x-z.x0)/(z.x1-z.x0),.04,.96),THREE.MathUtils.clamp((h.point.z-z.z0)/(z.z1-z.z0),.04,.96));}
let hoverT=0;function hover(e){if(pov||transition||e.pointerType==='touch')return;const now=performance.now();if(now-hoverT<60)return;hoverT=now;const s=pick(e);const tip=$('tip');if(!s){tip.style.display='none';el.style.cursor='';return;}const c=CATS[s.cat];tip.style.display='block';tip.style.left=e.clientX+14+'px';tip.style.top=e.clientY+12+'px';tip.innerHTML=`<i class="chip" style="background:${c.color}"></i>${s.zone?s.name:fmt(s)} · ${c.name} · S$${c.price}`;el.style.cursor='pointer';}
el.addEventListener('pointerleave',()=>{$('tip').style.display='none';});
el.addEventListener('click',e=>{if(!pov&&!transition&&lastDragMoved<6){const s=pick(e);if(s)choose(s);}});
el.addEventListener('dblclick',e=>{e.preventDefault();if(transition)return;if(pov){lookX=lookY=0;povFov=null;return;}if(lastDragMoved<6)enterSeat(pick(e));});
addEventListener('keydown',e=>{if(e.key==='Escape'&&pov&&!transition)$('continue').click();});
const clock={t:0};let basePitchNow=0;
function frame(now){requestAnimationFrame(frame);clock.t=now/1000;
 if(transition){const t=Math.min(1,(now-transition.start)/transition.duration);const before=progress;progress=THREE.MathUtils.lerp(transition.from,transition.to,smooth(t));if((before-.5)*(progress-.5)<=0)paint();if(t===1){transition=null;paint();}}
 const p=progress,portrait=width/height<1,Rd=(portrait?250:150)*orbit.zoom;camera.setViewOffset(width,height,0,(1-p)*height*(portrait?.075:-.035),width,height);
 startPos.set(center.x+Rd*Math.sin(orbit.phi)*Math.sin(orbit.theta),Rd*Math.cos(orbit.phi),center.z+Rd*Math.sin(orbit.phi)*Math.cos(orbit.theta));
 scene.fog.near=THREE.MathUtils.lerp(Rd+40,140,p);scene.fog.far=THREE.MathUtils.lerp(Rd+260,320,p);const eye=eyeOf(selected);endPos.set(...eye);camera.position.lerpVectors(startPos,endPos,p);camera.position.y+=Math.sin(p*Math.PI)*6;
 const ly=selected.zone?3.6:look.y,dx=look.x-eye[0],dz=look.z-eye[2],baseYaw=Math.atan2(dx,dz),flat=Math.hypot(dx,dz),basePitch=Math.atan2(ly-eye[1],flat);basePitchNow=basePitch;const yaw=baseYaw+lookX,pitch=basePitch+lookY;
 povTarget.set(eye[0]+Math.sin(yaw)*Math.cos(pitch)*20,eye[1]+Math.sin(pitch)*20,eye[2]+Math.cos(yaw)*Math.cos(pitch)*20);
 target.lerpVectors(center,povTarget,p);camera.up.set(0,1,0);camera.lookAt(target);camera.fov=THREE.MathUtils.lerp(portrait?48:34,povFov||(portrait?80:62),p);camera.updateProjectionMatrix();
 shellGroup.visible=p>.35;labelGroup.visible=p<.3;pin.visible=p<.5;pin.position.set(selected.x,(selected.y||0)+2.6+Math.sin(clock.t*3)*.3,selected.z);
 for(const b of beams){const t=clock.t*.6+b.i*.7;const len=b.len;b.m.scale.set(1,len,1);b.m.rotation.set(Math.sin(t)*.55+.15*Math.sin(b.i),0,Math.cos(t*.8+b.i)*.5);}
 for(const g of performers.children){const u=g.userData,t=clock.t*2.2+u.i*.9;g.position.y=STAGE.h+Math.abs(Math.sin(t))*.06;g.rotation.y=Math.sin(t*.5)*.35;u.la.rotation.z=-.35-Math.sin(t)*.5;u.ra.rotation.z=.5+Math.sin(t+1.3)*.6;}
 renderer.render(scene,camera);}
requestAnimationFrame(frame);
function resolve(id){const [zid,uv]=String(id).split('@');const z=ZONES.find(z=>z.id===zid);if(z){const [u,v]=(uv||'.5,.5').split(',').map(Number);return zoneSpot(z,u,v);}return byId.get(id);}
window.__seatscope={count:seats.length,sections:sections.map(s=>({id:s.id,cat:s.cat,seats:s.seatCount})),getState:()=>({selected:selected.id,sec:selected.sec,row:selected.row,cat:selected.cat,pov,progress,transitioning:!!transition,paintMode}),
 choose:id=>choose(resolve(id)),enter:id=>enterSeat(resolve(id)),back:()=>{if(pov)$('continue').onclick();},
 look:(x,y=0)=>{lookX=x;lookY=y;},level:()=>{lookX=0;lookY=-basePitchNow;},fov:f=>{povFov=f;},orbit:(theta,phi,zoom)=>Object.assign(orbit,{theta,phi,zoom}),focus:(x,z)=>{center.set(x,0,z);},
 project:id=>{const s=byId.get(id);const v=new THREE.Vector3(s.x,s.y+.6,s.z).project(camera);return{x:(v.x*.5+.5)*width,y:(-v.y*.5+.5)*height};},
 projectXZ:(x,y,z)=>{const v=new THREE.Vector3(x,y,z).project(camera);return{x:(v.x*.5+.5)*width,y:(-v.y*.5+.5)*height};}};
}
