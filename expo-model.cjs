// Seatwise · Study 07 — APEX @ EXPO (Singapore EXPO Hall 1), 2026 LE SSERAFIM TOUR "PUREFLOW" IN SINGAPORE, 28 Nov 2026.
// Unofficial fan concept. Section list, category split and prices follow the organiser's seating plan (not drawn to scale).
// Tier geometry and seat counts follow the venue's default Apex @ EXPO floor plan (Singapore EXPO brochure): side tiers
// 201 to 205 / 214 to 218 (108, 162, 108, 189, 171 seats front to back), rear tiers 206 to 208 and 211 to 213 (540 each side),
// 209 and 210 either side of Camera & FOH (324 each, derived from the 3,204 tiered seat total). For this show 201 and 218 are not sold.
// Hall: 99.6 m x 96.4 m column free, ceiling 10 to 16 m; in house stage 60 ft x 32 ft x 4 ft. Everything else is approximate.
const CATS={
 VIPS:{name:'VIP Standing',color:'#35e8cf',price:348,standing:true},
 VIP:{name:'VIP Seated',color:'#ee2ce0',price:348},
 CAT1:{name:'CAT 1 Standing',color:'#f1ee2a',price:308,standing:true},
 CAT2:{name:'CAT 2',color:'#2f8fe6',price:298},
 CAT3:{name:'CAT 3',color:'#e8352f',price:268},
 CAT4:{name:'CAT 4',color:'#2fae3c',price:238},
 CAT5:{name:'CAT 5 (Restricted View)',color:'#f5961e',price:198,restricted:true}};
const HALL={x0:-48.2,x1:48.2,z0:-17,z1:82.6,ceilLow:10,ceilHigh:16};
const STAGE={x0:-9.15,x1:9.15,z0:-9.75,z1:0,h:1.22,runway:{w:3,z1:11},thrust:{r:4.6,cz:15.2},led:{w:16,h:7,y:2.3,z:-9.3}};
const RAKE={y0:.45,rise:.42,depth:.85,eye:1.2,standEye:1.62};
const SEAT_W=.52;
// front rows / back rows category per section (back rows = the outer strip on the official plan)
const SPLIT={'217':['CAT4','CAT5'],'216':['VIP','CAT2'],'215':['VIP','CAT2'],'214':['CAT2','CAT3'],
 '202':['CAT4','CAT5'],'203':['VIP','CAT2'],'204':['VIP','CAT2'],'205':['CAT2','CAT3'],
 '213':['CAT3','CAT4'],'212':['CAT2','CAT3'],'211':['VIP','CAT2'],'210':['VIP','CAT2'],
 '209':['VIP','CAT2'],'208':['VIP','CAT2'],'207':['CAT2','CAT3'],'206':['CAT3','CAT4']};
// side tiers: z bands from the venue plan (front to back), inner edge 32.5 m off the centre line, 11 m deep
const SIDE=[{z0:6.2,z1:18.5,n:162},{z0:18.5,z1:27.4,n:108},{z0:27.4,z1:39.7,n:189},{z0:39.7,z1:52.7,n:171}];
const SIDE_IDS={left:['217','216','215','214'],right:['202','203','204','205']};
// rear tiers: x ranges across the back wall, front edge 57.5 m from the stage front
const REAR=[{id:'213',x0:-41.4,x1:-33.8,n:180},{id:'212',x0:-33.8,x1:-26.1,n:180},{id:'211',x0:-26.1,x1:-18.5,n:180},{id:'210',x0:-14.9,x1:-4.8,n:324},
 {id:'209',x0:4.8,x1:14.9,n:324},{id:'208',x0:18.5,x1:26.1,n:180},{id:'207',x0:26.1,x1:33.8,n:180},{id:'206',x0:33.8,x1:41.4,n:180}];
const REAR_ROWS=17,REAR_Z=57.5,SIDE_R=32.5;
const FOH={x0:-4.4,x1:4.4,z0:REAR_Z,z1:REAR_Z+9};
const rowY=row=>RAKE.y0+(+row-1)*RAKE.rise;
const sections=[],seats=[],byId=new Map();
function build(id,kind,ax,r0,tA,tB,count,rowsFixed){const len=tB-tA-.5;const per=Math.floor(len/SEAT_W);const nRows=rowsFixed||Math.ceil(count/per);
 const base=Math.floor(count/nRows),extra=count%nRows;const [front,back]=SPLIT[id];const backRows=kind==='side'?Math.round(nRows/3):Math.round(nRows/4);
 const sec={id,kind,level:2,ax,r0,depth:RAKE.depth,rows:[],rowLines:[],seatCount:0,cats:[front,back],cat:front};
 for(let k=0;k<nRows;k++){const row=String(k+1),c=base+(k>=nRows-extra?1:0),r=r0+(k+.55)*RAKE.depth,y=rowY(row),cat=k>=nRows-backRows?back:front;
  const pitch=Math.min(.56,len/c),tc=(tA+tB)/2,start=tc-pitch*(c-1)/2;sec.rows.push(row);sec.rowLines.push({row,r,t0:tA,t1:tB,y,count:c,pitch,cat});
  for(let i=0;i<c;i++){const t=start+i*pitch;const x=r*ax.rad[0]+t*ax.tan[0],z=r*ax.rad[1]+t*ax.tan[1];
   const s={id:`${id}-${row}-${i+1}`,sec:id,row,n:i+1,x,y,z,yaw:Math.atan2(ax.rad[0],ax.rad[1]),cat,level:2,kind};seats.push(s);byId.set(s.id,s);}
  sec.seatCount+=c;}
 const mid=r0+nRows*RAKE.depth/2,tm=(tA+tB)/2;sec.cx=mid*ax.rad[0]+tm*ax.tan[0];sec.cz=mid*ax.rad[1]+tm*ax.tan[1];sections.push(sec);return sec;}
// left side (audience left, x < 0): rows step out towards -x; t runs towards the stage (-z)
SIDE.forEach((b,k)=>build(SIDE_IDS.left[k],'side',{rad:[-1,0],tan:[0,-1]},SIDE_R,-b.z1+.3,-b.z0-.3,b.n));
SIDE.forEach((b,k)=>build(SIDE_IDS.right[k],'side',{rad:[1,0],tan:[0,1]},SIDE_R,b.z0+.3,b.z1-.3,b.n));
for(const b of REAR)build(b.id,'rear',{rad:[0,1],tan:[-1,0]},REAR_Z,-b.x1+.15,-b.x0-.15,b.n,REAR_ROWS);
sections.sort((a,b)=>+a.id-+b.id);
// floor: standing pens (VIP Standing A, B, C; CAT 1 Standing strip at the back of Pen C)
const ZONES=[
 {id:'PEN-A',pen:'A',name:'Standing Pen A',cat:'VIPS',x0:-27,x1:-6,z0:2,z1:25},
 {id:'PEN-B',pen:'B',name:'Standing Pen B',cat:'VIPS',x0:6,x1:27,z0:2,z1:25},
 {id:'PEN-C',pen:'C',name:'Standing Pen C',cat:'VIPS',x0:-27,x1:27,z0:27.5,z1:45},
 {id:'PEN-C-CAT1',pen:'C',name:'CAT 1 Standing, Pen C',cat:'CAT1',x0:-27,x1:27,z0:45,z1:52}];
const FLOOR_BLOCKS=[];
const LOOK_AT=[0,5.6,-9];
function eyeOf(s){return s.zone?[s.x,RAKE.standEye,s.z]:[s.x,s.y+RAKE.eye,s.z];}
function stageDistance(s){const e=eyeOf(s);// nearest performing edge: main stage front, runway or thrust
 const dMain=Math.hypot(Math.max(0,Math.abs(e[0])-STAGE.x1),Math.max(0,e[2]-STAGE.z1));
 const dRun=Math.hypot(Math.max(0,Math.abs(e[0])-STAGE.runway.w/2),Math.max(0,e[2]-STAGE.runway.z1,STAGE.z1-e[2]));
 const dThr=Math.max(0,Math.hypot(e[0],e[2]-STAGE.thrust.cz)-STAGE.thrust.r);return Math.min(dMain,dRun,dThr);}
function info(s){const c=CATS[s.cat];const sec=s.zone?null:sections.find(x=>x.id===s.sec);const label=s.zone?s.name:'Section '+s.sec;
 return{label,cat:c.name,price:c.price,color:c.color,restricted:!!c.restricted,standing:!!c.standing,level:s.zone?'Floor':(sec.kind==='side'?'Side tier':'Rear tier'),distance:Math.round(stageDistance(s))};}
function zoneSpot(zone,u=.5,v=.5){return{id:`${zone.id}@${u.toFixed(2)},${v.toFixed(2)}`,zone:zone.id,name:zone.name,sec:zone.id,row:null,cat:zone.cat,x:zone.x0+(zone.x1-zone.x0)*u,y:0,z:zone.z0+(zone.z1-zone.z0)*v,level:0};}
const smooth=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
module.exports={CATS,HALL,STAGE,RAKE,SPLIT,SIDE,REAR,FOH,rowY,sections,seats,byId,ZONES,FLOOR_BLOCKS,LOOK_AT,eyeOf,info,zoneSpot,stageDistance,smooth};
