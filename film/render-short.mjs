import applyStage from './short-stage.js';
// node film/render-short.mjs SOURCE.MOV SCRATCH FOLEY.wav NEW.mp4 [preview seconds ...]
import {readFileSync,writeFileSync,existsSync,mkdirSync,mkdtempSync} from 'node:fs';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const [video,temp,sound,out,...preview]=process.argv.slice(2),dir=resolve(temp);
if(!preview.length)assert(!existsSync(out)&&existsSync(sound),'Need a new destination and a finished soundtrack');
mkdirSync(dir,{recursive:true});
const work=mkdtempSync(join(dir,'cut-')),get=f=>readFileSync(new URL(f,import.meta.url),'utf8');
execFileSync('ffmpeg',['-v','error','-n','-ss','107.25','-i',video,'-an','-frames:v','13','-vf','crop=2160:1620:0:1210,scale=1440:1080','-fps_mode','passthrough','-q:v','2',join(work,'f%02d.jpg')]);
const shots=Array.from({length:10},(_,i)=>'data:image/jpeg;base64,'+readFileSync(join(work,`f${String(i+4).padStart(2,'0')}.jpg`)).toString('base64'));
execFileSync('ffmpeg',['-v','error','-n','-ss','84','-i',video,'-an','-frames:v','21','-vf','crop=2160:1620:0:1570,scale=1440:1080','-fps_mode','passthrough','-q:v','2',join(work,'b%02d.jpg')]);
const shelfShots=Array.from({length:21},(_,i)=>'data:image/jpeg;base64,'+readFileSync(join(work,`b${String(i+1).padStart(2,'0')}.jpg`)).toString('base64'));
let html=get('../nap.html').replace(/const region=\[[^\]]+\];/,'const region=null;');
function patch(a,b){assert.equal(html.split(a).length,2,a);html=html.replace(a,()=>b)}
// Only the private, disposable capture stage gets a dolly lens. Keep depth linear
// for the ink pass. Shadow and flight programs retain their orthographic defaults.
patch('uniform float portraitMix;','uniform float portraitMix,lens;out float viewZ;');
patch('gl_Position=vec4(vec3(camera.xy,-camera.z)*scale,1.);',`viewZ=camera.z;
 gl_Position=lens>0.?vec4(camera.xy*scale.xy,0.,1.-lens*viewZ):vec4(vec3(camera.xy,-camera.z)*scale,1.);`);
patch('const scene=program(vertex,`in vec3 P;', 'const scene=program(vertex,`uniform float lens;in float viewZ;in vec3 P;');
patch('void main(){vec3 n=normalize(cross(dFdx(P),dFdy(P)));',`void main(){vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 if(lens>0.&&(1.-lens*viewZ<.035||abs(viewZ)>=5.))discard;
 gl_FragDepth=lens>0.?.5-.1*viewZ:gl_FragCoord.z;`);
patch('uniform vec3 sun,anchor;uniform vec4 crop;', 'uniform vec3 sun,anchor;uniform vec4 crop;uniform float lens;');
patch('vec2(size))*crop.z;', 'vec2(size))*crop.z*(1.-lens*10.*(.5-z));');
patch('pass(main,scene,W*2,H*2);',`pass(main,scene,W*2,H*2);gl.uniform1f(uniform(scene,'lens'),frame?.lens??0);`);
patch('pass(null,post,W,H);',`pass(null,post,W,H);gl.uniform1f(uniform(post,'lens'),frame?.lens??0);`);
patch('g?g.tilt:pitch,g?.width','g?g.tilt:(frame?.pitch??pitch),g?.width');
patch('frame.width/W,pitch);','frame.width/W,frame.pitch??pitch);');
// Revealed beneath the cream caps only while the exploded view is in motion.
patch('function key(x,z,w,type,label){',`function key(x,z,w,type,label){
 if(fine&&!cool){
  box(x,3.58,z,3.75,.32,3.58,0x30304a);box(x,3.94,z,2.9,.57,2.85,0xbab8b7);
  box(x,4.39,z,1.6,.48,.55,0xf0a05c);box(x,4.39,z,.55,.48,1.6,0xf0a05c);
 }
 const first=verts.length;`);
patch("  }\n  const labels=[' 1234567890'",`   if(edition==='portrait')(window.runs[id]??=[]).push({first,end:verts.length,x,z});\n  }\n  const labels=[' 1234567890'`);
patch('const studio=makeStudio()', 'window.runs={};const studio=makeStudio()');
applyStage(patch);
patch('</head>',`<style>.round{width:84px}.round svg{width:40px;height:40px}#right,#shops{display:none!important}.actions{font-size:36px}h1{font-size:68px}.specimen{width:810px}#objects{padding-top:115px}</style></head>`);
patch("start();on('#loading',false);requestAnimationFrame(tick);",'const sourceFrames='+JSON.stringify(shots)+',bookshelfFrames='+JSON.stringify(shelfShots)+';\n'+get('short-timeline.js'));
const file=join(work,'stage.html');writeFileSync(file,html);
const chrome=spawn(process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--no-first-run','--disable-background-networking','--user-data-dir='+join(work,'profile'),'--remote-debugging-pipe','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let next=0,sessionId,buffer='',fault=[],encoder;const pending=new Map();
chrome.stdio[4].setEncoding('utf8').on('data',s=>{const lines=(buffer+s).split('\0');buffer=lines.pop();for(const row of lines){const msg=JSON.parse(row);if(msg.id){pending.get(msg.id)(msg);pending.delete(msg.id)}if(msg.method==='Runtime.exceptionThrown')fault.push(msg.params.exceptionDetails.exception?.description);if(msg.method==='Network.requestWillBeSent'&&/^https?:/.test(msg.params.request.url))fault.push('Unexpected network request')}});
function call(method,params={}){return new Promise((yes,no)=>{pending.set(++next,m=>m.error?no(m.error):yes(m.result));chrome.stdio[3].write(JSON.stringify({id:next,sessionId,method,params})+'\0')})}
async function js(expression){const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value}
try{
 const {targetId}=await call('Target.createTarget',{url:'about:blank'});({sessionId}=await call('Target.attachToTarget',{targetId,flatten:true}));
 await call('Runtime.enable');await call('Network.enable');await call('Page.enable');await call('Emulation.setDeviceMetricsOverride',{width:1440,height:1080,deviceScaleFactor:1,mobile:false});await call('Emulation.setScrollbarsHidden',{hidden:true});
 await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:-1,uploadThroughput:-1});
 await call('Page.navigate',{url:pathToFileURL(file).href});
 for(let n=0;n<300&&!await js('!!window.film');n++){assert.deepEqual(fault,[]);await new Promise(r=>setTimeout(r,90))}
 const stats=await js('film.ready()');console.log(stats);assert.deepEqual(fault,[]);
 assert(stats.warm>=80&&stats.navy>=80);if(!preview.length)assert(stats.newStack&&stats.books>=40);
 const frames=preview.length?preview.map(t=>Math.round(+t*30)):Array.from({length:840},(_,i)=>i);
 if(!preview.length)encoder=spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','pipe:0','-i',sound,'-map','0:v:0','-map','1:a:0','-map_metadata','-1','-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','fast','-crf','15','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','224k','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit']});
 for(const frame of frames){
  const data=await js(`film.draw(${frame}/30)`);assert.deepEqual(fault,[]);
  const pic=Buffer.from(data||(await call('Page.captureScreenshot',{format:'jpeg',quality:98})).data,'base64');
  assert(pic.length>3800,'Blank frame '+frame);
  if(preview.length)writeFileSync(join(dir,`shot-${String(frame).padStart(4,'0')}.jpg`),pic,{flag:'wx'});
  else if(!encoder.stdin.write(pic))await once(encoder.stdin,'drain');
  if(frame%150===0||preview.length)console.log(`${frame}/840`);
 }
 if(encoder){encoder.stdin.end();assert.equal((await once(encoder,'close'))[0],0);console.log('Encoded',out)}
}finally{if(encoder&&!encoder.stdin.writableEnded)encoder.stdin.end();chrome.kill()}
