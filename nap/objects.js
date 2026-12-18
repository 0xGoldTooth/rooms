// Original software rasterizer for the artwork. Only the contact shadow is soft.
function tabletop(studio){
 const {products,models}=studio;
 const ink=document.createElement('canvas'),brush=ink.getContext('2d');
 for(const g of products.values()){
  g.foot=Infinity;
  for(let j=g.first;j<g.first+g.count;j++)g.foot=min(g.foot,studio.portrait[3*studio.indices[j]+1]);
 }
 // The auxiliary pass projects either the footprint onto a table or the original
 // room meshes into an ID / depth / material map. Never blend adjacent IDs.
 const canvas=document.createElement('canvas'),detail=$('.specimen canvas');canvas.width=detail.width;canvas.height=detail.height;
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:true,preserveDrawingBuffer:true});
 if(!gl)throw Error('Turn on graphics acceleration to see the room.');
 const program=gl.createProgram();
 function shader(type,body){const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+body);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
 shader(gl.VERTEX_SHADER,`layout(location=0) in vec3 position;layout(location=1) in vec2 uv;layout(location=3) in float material;
 uniform vec3 center;uniform vec4 basis;uniform vec3 scale;out vec2 st;flat out float m;
 uniform highp int pick;uniform float floorY;
 void main(){vec3 v=position-center;
 float d=dot(v.xz,basis.yx);
 vec3 p=vec3(dot(v.xz,vec2(basis.x,-basis.y)),basis.z*v.y-basis.w*d,basis.z*d+basis.w*v.y);
 if(pick<0){
  float lift=position.y-floorY;
  p.xy+=vec2(.23,-basis.z+.072)*lift;
  p.z=-lift;
 }
 gl_Position=vec4(vec3(p.xy,-p.z)*scale,1.);st=uv;m=material;}`);
 shader(gl.FRAGMENT_SHADER,`in vec2 st;flat in float m;uniform sampler2D atlas;uniform highp int pick;out vec4 frag;
 void main(){
  if(pick>=0&&st.x>=0.&&texture(atlas,st).a<.5)discard;
  if(pick<0){float a=.24+.76*exp(-16.*(gl_FragCoord.z-.5));frag=vec4(0.,0.,0.,a);return;}
  frag=vec4(float(pick)/255.,gl_FragCoord.z,m/255.,1.);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const indices=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,studio.indices,gl.STATIC_DRAW);
 function geometryBuffer(data){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  if(data===studio.portrait){gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0)}
  else for(const [i,size,offset] of [[0,3,0],[1,2,12],[3,1,32]]){gl.vertexAttribPointer(i,size,gl.FLOAT,false,36,offset);gl.enableVertexAttribArray(i)}
  return vao;
 }
 const roomMeshes=geometryBuffer(studio.vertices),objects=geometryBuffer(studio.portrait);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,studio.atlas);
 const loc=k=>gl.getUniformLocation(program,k),pivot=loc('center'),basis=loc('basis'),scale=loc('scale'),pick=loc('pick'),floorY=loc('floorY');
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.DITHER);
 function setup(vao,center,a,e,width,w,h){gl.bindVertexArray(vao);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3fv(pivot,center);gl.uniform4f(basis,cos(a),sin(a),cos(e),sin(e));gl.uniform3f(scale,2/width,2/width*w/h,vao===roomMeshes ? .2 : 1/width)}
 function geometry(g,id){gl.uniform1i(pick,id);gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_INT,g.first*4)}
 let pixels,pickWidth,pickHeight;
 function scan(a,{center,width},w,h){
  if(w!==pickWidth||h!==pickHeight){
   pickWidth=w;pickHeight=h;pixels=new Uint8Array(w*h*4);
   // The same context must still fit a full portrait shadow after a phone resize.
   canvas.width=max(detail.width,w);canvas.height=max(detail.height,h);
  }
  setup(roomMeshes,center,a,pitch,width,w,h);
  studio.groups.forEach((g,i)=>{if(seen(g,a))geometry(g,i+1)});
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
 }
 function object(id,angle,target){
  const g=products.get(id),w=target.width,h=target.height,ctx=target.getContext('2d');
  setup(objects,[0,0,0],g.yaw-angle,g.tilt,g.width,w,h);
  gl.uniform1f(floorY,g.foot);geometry(g,-1);
  ctx.clearRect(0,0,w,h);ctx.save();ctx.shadowOffsetX=w;
  for(const [blur,color] of [[.066,'#17212d47'],[.016,'#191f2942']]){
   ctx.shadowBlur=w*blur;ctx.shadowColor=color;ctx.drawImage(canvas,0,canvas.height-h,w,h,-w,0,w,h);
  }
  ctx.restore();
  if(ink.width!==w/2){ink.width=w/2;ink.height=h/2}
  const pixels=craft.render(models.get(id),angle,w/2,h/2);
  brush.putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer),w/2,h/2),0,0);
  ctx.imageSmoothingEnabled=false;ctx.drawImage(ink,0,0,w,h);
 }
 function hit(x,y){
  if(!pixels||x<0||y<0||x>=pickWidth||y>=pickHeight)return;
  return studio.groups[pixels[((pickHeight-1-y)*pickWidth+x)*4]-1];
 }
 return {object,scan,hit,get pixels(){return pixels},products};
}
