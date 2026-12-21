// Offline clock. The application and movie share the studio, models and flight paths.
outside={light:.91,clouds:.17,dusk:.12,fog:0,rain:0,snow:0,wind:0,sun:[-.38,.67,.64]};
start();on('#loading',false);shelf.classList.add('large');
window.film=(()=>{
 const W=1440,H=1080,ink='#22293b',paper='#f3efe7';
 function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const cover=canvas(W,H),ctx=cover.getContext('2d'),lens=canvas(720,540),renderStage=renderer(lens,studio,true),art=canvas(400,320);
 cover.style='position:fixed;inset:0;pointer-events:none;z-index:10000';document.body.append(cover);
 const mix=(a,b,u)=>a+(b-a)*u,unit=x=>clamp(x,0,1),ease=(a,b,t)=>{const u=unit((t-a)/(b-a));return u*u*u*(10+u*(6*u-15))};
 function layer(a,fn){if(a<=0)return;ctx.save();ctx.globalAlpha*=min(a,1);fn();ctx.restore()}
 function rect(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
 function image(c,x,y,w,h=w*c.height/c.width){ctx.imageSmoothingEnabled=false;ctx.drawImage(c,round(x-w/2),round(y-h/2),round(w),round(h))}
 function radial(x,y,w,h,c){ctx.save();ctx.translate(x,y);ctx.scale(w,h);const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');rect(-1,-1,2,2,g);ctx.restore()}
 function backdrop(){rect(0,0,W,H,'#191f2a');radial(700,500,1000,860,'#434e60');radial(720,846,566,239,'#110d2099')}
 function spark(x,y,k){if(k<=0)return;const w=round(k*5);if(!w)return;rect(x-w,y-w*4,2*w,8*w,'#fff7bf');rect(x-3*w,y-w,6*w,2*w,'#fff7bf');rect(x-w,y-w,2*w,2*w,'#ffffff')}
 function label(s,x,y,size,color=ink,weight=550,align='center'){ctx.font=`${weight} ${size}px Albert`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(s,x,y)}
 function stageAt(t,yaw,width,center=origin,e=pitch,k=0){renderStage(yaw,t,null,{frame:{center,width,pitch:e,lens:k,sky:outside}})}
 const filmFrames=[];
 // Tracked in 400x300 reference space. Obscure both screens before any interpolation.
 const tracks=[[37,180,270],[46,188,278],[55,197,286],[65,205,296],[75,214,306],[85,222,315],[95,229,326],[104,237,337],[112,245,347],[120,256,359]];
 async function prepare(src,i){
  const im=new Image();im.src=src;await im.decode();const c=canvas(W,H),g=c.getContext('2d');g.drawImage(im,0,0);g.scale(3.6,3.6);
  function obscure(points,blur){g.save();g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();g.clip();g.filter=`blur(${blur}px)`;g.drawImage(im,0,0,400,300);g.restore()}
  const [d,l,r]=tracks[i];obscure([[d-98,139],[d+1,132],[d+4,179+6*(1-i/9)],[d-93,198]],4.8);
  obscure([[l-1,122],[r+1,130+i*.65],[r-4,191+i*1.2],[l-4,172]],4.8);
  if(i<2)obscure([[375+i*13,0],[400,0],[400,86],[381+i*13,78]],12);
  filmFrames[i]=c;
 }
 function footage(t){
  const u=unit(t/2.88),f=9*(1-(1-u)**1.65),i=min(8,floor(f)),p=f-i;
  const z=1.11+.044*ease(0,4,t);
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-W/2,-H/2);ctx.imageSmoothingEnabled=true;
  for(const j of [i,i+1]){
   ctx.globalAlpha=j===i?1:p;
   const delta=(mix(tracks[i][1],tracks[i+1][1],p)-tracks[j][1])*3.6;
   ctx.drawImage(filmFrames[j],delta,0);
  }
  ctx.restore();
 }
 const matte=canvas(180,135),mask=matte.getContext('2d'),alpha=mask.createImageData(180,135),reveal=canvas(720,540),rc=reveal.getContext('2d');
 const field=Array.from({length:180*135},(_,i)=>{
  const x=i%180,y=floor(i/180),r=hypot(x-119,y-86);
  return r+.064*x+2.1*sin(y*.29+x*.08)+1.2*cos(x*.28)+4.4*sin(i*9181.43);
 });
 function opening(t){
  const pull=ease(4.05,8.9,t),push=ease(8.84,10.54,t),a=.812+.038*ease(2.65,5.6,t)-.26*pull+.24*ease(5.1,9.6,t)-.5*push;
  const e=mix(.355,pitch,pull)-push*(pitch-.53),distance=1.86,eye=[2.488,1.727,-.533];
  const target=[eye[0]-distance*sin(.812)*cos(.355),eye[1]-distance*sin(.355),eye[2]-distance*cos(.812)*cos(.355)];
  const center=target.map((v,i)=>mix(mix(v,origin[i],pull),base[i],push));
  const width=mix(400/302*distance/1.154,5.7,pull)*(.68/5.7)**push;
  if(t<4.6)footage(t);else backdrop();
  if(t<1.6)return;
  stageAt(t,a,width,center,e,(1-pull)/distance);
  if(t<4.6){
   const r=-8+164*unit((t-1.6)/3);
   for(let i=0;i<field.length;i++)alpha.data[i*4+3]=round(255*unit(.5+(r-field[i])/7));
   mask.putImageData(alpha,0,0);rc.globalCompositeOperation='copy';rc.drawImage(lens,0,0);
   rc.globalCompositeOperation='destination-in';rc.imageSmoothingEnabled=false;rc.drawImage(matte,0,0,720,540);
   image(reveal,720,540,W);
   for(let i=0;i<field.length;i++){const d=abs(field[i]-r);if(d<1.9)rect(i%180*8,floor(i/180)*8,8,8,`rgba(255,231,152,${.64*(1-d/1.9)})`)}
   for(let j=0;j<90;j++){const i=(j*15217+15598)%field.length;spark(i%180*8,floor(i/180)*8,1.5*max(0,1-abs(field[i]-r+3)/12))}
  }else image(lens,720,540,W);
 }
 async function ready(){await document.fonts.load('550 60px Albert');await Promise.all([...sourceFrames.map(prepare),...bookshelfFrames.map(decodeShelf)]);return {objects:items.length,books:items.filter(i=>i.art==='book').length,newStack:studio.models.has('modius')&&studio.models.has('aiyima'),warm:runs.warm.length,navy:runs.navy.length}}
 function portrait(id,a,x,y,w,px,props={}){
  const m={...studio.models.get(id),...props},h=px*.8;
  if(art.width!==px){art.width=px;art.height=h}
  const rgb=craft.render(m,a,px,h);art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(rgb.buffer),px,h),0,0);
  image(art,x,y,w);return m;
 }
 function shadow(x,y,w,h){radial(x,y,w,h,'#39202c39')}
 function tabletopBg(){rect(0,0,W,H,paper);radial(720,440,840,760,'#fffdf8')}
 function speakers(t){
   for(const [at,side] of [[16.4,-1],[17.8,1]])for(let j=0;j<2;j++){
    const u=unit((t-at-j*.11)/1.18);if(!u||u===1)continue;
    layer(.55*sin(u*Math.PI),()=>{ctx.strokeStyle='#a28b66';ctx.lineWidth=5;ctx.beginPath();ctx.arc(720+side*293,448,125+275*u,0,tau);ctx.stroke()});
   }
   const pulse=max(...[16.4,17.8].map(v=>max(0,1-abs(v+.09-t)*6)**2));
   for(const x of [442,997])shadow(x,784,287,51);
   portrait('speaker',-.48+.84*ease(15.62,19.82,t),720,467-8*pulse,1160+17*pulse,480,{tilt:.19});
   label('KEF Q150',720,924,78);
 }
 const taps=[0,.12,.258,.415,.585,.8,.92,1.12,1.237,1.36,1.57,1.77,1.96,2.09,2.25,2.45];
 function keyboard(t,id,dx){
  const cool=id==='navy',lift=ease(19.72,20.85,t),high=ease(21.5,22.98,t)-ease(23.47,24.78,t);
  const a=cool?.38-.61*ease(25,29.8,t):-.48+.75*ease(19.8,25.4,t);
  const m=studio.models.get(id),v=m.verts,copy=v.slice(),keys=runs[id];
  let pressed=null,amount=0;
  if(cool)taps.forEach((off,j)=>{const age=t-26.35-off;if(age>=-.04&&age<.11){pressed=keys[[19,29,24,38,13,31,45,23,12,40,26,36,30,18,43,keys.findIndex(k=>k.z>9&&abs(k.x)<10)][j]];amount=1-ease(.02,.12,abs(age))}});
  for(const key of keys){
   const f=unit((key.x+44+.2*key.z)/87),up=21.53+1.04*f,down=23.4+1.06*(1-f);
   const delta=cool?(pressed===key?-1.3*amount:0):19*(ease(up,up+.38,t)-ease(down,down+.28,t));
   for(let i=key.first+1;i<key.end;i+=3)v[i]+=delta;
  }
  const x=720+dx,y=494+88*(1-lift),w=1270+85*lift;
  shadow(x,713,603,82);
  const pose=portrait(id,a,x,y,w,535,{cy:m.cy+8*high,tilt:cool?.9:.77-.23*high,span:max(m.span,36+12*high)});
  if(pressed){const p=pose.screen,k=w/535;const xx=x+(p[pressed.first]-267.5)*k,yy=y+(p[pressed.first+1]-214)*k;radial(xx,yy,46,45,'#9fe2ff76');spark(xx,yy-40*amount,amount)}
  v.set(copy);
  label(cool?'GEONWORKS Frog':'GEONWORKS F1-8X',x,870,72);
  label(cool?'GMK Striker':'RAMA Heavy Industry',x,952,49,'#53596a',480);
 }
 // All scene coordinates below are metres. The in-room and isolated shots use
 // the same camera, transforms, depth buffer and positions. Only the set fades.
 const stackIDs=['modius','audio','aiyima'];
 const featured=['book-ai-engineering','book-inspired','book-hacking-growth'];
 const centerOf=id=>studio.products.get(id).center;
 const tween=(a,b,f)=>a.map((v,i)=>mix(v,b[i],f));
 const shelfFrames=[];
 async function decodeShelf(src,i){const im=new Image();im.src=src;await im.decode();shelfFrames[i]=im}
 function photographed(t,cam,actors,isolate,include,light,uncover=0){
  const draw=filter=>{renderStage(cam.a,t,null,{frame:{width:cam.width,center:cam.center,pitch:cam.e,actors,include:filter,sky:outside}});image(lens,720,540,W)};
  backdrop();if(isolate<1&&uncover<1)draw(include);
  if(uncover>0)layer(uncover,()=>draw(null));
  if(isolate>0){
   layer(isolate,()=>{if(light){tabletopBg();shadow(720-257*ease(8.02,8.95,t),974,345,41)}else{backdrop();radial(720,465,833,610,'#5465818a')}});
   draw(g=>!!actors[g.sku]);
  }
 }
 const base=[1.27,.762,-2.25];
 function desk(t){
  // Withdraw from under the monitor, then carry the assembly up as one.
  const carry=ease(6.36,7.41,t),rise=ease(6.51,7.61,t),lock=ease(6.43,8.14,t);
  const split=ease(8.02,8.95,t),isolate=ease(7.26,7.94,t);
  const a=.33-.53*ease(6.98,8.22,t)+.13*ease(8.12,10,t),e=.53-.366*ease(6.99,8.1,t);
  const width=mix(.68,.46,lock)+.083*split;
  const actors={},anchor=[base[0]+.023*carry,base[1]+.174*rise,base[2]+.181*carry];
  for(const [j,id] of stackIDs.entries()){
   const s=(j-1)*split;
   actors[id]=[anchor[0]-base[0]+(j===2?.053*split:0),anchor[1]-base[1]+s*(j===2?.075:.046),anchor[2]-base[2],0];
  }
  const cam={a,e,width,center:[anchor[0]+width*.178*split,anchor[1]-.04*lock-.064*sin(Math.PI*rise)+.008*split,anchor[2]]};
  photographed(t,cam,actors,isolate,null,true);
  for(const [j,title] of ['Schiit Modius','Schiit Valhalla 2','AIYIMA A07'].entries()){
   const v=ease(8.33+.105*(2-j),8.84+.105*(2-j),t),p=centerOf(stackIDs[j]),delta=actors[stackIDs[j]];
   const y=540+W/width*(sin(e)*((p[0]+delta[0]-cam.center[0])*sin(a)+(p[2]+delta[2]-cam.center[2])*cos(a))-cos(e)*(p[1]+delta[1]-cam.center[1]));
   layer(v,()=>{label(title,801+34*(1-v),y-21,65,ink,590,'left');label(['DAC','Tube headphone amp','Speaker amp'][j],802+34*(1-v),y+47,44,'#58606e',480,'left')});
  }
 }
 // Shortened speaker and keyboard beats retain the actual per-key timing.
 function gear(t){
  const slide=ease(11.13,11.49,t),swap=ease(12.65,12.99,t);
  tabletopBg();
  if(slide<1)layer(1,()=>{ctx.translate(0,-H*slide);speakers(16+3.82*unit((t-9.97)/1.36))});
  if(slide>0)layer(1,()=>{
   ctx.translate(0,H*(1-slide));
   if(swap<1)keyboard(20.45+4.56*unit((t-11.31)/1.51),'warm',-W*swap);
   if(swap>0)keyboard(25.48+3.87*unit((t-12.82)/1.23),'navy',W*(1-swap));
  });
 }
 // Four corners of the three visible spines at the end of the camera move.
 // Positions are in the same cropped reference space as the matching layout.
 const marks=[[[421,320],[491,317],[542,897],[477,903]],[[618,301],[702,300],[734,897],[651,904]],[[981,264],[1059,262],[1063,885],[992,891]]];
 const drift=[[45,-21,-8],[40,-18,-8],[31,-13,-6],[19,-8,-4],[10,-4,-2],[0,0,0]];
 function identify(t){
  const f=20*(1-(1-unit((t-13.85)/1.55))**1.34),j=min(19,floor(f)),u=f-j;
  const zoom=1.03+.12*ease(13.86,16.8,t),cx=720+60*ease(13.86,16.8,t);
  ctx.save();ctx.translate(720,540);ctx.scale(zoom,zoom);ctx.translate(-cx,-540);ctx.imageSmoothingEnabled=true;
  ctx.drawImage(shelfFrames[j],0,0);layer(u,()=>ctx.drawImage(shelfFrames[j+1],0,0));ctx.restore();
  const dx=tween(drift[clamp(j-15,0,4)],drift[clamp(j-14,1,5)],u);
  for(const [i,quad] of marks.entries()){
   const start=14.87+i*.335,appear=ease(start,start+.235,t),alpha=appear*(1-ease(16.21+i*.16,16.52+i*.16,t));
   if(!alpha)continue;
   const pts=quad.map(([x,y],k)=>[720+zoom*(x+dx[0]-cx)+(k===0||k===3?-5:5),540+zoom*(y+(k<2?dx[1]:dx[2])-540)+(k<2?-6:6)]);
   layer(alpha,()=>{
    const gold='#ffdf93';ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.lineJoin='round';ctx.fillStyle='#ffcf671a';
    ctx.beginPath();for(const p of pts)ctx.lineTo(...p);ctx.closePath();ctx.fill();ctx.stroke();
    for(const [x,y] of pts)rect(x-6,y-6,12,12,gold);
    const bottom=i===1,k=bottom?3:0,m=bottom?2:1;
    const x=(pts[k][0]+pts[m][0])/2,y=(pts[k][1]+pts[m][1])/2,cy=y+(bottom?50:-66)*(1.2-.2*appear);
    const title=catalog.get(featured[i]).name;ctx.font='590 46px Albert';const w=ctx.measureText(title).width+44;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,cy);ctx.stroke();ctx.fillStyle='#172035f7';ctx.beginPath();ctx.roundRect(x-w/2,cy-35,w,70,12);ctx.fill();label(title,x,cy,46,'#fff5dc',590);
   });
  }
 }
 function library(t){
  const phase=unit((t-16.15)/1.45),wide=ease(17.48,19.25,t),returning=ease(20.08,21.23,t);
  const focus=wide*(1-returning),dolly=ease(20.92,22.0,t),uncover=ease(21.47,21.78,t);
  const actors={};
  for(let i=0;i<3;i++){
   const id=featured[i],start=17.66+i*.22,j=2-i,back=20.08+.105*j;
   const pull=ease(start,start+.54,t)-ease(back+.46,back+.88,t);
   const open=ease(start+.41,start+1.07,t)-ease(back,back+.47,t);
   const turn=ease(start+.58,start+1.25,t)-ease(back,back+.41,t);
   const p=centerOf(id),x=1.04+(1-i)*.192;
   actors[id]=[(x-p[0])*open,(1.158-p[1])*open+.014*pull,-.253*pull-.023*open*(1-abs(i-1)),(-Math.PI/2+.16*(i-1)+.045*sin(t*3+i))*turn];
  }
  const source=[1.04,1.11,-.255],room=roomFrame();
  const cam={center:tween(tween(source,[1.04,1.166,-.51],focus),room.center,dolly),width:mix(.488+.133*wide,room.width,dolly),a:mix(Math.PI+.049*focus,angle,dolly),e:mix(.074+.026*focus,pitch,dolly)};
  const isolate=.91*(ease(18.39,19.33,t)-ease(20.05,20.89,t));
  // The floor is the first shell group. Other unnamed groups are duplicate props.
  const bay=g=>g===studio.groups[0]||g.wall||g.cut==='shelf'||['ship','cabinet','lamp'].includes(g.sku);
  photographed(t,cam,actors,isolate,bay,false,uncover);
  if(phase<1){
   // Match the real book edges, then let a soft stepped wave of pixels cross them.
   rc.globalCompositeOperation='copy';rc.drawImage(cover,0,0,720,540);
   identify(t);
   if(phase>0){
    const edge=-16+214*phase;
    for(let i=0;i<field.length;i++){
     const x=i%180,y=floor(i/180),d=x+2.7*sin(y*.135)+4*sin(i*13.123)+.035*(y-64)-edge;
     alpha.data[i*4+3]=round(255*unit(.5-d/10));
    }
    mask.putImageData(alpha,0,0);rc.globalCompositeOperation='destination-in';rc.imageSmoothingEnabled=false;rc.drawImage(matte,0,0,720,540);image(reveal,720,540,W);
    for(let j=0;j<72;j++){const i=j*15217%field.length,x=i%180,y=floor(i/180);spark(x*8,y*8,1.16*max(0,1-abs(x-edge+2.7*sin(y*.135))/9))}
   }
  }
  const caption=ease(19.01,19.43,t)-ease(20.08,20.43,t);
  layer(caption,()=>{for(const [i,id] of featured.entries())label(catalog.get(id).name,720+444*(i-1),899,48,'#ffeed2',550)});
 }
 // The closing sequence presses real controls, then steps their existing animations.
 let scene='';
 function advance(name,fn){if(scene===name)return;if(flight)finishFlight();fn();scene=name}
 function move(u,reverse=false){if(!flight)return;flight.t=reverse?1-u:u;if(u>=1)finishFlight();else paintFlight(flight.t)}
 function cursor(x,y,click){
  const path=new Path2D('M0 0 L0 61 L16 47 L31 77 L45 70 L29 41 L53 40 Z');
  ctx.save();ctx.translate(x,y);ctx.rotate(-.17);ctx.scale(1-click*.16,1-click*.16);ctx.lineJoin='round';ctx.lineWidth=6;ctx.strokeStyle=ink;ctx.stroke(path);ctx.fillStyle='white';ctx.fill(path);ctx.restore();
 }
 function interactive(t){
  const open=37.75,pick=39.6,backAt=42.9,homeAt=44.65;
  const from=3.43;
  if(t<open){advance('shelfSide',()=>{angle=from;showRoom()});angle=from+.12*ease(36.1,37.75,t);roomTick(t,0)}
  else if(t<pick){advance('all',()=>{angle=from+.12;showRoom();left.click()});move(unit((t-open)/1.2))}
  else if(t<backAt){
   advance('ship',()=>{gallery();shelf.querySelector('[data-id="ship"]').click()});move(unit((t-pick)/.83));
   if(t>40.43){details.a=-.52+1.19*ease(40.43,42.6,t);model(details.c,details.i,details.a)}
  }else if(t<homeAt){
   advance('back',()=>{if(page!=='detail')detail(catalog.get('ship'),'objects',null);left.click()});move(unit((t-backAt)/.86),true);
  }else{
   advance('home',()=>{gallery();angle=.58;look=null;zoom=1;pan=[0,0];left.click()});move(unit((t-homeAt)/1.62),true);
   if(!flight){angle=.58+.225*ease(46.2,49.1,t);roomTick(t,0)}
  }
  const b=left.getBoundingClientRect(),l=b.left+b.width*.46,h=b.top+b.height*.43;
  const ship=shelf.querySelector('[data-id="ship"] canvas'),bb=ship.getBoundingClientRect();
  const go=ease(38.66,39.57,t),goBack=ease(42.1,42.9,t),away=ease(43.12,43.9,t)-ease(44,44.65,t);
  const u=ease(36.78,37.69,t),x=mix(490,l,u)+go*(bb.left+.5*bb.width-l)*(1-goBack)+away*165,y=mix(490,h,u)+go*(bb.top+.45*bb.height-h)*(1-goBack)+away*158;
  const click=max(...[open,pick,backAt,homeAt].map(v=>max(0,1-abs(v-t)*7)));
  layer(ease(36.78,37.12,t)-ease(39.65,39.95,t)+ease(42.23,42.52,t)-ease(44.7,45,t),()=>cursor(x,y,click));

 }
 function draw(t){
  ctx.clearRect(0,0,W,H);
  if(t<6.3)opening(t<5.06?t*8.84/5.06:8.84+1.7*(t-5.06)/1.24);
  const slide=ease(9.75,10.15,t),shelfIn=ease(13.78,14.16,t);
  if(t>=6.3&&slide<1)layer(1,()=>{ctx.translate(-W*slide,0);desk(t)});
  if(slide>0&&shelfIn<1)layer(1,()=>{ctx.translate(W*(1-slide),-H*shelfIn);gear(t)});
  if(t>=20.82&&t<26.1){
   const points=[[20.82,35.89],[22,37.75],[22.88,39.6],[23.37,40.43],[24.52,42.9],[25.18,44.65],[25.87,46.3],[26.1,48.5]];
   const j=points.findIndex(([p])=>p>t),[time,v]=points[j-1],[next,to]=points[j];
   interactive(mix(v,to,(t-time)/(next-time)));
  }
  // Fade the composited room once, not the backdrop and every prop separately.
  if(shelfIn>0&&t<22){
   layer(1,()=>{ctx.translate(0,round(H*(1-shelfIn)));library(t)});
   const fade=ease(21.88,22,t);
   if(fade>0)layer(fade,()=>{ctx.globalCompositeOperation='destination-out';rect(0,0,W,H,'#000')});
  }
  if(t>=25.78){
   layer(ease(25.78,26.07,t),()=>rect(0,0,W,H,'#161d2a'));
   layer(ease(25.87,26.15,t),()=>{
    label('Video to Pixel Room,',720,476,107,'#fff4dd',600);
    label('built with Astra 6.3.',720,606,86,'#fff4dd',480);
   });
   layer(ease(27.67,27.97,t),()=>rect(0,0,W,H,'#000'));
  }
  return t>=21.85&&t<26.1?null:cover.toDataURL('image/jpeg',.985).split(',')[1];
 }
 return {draw,ready};
})();
