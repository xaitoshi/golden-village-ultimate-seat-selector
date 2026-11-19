// Model and page checks for the unofficial APEX @ EXPO concert hall (LE SSERAFIM PUREFLOW, 28 Nov 2026).
const fs=require('node:fs'),assert=require('node:assert/strict');
const m=require('./expo-model.cjs');
// Sections on the organiser's seating plan: side 202 to 205 and 214 to 217, rear 206 to 213; 201 and 218 not sold
const ids=m.sections.map(s=>s.id);assert.deepEqual(ids,Array.from({length:16},(_,i)=>String(202+i)));assert(!ids.includes('201')&&!ids.includes('218'));
// Prices per the seating plan
assert.deepEqual(Object.fromEntries(Object.entries(m.CATS).map(([k,c])=>[k,c.price])),{VIPS:348,VIP:348,CAT1:308,CAT2:298,CAT3:268,CAT4:238,CAT5:198});
assert(m.CATS.CAT5.restricted&&m.CATS.VIPS.standing&&m.CATS.CAT1.standing);
// Category split front rows / back rows
const cats=id=>[...new Set(m.seats.filter(s=>s.sec===id).map(s=>s.cat))].sort().join(',');
for(const [ids2,c] of [[['217','202'],'CAT4,CAT5'],[['216','215','203','204','211','210','209','208'],'CAT2,VIP'],[['214','205','212','207'],'CAT2,CAT3'],[['213','206'],'CAT3,CAT4']])for(const id of ids2)assert.equal(cats(id),c,id);
for(const sec of m.sections){const r=m.seats.filter(s=>s.sec===sec.id);assert.equal(r.find(s=>s.row==='1').cat,sec.cats[0]);assert.equal(r.find(s=>s.row===sec.rows.at(-1)).cat,sec.cats[1]);}
// Seat counts from the venue plan: side 162/108/189/171, rear 180 each in 206 to 208 and 211 to 213, 324 in 209 and 210
const count=id=>m.seats.filter(s=>s.sec===id).length;
for(const [id,n] of Object.entries({202:162,203:108,204:189,205:171,217:162,216:108,215:189,214:171,206:180,207:180,208:180,211:180,212:180,213:180,209:324,210:324}))assert.equal(count(id),n,id);
assert.equal(m.seats.length,3204-216);
// Mirror: left side x<0, right side x>0; 213 left rear, 206 right rear; seats face the floor
for(const s of m.seats){const sec=m.sections.find(x=>x.id===s.sec);if(['214','215','216','217','211','212','213','210'].includes(s.sec))assert(s.x<0,s.id);if(['202','203','204','205','206','207','208','209'].includes(s.sec))assert(s.x>0,s.id);
 assert(s.x>m.HALL.x0&&s.x<m.HALL.x1&&s.z>m.HALL.z0&&s.z<m.HALL.z1,s.id);const fx=-Math.sin(s.yaw),fz=-Math.cos(s.yaw);assert(fx*(-s.x)+fz*(30-s.z)>0,'faces floor '+s.id);}
const uid=new Set(m.seats.map(s=>s.id));assert.equal(uid.size,m.seats.length);
for(const sec of m.sections)for(const l of sec.rowLines)assert(l.pitch>=.46,sec.id+' '+l.row);
// Floor: VIP Standing pens A (left), B (right), C behind; CAT 1 Standing at the back of C; stage and thrust in front
const Z=Object.fromEntries(m.ZONES.map(z=>[z.id,z]));assert.equal(Z['PEN-A'].cat,'VIPS');assert.equal(Z['PEN-B'].cat,'VIPS');assert.equal(Z['PEN-C'].cat,'VIPS');assert.equal(Z['PEN-C-CAT1'].cat,'CAT1');
assert(Z['PEN-A'].x1<0&&Z['PEN-B'].x0>0&&Z['PEN-C'].z0>=Z['PEN-A'].z1&&Z['PEN-C-CAT1'].z0>=Z['PEN-C'].z1-1e-9);
assert(m.STAGE.z1<=Z['PEN-A'].z0&&m.STAGE.thrust.cz>m.STAGE.runway.z1-1);
assert.equal(Math.round((m.STAGE.x1-m.STAGE.x0)*10),183);assert.equal(m.STAGE.h,1.22);// in house stage 60 ft x 32 ft x 4 ft
assert.equal(Math.round((m.HALL.x1-m.HALL.x0)*10),964);assert.equal(Math.round((m.HALL.z1-m.HALL.z0)*10),996);
// POV & info
const pen=m.zoneSpot(Z['PEN-A']);assert.equal(m.eyeOf(pen)[1],m.RAKE.standEye);assert(m.info(pen).standing);
assert(m.info(m.seats.find(s=>s.cat==='CAT5')).restricted);const rear=m.byId.get('210-6-10');assert(rear&&m.info(rear).level==='Rear tier');assert(m.stageDistance(rear)>35&&m.stageDistance(rear)<55);
// Built page
const h=fs.readFileSync('expo/index.html','utf8');
assert.match(h,/<a href="\/expo\/" aria-current="page">Singapore EXPO<\/a>/);assert.match(h,/<title>Seatwise \| APEX @ EXPO/);assert.match(h,/LE SSERAFIM/);
assert(!/data:image\/(png|jpe?g|webp)/.test(h),'no embedded photos or plan');assert(!/<img/i.test(h));
assert.match(h,/not affiliated with LE SSERAFIM, SOURCE MUSIC, HYBE, iMe, Ticketmaster or Singapore EXPO/);assert.match(h,/excl\. booking fees/);
assert(!/flickr|staticflickr|ticketmaster\.sg|x\-clusive|brochure/i.test(h.replace(/<script>[\s\S]*?<\/script>/g,'')),'no source labels in visible copy');
console.log(`PASS expo: 16 sections (no 201/218), 7 categories and prices, front/back row split, venue seat counts (${m.seats.length}), mirrored layout, pens A/B/C + CAT 1, stage/hall dimensions, POV, page copy.`);
