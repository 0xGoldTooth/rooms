export default function applyStage(patch){
// Capture-only changes. Use the real group vertices for the entire flight, including the shadow pass.
patch('out vec3 P;out vec2 T;', 'uniform vec3 pivot;uniform vec4 motion;out vec3 P;out vec2 T;');
patch('P=position;T=uv;C=tint;M=type;vec3 v=mix(position-center,',`P=position;
 if(any(notEqual(motion,vec4(0.)))){
  float c=cos(motion.w),s=sin(motion.w);
  P.xz=pivot.xz+mat2(c,-s,s,c)*(P.xz-pivot.xz);P+=motion.xyz;
 }
 T=uv;C=tint;M=type;vec3 v=mix(P-center,`);
patch('function drawList(list,frame){',`function drawList(list,frame,program=scene){
  const pos=uniform(program,'pivot'),turn=uniform(program,'motion');`);
patch('const lift=frame?.raised===g&&frame.rise;',`const pose=frame?.actors?.[g.sku];
   if(pose){gl.uniform3fv(pos,g.center);gl.uniform4fv(turn,pose)}
   const lift=frame?.raised===g&&frame.rise;`);
patch('if(lift)gl.viewport(0,0,W*2,H*2);',`if(pose)gl.uniform4f(turn,0,0,0,0);
   if(lift)gl.viewport(0,0,W*2,H*2);`);
patch('o=>seen(o,a)&&!omit?.has(o.sku)', 'o=>seen(o,a)&&!omit?.has(o.sku)&&(!frame?.include||frame.include(o))');
patch('if(mask!==lastMask){','if(mask!==lastMask||frame?.actors){');
patch('drawList(list.filter(o=>!o.wall));','drawList(list.filter(o=>!o.wall),frame,depth);');
// Match the order and jacket colours in the actual middle bay. Each entry is the
// left and right spine edge and the top in the stabilized, 1440px source crop.
const row=[
 ['change-by-design',294,367,312,0xbd264a],['cracking-the-pm-career',367,450,293,0xf4eee9],
 ['ai-engineering',450,518,316,0xeee9eb],['system-design-interview',518,575,329,0x233456],
 ['china-s-mobile-economy',575,633,320,0xe6d486],['inspired',633,719,300,0xfff8e8],
 ['the-business-of-belonging',719,772,296,0x183449],['the-end-of-copycat-china',772,828,292,0xe5cb60],
 ['the-hard-thing-about-hard-things',828,903,291,0x2d2627],['the-new-china-playbook',903,985,284,0xbb1339],
 ['hacking-growth',985,1063,264,0xd8153b],['the-cashless-revolution',1063,1148,260,0x20232d],
 ['build',1148,1221,251,0xeeeae8],['tools-of-titans',1221,1365,258,0x262332]
];
const bindings=Object.fromEntries(row.map(([slug,l,r,top,color])=>['book-'+slug,{x:104+(780-(l+r)/2)*.039,w:(r-l)*.039-.055,h:(896-top)*.039,color}]));
patch('[-18.15,52,depth/2],0,sp);','[-18.15,52,depth/2],0,sp,0,1,1,0);');
patch('const bg=[0x14527c',`const bg=bindings[id]?.color??[0x14527c`);
patch('sp.text(item.name.slice(0,28),5,6,fg);',`if(bindings[id]){
   const title=item.name.toUpperCase(),sz=title.length<=14?2:1;
   sp.rect(0,0,128,16,bg);sp.text(title,6,sz===2?3:6,id==='book-inspired'?0xc15b23:id==='book-tools-of-titans'?gold:fg,sz);
  }else sp.text(item.name.slice(0,28),5,6,fg);`);
patch('const craft=(()=>{',`const bindings=${JSON.stringify(bindings)};const craft=(()=>{`);
patch("const studio=makeStudio()",`
 const others=layout.filter(p=>p[0].startsWith('book-')&&p[3]===97.1&&!bindings[p[0]]);
 for(const p of layout){const b=bindings[p[0]];
  if(b){p[1]=b.x;p[5]=b.w;p[6]=b.h}
  else if(others.includes(p)){const j=others.indexOf(p);p[1]=j<5?73.95+j*1.6:123.95+(j-5)*1.9;p[5]=j<5?1.54:1.82}
  else if(p[0]==='bookend'){p[1]=101;p[4]=59}
  else if(p[0]==='bust'){p[1]=75;p[2]=217;p[5]=9}
 }
 const studio=makeStudio()`);
}
