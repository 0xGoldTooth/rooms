import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url));
test('scatter starts in the current camera and settles in the correct column by the shortest turn',()=>{
 const pose=Function(read('motion.js')+';return pose')();
 for(const x of [60,410,900])for(const yaw of [-8.7,0.4,22.3]){
  const path={x:410,y:350,tx:x,ty:130,scale:48,endScale:120,yaw,endYaw:-.6,tilt:.576,endTilt:.32,delay:.09};
  const a=pose(path,0),b=pose(path,1),m=pose(path,.43);
  assert.deepEqual([a.x,a.y,a.yaw,a.tilt,a.scale,Math.abs(a.bank)],[410,350,yaw,.576,48,0]);
  assert(Math.abs(b.x-x)<.001&&Math.abs(b.y-130)<.001&&Math.abs(b.tilt-.32)<.001&&Math.abs(b.scale-120)<.001&&Math.abs(b.bank)<.001);
  assert(Math.abs(Math.cos(b.yaw+.6)-1)<1e-6&&Math.abs(b.yaw-yaw)<=Math.PI);
  assert(m.y<350&&m.y>60&&m.tilt>.32&&m.tilt<.576&&Math.abs(m.bank)<.18);
  assert.equal(Math.sign(m.bank)||0,Math.sign(x-410));
  assert(Math.hypot(pose(path,.999).x-x,pose(path,.999).y-130)<.05);
 }
});
test('supporting objects stay inside their own cells while settling',()=>{
 const pose=Function(read('motion.js')+';return pose')();
 for(const [x,y] of [[800,0],[-800,0],[0,-800],[0,800]]){
  const path={lead:false,x,y,tx:0,ty:0,width:160,height:128,scale:40,endScale:160,yaw:2,endYaw:.3,tilt:.6,endTilt:.4,delay:.25};
  assert.equal(pose(path,.25).alpha,0);
  for(let i=26;i<=100;i++){
   const p=pose(path,i/100),size=p.scale/path.endScale;
   // Allow a silhouette spanning 80% of either dimension at full size.
   assert(Math.abs(p.x)/path.width+.4*size<.5,'crowds the next column');
   assert(Math.abs(p.y)/path.height+.4*size<.5,'crowds the next row');
  }
  const end=pose(path,1);
  assert.deepEqual([end.x,end.y,end.scale,end.alpha],[0,0,160,1]);
  assert(Math.abs(end.yaw-path.endYaw)<1e-6);
 }
});
test('room returns coast to rest before the room pixels take over',()=>{
 const pose=Function(read('motion.js')+';return pose')();
 const path={detail:true,landing:1,x:110,y:660,tx:620,ty:340,scale:120,endScale:510,yaw:.7,endYaw:.8,tilt:.576,endTilt:.4,delay:0};
 const distance=t=>{const p=pose(path,t);return Math.hypot(p.x-path.x,p.y-path.y)};
 const [far,near,last]=[.3,.2,.1].map(distance);
 assert(far>near*3&&near>last*6&&last<1,`Remaining distance: ${far}, ${near}, ${last}`);
 assert.equal(pose(path,.2).alpha,1);
 assert.equal(pose(path,0).alpha,0);
 for(let i=1;i<=100;i++){
  const p=pose(path,i/100);
  if(p.alpha<.9)assert(distance(i/100)<4&&Math.abs(p.yaw-path.yaw)<.02&&Math.abs(p.scale-path.scale)<2,'No visible jump during handoff');
 }
 const interrupted={...path,landing:.23};
 assert.deepEqual(pose(interrupted,.23),pose({...path,landing:0},.23));
});
const catalog=Function(read('../src/catalog.js')+';return items')();
test('both desks, the audio stack and bookshelf have distinct, selectable meshes',()=>{
 const placement=Function('items',read('layout.js')+';return layout')(catalog);
 const byId=new Map(catalog.map(i=>[i.id,i]));
 const model=Function('module',read('../src/accessories.cjs')+';return model')({});
 const names={audio:'Schiit Valhalla 2',modius:'Schiit Modius',aiyima:'AIYIMA A07',speaker:'KEF Q150',warm:'RAMA Heavy Industry',navy:'GMK Striker',tapo:'Tapo',prompter:'Elgato Prompter',pc:'PC',walking:'Walking pad'};
 for(const [id,name] of Object.entries(names)){
  const item=byId.get(id);assert(item?.name.includes(name),name);
  const m=model(item,catalog,'portrait');assert(m.verts.length>300&&m.verts.every(Number.isFinite),id);
 }
 assert(catalog.filter(i=>i.place).length>=45);
 assert.equal(byId.size,catalog.length);
 const ids=placement.filter(p=>p[8]!=='repeat').map(p=>p[0]);
 assert.equal(ids.length,catalog.length);assert.deepEqual(new Set(ids),new Set(byId.keys()));
 for(const p of placement)assert(byId.has(p[0])&&p.slice(1,8).every(Number.isFinite),p[0]);
 const base=id=>placement.find(p=>p[0]===id)[3];
 assert(base('modius')<base('audio')&&base('audio')<base('aiyima'));
});
test('the room is self-contained and built from geometry',()=>{
 const page=read('../nap.html').toString();
 assert(!/data:(?:model|video|image)\//i.test(page),'No embedded meshes, movies or photos');
 assert(page.includes('function render(m,yaw,W,H)'),'Use the original pixel renderer');
 assert(!/\/Users\/|<video|<script src|\.mov\b|\.mp4\b/i.test(page));
});
test('refined portraits keep the original silhouettes, with real new modeled detail',()=>{
 const model=Function('module',read('../src/accessories.cjs')+';return model')({});
 const render=Function('const {sin,cos,min,max,sqrt,round,abs,floor}=Math;'+read('ink.js')+';return render')();
 const prints=new Set();let richer=0;
 for(const item of catalog){
  const original=model(item,catalog),fine=model(item,catalog,'portrait');
  if(fine.faces.length>original.faces.length)richer++;
  const base=render(original,.37,180,144),updated=render(fine,.37,180,144);
  let common=0,total=0;
  for(let i=0;i<base.length;i++){if(base[i]&&updated[i])common++;if(base[i]||updated[i])total++}
  assert(common/total>.78,`${item.id} changed silhouette: ${common/total}`);
  prints.add(Buffer.from(updated.buffer).toString('base64'));
  for(const angle of [0,1.57,3.14,4.71]){
   const pixels=render(fine,angle,180,144);
   assert(pixels.some(v=>v>>>24===255),item.id);
   assert(!pixels.some((v,i)=>v>>>24===255&&(i%180===0||i%180===179||i<180||i>=180*143)),`clipped ${item.id}`);
  }
 }
 assert.equal(prints.size,catalog.length);assert.equal(richer,catalog.length,'Every object gets modeled detail');
});
test('every object appears once with no character, quotes or postcard flow',()=>{
 const arrangement=Function('items',read('places.js')+';return arrangement')(catalog);
 assert.equal(arrangement.length,catalog.length);assert.deepEqual(new Set(arrangement),new Set(catalog.map(i=>i.id)));
 assert(!/tabby\(|function postcard\(|id="caption"|const remarks|function perch\(/.test(read('../nap.html').toString()));
});
test('a single object lifts and turns from either side, then lands at portrait scale',()=>{
 const pose=Function(read('motion.js')+';return pose')();
 for(const x of [90,600,1110]){
  const p={detail:true,x,y:420,tx:600,ty:420,scale:120,endScale:510,yaw:.7,endYaw:.7,tilt:.4,endTilt:.4,delay:0};
  const a=pose(p,0),b=pose(p,.4),c=pose(p,1);
  assert.deepEqual([a.x,a.y,a.scale,a.yaw],[x,420,120,.7]);
  assert(b.y<400&&b.scale>120&&b.scale<510,'lift above travel line');
  assert(Math.abs(b.yaw-.7)>.3&&Math.abs(b.yaw-.7)<1,'small 3D turn even from a resting thumbnail');
  assert(Math.sign(b.yaw-.7)===(x>600?-1:1));
  assert.deepEqual([c.x,c.y,c.scale,c.yaw,c.tilt],[600,420,510,.7,.4]);
 }
});
