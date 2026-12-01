// Seatwise · Study 07 — National Stadium, Bruno Mars, The Romantic Tour (unofficial).
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import model from './sns-model.cjs';

const {sections,views,byId,resolve,info,eyeOf,PLACE_LABEL,PRICE,DOME,STAGE,LOOK,PEN,FOH,TOWERS,pointOnTier,smooth,BANDS,BAND_OF,EXITS,closestExits,searchSeats,seatLabel}=model;
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const LEVEL_COLOR={100:0xb08968,400:0x3e7d84,600:0x3c5690};
const VENUE=new THREE.Color(0x6e2430),SEL=new THREE.Color(0xc3ffd0),DIM=new THREE.Color(0x2a3038),CLOSED=new THREE.Color(0x32383f),WEATHER=new THREE.Color(0x9ec8ea);
let selected=byId.get('112-mid');
let pinned=null,split=false,lookX2=0,lookY2=0;
let pov=false,progress=0,transition=null,renderer,camera,scene,lookX=0,lookY=0,povFov=null,filter=null;
const orbit={theta:-0.55,phi:1.02,zoom:1};
const secMesh=new Map();
const penMeshes=[];

function viewLine(m){
  if(m.closed)return 'Closed';
  if(m.weather)return 'West Zone';
  if(m.block.tower)return 'Tower risk';
  if(m.block.foh)return 'FOH risk';
  return m.kind;
}
function update(){
  const m=info(selected);
  const band=m.band?` · ${m.band}`:'';
  const sub=selected.standing?PLACE_LABEL[selected.place]:`${PLACE_LABEL[selected.place]} · ${m.level}${band}`;
  $('seat-name').innerHTML=`${m.name} <span class="sub">${sub}</span>`;
  $('mdist').textContent=`≈ ${m.distance} m`;
  $('mview').textContent=`${viewLine(m)} · eye ${m.eye} m`;
  $('mview').className=m.weather||m.block.tower||m.block.foh?'warn':'';
  $('mprice').textContent=`S$${PRICE.min} to S$${PRICE.max}`;
  const bits=['Approximate'];
  if(m.band)bits.push('Coloured band on the map, not a price');
  if(m.notes.length)bits.push(m.notes.join(' · '));
  $('est').textContent=bits.join(' · ');
  const exitList=$('exits-list');
  if(exitList){
    const lines=(m.exits||[]).map(e=>`${e.name} · ${e.distance} m`);
    exitList.textContent=lines.length?lines.join(' · '):'No concourse exit on this level';
  }
  $('continue').disabled=!!selected.closed||!renderer;
  if(!pov)$('continue').textContent=selected.closed?'Not on sale':'View from here ↗';
  const chip=$('compare-chip');
  if(pinned){chip.hidden=false;const p=info(pinned);$('compare-name').textContent=`${p.name}, ${p.place} · ${p.distance} m · eye ${p.eye} m`;}
  else chip.hidden=true;
  $('side').disabled=!pinned||pinned.id===selected.id||!!selected.closed;
  syncPicker();
  paint();
}
function choose(v){if(!v||transition||pov)return;selected=v;update();clearSearch();}
function enterSeat(v){if(!v||v.closed||transition||pov||!renderer)return;choose(v);$('continue').onclick();}
function setSeatParam(id){
  try{const u=new URL(location.href);if(id)u.searchParams.set('seat',id);else u.searchParams.delete('seat');history.replaceState(null,'',u.pathname+u.search+u.hash);}catch(e){}
}
let onSeatMoved=()=>{};
function clearSearch(){const box=$('qbox');if(box)box.hidden=true;}
function setSearch(msg,hits){
  const box=$('qbox'),list=$('qhits'),p=$('qmsg');if(!box)return;
  box.hidden=false;p.textContent=msg||'';list.replaceChildren();
  (hits||[]).slice(0,8).forEach(v=>{const b=document.createElement('button');b.type='button';b.className='ghost qhit';b.textContent=seatLabel(v);b.onclick=()=>showFound(v,!v.closed);list.append(b);});
  if(hits&&hits.length>8){const more=document.createElement('p');more.textContent='More seats match. Add a place such as front or middle.';list.append(more);}
}
function showFound(v,enter){
  if(!v)return;
  setSeatParam(v.id);
  const canEnter=!!(enter&&!v.closed&&renderer&&!transition);
  if(canEnter&&pov){selected=v;lookX=lookY=lookX2=lookY2=0;onSeatMoved(v);update();clearSearch();return;}
  if(canEnter){enterSeat(v);return;}
  if(pov&&!transition)$('continue').onclick();
  if(transition){selected=v;update();}
  else choose(v);
  if(v.closed)setSearch('Section '+v.sec+' is not on sale for this show.',[]);
}
function runSearch(q,opts){
  const link=opts&&opts.link;
  if(link){
    const id=String(q||'');
    if(byId.has(id)){const v=byId.get(id);showFound(v,true);return {matches:[v],status:v.closed?'closed':'one'};}
    const v=resolve(id);
    if(v&&(id===v.sec||id===v.id)){showFound(v,false);return {matches:[v],status:v.closed?'closed':'one'};}
  }
  let found;
  try{found=searchSeats(q);}catch(e){found={matches:[],status:'none'};}
  if(found.status==='empty'){setSearch('Type a section and place, such as 112 middle, or the standing pen.',[]);return found;}
  if(found.status==='none'){setSearch('No seat matches that. This map uses a section and a place, such as 112 middle, or the standing pen. It has no separate row letter or seat number.',[]);return found;}
  if(found.status==='ambiguous'){setSearch('Several seats match. Pick one.',found.matches);return found;}
  showFound(found.matches[0],found.status==='one');
  return found;
}
function submitSearch(){if($('qseat'))runSearch($('qseat').value,{});}
if($('qgo'))$('qgo').onclick=submitSearch;
if($('qseat'))$('qseat').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submitSearch();}});

const lvls=[['pen','Standing pen'],['100','Level 100'],['400','Level 400'],['600','Level 600']];
for(const [id,name] of lvls){const o=document.createElement('option');o.value=id;o.textContent=name;$('plvl').append(o);}
let syncing=false;
function levelOf(v){return v.standing?'pen':String(v.level);}
function placesFor(pen){return pen?['front','mid','back','north','south']:['front','mid','back'];}
function syncPicker(){
  syncing=true;
  const lvl=levelOf(selected);
  $('plvl').value=lvl;
  $('psec').innerHTML='';
  if(lvl==='pen'){
    const o=document.createElement('option');o.value='pen';o.textContent='Standing pen';$('psec').append(o);
    $('psec').value='pen';
  }else{
    for(const s of sections.filter(s=>String(s.level)===lvl)){const o=document.createElement('option');o.value=s.id;o.textContent=s.closed?`${s.id} · closed`:s.id;if(s.weather)o.textContent+=' · west';$('psec').append(o);}
    $('psec').value=selected.sec;
  }
  $('pplace').innerHTML='';
  for(const p of placesFor(lvl==='pen')){const o=document.createElement('option');o.value=p;o.textContent=PLACE_LABEL[p];$('pplace').append(o);}
  $('pplace').value=selected.place;
  syncing=false;
}
function pickFromControls(){
  const lvl=$('plvl').value,sec=$('psec').value,place=$('pplace').value;
  if(lvl==='pen')return byId.get('pen-'+place);
  return byId.get(`${sec}-${place}`);
}
$('plvl').onchange=()=>{
  if(syncing)return;
  const lvl=$('plvl').value;
  if(lvl==='pen'){choose(byId.get('pen-mid'));return;}
  const open=sections.filter(s=>String(s.level)===lvl&&s.sold);
  const s=open[Math.floor(open.length/2)]||sections.find(s=>String(s.level)===lvl);
  choose(byId.get(s.id+'-mid'));
};
$('psec').onchange=()=>{if(!syncing)choose(pickFromControls());};
$('pplace').onchange=()=>{if(!syncing)choose(pickFromControls());};

const legend=$('legend');
const legendRows=[
  ['100','Level 100',LEVEL_COLOR[100]],
  ['400','Level 400',LEVEL_COLOR[400]],
  ['600','Level 600',LEVEL_COLOR[600]],
  ['pen','Standing pen',0x3d7ec4],
  ['rose','Rose rows',0xe48ab0],
  ['violet','Violet rows',0x8b7fd6],
  ['green','Green rows',0x6fbf78],
  ['weather','West Zone',0x9ec8ea],
  ['closed','Closed',0x32383f]
];
for(const [id,name,color] of legendRows){
  const b=document.createElement('button');b.type='button';b.className='row';b.dataset.k=id;
  b.innerHTML=`<i style="background:#${color.toString(16).padStart(6,'0')}"></i>${name}`;
  b.onclick=()=>{filter=filter===id?null:id;legend.querySelectorAll('.row').forEach(r=>r.classList.toggle('dim',!!filter&&r.dataset.k!==filter));paint();};
  legend.append(b);
}
legend.querySelector('.head').onclick=()=>legend.classList.toggle('closed');
if(matchMedia('(max-width:768px)').matches)legend.classList.add('closed');

let paint=()=>{};
try{
  renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
}catch(e){
  $('fallback').style.display='block';
  $('continue').disabled=true;
  $('continue').textContent='WebGL unavailable';
}
update();

if(renderer){
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
renderer.setClearColor(0x07080b);
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.05;
renderer.outputColorSpace=THREE.SRGBColorSpace;
$('world').append(renderer.domElement);
scene=new THREE.Scene();
scene.fog=new THREE.Fog(0x07080b,80,900);
camera=new THREE.PerspectiveCamera(42,1,0.15,2400);
scene.add(new THREE.HemisphereLight(0xd5e2f0,0x1a140e,0.85));
const key=new THREE.DirectionalLight(0xffd2a8,1.15);key.position.set(90,70,30);scene.add(key);
const fill=new THREE.DirectionalLight(0x8aa4c8,0.35);fill.position.set(-70,40,-20);scene.add(fill);

const tmpC=new THREE.Color();
function mat(color,roughness=.86,metalness=0,extra={}){return new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});}
function basic(color,extra={}){return new THREE.MeshBasicMaterial({color,...extra});}
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}

const ground=new THREE.Mesh(new THREE.CircleGeometry(168,72),mat(0x121418,1));
ground.rotation.x=-Math.PI/2;ground.position.y=-0.15;scene.add(ground);
const field=new THREE.Mesh(new THREE.CircleGeometry(1,80),mat(0x1a221c,1));
field.rotation.x=-Math.PI/2;field.scale.set(84,56,1);field.position.y=0;scene.add(field);

function bowlColor(sec){
  if(sec.closed)return tmpC.copy(CLOSED);
  tmpC.set(LEVEL_COLOR[sec.level]);
  if(sec.weather)tmpC.lerp(WEATHER,.42);
  return tmpC;
}
function pushTri(arr,a,b,c){arr.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);}
function sectionGeo(sec){
  const a0=sec.a0-0.15,a1=sec.a1+0.15;
  const nA=8,nT=7,pos=[];
  const P=(i,j)=>pointOnTier(sec.level,a0+(a1-a0)*j/nA,i/nT);
  for(let i=0;i<nT;i++)for(let j=0;j<nA;j++){
    const p00=P(i,j),p10=P(i+1,j),p01=P(i,j+1),p11=P(i+1,j+1);
    pushTri(pos,p00,p10,p11);pushTri(pos,p00,p11,p01);
  }
  const drop=sec.level===100?1.4:sec.level===400?3.2:3.6;
  for(let j=0;j<nA;j++){
    const a=P(0,j),b=P(0,j+1);
    const a2={x:a.x,y:Math.max(0,a.y-drop),z:a.z},b2={x:b.x,y:Math.max(0,b.y-drop),z:b.z};
    pushTri(pos,a,b,b2);pushTri(pos,a,b2,a2);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.computeVertexNormals();
  return g;
}
for(const sec of sections){
  const mesh=new THREE.Mesh(sectionGeo(sec),mat(bowlColor(sec).getHex(),.9,0,{side:THREE.DoubleSide}));
  mesh.userData.sec=sec;
  scene.add(mesh);
  secMesh.set(sec.id,mesh);
}

const seatList=[];
for(const sec of sections){
  const rows=sec.level===100?11:sec.level===400?7:8;
  const a0=sec.a0-0.2,a1=sec.a1+0.2;
  for(let r=0;r<rows;r++){
    const t=(r+0.45)/rows;
    const p0=pointOnTier(sec.level,a0,t),p1=pointOnTier(sec.level,a1,t);
    const width=Math.hypot(p1.x-p0.x,p1.z-p0.z);
    const n=Math.max(2,Math.floor(width/0.5));
    for(let i=0;i<n;i++){
      const a=a0+(a1-a0)*(i+0.5)/n;
      const p=pointOnTier(sec.level,a,t);
      seatList.push({x:p.x,y:p.y,z:p.z,t,sec:sec.id,closed:sec.closed,level:sec.level,weather:sec.weather});
    }
  }
}
const cushion=new THREE.BoxGeometry(.42,.08,.4);cushion.translate(0,.28,0);
const back=new THREE.BoxGeometry(.42,.32,.07);back.translate(0,.5,.16);
const seatGeo=mergeGeometries([cushion,back]);
const seatMesh=new THREE.InstancedMesh(seatGeo,new THREE.MeshLambertMaterial({color:0xffffff}),seatList.length);
const dummy=new THREE.Object3D();
seatList.forEach((s,i)=>{dummy.position.set(s.x,s.y,s.z);dummy.lookAt(0,s.y,0);dummy.updateMatrix();seatMesh.setMatrixAt(i,dummy.matrix);});
seatMesh.instanceMatrix.needsUpdate=true;
seatMesh.computeBoundingSphere();
scene.add(seatMesh);

function penMat(hex,opacity){return new THREE.MeshStandardMaterial({color:hex,roughness:.95,transparent:true,opacity});}
const lightMat=penMat(0x3d7ec4,.62),darkMat=penMat(0x243e86,.82);
function penPlane(x0,x1,z0,z1,material,zone){
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(Math.max(.2,x1-x0),Math.max(.2,z1-z0)),material);
  mesh.rotation.x=-Math.PI/2;mesh.position.set((x0+x1)/2,zone==='dark'?0.07:0.04,(z0+z1)/2);
  mesh.userData.pen=zone;scene.add(mesh);penMeshes.push(mesh);return mesh;
}
penPlane(PEN.x0,PEN.darkX0,PEN.z0,PEN.z1,lightMat,'light');
penPlane(PEN.darkX0,PEN.x1,PEN.z0,PEN.z1,darkMat,'dark');
const rail=mat(0x8d949c,.4,.55);
function railBox(w,h,d,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),rail);m.position.set(x,y,z);scene.add(m);}
railBox(PEN.x1-PEN.x0,1.05,.12,(PEN.x0+PEN.x1)/2,.55,PEN.z1);
railBox(PEN.x1-PEN.x0,1.05,.12,(PEN.x0+PEN.x1)/2,.55,PEN.z0);
railBox(.12,1.05,PEN.z1-PEN.z0,PEN.x0,.55,(PEN.z0+PEN.z1)/2);

const deck=mat(0x101114,.7);const stageBlack=mat(0x0c0c0e,.6);
const deckW=STAGE.z1-STAGE.z0,deckD=STAGE.back-STAGE.front;
const deckMesh=new THREE.Mesh(new THREE.BoxGeometry(deckD,STAGE.h,deckW),deck);
deckMesh.position.set((STAGE.front+STAGE.back)/2,STAGE.h/2,0);scene.add(deckMesh);
const lip=new THREE.Mesh(new THREE.BoxGeometry(.18,.08,deckW),basic(0xffb15a,{toneMapped:false}));
lip.position.set(STAGE.front,STAGE.h,.0);scene.add(lip);

const ledTex=canvasTex(1024,512,(g,w,h)=>{
  const grd=g.createLinearGradient(0,0,w,h);
  grd.addColorStop(0,'#2a0c18');grd.addColorStop(.45,'#e07a3a');grd.addColorStop(1,'#f3d7a1');
  g.fillStyle=grd;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,.08)';
  for(let i=0;i<18;i++){g.beginPath();g.arc(Math.random()*w,Math.random()*h,30+Math.random()*90,0,7);g.fill();}
  g.fillStyle='rgba(0,0,0,.28)';for(let y=0;y<h;y+=3)g.fillRect(0,y,w,1);
  g.fillStyle='#fff8f0';g.textAlign='center';g.font='bold 86px Arial';g.fillText('BRUNO MARS',w/2,h*.46);
  g.font='bold 40px Arial';g.fillText('THE ROMANTIC TOUR',w/2,h*.62);
});
const led=new THREE.Mesh(new THREE.PlaneGeometry(STAGE.ledW,STAGE.ledH),new THREE.MeshBasicMaterial({map:ledTex,toneMapped:false}));
led.position.set(STAGE.ledX,STAGE.ledY,0);led.rotation.y=-Math.PI/2;scene.add(led);
const ledBack=new THREE.Mesh(new THREE.BoxGeometry(.4,STAGE.ledH+.6,STAGE.ledW+.6),stageBlack);
ledBack.position.set(STAGE.ledX+.3,STAGE.ledY,0);scene.add(ledBack);
for(const side of [-1,1]){
  const wing=new THREE.Mesh(new THREE.PlaneGeometry(8,6.5),new THREE.MeshBasicMaterial({map:ledTex,toneMapped:false}));
  wing.position.set(STAGE.front+6,5.2,side*(STAGE.z1-1));
  wing.rotation.y=side*-0.7;scene.add(wing);
}

const towerMat=mat(0x1a1c22,.55,.35);
for(const t of TOWERS){
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.35,.5,t.h,8),towerMat);
  pole.position.set(t.x,t.h/2,t.z);scene.add(pole);
  for(let k=0;k<4;k++){
    const sp=new THREE.Mesh(new THREE.BoxGeometry(1.5,.7,1.1),mat(0x111216,.6));
    sp.position.set(t.x,t.h-1.2-k*.8,t.z);scene.add(sp);
  }
}
const foh=new THREE.Mesh(new THREE.BoxGeometry(FOH.hx*2,FOH.h,FOH.hz*2),stageBlack);
foh.position.set(FOH.x,FOH.h/2,FOH.z);scene.add(foh);
const fohRoof=new THREE.Mesh(new THREE.BoxGeometry(FOH.hx*2+1.2,.12,FOH.hz*2+1),mat(0x2a2e34,.8));
fohRoof.position.set(FOH.x,FOH.h,FOH.z);scene.add(fohRoof);

const crowd=[];
for(let i=0;i<520;i++){
  const x=PEN.x0+2+Math.random()*(PEN.x1-PEN.x0-4);
  const z=PEN.z0+1.2+Math.random()*(PEN.z1-PEN.z0-2.4);
  if(Math.abs(x-FOH.x)<FOH.hx+0.8&&Math.abs(z-FOH.z)<FOH.hz+0.8)continue;
  if(TOWERS.some(t=>Math.hypot(x-t.x,z-t.z)<t.r+0.8))continue;
  crowd.push({x,z,h:1.5+Math.random()*.28});
}
const body=new THREE.CylinderGeometry(.16,.2,.9,6);body.translate(0,.45,0);
const head=new THREE.SphereGeometry(.11,6,5);head.translate(0,1.02,0);
const person=mergeGeometries([body,head]);
const crowdMesh=new THREE.InstancedMesh(person,new THREE.MeshLambertMaterial({color:0xffffff}),crowd.length);
const palette=[0x1c1d24,0x2c2a33,0x3a3342,0x17181c,0x4a4250];
crowd.forEach((p,i)=>{
  dummy.position.set(p.x,0,p.z);dummy.scale.set(1,p.h/1.15,1);dummy.rotation.set(0,0,0);dummy.updateMatrix();
  crowdMesh.setMatrixAt(i,dummy.matrix);crowdMesh.setColorAt(i,tmpC.set(palette[i%palette.length]));
});
scene.add(crowdMesh);
function placeCrowd(hide){
  crowd.forEach((p,i)=>{
    const near=hide&&Math.hypot(p.x-hide.x,p.z-hide.z)<0.7;
    dummy.position.set(p.x,0,p.z);dummy.rotation.set(0,0,0);dummy.scale.set(near?0:1,near?0:p.h/1.15,near?0:1);dummy.updateMatrix();
    crowdMesh.setMatrixAt(i,dummy.matrix);
  });
  crowdMesh.instanceMatrix.needsUpdate=true;
}
onSeatMoved=v=>{if(v&&v.standing)placeCrowd(v);else placeCrowd(null);paint();};

const shell=new THREE.Group();scene.add(shell);
{const pos=[],nA=90,nR=24,R=DOME.radius,c0=DOME.centerY;
  const vert=(ia,ir)=>{const a=ia/nA*Math.PI*2,r=18+(DOME.ringR-18)*(ir/nR),y=c0+Math.sqrt(Math.max(0,R*R-r*r));return {x:Math.cos(a)*r,y,z:-Math.sin(a)*r};};
  for(let ir=0;ir<nR;ir++)for(let ia=0;ia<nA;ia++){
    const a=vert(ia,ir),b=vert(ia+1,ir),c=vert(ia,ir+1),d=vert(ia+1,ir+1);
    const mid={x:(a.x+b.x+c.x)/3,y:(a.y+b.y+c.y)/3};
    if(mid.x<-88&&mid.y<46)continue;
    pushTri(pos,a,c,b);pushTri(pos,b,c,d);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  shell.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x232830,roughness:.72,metalness:.28,side:THREE.DoubleSide})));
}
const truss=mat(0x9aa3ad,.45,.65);
for(const z of [-8,0,8]){const b=new THREE.Mesh(new THREE.BoxGeometry(28,.35,.35),truss);b.position.set(STAGE.front-6,16,z);scene.add(b);}
const beamGeo=new THREE.CylinderGeometry(.08,1.1,1,10,1,true);beamGeo.translate(0,-.5,0);
const beams=[];
for(let i=-3;i<=3;i++){
  const m=new THREE.Mesh(beamGeo,new THREE.MeshBasicMaterial({color:i%2?0xffb15a:0xfff1d2,transparent:true,opacity:.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false}));
  m.position.set(STAGE.front-4,16,i*3.2);scene.add(m);beams.push(m);
}

function labelSprite(text,color='#f4f7f6'){
  const c=document.createElement('canvas');c.width=160;c.height=64;const g=c.getContext('2d');
  g.fillStyle='rgba(10,12,15,.72)';g.beginPath();g.roundRect(2,10,156,44,12);g.fill();
  g.fillStyle=color;g.font='bold 28px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,80,33);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true,toneMapped:false}));
  s.renderOrder=4;return s;
}
const labelGroup=new THREE.Group();scene.add(labelGroup);
for(const sec of sections){
  const p=pointOnTier(sec.level,sec.ang,.78);
  const sp=labelSprite(sec.closed?sec.id:' '+sec.id,sec.closed?'#8b9398':'#f4f7f6');
  sp.position.set(p.x,p.y+2.4,p.z);sp.scale.set(10,4,1);labelGroup.add(sp);
}
const stageTag=labelSprite('STAGE','#ffd7b0');stageTag.position.set(STAGE.front-6,6,0);stageTag.scale.set(16,6.4,1);labelGroup.add(stageTag);
const exitPost=mat(0x9fd4ff,.45,.15);
for(const e of EXITS){
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,2.4,8),exitPost);
  post.position.set(e.x,e.y+1.2,e.z);scene.add(post);
  const sp=labelSprite('Exit '+e.id,'#d7ecff');
  sp.position.set(e.x,e.y+3.4,e.z);sp.scale.set(12,4.8,1);labelGroup.add(sp);
}
const westTag=labelSprite('WEST ZONE','#d7ecff');westTag.position.set(-62,14,0);westTag.scale.set(18,7,1);labelGroup.add(westTag);
const penTag=labelSprite('STANDING');penTag.position.set(8,3.4,0);penTag.scale.set(14,5.6,1);labelGroup.add(penTag);

const pin=new THREE.Mesh(new THREE.ConeGeometry(.7,1.8,12),basic(0xc3ffd0,{toneMapped:false}));
pin.rotation.x=Math.PI;scene.add(pin);

function dimmed(sec){
  if(!filter)return false;
  if(filter==='pen')return true;
  if(filter==='weather')return !sec.weather;
  if(filter==='closed')return !sec.closed;
  if(BANDS[filter])return !(BAND_OF[sec.id]&&Object.values(BAND_OF[sec.id]).includes(filter));
  return String(sec.level)!==filter;
}
function seatBand(s){
  const row=BAND_OF[s.sec];if(!row)return null;
  const place=s.t<0.4?'front':s.t<0.72?'mid':'back';
  const b=row[place];
  return b&&b!=='seated'?b:null;
}
paint=()=>{
  const povish=progress>.45&&pov;
  const selSec=selected.standing?null:selected.sec;
  for(let i=0;i<seatList.length;i++){
    const s=seatList[i];
    if(povish)tmpC.copy(s.closed?DIM:VENUE);
    else if(s.closed)tmpC.copy(DIM);
    else{const band=seatBand(s);if(band)tmpC.set(BANDS[band].color);else tmpC.set(LEVEL_COLOR[s.level]);if(s.weather)tmpC.lerp(WEATHER,.28);if(dimmed(sections.find(x=>x.id===s.sec)))tmpC.lerp(DIM,.78);if(s.sec===selSec)tmpC.lerp(SEL,.45);}
    seatMesh.setColorAt(i,tmpC);
  }
  seatMesh.instanceColor.needsUpdate=true;
  for(const sec of sections){
    const mesh=secMesh.get(sec.id);
    if(povish)mesh.material.color.copy(sec.closed?DIM:new THREE.Color(0x4a3034));
    else{
      bowlColor(sec);
      if(dimmed(sec))tmpC.lerp(DIM,.75);
      if(!sec.closed&&sec.id===selSec)tmpC.lerp(SEL,.45);
      mesh.material.color.copy(tmpC);
    }
  }
  const showPen=!filter||filter==='pen';
  lightMat.opacity=showPen?.62:.12;darkMat.opacity=showPen?.84:.14;
  const darkOn=selected.standing&&selected.dark;
  const lightOn=selected.standing&&!selected.dark;
  darkMat.color.set(darkOn?0xc3ffd0:0x243e86);
  lightMat.color.set(lightOn?0xc3ffd0:0x3d7ec4);
};

function leaveView(){
  pov=false;split=false;
  document.body.classList.remove('pov','split');
  $('split-tags').hidden=true;
  $('mode-label').textContent='01 / PICK YOUR SEAT';
  $('continue').textContent=selected.closed?'Not on sale':'View from here ↗';
  placeCrowd(null);
}
$('continue').onclick=()=>{
  if(transition)return;
  if(!pov&&selected.closed)return;
  lookX=lookY=lookX2=lookY2=0;povFov=null;
  if(pov){leaveView();paint();transition={from:progress,to:0,start:performance.now(),duration:reduced.matches?1:1800};return;}
  pov=true;document.body.classList.add('pov');
  $('mode-label').textContent='02 / YOUR VIEW';
  $('continue').textContent='← Back to map';
  $('tip').style.display='none';
  if(selected.standing)placeCrowd(selected);else placeCrowd(null);
  paint();
  transition={from:progress,to:1,start:performance.now(),duration:reduced.matches?1:2300};
};
$('pin').onclick=()=>{if(selected.closed||pov)return;pinned=selected;update();};
$('side').onclick=()=>{
  if(!pinned||pinned.id===selected.id||selected.closed||transition)return;
  split=true;lookX=lookY=lookX2=lookY2=0;
  if(!pov){pov=true;document.body.classList.add('pov');transition={from:progress,to:1,start:performance.now(),duration:reduced.matches?1:1800};}
  document.body.classList.add('split');
  $('split-tags').hidden=false;
  $('mode-label').textContent='02 / SIDE BY SIDE';
  $('continue').textContent='← Back to map';
  const a=info(selected),b=info(pinned);
  $('tag-a').textContent=`A · ${a.name}, ${a.place} · ${a.distance} m · eye ${a.eye} m`;
  $('tag-b').textContent=`B · ${b.name}, ${b.place} · ${b.distance} m · eye ${b.eye} m`;
  paint();
};

const mapFog=new THREE.Color(0x07080b),skyFog=new THREE.Color(0x243044);
let width=0,height=0;
function resize(){width=innerWidth;height=innerHeight;renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
let drag=null,lastDrag=0;const pointers=new Map();let pinch=null;
const el=renderer.domElement;el.style.touchAction='none';
el.addEventListener('pointerdown',e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const [a,b]=[...pointers.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:orbit.zoom};}if(transition)return;drag={x:e.clientX,y:e.clientY,moved:0};el.setPointerCapture(e.pointerId);});
el.addEventListener('pointermove',e=>{
  if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&pointers.size===2&&!pov){const [a,b]=[...pointers.values()];orbit.zoom=THREE.MathUtils.clamp(pinch.z*pinch.d/Math.max(24,Math.hypot(a.x-b.x,a.y-b.y)),.55,1.7);if(drag)drag.moved=99;return;}
  if(!drag){hover(e);return;}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;
  if(pov){
    const portrait=innerWidth<innerHeight;
    const first=split?(portrait?e.clientY<innerHeight/2:e.clientX<innerWidth/2):true;
    if(first){lookX=THREE.MathUtils.clamp(lookX-dx*.004,-2.2,2.2);lookY=THREE.MathUtils.clamp(lookY-dy*.003,-.7,.9);}
    else{lookX2=THREE.MathUtils.clamp(lookX2-dx*.004,-2.2,2.2);lookY2=THREE.MathUtils.clamp(lookY2-dy*.003,-.7,.9);}
  }
  else{orbit.theta-=dx*.005;orbit.phi=THREE.MathUtils.clamp(orbit.phi-dy*.004,.25,1.35);}
});
el.addEventListener('pointerup',e=>{pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;lastDrag=drag?drag.moved:0;drag=null;});
el.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);pinch=null;drag=null;});
el.addEventListener('wheel',e=>{e.preventDefault();if(pov){povFov=THREE.MathUtils.clamp((povFov||camera.fov)*Math.exp(e.deltaY*.001),28,90);return;}orbit.zoom=THREE.MathUtils.clamp(orbit.zoom*Math.exp(e.deltaY*.001),.55,1.7);},{passive:false});
const raycaster=new THREE.Raycaster(),ndc=new THREE.Vector2();
function nearestSeat(sec,point){
  let best=null,bd=1e9;
  for(const place of ['front','mid','back']){const v=byId.get(sec.id+'-'+place);const d=Math.hypot(v.x-point.x,v.z-point.z);if(d<bd){bd=d;best=v;}}
  return best;
}
function nearestPen(point){
  let best=null,bd=1e9;
  for(const v of views)if(v.standing){const d=Math.hypot(v.x-point.x,v.z-point.z);if(d<bd){bd=d;best=v;}}
  return best;
}
function pick(e){
  const rect=el.getBoundingClientRect();
  ndc.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);
  raycaster.setFromCamera(ndc,camera);
  const hits=raycaster.intersectObjects([...secMesh.values(),...penMeshes],false);
  const h=hits[0];if(!h)return null;
  if(h.object.userData.pen)return nearestPen(h.point);
  return nearestSeat(h.object.userData.sec,h.point);
}
let hoverT=0;
function hover(e){
  if(pov||transition||e.pointerType==='touch')return;
  const now=performance.now();if(now-hoverT<70)return;hoverT=now;
  const v=pick(e),tip=$('tip');
  if(!v){tip.style.display='none';el.style.cursor='';return;}
  const m=info(v);
  tip.style.display='block';tip.style.left=(e.clientX+14)+'px';tip.style.top=(e.clientY+12)+'px';
  tip.textContent=`${m.name} · ${m.place} · ≈ ${m.distance} m · ${viewLine(m)}`;
  el.style.cursor=v.closed?'default':'pointer';
}
el.addEventListener('pointerleave',()=>{$('tip').style.display='none';});
el.addEventListener('click',e=>{if(!pov&&!transition&&lastDrag<6){const v=pick(e);if(v)choose(v);}});
el.addEventListener('dblclick',e=>{e.preventDefault();if(transition)return;if(pov){lookX=lookY=0;povFov=null;return;}if(lastDrag<6){const v=pick(e);if(v)enterSeat(v);}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&pov&&!transition)$('continue').click();});

const center=new THREE.Vector3(6,0,0);
const startPos=new THREE.Vector3(),endPos=new THREE.Vector3(),target=new THREE.Vector3(),povTarget=new THREE.Vector3();
const look=new THREE.Vector3(...LOOK);
function frame(now){
  requestAnimationFrame(frame);
  if(transition){
    const t=Math.min(1,(now-transition.start)/transition.duration);
    const before=progress;
    progress=THREE.MathUtils.lerp(transition.from,transition.to,smooth(t));
    if((before-.45)*(progress-.45)<=0)paint();
    if(t===1){transition=null;paint();}
  }
  const p=progress,portrait=width/height<1,Rd=(portrait?620:460)*orbit.zoom;
  camera.setViewOffset(width,height,0,(1-p)*height*(portrait?.1:-.02),width,height);
  startPos.set(center.x+Rd*Math.sin(orbit.phi)*Math.sin(orbit.theta),8+Rd*Math.cos(orbit.phi),center.z+Rd*Math.sin(orbit.phi)*Math.cos(orbit.theta));
  scene.fog.near=THREE.MathUtils.lerp(Rd*.35,28,p);
  scene.fog.far=THREE.MathUtils.lerp(Rd*2.4,260,p);
  scene.fog.color.copy(mapFog).lerp(skyFog,p);
  renderer.setClearColor(scene.fog.color);
  const eye=eyeOf(selected);
  endPos.set(eye[0],eye[1],eye[2]);
  camera.position.lerpVectors(startPos,endPos,p);
  camera.position.y+=Math.sin(p*Math.PI)*(portrait?8:14);
  const dx=look.x-eye[0],dy=look.y-eye[1],dz=look.z-eye[2];
  const flat=Math.hypot(dx,dz)||.001;
  const baseYaw=Math.atan2(dx,dz),basePitch=Math.atan2(dy,flat);
  const yaw=baseYaw+lookX,pitch=basePitch+lookY;
  povTarget.set(eye[0]+Math.sin(yaw)*Math.cos(pitch)*30,eye[1]+Math.sin(pitch)*30,eye[2]+Math.cos(yaw)*Math.cos(pitch)*30);
  target.lerpVectors(center,povTarget,p);
  camera.up.set(0,1,0);camera.lookAt(target);
  camera.fov=THREE.MathUtils.lerp(portrait?50:36,povFov||(portrait?78:58),p);
  camera.updateProjectionMatrix();
  shell.visible=p>.4||split;labelGroup.visible=p<.32&&!split;
  pin.visible=p<.55&&!split;
  pin.position.set(selected.x,(selected.y||0)+3.1+Math.sin(now/300)*.25,selected.z);
  beams.forEach((b,i)=>{const t=now/900+i;b.scale.y=16+Math.sin(t)*4;b.rotation.z=Math.sin(t*.8)*.35;});
  if(split&&pinned&&p>.82){
    renderer.setScissorTest(true);
    const horiz=width>=height;
    const panes=horiz?[[0,0,width/2,height,selected,lookX,lookY],[width/2,0,width/2,height,pinned,lookX2,lookY2]]:[[0,height/2,width,height/2,selected,lookX,lookY],[0,0,width,height/2,pinned,lookX2,lookY2]];
    for(const [x,y,w,h,v,lx,ly] of panes){
      renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);
      const eye=eyeOf(v);
      camera.position.set(eye[0],eye[1],eye[2]);
      const dx=look.x-eye[0],dy=look.y-eye[1],dz=look.z-eye[2],flat=Math.hypot(dx,dz)||.001;
      const yaw=Math.atan2(dx,dz)+lx,pitch=Math.atan2(dy,flat)+ly;
      camera.up.set(0,1,0);
      camera.lookAt(eye[0]+Math.sin(yaw)*Math.cos(pitch)*30,eye[1]+Math.sin(pitch)*30,eye[2]+Math.cos(yaw)*Math.cos(pitch)*30);
      camera.aspect=w/Math.max(1,h);camera.fov=w/h<1?70:56;camera.updateProjectionMatrix();
      renderer.render(scene,camera);
    }
    renderer.setScissorTest(false);renderer.setViewport(0,0,width,height);
  }else renderer.render(scene,camera);
}
requestAnimationFrame(frame);
paint();

window.__seatscope={
  count:views.length,
  choose:id=>{const v=resolve(id);if(v)choose(v);},
  enter:id=>{const v=resolve(id);if(v)enterSeat(v);},
  back:()=>{if(pov)$('continue').onclick();},
  look:(x,y=0)=>{lookX=x;lookY=y;},
  orbit:(theta,phi,zoom)=>Object.assign(orbit,{theta,phi,zoom}),
  pin:()=>{if(!selected.closed){pinned=selected;update();}},
  side:()=>{$('side').onclick();},
  getState:()=>({selected:selected.id,pinned:pinned&&pinned.id,split,pov,progress,closed:!!selected.closed,transitioning:!!transition,exits:closestExits(selected).map(e=>e.id)}),
  search:(q,opts)=>runSearch(q,opts)
};
}else{
window.__seatscope={
  count:views.length,
  choose:id=>{const v=resolve(id);if(v){selected=v;update();}},
  enter(){},
  back(){},
  look(){},
  orbit(){},
  getState:()=>({selected:selected.id,pov:false,progress:0,closed:!!selected.closed,transitioning:false,exits:closestExits(selected).map(e=>e.id)}),
  search:(q,opts)=>runSearch(q,opts)
};
}
