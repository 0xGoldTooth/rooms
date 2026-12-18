// Original orthographic pixel renderer: flat face lighting and a one-cell silhouette.
function render(m,yaw,W,H){
 const {verts,faces,cx,cy,cz,radius,span,tilt}=m;
 const c=cos(yaw),s=sin(yaw),ct=cos(tilt),st=sin(tilt),k=min(W*.895/(2*radius),H*.87/span);
 const p=m.screen,zbuf=new Float32Array(W*H).fill(-1e5),rgb=new Uint32Array(W*H),out=new Uint32Array(W*H);
 for(let i=0;i<verts.length;i+=3){
  const x=verts[i]-cx,y=verts[i+1]-cy,z=verts[i+2]-cz,d=z*c-x*s;
  p[i]=W*.5+k*(x*c+z*s);p[i+1]=H*.48+k*(st*d-ct*y);p[i+2]=k*(ct*d+st*y);
 }
 for(let i=0;i<faces.length;i+=5){
  const a=faces[i],b=faces[i+1],f=faces[i+2],t=faces[i+4],base=faces[i+3];
  const ax=p[a],ay=p[a+1],az=p[a+2],bx=p[b],by=p[b+1],dx=p[f],dy=p[f+1];
  const ux=bx-ax,uy=by-ay,uz=p[b+2]-az,vx=dx-ax,vy=dy-ay,vz=p[f+2]-az;
  const det=ux*vy-uy*vx;if(abs(det)<.001)continue;
  const x0=max(0,Math.ceil(min(ax,bx,dx))),x1=min(W-1,floor(max(ax,bx,dx))),y0=max(0,Math.ceil(min(ay,by,dy))),y1=min(H-1,floor(max(ay,by,dy)));
  if(x1<x0||y1<y0)continue;
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,inv=Math.sign(det)/sqrt(nx*nx+ny*ny+det*det);
  const light=(-.53*nx-.76*ny+.38*det)*inv;
  const intensity=.72+.31*light+.07*det*inv,shine=round(34*max(0,(-.38*nx-.55*ny+.74*det)*inv)**18);
  const iu=vy/det,iv=-uy/det;
  let cached=-1,paint=0;
  for(let y=y0;y<=y1;y++){
   let u=((x0-ax)*vy-(y-ay)*vx)/det,v=((y-ay)*ux-(x0-ax)*uy)/det,idx=y*W+x0;
   for(let x=x0;x<=x1;x++,idx++,u+=iu,v+=iv){
    if(u<-.00001||v<-.00001||u+v>1.00001)continue;
    const z=az+u*uz+v*vz;if(z<zbuf[idx]-.0001)continue;
    let col=base;
    if(t){const xx=t[1]+u*t[3]+v*t[5],yy=t[2]+u*t[4]+v*t[6],tex=t[0];col=tex.data[min(tex.h-1,max(0,floor(yy*tex.h)))*tex.w+min(tex.w-1,max(0,floor(xx*tex.w)))];if(col===-1)continue}
    if(cached!==col){cached=col;
     const lit=col>0xffffff,bri=lit?1:intensity,hl=lit?0:shine;
     const r=min(255,(col>>16&255)*bri+hl+3)|0,g=min(255,(col>>8&255)*bri+hl)|0,bl=min(255,(col&255)*bri+hl+(lit?0:10*(1-light)))|0;
     paint=r|g<<8|bl<<16|0xff000000;
    }
    zbuf[idx]=z;rgb[idx]=paint;
   }
  }
 }
 // One-pixel silhouette, depth breaks and a shallow occlusion band in inside corners.
 const threshold=4*W/160;
 for(let y=1;y<H-1;y++)for(let i=y*W+1;i<(y+1)*W-1;i++){
  const col=rgb[i],z=zbuf[i];
  if(!col){if(rgb[i-1]||rgb[i+1]||rgb[i-W]||rgb[i+W])out[i]=0xe5482c29;continue}
  const dz=max(zbuf[i-1],zbuf[i+1],zbuf[i-W],zbuf[i+W])-z;
  const factor=dz>threshold?.56:dz>threshold*.48?.81:1;
  out[i]=factor===1?col:0xff000000|((col&255)*factor+6)|(((col>>8&255)*factor+4)<<8)|(((col>>16&255)*factor+11)<<16);
 }
 return out;
}
