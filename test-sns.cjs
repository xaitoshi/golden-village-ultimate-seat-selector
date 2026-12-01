// National Stadium · Bruno Mars, The Romantic Tour. Approximate bowl, east stage, one standing pen.
const fs=require('node:fs'),assert=require('node:assert/strict');
const m=require('./sns-model.cjs');
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>String(a+i));
const sold100=[...range(101,106),'107A','107B',...range(109,117),...range(134,142),'144A','144B',...range(145,150)];
const sold400=[...range(405,416),...range(435,446)];
const sold600=[...range(606,616),...range(635,645)];
const sold=new Set([...sold100,...sold400,...sold600]);
assert.equal(sold.size,80);
assert.deepEqual(m.openSections.map(s=>s.id).filter(id=>m.secById.get(id).level===100),sold100);
assert.deepEqual(m.openSections.map(s=>s.id).filter(id=>m.secById.get(id).level===400),sold400);
assert.deepEqual(m.openSections.map(s=>s.id).filter(id=>m.secById.get(id).level===600),sold600);
for(const id of [...sold100,...sold400,...sold600]){const s=m.secById.get(id);assert(s&&s.sold&&!s.closed,id);}
// Full bowl, unsold blocks closed (east end, behind the stage). Numbering gaps are tunnels, not sections.
const closed100=['119A','119B',...range(120,131),'132A','132B'];
const closed400=range(417,434);
const closed600=[...range(617,620),...range(631,634)];
assert.deepEqual(m.closedSections.map(s=>s.id).filter(id=>m.secById.get(id).level===100),closed100);
assert.deepEqual(m.closedSections.map(s=>s.id).filter(id=>m.secById.get(id).level===400),closed400);
assert.deepEqual(m.closedSections.map(s=>s.id).filter(id=>m.secById.get(id).level===600),closed600);
for(const id of ['108','118','133','143','401','404','601','605','621','630'])assert(!m.secById.has(id),id);
assert.equal(m.sections.length,122);
assert(m.secById.get('125').closed&&m.secById.get('125').ang<15,'125 is the east end');
assert(m.secById.get('101').ang>170&&m.secById.get('150').ang<-170,'101 and 150 wrap the west end');
// West Zone weather flag matches the blocks marked on concert maps.
for(const id of [...range(101,106),...range(145,150),'405','446'])assert(m.secById.get(id).weather,id);
for(const id of ['112','117','134','416','616','635'])assert(!m.secById.get(id).weather,id);
// Every listed section has front, middle and back. The pen has named points in both zones.
for(const id of sold)for(const place of ['front','mid','back']){
  const v=m.resolve(id+'-'+place);assert(v&&!v.closed&&!v.standing,id+place);
  const eye=m.eyeOf(v),dome=m.domeY(eye[0],eye[2]);
  assert(dome==null||dome-eye[1]>1.2,'dome clearance '+v.id);
  const info=m.info(v);assert(info.distance>5&&info.distance<220,v.id+' '+info.distance);
  assert.equal(info.priceMin,148);assert.equal(info.priceMax,588);
}
assert.equal(m.resolve('112').id,'112-mid');
for(const id of ['pen-front','pen-mid','pen-back','pen-north','pen-south']){
  const v=m.byId.get(id);assert(v&&v.standing&&!v.closed&&v.name==='Standing pen',id);
  assert(v.x>m.PEN.x0&&v.x<m.PEN.x1&&Math.abs(v.z)<m.PEN.z1,id+' inside the pen');
}
assert(m.byId.get('pen-front').dark&&m.byId.get('pen-front').x>=m.PEN.darkX0,'front of the pen is the darker block');
assert(!m.byId.get('pen-back').dark,'the back of the pen is the lighter block');
assert.equal(m.TOWERS.length,4);
assert(m.STAGE.front>0&&m.STAGE.back>m.STAGE.front,'stage on the east');
const d=id=>m.info(m.resolve(id)).distance;
const eye=id=>m.info(m.resolve(id)).eye;
assert(d('pen-front')<d('pen-mid')&&d('pen-mid')<d('pen-back')&&d('pen-back')<d('112-mid')&&d('112-mid')<d('101-mid'),'distance grows from the pen to the west end');
assert(d('117-mid')<d('112-mid')&&d('112-mid')<d('109-mid'),'117 is nearer the stage than 112, and 109 is further along the side');
// Sightline scale from published studies, applied to the Ticketmaster layout (far West Zone, near side, pen).
assert(d('103-front')>105&&d('103-front')<140,'far front '+d('103-front'));
assert(d('103-back')>d('103-front')&&d('103-back')<155,'far back '+d('103-back'));
assert(eye('103-front')>6&&eye('103-front')<11,eye('103-front'));
assert(eye('103-back')>eye('103-front')&&eye('103-back')<16,eye('103-back'));
assert(d('117-front')>40&&d('117-front')<75,'near side '+d('117-front'));
assert(d('pen-front')>8&&d('pen-front')<30,'pen front '+d('pen-front'));
assert(d('pen-back')>50&&d('pen-back')<75,'pen back '+d('pen-back'));
assert.equal(m.info(m.resolve('117-front')).band,'Rose rows');
assert.equal(m.info(m.resolve('117-mid')).band,'Violet rows');
assert.equal(m.info(m.resolve('117-back')).band,'Green rows');
assert.equal(m.info(m.resolve('112-mid')).band,'');
assert(m.eyeOf(m.resolve('616-mid'))[1]>m.eyeOf(m.resolve('416-mid'))[1]);
assert(m.eyeOf(m.resolve('416-mid'))[1]>m.eyeOf(m.resolve('112-mid'))[1]);
assert.equal(m.info(m.resolve('112-mid')).kind,'Side');
assert.equal(m.info(m.resolve('101-mid')).kind,'Head on');
assert(m.info(m.resolve('101-mid')).weather);
assert(m.info(m.resolve('101-mid')).notes.some(n=>/West Zone/.test(n)));
assert(m.info(m.resolve('pen-back')).block.foh,'FOH sits in front of the back of the pen');
assert(!m.info(m.resolve('pen-front')).block.foh&&!m.info(m.resolve('pen-front')).block.tower);
assert(m.views.some(v=>m.info(v).block.tower),'a delay tower can block a sightline');
assert(!m.openSections.some(s=>s.level&&m.eyeOf(m.resolve(s.id+'-mid'))[0]>m.STAGE.back),'open seats are not behind the stage');
assert(m.eyeOf(m.resolve('125-mid'))[0]>m.STAGE.back,'section 125 sits behind the stage');
// No invented per section prices: one published range only.
assert.deepEqual([m.PRICE.min,m.PRICE.max],[148,588]);
assert(!m.PRICE.bySection);
assert.equal(Math.round(m.domeY(0,0)),85);
assert(Math.abs(m.DOME.diameter-310)<1);
const html=fs.readFileSync('bruno-mars/index.html','utf8');
assert.match(html,/<title>Seatwise \| Bruno Mars/);
assert.match(html,/<a href="\/bruno-mars\/" aria-current="page">National Stadium<\/a>/);
assert.match(html,/<button[^>]*aria-current="page"[^>]*>Theatres/);
assert.match(html,/unofficial fan concept/i);
assert.match(html,/West Zone seats are open to the weather/);
assert.match(html,/S\$148 to S\$588/);
assert.match(html,/no shows on 15 or 16 April|No shows on 15 or 16 April/);
assert.match(html,/Priority Standing enters first, with no separate area and no barricade/);
assert.match(html,/id="pin"/);assert.match(html,/id="side"/);assert.match(html,/Side by side/);
assert.match(html,/not to scale/);
assert.match(html,/One standing pen/);
assert.match(html,/id="plvl"/);assert.match(html,/id="psec"/);assert.match(html,/id="pplace"/);
assert(!/<img/i.test(html));assert(!/data:image\/(png|jpe?g|webp)/.test(html));
assert(!/bruno.?mars.?logo|ticketmaster.?logo/i.test(html));
// Seat ids stay section-place, or a standing pen spot. Search uses that label.
const ids=r=>m.searchSeats(r).matches.map(v=>v.id);
assert.deepEqual(ids('112-mid'),['112-mid']);
assert.deepEqual(ids('112 middle'),['112-mid']);
assert.deepEqual(ids('section 112, middle'),['112-mid']);
assert.deepEqual(ids('112-MID'),['112-mid']);
assert.deepEqual(ids('112').sort(),['112-back','112-front','112-mid']);
assert.equal(m.searchSeats('112').status,'ambiguous');
assert.deepEqual(ids('pen front'),['pen-front']);
assert.deepEqual(ids('standing pen front'),['pen-front']);
assert.equal(m.searchSeats('standing pen').matches.length,5);
assert.deepEqual(ids('107a front'),['107A-front']);
assert.deepEqual(ids('107 A front'),['107A-front']);
assert.equal(m.searchSeats('107').status,'ambiguous');
assert.equal(m.searchSeats('125-mid').status,'closed');
assert.equal(m.searchSeats('125 middle').matches[0].id,'125-mid');
assert.equal(m.searchSeats('nope').status,'none');
assert.equal(m.searchSeats('').status,'empty');
assert.equal(m.searchSeats('112 row C seat 12').status,'none');
assert.equal(m.searchSeats(null).status,'empty');
assert.equal(m.resolve('112').id,'112-mid');
// Exits are the numbering gaps already treated as tunnels, on the flanking boundary.
const flank=(level,id)=>m.ANGLES[level].find(row=>row[0]===id);
const exit=id=>m.EXITS.find(e=>e.id===id);
assert.equal(exit('108').ang,flank(100,'107B')[2]);
assert.equal(flank(100,'107B')[2],flank(100,'109')[1]);
assert.equal(exit('118').ang,flank(100,'117')[2]);
assert.equal(flank(100,'117')[2],flank(100,'119A')[1]);
assert.equal(exit('133').ang,flank(100,'132B')[2]);
assert.equal(exit('143').ang,flank(100,'142')[2]);
assert.equal(exit('401').ang,flank(400,'446')[2]);
assert.equal(exit('404').ang,flank(400,'405')[1]);
assert.equal(exit('601').ang,flank(600,'645')[2]);
assert.equal(exit('605').ang,flank(600,'606')[1]);
assert.equal(exit('621').ang,flank(600,'620')[2]);
assert.equal(exit('630').ang,flank(600,'631')[1]);
assert.equal(m.EXITS.length,10);
for(const e of m.EXITS){
  const inside=m.sections.some(s=>s.level===e.level&&e.ang<s.a0-0.05&&e.ang>s.a1+0.05);
  assert(!inside,'exit '+e.id+' sits inside a section');
  assert.equal(e.name,'Exit '+e.id);
}
assert.deepEqual(m.closestExits(m.resolve('112-mid')).map(e=>e.id),['108','118']);
assert.deepEqual(m.closestExits(m.resolve('136-mid')).map(e=>e.id),['133','143']);
assert.deepEqual(m.closestExits(m.resolve('pen-front')).map(e=>e.id),['118','133']);
assert.deepEqual(m.closestExits(m.resolve('416-mid')).map(e=>e.id),['404','401']);
assert.equal(m.closestExits(m.resolve('620-back'))[0].id,'621');
assert.equal(m.closestExits(m.resolve('125-mid'))[0].level,100);
assert(m.closestExits(m.resolve('112-mid'))[0].distance>5);
for(const v of m.views){
  const exits=m.closestExits(v);
  assert(exits.length>=1&&exits.length<=2,v.id);
  assert.equal(exits[0].level,v.standing?100:v.level);
  for(const e of exits)assert(!/[–—]|\s-\s|[A-Za-z]-[A-Za-z]|\d-\d/.test(e.name),e.name);
}
assert.match(html,/id="qseat"/);
assert.match(html,/placeholder="112 middle or standing pen"/);
assert.match(html,/aria-label="Find a seat"/);
assert.match(html,/Closest exits/);
assert.match(html,/id="exits-list"/);
assert.match(html,/__seatscope\.search\(q,\{link:true\}\)/);
assert.match(html,/__seatscope\.choose\(q\)/);
const src=fs.readFileSync('sns.js','utf8');
assert.match(src,/function showFound/);
assert.match(src,/enterSeat\(v\)/);
assert.match(src,/searchSeats/);
console.log(`PASS: National Stadium ${m.sections.length} sections (${m.openSections.length} on sale, ${m.closedSections.length} closed), pen points, distances, weather, price range, dome, page, seat search, closest exits.`);
