// Seatwise · Study 07 — Singapore National Stadium, Bruno Mars · The Romantic Tour
// 13, 14, 17 and 18 April 2027, 8pm (no shows on 15 or 16 April). Unofficial, approximate.
//
// Bowl size follows published figures: 55,000 seats, three tiers, a 310 m dome rising about
// 85 m from the pitch, ring beam about 9 m up. Tier radii are indicative.
// Plan angles: 0° is east, 90° is south, 180° is west.
// Section order matches the Ticketmaster seat map for this show: the rectangular end stage
// sits at the east end, the West Zone (101 to 106 and 145 to 150) is the far end, and the
// east blocks around 125 are behind the stage and not sold.
// Plan scale (sx, sz) is a calibration so far end and side distances sit near published
// sightline studies of this bowl. It is not a survey.
// Concert bowl omits 108, 118, 133 and 143, and the upper tiers do not wrap the far west
// (no 401 to 404) or the short ends at the top (no 601 to 605 or 621 to 630).
// x is east, z is north, y is up, metres, origin at the middle of the field.

const TIERS={
  100:{level:100,name:'Level 100',inner:[91.5,61,5.2,2.15],outer:[117,85,12.15,2.2],rows:30},
  400:{level:400,name:'Level 400',inner:[110,90,20.6,2.5],outer:[130.5,109.4,27.8,2.5],rows:13},
  600:{level:600,name:'Level 600',inner:[117,97.5,30.2,2.4],outer:[137,117.5,35.15,2.4],rows:18}
};
// Compress the long axis. The lower tier is wider across the field so side seats sit near
// 50 m; the upper tiers stay narrower so the last row fits under the dome.
const PLAN={sx:0.78,sz:{100:1.2,400:1.05,600:0.96}};
// [id, startDeg, endDeg] with startDeg > endDeg (numbers increase counter clockwise from the west).
const ANGLES={
  100:[
    ['101',176.8,171.92],['102',171.92,167.03],['103',167.03,162.15],['104',162.15,157.27],['105',157.27,152.38],['106',152.38,147.5],
    ['107A',147.5,140.9],['107B',140.9,132.2],
    ['109',132.2,123.2],['110',123.2,115.1],['111',115.1,105.3],['112',105.3,95.05],['113',95.05,84.95],
    ['114',84.95,74.8],['115',74.8,65],['116',65,56.8],['117',56.8,47.8],
    ['119A',47.8,39.1],['119B',39.1,33.5],
    ['120',33.5,28.38],['121',28.38,23.27],['122',23.27,18.15],['123',18.15,13.03],['124',13.03,7.92],['125',7.92,2.8],
    ['126',-2.8,-7.92],['127',-7.92,-13.03],['128',-13.03,-18.15],['129',-18.15,-23.27],['130',-23.27,-28.38],['131',-28.38,-33.5],
    ['132A',-33.5,-39.5],['132B',-39.5,-47.4],
    ['134',-47.4,-57.2],['135',-57.2,-65.3],['136',-65.3,-74.9],['137',-74.9,-85],['138',-85,-95.05],
    ['139',-95.05,-105.2],['140',-105.2,-114.9],['141',-114.9,-122.9],['142',-122.9,-132.6],
    ['144A',-132.6,-139.5],['144B',-139.5,-146],
    ['145',-146,-151.13],['146',-151.13,-156.27],['147',-156.27,-161.4],['148',-161.4,-166.53],['149',-166.53,-171.67],['150',-171.67,-176.8]
  ],
  400:[
    ['405',152.8,146.7],['406',146.7,140.3],['407',140.3,133.6],['408',133.6,126.8],['409',126.8,119.7],
    ['410',119.7,111.85],['411',111.85,103.35],['412',103.35,94.5],['413',94.5,85.55],['414',85.55,76.75],
    ['415',76.75,68.25],['416',68.25,60.4],['417',60.4,53.25],['418',53.25,46.4],['419',46.4,39.6],
    ['420',39.6,33],['421',33,26.4],['422',26.4,19.8],['423',19.8,13.2],['424',13.2,6.6],['425',6.6,0],
    ['426',0,-6.6],['427',-6.6,-13.2],['428',-13.2,-19.8],['429',-19.8,-26.4],['430',-26.4,-33],['431',-33,-39.6],
    ['432',-39.6,-46.55],['433',-46.55,-53.35],['434',-53.35,-60.5],['435',-60.5,-68.3],['436',-68.3,-76.75],
    ['437',-76.75,-85.55],['438',-85.55,-94.5],['439',-94.5,-103.3],['440',-103.3,-111.75],['441',-111.75,-119.6],
    ['442',-119.6,-126.65],['443',-126.65,-133.4],['444',-133.4,-140.15],['445',-140.15,-146.5],['446',-146.5,-152.7]
  ],
  600:[
    ['606',145.8,140.6],['607',140.6,133.12],['608',133.12,125.7],['609',125.7,117.97],['610',117.97,110.24],
    ['611',110.24,102.37],['612',102.37,94.08],['613',94.08,85.91],['614',85.91,77.84],['615',77.84,69.87],
    ['616',69.87,62.31],['617',62.31,54.86],['618',54.86,47.56],['619',47.56,40.51],['620',40.51,35.4],
    ['631',-35.4,-40.51],['632',-40.51,-47.56],['633',-47.56,-54.86],['634',-54.86,-62.31],['635',-62.31,-69.87],
    ['636',-69.87,-77.84],['637',-77.84,-85.91],['638',-85.91,-94.08],['639',-94.08,-102.37],['640',-102.37,-110.24],
    ['641',-110.24,-117.97],['642',-117.97,-125.7],['643',-125.7,-133.12],['644',-133.12,-140.6],['645',-140.6,-145.8]
  ]
};
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>String(a+i));
const SOLD={
  100:new Set([...range(101,106),'107A','107B',...range(109,117),...range(134,142),'144A','144B',...range(145,150)]),
  400:new Set([...range(405,416),...range(435,446)]),
  600:new Set([...range(606,616),...range(635,645)])
};
// West end blocks marked open to the weather on concert seat maps.
const WEATHER=new Set([...range(101,106),...range(145,150),'405','446']);
const PLACES={front:0.22,mid:0.55,back:0.9};
const PLACE_LABEL={front:'Front',mid:'Middle',back:'Back',north:'North',south:'South'};
const EYE={seat:1.15,stand:1.62};
const PRICE={min:148,max:588};
const DOME={diameter:310,rise:85,ringY:9,ringR:155};
// Sphere through the apex and the ring beam.
DOME.centerY=(DOME.ringY*DOME.ringY+DOME.ringR*DOME.ringR-DOME.rise*DOME.rise)/(2*(DOME.ringY-DOME.rise));
DOME.radius=DOME.rise-DOME.centerY;

const STAGE={
  front:50,back:68,z0:-24,z1:24,h:1.8,
  ledX:64.5,ledW:42,ledH:9.5,ledY:8.2
};
const LOOK=[STAGE.ledX-2,STAGE.ledY,0];
// One pen. The darker block is the front of that same pen, drawn as on the seat map.
// Priority Standing is earlier entry, not a second area.
const PEN={x0:-28,x1:46,z0:-24,z1:24,darkX0:20};
const FOH={x:0,z:0,hx:3.4,hz:6.5,h:2.3};
const TOWERS=[
  {id:'near north',x:14,z:12,h:8.2,r:1.6},
  {id:'near south',x:14,z:-12,h:8.2,r:1.6},
  {id:'far north',x:-12,z:12,h:8.2,r:1.6},
  {id:'far south',x:-12,z:-12,h:8.2,r:1.6}
];
// Coloured partial rows on the Ticketmaster map, nearest the stage. Names are bands, not prices.
const BANDS={
  rose:{name:'Rose rows',color:'#e48ab0'},
  violet:{name:'Violet rows',color:'#8b7fd6'},
  green:{name:'Green rows',color:'#6fbf78'},
  seated:{name:'Seated',color:''}
};
const BAND_OF={
  '115':{front:'rose',mid:'violet',back:'seated'},
  '116':{front:'rose',mid:'violet',back:'green'},
  '117':{front:'rose',mid:'violet',back:'green'},
  '134':{front:'rose',mid:'violet',back:'green'},
  '135':{front:'rose',mid:'violet',back:'green'},
  '136':{front:'rose',mid:'violet',back:'seated'}
};
function bandOf(secId,place){
  const row=BAND_OF[secId];
  return row&&row[place]&&row[place]!=='seated'?row[place]:null;
}

function contour(a,b,n,ang){
  const c=Math.cos(ang),s=Math.sin(ang);
  const p=Math.pow(Math.abs(c)/a,n)+Math.pow(Math.abs(s)/b,n);
  const k=Math.pow(p,-1/n);
  return {x:k*c,z:-k*s};
}
function domeY(x,z){
  const r2=x*x+z*z;
  if(r2>=DOME.radius*DOME.radius)return null;
  return DOME.centerY+Math.sqrt(DOME.radius*DOME.radius-r2);
}
// Upper tier steps down toward the ends so the last row stays under the dome.
function depthScale(level,angDeg){
  if(level!==600)return 1;
  const side=Math.abs(Math.sin(angDeg*Math.PI/180));
  return 0.62+0.38*Math.pow(side,0.85);
}
function pointOnTier(level,angDeg,t){
  const tier=TIERS[level];
  const tt=Math.max(0,Math.min(1,t))*depthScale(level,angDeg);
  const a=tier.inner[0]+(tier.outer[0]-tier.inner[0])*tt;
  const b=tier.inner[1]+(tier.outer[1]-tier.inner[1])*tt;
  const n=tier.inner[3]+(tier.outer[3]-tier.inner[3])*tt;
  const y=tier.inner[2]+(tier.outer[2]-tier.inner[2])*tt;
  const p=contour(a,b,n,angDeg*Math.PI/180);
  return {x:p.x*PLAN.sx,y,z:p.z*PLAN.sz[level],t:tt};
}

const sections=[];
for(const level of [100,400,600]){
  for(const [id,a0,a1] of ANGLES[level]){
    sections.push({
      id,level,a0,a1,
      ang:(a0+a1)/2,
      sold:SOLD[level].has(id),
      closed:!SOLD[level].has(id),
      weather:WEATHER.has(id),
      name:'Section '+id
    });
  }
}
const secById=new Map(sections.map(s=>[s.id,s]));

function seatPoint(sec,place){
  const p=pointOnTier(sec.level,sec.ang,PLACES[place]);
  return {
    id:sec.id+'-'+place,sec:sec.id,level:sec.level,place,kind:'seat',
    x:p.x,y:p.y,z:p.z,ang:sec.ang,
    sold:sec.sold,closed:sec.closed,weather:sec.weather,
    band:bandOf(sec.id,place),
    name:sec.name
  };
}
const views=[];
for(const sec of sections)for(const place of ['front','mid','back'])views.push(seatPoint(sec,place));

const penSpots=[
  {id:'pen-front',place:'front',x:36,z:0},
  {id:'pen-mid',place:'mid',x:10,z:0},
  {id:'pen-back',place:'back',x:-14,z:0},
  {id:'pen-north',place:'north',x:12,z:16},
  {id:'pen-south',place:'south',x:12,z:-16}
];
const ZONE_NAME={pen:'Standing pen'};
for(const s of penSpots){
  views.push({
    id:s.id,sec:'pen',level:0,place:s.place,kind:'pen',zone:'pen',
    x:s.x,y:0,z:s.z,ang:0,dark:s.x>=PEN.darkX0,
    sold:true,closed:false,weather:false,standing:true,band:null,
    name:'Standing pen'
  });
}
const byId=new Map(views.map(v=>[v.id,v]));

function eyeOf(v){return [v.x,(v.y||0)+(v.standing?EYE.stand:EYE.seat),v.z];}
function stageDistance(v){
  const e=eyeOf(v);
  const z=Math.max(STAGE.z0,Math.min(STAGE.z1,e[2]));
  return Math.hypot(e[0]-STAGE.front,e[2]-z);
}
function nearSegment(ax,az,bx,bz,cx,cz,radius){
  const abx=bx-ax,abz=bz-az,den=abx*abx+abz*abz||1;
  const t=Math.max(0,Math.min(1,((cx-ax)*abx+(cz-az)*abz)/den));
  if(t<0.08||t>0.92)return false;
  const dx=ax+abx*t-cx,dz=az+abz*t-cz;
  return dx*dx+dz*dz<radius*radius;
}
function obstructions(v){
  const e=eyeOf(v),tx=LOOK[0],tz=LOOK[2];
  const towers=TOWERS.some(t=>nearSegment(e[0],e[2],tx,tz,t.x,t.z,t.r+1.3));
  const foh=nearSegment(e[0],e[2],tx,tz,FOH.x,FOH.z,Math.max(FOH.hx,FOH.hz)*0.72);
  return {tower:towers,foh};
}
function viewKind(v){
  if(v.closed)return 'Closed';
  if(v.standing)return 'Standing';
  const e=eyeOf(v);
  if(e[0]>STAGE.back-2)return 'Behind the stage';
  const dx=LOOK[0]-e[0],dz=LOOK[2]-e[2];
  const ang=Math.abs(Math.atan2(dz,dx))*180/Math.PI;
  if(ang<24)return 'Head on';
  if(ang<36)return 'Angled';
  return 'Side';
}
function info(v){
  const block=obstructions(v);
  const notes=[];
  if(v.weather)notes.push('West Zone, open to the weather');
  if(block.tower)notes.push('A delay tower may block part of this view');
  if(block.foh)notes.push('The FOH desk may block part of this view');
  if(v.closed)notes.push('Not on sale for this show');
  const exits=closestExits(v);
  return {
    id:v.id,name:v.name,place:PLACE_LABEL[v.place],
    level:v.standing?'Standing pen':TIERS[v.level].name,
    distance:Math.round(stageDistance(v)),
    kind:viewKind(v),
    weather:!!v.weather,closed:!!v.closed,standing:!!v.standing,
    band:v.band?BANDS[v.band].name:'',
    eye:Math.round(eyeOf(v)[1]*10)/10,
    block,notes,exits,
    priceMin:PRICE.min,priceMax:PRICE.max
  };
}
// Vomitories already implied by this Ticketmaster bowl: numbering gaps are tunnels, not sections
// (108, 118, 133, 143 on Level 100; 401 and 404 where Level 400 does not wrap the west;
// 601 and 605 where Level 600 does not wrap the west; 621 and 630 where Level 600 stops
// at the east end). Each exit sits on the boundary angle of the flanking section in ANGLES,
// at the outer edge of that tier (the concourse side). The standing pen uses the inner mouth
// of the Level 100 tunnels. These are not surveyed doorway coordinates, and no exit is added
// between sections the map draws as continuous.
function flankAngle(level,secId,edge){
  const row=ANGLES[level].find(([id])=>id===secId);
  if(!row)throw new Error('missing flank '+level+' '+secId);
  return edge==='end'?row[2]:row[1];
}
function tunnelExit(level,id,secId,edge){
  const ang=flankAngle(level,secId,edge);
  const outer=pointOnTier(level,ang,1),inner=pointOnTier(level,ang,0);
  return {
    id,name:'Exit '+id,level,ang,
    x:outer.x,y:outer.y,z:outer.z,
    mouthX:inner.x,mouthY:inner.y,mouthZ:inner.z
  };
}
const EXITS=[
  tunnelExit(100,'108','107B','end'),
  tunnelExit(100,'118','117','end'),
  tunnelExit(100,'133','132B','end'),
  tunnelExit(100,'143','142','end'),
  tunnelExit(400,'401','446','end'),
  tunnelExit(400,'404','405','start'),
  tunnelExit(600,'601','645','end'),
  tunnelExit(600,'605','606','start'),
  tunnelExit(600,'621','620','end'),
  tunnelExit(600,'630','631','start')
];
function closestExits(v,limit=2){
  if(!v)return [];
  const level=v.standing?100:v.level;
  const mouth=!!v.standing;
  return EXITS.filter(e=>e.level===level).map(e=>{
    const x=mouth?e.mouthX:e.x,y=mouth?e.mouthY:e.y,z=mouth?e.mouthZ:e.z;
    return {id:e.id,name:e.name,level:e.level,x,y,z,distance:Math.round(Math.hypot(v.x-x,v.z-z))};
  }).sort((a,b)=>a.distance-b.distance||(a.id<b.id?-1:1)).slice(0,limit);
}
const SEARCH_SKIP=new Set(['section','sec','row','seat','the','an','of','in','level','view','place','at','my','to']);
const SEARCH_PLACE={front:'front',middle:'mid',mid:'mid',center:'mid',centre:'mid',back:'back',north:'north',south:'south'};
function searchSeats(query){
  const raw=String(query==null?'':query).trim();
  if(!raw)return {matches:[],status:'empty'};
  const compact=raw.toLowerCase().replace(/[\s,_./]+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'');
  if(byId.has(compact))return pack([byId.get(compact)]);
  const glued=compact.replace(/-/g,'');
  const gluedHit=views.filter(v=>glued===v.id.toLowerCase().replace(/-/g,'')||glued===(v.sec+PLACE_LABEL[v.place]).toLowerCase().replace(/\s/g,''));
  if(gluedHit.length===1)return pack(gluedHit);
  const tokens=raw.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean);
  const places=[],secs=[];
  let pen=false;
  const unknown=[];
  for(const t of tokens){
    if((t==='a'||t==='b')&&secs.length&&/^\d{3}$/.test(secs[secs.length-1])){secs[secs.length-1]+=t.toUpperCase();continue;}
    if(SEARCH_SKIP.has(t))continue;
    if(t==='pen'||t==='standing'){pen=true;continue;}
    if(SEARCH_PLACE[t]){places.push(SEARCH_PLACE[t]);continue;}
    if(/^\d{3}[ab]?$/.test(t)){secs.push(t.replace(/[ab]$/,m=>m.toUpperCase()));continue;}
    unknown.push(t);
  }
  if(unknown.length||places.length>1||secs.length>1)return {matches:[],status:'none'};
  let hits=views;
  if(pen&&!secs.length)hits=hits.filter(v=>v.standing);
  else if(secs.length===1){
    const want=secs[0].toLowerCase();
    const exact=hits.filter(v=>v.sec.toLowerCase()===want);
    hits=exact.length?exact:hits.filter(v=>v.sec.toLowerCase().startsWith(want));
  }else if(!pen)return {matches:[],status:'none'};
  if(places.length===1)hits=hits.filter(v=>v.place===places[0]);
  return pack(hits);
}
function pack(hits){
  if(!hits.length)return {matches:[],status:'none'};
  if(hits.length===1)return {matches:hits,status:hits[0].closed?'closed':'one'};
  return {matches:hits,status:'ambiguous'};
}
function seatLabel(v){
  if(!v)return '';
  if(v.standing)return 'Standing pen, '+PLACE_LABEL[v.place];
  return 'Section '+v.sec+', '+PLACE_LABEL[v.place]+(v.closed?' (closed)':'');
}
function resolve(id){
  if(!id)return null;
  if(byId.has(id))return byId.get(id);
  if(secById.has(id))return byId.get(id+'-mid');
  return null;
}
const smooth=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const openSections=sections.filter(s=>s.sold);
const closedSections=sections.filter(s=>s.closed);

module.exports={
  TIERS,ANGLES,SOLD,WEATHER,PLACES,PLACE_LABEL,EYE,PRICE,DOME,STAGE,LOOK,PEN,FOH,TOWERS,ZONE_NAME,PLAN,BANDS,BAND_OF,bandOf,
  sections,secById,views,byId,penSpots,openSections,closedSections,EXITS,
  contour,domeY,pointOnTier,eyeOf,stageDistance,obstructions,viewKind,info,resolve,smooth,
  closestExits,searchSeats,seatLabel
};
