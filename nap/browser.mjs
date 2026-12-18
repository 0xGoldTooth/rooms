import {spawn} from 'node:child_process';
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const out=process.argv[2]||mkdtempSync(join(tmpdir(),'nap-'));mkdirSync(out,{recursive:true});
const app=spawn(process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--no-first-run','--disable-background-networking','--user-data-dir='+mkdtempSync(join(tmpdir(),'nap-profile-')),'--remote-debugging-pipe','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let id=0,sessionId,buffer='';const pending=new Map(),errors=[];
app.stdio[4].setEncoding('utf8').on('data',s=>{const parts=(buffer+s).split('\0');buffer=parts.pop();for(const part of parts){const r=JSON.parse(part);if(r.id){pending.get(r.id)(r);pending.delete(r.id)}if(r.method==='Runtime.exceptionThrown')errors.push(r.params.exceptionDetails.exception?.description);if(r.method==='Network.requestWillBeSent'&&/^https?:/.test(r.params.request.url))errors.push('network request')}});
const call=(method,params={})=>new Promise((yes,no)=>{pending.set(++id,r=>r.error?no(r.error):yes(r.result));app.stdio[3].write(JSON.stringify({id,sessionId,method,params})+'\0')});
async function js(expression){const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);return r.result.value}
const wait=(n=200)=>js(`new Promise(done=>setTimeout(()=>done(true),${n}))`);
const size=(width,height)=>call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
const capture=async name=>{await wait();assert.deepEqual(errors,[]);assert(await js('document.documentElement.scrollWidth<=innerWidth+1'));writeFileSync(join(out,name+'.png'),Buffer.from((await call('Page.captureScreenshot')).data,'base64'));console.log(name)};
const mouse=(type,x,y)=>call('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
async function click(s){const [x,y]=await js(`(()=>{const b=document.querySelector('${s}').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()`);await mouse('mousePressed',x,y);await mouse('mouseReleased',x,y);await wait(120)}
async function key(key){for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key,code:key});await wait(80)}
const filters=()=>js(`[document.querySelector('#filter').hidden,document.querySelector('#filter input').value,document.querySelector('#categories [aria-pressed=true]').textContent,document.querySelectorAll('.piece').length]`);
async function checkPixels(selector,block){
 const result=await js(`(()=>{
  const c=document.querySelector('${selector}'),p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  const item=items.find(i=>i.id===(c.dataset.id||location.hash.slice(1)));
  const expected=craft.render(craft.model(item,items,'portrait'),c.angle,c.width/2,c.height/2);
  const colors=new Set();let mismatch=0,broken=0,opaque=0,fineEdges=0;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
   const j=(y*c.width+x)*4;if(p[j+3]!==255)continue;
   const rgb=p[j]|p[j+1]<<8|p[j+2]<<16;colors.add(rgb);opaque++;if((expected[(y>>1)*(c.width/2)+(x>>1)]&0xffffff)!==rgb)mismatch++;
   const k=j-4*((y%${block})*c.width+x%${block});if(p[k]!==p[j]||p[k+1]!==p[j+1]||p[k+2]!==p[j+2]||p[k+3]!==255)broken++;
   if(x%4===2&&p[j-1]===255&&(p[j]!==p[j-4]||p[j+1]!==p[j-3]||p[j+2]!==p[j-2]))fineEdges++;
  }
  return {opaque,colors:colors.size,mismatch,broken,fineEdges};
 })()`);
 console.log(selector,result);assert(result.opaque>1000&&result.colors>=3);assert.equal(result.mismatch,0,'Draw exact original pixel-renderer colors');assert.equal(result.broken,0,'Render whole, unfiltered pixel blocks');assert(result.fineEdges>20,'Resolve details inside the old four-pixel blocks');
}
async function swap(name){
 await js(`window.samples=[];document.querySelector('#left').addEventListener('click',()=>requestAnimationFrame(function sample(t){samples.push(t);if(document.body.classList.contains('swapping'))requestAnimationFrame(sample)}),{once:true})`);
 await click('#left');
 assert(await js(`!!document.querySelector('body.swapping #flight:not([hidden])')`),'Expected an animated handoff between views');
 if(name){
  if(['scattering','rotated','from-chair','phone-scatter'].includes(name)){
   await wait(45);
   const launch=await js(`(()=>{const c=document.querySelector('#flight'),p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let count=0;for(let i=3;i<p.length;i+=4)if(p[i]>75)count++;return count/(c.width*c.height)})()`);
   writeFileSync(join(out,name+'-lift.png'),Buffer.from((await call('Page.captureScreenshot')).data,'base64'));
   console.log(name,'takeoff coverage',launch);assert(launch<.075,'Too much of the screen moves at takeoff');
  }
  await capture(name);
  const coverage=await js(`(()=>{const c=document.querySelector('#flight'),p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let j=3;j<p.length;j+=4)if(p[j]>100)n++;return n/(c.width*c.height)})()`);
  console.log(name,coverage);assert(coverage>.002&&coverage<.8,'Expected separate moving objects');
 }
 await js(`new Promise(done=>{function poll(){if(!document.body.classList.contains('swapping'))done(true);else requestAnimationFrame(poll)}poll()})`);
 assert(await js(`document.querySelector('#flight').hidden`));
 const samples=await js('samples');console.log(name||'swap',samples.length,'frames in',Math.round(samples.at(-1)-samples[0]),'ms');
}
const timeout=setTimeout(()=>{app.kill();throw Error('Timed out')},65000);
try{
 const {targetId}=await call('Target.createTarget',{url:'about:blank'});({sessionId}=await call('Target.attachToTarget',{targetId,flatten:true}));
 await call('Runtime.enable');await call('Network.enable');await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:-1,uploadThroughput:-1});await call('Page.enable');await size(1478,1220);await call('Page.navigate',{url:new URL('../nap.html',import.meta.url).href});await wait(900);
 async function lifted(id,name){
  assert.deepEqual(await js(`[document.body.dataset.page,location.hash,document.querySelector('h1').textContent]`),['detail','#'+id,await js(`document.querySelector('.piece[data-id=${id}]').getAttribute('aria-label')`)]);
  assert(await js(`!document.querySelector('#flight').hidden`),'Click should lift one object into its page');
  const moving=await js(`(()=>{const c=document.querySelector('#flight'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let count=0;for(let j=3;j<d.length;j+=4)if(d[j]>100)count++;return count})()`);
  assert(moving>100,'Expected actual model pixels during lift');
  writeFileSync(join(out,name+'-lift.png'),Buffer.from((await call('Page.captureScreenshot')).data,'base64'));
  await wait(520);
  assert(await js(`document.querySelector('#flight').hidden && !document.querySelector('#detail').hidden`));
  assert(await js(`Array.from(document.querySelectorAll('#shops a')).some(a=>a.href.startsWith('https://'))`));
  await capture(name);
 }
 async function returned(page,name){
  const area=()=>js(`(()=>{const c=document.querySelector('#flight');if(c.hidden)return 0;const p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let j=3;j<p.length;j+=4)if(p[j]>180)n++;return n})()`);
  const start=await area();assert(start>500,'Closing should animate the object back, not cut away');
  await wait(245);const end=await area();assert(end>0&&end<start,`${name}: moving object should shrink toward its source (${start}, ${end})`);
  writeFileSync(join(out,name+'-return.png'),Buffer.from((await call('Page.captureScreenshot')).data,'base64'));
  if(page==='room'){
   const blend=await js(`new Promise(done=>{
    const overlay=document.querySelector('#overlay'),flight=document.querySelector('#flight'),samples=[];
    requestAnimationFrame(function sample(time){
     if(flight.hidden)return done(samples);
     const alpha=Number(overlay.style.opacity);
     if(alpha>0&&alpha<1)samples.push([time,alpha]);
     requestAnimationFrame(sample);
    });
   })`);
   console.log(name,'landing blend',blend.length,'frames');
   assert(blend.length>=3&&blend.every((s,i)=>!i||s[1]>blend[i-1][1]),'Room should take over gradually');
  }else await wait(300);
  assert.deepEqual(await js(`[document.body.dataset.page,document.querySelector('#detail').hidden,document.querySelector('#flight').hidden,document.querySelector('#${page}').inert]`),[page,true,true,false]);
 }
 await capture('collection');assert.equal(await js('document.querySelectorAll(".piece").length'),160);
 const neutral=await js(`(()=>{const stops=getComputedStyle(document.body,'::before').backgroundImage.match(/rgb\\([^)]+\\)/g);return [...stops.map(s=>s.match(/\\d+/g).map(Number)),...[7,14,15].map(i=>[inks[i]>>16,inks[i]>>8&255,inks[i]&255])]})()`);
 console.log('Table and light neutrals',neutral);
 const cast=Math.max(...neutral.map(c=>Math.max(...c)-Math.min(...c)));
 const roomPitch=()=>js(`(()=>{const c=document.querySelector('#studioView');return c.getBoundingClientRect().width/c.width})()`);
 for(const id of ['lamp','chair','speaker','broad','navy','monitor'])await checkPixels(`.piece[data-id=${id}] canvas`,2);
 const footprint=await js(`(()=>{const c=document.querySelector('.piece[data-id=speaker] canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let ink=0,soft=0;for(let i=3;i<d.length;i+=4){if(d[i]>250)ink++;else if(d[i]>2&&d[i]<75)soft++}return {ink,soft}})()`);console.log('Speaker coverage:',footprint);
 assert(footprint.ink>10000&&footprint.soft>500,'Both speakers should be grouped with soft shadows under their bases');
 await js('window.scrollTo(0,document.body.scrollHeight)');await wait(450);await capture('lower');
 const tap=async(x,y)=>{await mouse('mousePressed',x,y);await mouse('mouseReleased',x,y);await wait(120)};
 await size(1360,880);await click('#left');await wait(1080);const pitch=await roomPitch();await click('#left');await wait(1080);
 await size(1478,1220);await js('window.scrollTo(0,document.body.scrollHeight)');await wait();
 assert.deepEqual({neutral:cast<=9,pitch},{neutral:true,pitch:2},'Neutral tabletop and visible two-pixel steps at desktop size');
 const [bottom,lastId]=await js(`[scrollY,document.querySelector('.piece:last-child').dataset.id]`);
 await click('.piece:last-child');await lifted(lastId,'last-item');await tap(55,580);await returned('objects','last-item');
 assert.equal(await js('document.body.dataset.page'),'objects','Background tap should dismiss a detail');assert.equal(await js('scrollY'),bottom);
 await click('#left');await wait(200);await click('#left');await wait(1050);
 assert.equal(await js('document.body.dataset.page'),'objects');assert.equal(await js('scrollY'),bottom);
 await swap();await swap('lower-scatter');assert.equal(await js('scrollY'),bottom);await js('window.scrollTo(0,0)');
 await size(1360,880);await wait();await click('[data-id=chair]');await lifted('chair','chair');
 await checkPixels('.specimen canvas',2);
 await click('#right');await click('#find');await wait(1050);await capture('chair-room');
 assert.equal(await js('location.hash'),'#room/chair');
 await swap('from-chair');await swap('assembling');await key('0');await capture('room');await click('#right');await wait();assert.equal(await js(`document.querySelector('#right').title`),'Mute rain');await click('#right');
 const camera=()=>js(`document.querySelector('#world').style.transform`);
 const hover=(x,y)=>call('Input.dispatchMouseEvent',{type:'mouseMoved',x,y,buttons:0});
 // Compare the silhouette, not the moving lights or rain.
 const motion=()=>js(`(()=>{const c=document.querySelector('#studioView'),s=document.createElement('canvas');s.width=c.width;s.height=c.height;
  const ctx=s.getContext('2d');ctx.drawImage(c,0,0);const now=ctx.getImageData(0,0,c.width,c.height).data;let n=0;
  if(window.prior)for(let j=3;j<now.length;j+=4)if(now[j]!==prior[j])n++;window.prior=now;return n})()`);
 // Compare equal intervals spanning the whole deceleration, not just its first few frames.
 await hover(92,420);await wait(1050);await motion();await wait(620);const turning=await motion();
 await hover(680,440);await wait(620);const coasting=await motion();await wait(250);await motion();await wait(300);const stopped=await motion();
 await hover(92,420);await wait(650);const resumed=await motion();
 console.log('Orbit silhouettes',{turning,coasting,stopped,resumed});assert(turning>100&&coasting>0&&coasting<turning&&stopped===0&&resumed>100,'Orbit should ease to a stop over geometry and resume outside');
 await hover(794,436);await wait(980);await key('0');await wait();
 await call('Input.dispatchMouseEvent',{type:'mouseWheel',x:794,y:436,deltaX:0,deltaY:-300});await wait();
 await call('Input.dispatchMouseEvent',{type:'mouseWheel',x:794,y:436,deltaX:0,deltaY:-300});await wait();await capture('keys-zoom');
 const resolution=await js(`(()=>{
  const c=document.querySelector('#studioView'),b=c.getBoundingClientRect(),s=document.createElement('canvas');s.width=280;s.height=120;
  const ctx=s.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(c,b.left-654,b.top-376,b.width,b.height);
  const data=new Uint32Array(ctx.getImageData(0,0,280,120).data.buffer);let edges=0;
  for(let i=280;i<data.length;i++)if(data[i]!==data[i-1]||data[i]!==data[i-280])edges++;
  return {edges,scale:b.width/c.width,colors:new Set(data).size};
 })()`);
 console.log('Zoomed key detail',resolution);assert(resolution.scale===2&&resolution.edges>3000&&resolution.colors>48&&resolution.colors<2500,'Resolve new detail in crisp 2×2 ink blocks even at 4× zoom');
 // Compare actual ink cells on the keys and the untouched notebook beside them.
 const keyShift=()=>js(`(()=>{
  const view=document.querySelector('#studioView'),c=document.createElement('canvas');
  c.width=view.width;c.height=view.height;const ctx=c.getContext('2d');ctx.drawImage(view,0,0);
  const pixels=new Uint32Array(ctx.getImageData(0,0,c.width,c.height).data.buffer);
  if(!window.atRest){window.atRest=pixels;return}
  const changes=(x,y,w,h,dy)=>{let n=0;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
   if(atRest[j*c.width+i]!==pixels[(j-dy)*c.width+i])n++;
  }return n};
  return {keys:[0,1,2,3].map(d=>changes(375,207,36,14,d)),notebook:changes(406,264,40,18,0)};
 })()`);
 await hover(1312,41);await wait(350);await keyShift();await capture('keys-plain');
 await hover(794,436);await wait(350);const raised=await keyShift();console.log('Keyboard hover',raised);
 assert(raised.keys[0]>60&&raised.keys[2]<raised.keys[0]*.2&&raised.notebook===0,'Only the keyboard should rise by two ink cells');
 await capture('keys-hover');await hover(1312,41);await wait(350);
 assert.equal((await keyShift()).keys[0],0,'Leaving the room restores the exact original key pixels');
 await hover(794,436);await wait(350);
 const beforeClick=await camera();await tap(794,436);await lifted('warm','keys');
 const picture=()=>js(`document.querySelector('.specimen canvas').toDataURL()`);
 await tap(680,390);assert.equal(await js('location.hash'),'#warm');const paused=await picture();await wait(240);assert.equal(paused===await picture(),true,'Tap pauses');
 await mouse('mousePressed',680,390);await mouse('mouseMoved',1170,410);await mouse('mouseReleased',1170,410);await wait();
 assert.equal(await js('location.hash'),'#warm','Release outside after drag should not dismiss');assert.notEqual(paused===await picture(),true,'Drag rotates the model');
 const corner=await js(`(()=>{const b=document.querySelector('.specimen canvas').getBoundingClientRect();return [b.left+5,b.top+5]})()`);
 await tap(...corner);await returned('room','keys');assert.equal(await camera(),beforeClick);
 await tap(794,436);await key('Escape');await wait(250);assert(await js(`document.body.dataset.page==='room'&&document.querySelector('#flight').hidden`),'Escape during a lift should retrace only the elapsed part');
 await key('0');await wait();
 await swap('scattering');
 await swap();await mouse('mousePressed',616,446);await mouse('mouseMoved',281,446);await mouse('mouseReleased',281,446);await capture('turned');await swap('rotated');await click('#right');await capture('filter');await click('#filter input');await call('Input.insertText',{text:'recursion'});assert.equal(await js('document.querySelectorAll(".piece").length'),1);
 await key('Escape');const closed=await filters();await key('Escape');const reset=await filters();console.log({closed,reset});
 assert.equal(await js(`document.querySelector('#mail,#caption,#send,#inspect,#loading canvas')!==null`),false);
 assert.deepEqual(closed,[true,'recursion','All',1]);assert.deepEqual(reset,[true,'','All',160]);
 await click('#right');await click('#categories button:nth-child(2)');assert.deepEqual(await filters(),[true,'','Saved',1]);assert.equal(await js(`document.querySelector('.piece').dataset.id`),'chair');
 await click('#right');await click('#scale');await swap();await swap('saved-chair');
 assert.deepEqual(await filters(),[true,'','Saved',1]);assert(await js(`document.querySelector('#shelf').classList.contains('large')`));
 await click('#right');await click('#scale');await key('Escape');
 await size(390,844);await wait();await capture('phone');await click('[data-id=lamp]');await lifted('lamp','lamp');await click('#find');await wait(1050);await capture('phone-lamp');
 await swap('phone-scatter');await click('[data-id=bed]');await lifted('bed','bed');await click('#find');await wait(1000);
 assert.equal(await js('location.hash'),'#room/bed');
 await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await call('Page.reload');await wait(1050);assert.equal(await js('location.hash'),'#room/bed');
 const still=()=>js(`document.querySelector('#overlay').toDataURL()`),frame=await still();await wait(510);assert(frame===await still());
 await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
 const touch=(type,xs)=>call('Input.dispatchTouchEvent',{type,touchPoints:xs.map((x,id)=>({x,y:350,id}))});
 const width=()=>js(`document.querySelector('#world').getBoundingClientRect().width`),before=await width();
 const roomPixels=()=>js(`document.querySelector('#studioView').toDataURL()`),beforePinch=await roomPixels();
 await touch('touchStart',[135,255]);await touch('touchMove',[95,295]);await touch('touchEnd',[]);await wait();assert(await width()>before*1.2);
 assert(beforePinch!==await roomPixels(),'Pinching should rerender the scene even with reduced motion');
 await key('0');await wait();await capture('phone-room');
 const tapKeyboard=async()=>{await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:239,y:420,id:1}]});await touch('touchEnd',[]);await wait(130)};
 await tapKeyboard();assert.equal(await js('location.hash'),'#warm');assert(await js(`document.querySelector('#flight').hidden`));
 await click('#left');await call('Emulation.setEmulatedMedia',{features:[]});await tapKeyboard();await lifted('warm','phone-keys');
 await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:30,y:180,id:1}]});await touch('touchEnd',[]);await wait(120);await returned('room','phone-keys');
 await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 assert.equal(await js('document.body.dataset.page'),'room','Outside touch closes the item');await click('#left');assert(await js(`document.querySelector('#flight').hidden`));
 await click('[data-id=bed]');assert.equal(await js('location.hash'),'#bed');assert(await js(`document.querySelector('#flight').hidden`));
 await call('Page.reload');await wait(950);assert.equal(await js('document.body.dataset.page'),'detail');
 assert.deepEqual(errors,[]);console.log('Passed desktop + phone: direct object lifts, saves, search, picking, room, sound, rotation, touch zoom, reduced motion, deep links and offline operation.');
}finally{clearTimeout(timeout);app.kill()}
