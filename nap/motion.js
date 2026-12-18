// Shared camera interpolation for the reversible room/grid swap and the single-object lift.
function smooth(a,b,t){
 const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
 return u*u*(3-2*u);
}
function pose(path,t){
 const {x,y,tx,ty,yaw,endYaw,tilt,endTilt,scale,endScale,delay}=path;
 const follow=path.lead===false,detail=path.detail;
 // Slow the clock near the room without changing the path, even on a partial reversal.
 if(path.landing)t*=t/path.landing;
 const u=Math.max(0,Math.min(1,(t-delay)/(detail ? 1 : follow ? .63 : .88)));
 // Fast lift, long deceleration. The bank and lift have zero velocity at both ends.
 const f=1-(1-u)**4*(1+4*u),lift=4*f*(1-f);
 const dx=tx-x,dy=ty-y,distance=Math.hypot(dx,dy),side=dx/(distance+100);
 const turn=Math.atan2(Math.sin(endYaw-yaw),Math.cos(endYaw-yaw));
 // Supporting pieces join the movement inside their own columns, not in the
 // center of the room. Keep the approach direction and the last part of the turn.
 const reach=follow ? Math.min(1,.24*Math.min(path.width,path.height)/(distance||1)) : 1;
 const arc=detail ? 42 : Math.min(follow ? .035*path.height : 48,distance*.1);
 const travel=1-reach*(1-f),rotation=follow ? .82+.18*f : smooth(.02,.91,u);
 const size=f+(scale>endScale ? .14 : -.12)*lift;
 // A thumbnail already faces the portrait camera. Give it a small turn, but
 // let the natural change in viewpoint do the work for large room rotations.
 const spin=detail ? (dx<0?-1:1)*.68*(1-smooth(.1,1,Math.abs(turn))) : .07*side;
 // Blend into the lit room only once the moving mesh is within a few pixels.
 const roomAlpha=path.landing ? smooth(.012,.13,path.landing)*smooth(0,Math.min(.026,path.landing),t) : smooth(.012,.13,t);
 return {t,x:x+dx*travel,y:y+dy*travel-arc*lift,
  scale:follow ? endScale*(.56+.44*f) : (scale+(endScale-scale)*size)*(1-(detail?.06:.24)*lift),
  bank:.065*side*lift,yaw:yaw+turn*rotation+spin*lift,
  tilt:tilt+(endTilt-tilt)*rotation+.03*lift,f:travel,
  alpha:follow ? smooth(0,.39,u) : detail&&path.thumbnail ? 1 : roomAlpha};
}

let flight=null,atlasPass;
const spans=new Map();
function makeSheet(){
 const side=100,cols=12,sheet=document.createElement('canvas');
 sheet.width=cols*side;sheet.height=Math.ceil(items.length/cols)*side;
 const draw=renderer(sheet,studio,false);
 return {side,cols,sheet,draw};
}
function diameter(mesh){
 if(!spans.has(mesh)){
  const [x,y,z]=mesh.center,v=studio.vertices;let radius2=0;
  for(let j=mesh.first;j<mesh.first+mesh.count;j++){
   const i=9*studio.indices[j],k=i/3,p=studio.portrait;
   radius2=max(radius2,(v[i]-x)**2+(v[i+1]-y)**2+(v[i+2]-z)**2,p[k]**2+p[k+1]**2+p[k+2]**2);
  }
  spans.set(mesh,2.14*Math.sqrt(radius2));
 }
 return spans.get(mesh);
}
function cells(){
 return Array.from(shelf.querySelectorAll('canvas'),c=>({c,rect:c.getBoundingClientRect()}));
}
// Use the live depth-tested pick map: a book hidden behind a desk shouldn't
// suddenly pop through it. Choose a few legible objects with clear flight paths.
function pickLeads(paths,px){
 const counts=new Uint32Array(256),pixels=table.pixels;
 const pixelArea=innerWidth*innerHeight/(view.width*view.height);
 for(let j=0;j<pixels.length;j+=4)counts[pixels[j]]++;
 const candidates=[];
 for(const p of paths){
  const area=counts[studio.groups.indexOf(p.mesh)+1]*pixelArea;
  const radius=p.span*px*304/roomWidth;
  if(area<55||p.x<0||p.x>innerWidth||p.y<0||p.y>stage.clientHeight||radius>p.width*1.32)continue;
  const outward=(p.x-innerWidth/2)*(p.tx-p.x)+(p.y-innerHeight/2)*(p.ty-p.y);
  const score=(outward>0?2:0)+min(1,area/1800)+p.distance;
  candidates.push({p,score,area,radius});
 }
 const chosen=[];let budget=innerWidth*innerHeight*.048;
 for(const q of candidates.sort((a,b)=>b.score-a.score)){
  if(q.area>budget)continue;
  const {p,radius}=q;
  const samples=[0,.17,.25,.33,.45,.56].map(t=>{
   const point=pose(p,t);return {...point,r:radius*point.scale/p.scale};
  });
  if(chosen.some(track=>track.some((a,i)=>hypot(a.x-samples[i].x,a.y-samples[i].y)<(a.r+samples[i].r)*.78)))continue;
  chosen.push(samples);budget-=q.area;p.lead=true;
  if(chosen.length>=(innerWidth<600?4:8))break;
 }
 for(const p of paths)if(!p.lead){
  p.lead=false;
  const edge=max(abs(2*p.tx/innerWidth-1),abs(2*p.ty/innerHeight-1));
  p.delay=.18+.16*(1-min(1,edge));
 }
}
function objectPath(item,c,rect,box,thumbnail){
 const id=item.id,mesh=studio.products.get(id),portrait=table.products.get(id);
 const [u,v]=screen(mesh.center),px=box.width/608;
 const lift=frame?.raised===mesh?frame.rise*step:0;
 const x=box.left+(thumbnail?box.width/2:px*u),y=box.top+(thumbnail?box.height/2:px*v-lift);
 const tx=rect.left+rect.width/2,ty=rect.top+rect.height/2;
 const [cx,cy,cz]=mesh.center;
 const depth=cos(pitch)*(sin(angle)*(cx-origin[0])+cos(angle)*(cz-origin[2]))+sin(pitch)*(cy-origin[1]);
 const distance=hypot(tx-x,ty-y)/hypot(innerWidth,innerHeight);
 return {id,mesh,c,distance,depth,x,y,tx,ty,span:diameter(mesh),thumbnail,
  scale:box.width/(thumbnail?portrait.width:roomWidth),endScale:rect.width/portrait.width,
  width:rect.width,height:rect.height,yaw:thumbnail?mesh.yaw-(thumbnail.angle??initial(item)):angle,
  endYaw:mesh.yaw-initial(item),tilt:thumbnail?mesh.tilt:pitch,endTilt:mesh.tilt,
  delay:clamp(.068-.04*depth-.045*distance,.012,.11)};
}
function pathsFor(grid,box){
 const paths=[];
 for(const {c,rect} of grid){
  if(rect.bottom<=0||rect.top>=innerHeight)continue;
  const item=catalog.get(c.dataset.id);
  if(!c.done){model(c,item,initial(item));c.done=true}
  paths.push(objectPath(item,c,rect,box));
 }
 pickLeads(paths,box.width/608);
 return paths.sort((a,b)=>a.lead-b.lead||a.depth-b.depth);
}
function paintFlight(t){
 const {ctx,paths,source,background}=flight,{cols,sheet,draw}=atlasPass;
 const side=source?420:atlasPass.side;
 const single=source&&pose(paths[0],t);
 if(single)t=single.t;
 const land=smooth(.76,.94,t);
 background.style.opacity=1-smooth(.015,source?.46:.355,t);
 if(source)$('#detail').style.opacity=smooth(.32,.68,t);
 if(!paths[0]?.thumbnail)overlay.style.opacity=1-(single?.alpha??smooth(.012,.13,t));
 ctx.clearRect(0,0,innerWidth,innerHeight);
 const tiles=[];
 for(const path of paths){
  const p=single||pose(path,t),alpha=p.alpha;
  const size=p.scale*path.span;
  if(!alpha||p.y+size/2<0||p.y-size/2>innerHeight||p.x+size/2<0||p.x-size/2>innerWidth)continue;
  const index=tiles.length;
  tiles.push({mesh:path.mesh,span:path.span,yaw:p.yaw,tilt:p.tilt,portraitMix:path.thumbnail?1:p.f,
   x:index%cols*side,y:floor(index/cols)*side,p,path,alpha,size});
 }
 if(tiles.length&&land<1)draw(0,0,null,{tiles,side});
 for(const {x,y,p,path,alpha,size} of tiles){
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.bank);
  const w=path.width*p.scale/path.endScale,h=w*path.height/path.width;
  if(land<1){
   ctx.globalAlpha=alpha;ctx.drawImage(sheet,x,y,side,side,-size/2,-size/2,size,size);
  }
  if(land>0){
   // Keep the object opaque while the high-res resting pose and shadow take over.
   ctx.globalAlpha=alpha*land;ctx.drawImage(path.c,-w/2,-h/2,w,h);
  }
  ctx.restore();
 }
}
function beginFlight(paths,into,source=null){
 const background=source&&source!==world?$('#objects'):$('#room');
 if(source&&source!==world){
  source.style.visibility='hidden';
 }else{
  // Fade the original room over the cutaway so objects never appear twice.
  paint.save();paint.globalCompositeOperation='destination-over';paint.drawImage(view,0,0);paint.restore();
  drawStudio(angle,now,null,{frame,omit:new Set(paths.filter(p=>p.lead).map(p=>p.id))});
 }
 atlasPass??=makeSheet();
 const canvas=$('#flight');canvas.width=innerWidth;canvas.height=innerHeight;canvas.hidden=false;
 const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
 document.body.classList.add(source?'lifting':'swapping');
 if(source)background.inert=true;else right.disabled=true;
 flight={paths,ctx,background,source,into,t:into?1:0,last:0};
 paintFlight(flight.t);
}
function liftObject(item,source,box,c,reverse=false){
 const path=objectPath(item,c,c.getBoundingClientRect(),box,source===world?null:source);
 path.detail=true;path.lead=true;path.delay=0;
 // Match the live portrait, including any manual turn since the lift.
 path.endYaw=path.mesh.yaw-c.angle;
 beginFlight([path],reverse,source);
}
function returnObject(source){
 if(flight?.source===source){
  // A quick close retraces only the part of the lift already played.
  flight.into=true;
 }else{
  if(flight)finishFlight();
  if(source===world){
   on('#room',true);prepareRoom();
  }else{
   on('#objects',true);window.scrollTo(0,scroll);
   const cell=source.getBoundingClientRect();
   if(cell.bottom<=0||cell.top>=innerHeight){
    source.scrollIntoView({block:'center'});scroll=window.scrollY;
   }
  }
  liftObject(selected,source,source.getBoundingClientRect(),details.c,true);
 }
 if(source===world)flight.paths[0].landing??=flight.t;
 panel.inert=true;right.disabled=true;
}
function swapViews(into){
 if(flight){flight.into=!flight.into;return}
 if(reduced.matches){if(into)showRoom();else gallery();return}
 dismiss();
 let grid,box;
 if(into){
  grid=cells();showRoom();box=world.getBoundingClientRect();
 }else{
  box=world.getBoundingClientRect();gallery();grid=cells();on('#room',true);
 }
 beginFlight(pathsFor(grid,box),into);
}
function finishFlight(){
 if(!flight)return;
 const {into,background,source}=flight;flight=null;
 document.body.classList.remove('swapping','lifting');right.disabled=false;
 $('#flight').hidden=true;background.style.opacity='';overlay.style.opacity='';
 dirty=true;lastRoomTime=-1;
 if(source){
  background.hidden=!into;background.inert=false;source.style.visibility='';
  panel.inert=false;panel.style.opacity='';
  if(source!==world)model(source,selected,initial(selected));
  if(into){if(source===world)showRoom();else gallery()}
  return;
 }
 if(into)showRoom();else if(page!=='objects')gallery();else background.hidden=true;
}
function stepFlight(time){
 const s=flight;
 if(!s.last)s.last=time;
 const duration=!s.source?920:s.into&&s.source===world?780:560;
 const dt=(time-s.last)/duration;s.last=time;
 s.t=clamp(s.t+(s.into?-dt:dt),0,1);
 if(reduced.matches||s.t===(s.into?0:1)){finishFlight();return}
 paintFlight(s.t);
}
function bindMotion(){
 window.addEventListener('resize',finishFlight);
 $('#flight').onwheel=finishFlight;
}
